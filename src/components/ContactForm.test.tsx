import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, MemoryRouter } from "react-router-dom";
import ContactForm from "./ContactForm";
import { submitContactLead } from "@/lib/leadService";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), captcha: vi.fn(), stored: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/lib/metaLeadTracking", async importOriginal => ({ ...await importOriginal<typeof import("@/lib/metaLeadTracking")>(), trackStoredMetaLead: mocks.stored }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  sessionStorage.clear();
  delete window.sdsConfirmedLeadEvents;
  window.dataLayer = [];
  mocks.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } });
  mocks.captcha.mockResolvedValue({ provider: "turnstile", token: "test-token", action: "contact_form_submit" });
});
const setup = () => render(<MemoryRouter initialEntries={["/driving-lessons-colwood?utm_source=test"]}><ContactForm /><Link to="/driving-lessons-saanich">Change page</Link></MemoryRouter>);
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillValid = () => {
  fill("Full name", " Alex Example ");
  fill("Email address", "alex@example.com"); fill("Phone number", "250-555-0123");
};
const next = () => { fireEvent.click(screen.getByRole("button", { name: "Next" })); };
const choose = (name = "Road Test Package") => fireEvent.click(screen.getByRole("radio", { name }));
const submit = () => fireEvent.submit(screen.getByRole("form", { name: "Contact our team" }));

describe("shared contact form", () => {
  it("requires all three contact fields before showing the five course choices", () => {
    setup();
    expect(screen.getAllByRole("textbox")).toHaveLength(3);
    expect(screen.queryByRole("radio")).not.toBeInTheDocument();
    fill("Full name", "Alex"); fill("Email address", "alex@example.com"); next();
    expect(screen.getByLabelText("Phone number")).toHaveAttribute("aria-invalid", "true");
    fill("Phone number", "250-555-0123"); next();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    expect(screen.getByRole("group", { name: "Which course do you want to enrol in?" })).toBeInTheDocument();
    expect(screen.getAllByRole("radio").map(input => input.getAttribute("value"))).toEqual([
      "Mock Road Test", "Road Test Package", "Beginners Driving Package", "Single Lesson or Refresher", "Just Searching Now",
    ]);
    expect(screen.getAllByRole("radio")[0]).toHaveFocus();
    expect(mocks.captcha).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent("Choose a course");
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("preserves contact details and the selected course when moving back and forward", () => {
    setup(); fillValid(); next(); choose("Beginners Driving Package");
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText("Full name")).toHaveValue(" Alex Example ");
    expect(screen.getByLabelText("Email address")).toHaveValue("alex@example.com");
    expect(screen.getByLabelText("Phone number")).toHaveValue("250-555-0123");
    next(); expect(screen.getByRole("radio", { name: "Beginners Driving Package" })).toBeChecked();
  });

  it("validates before captcha, focuses a linked summary and explains each invalid field", () => {
    setup();
    fill("Full name", "   "); fill("Phone number", "123");
    submit();
    expect(screen.getByRole("alert")).toHaveFocus();
    expect(screen.getByLabelText("Full name")).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(screen.getByRole("link", { name: "Enter a phone number with 10–15 digits." }));
    expect(screen.getByLabelText("Phone number")).toHaveFocus();
    expect(mocks.captcha).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("stores the originating page, captcha, contact details and selected course", async () => {
    setup(); fillValid(); next(); choose(); submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveFocus());
    expect(screen.getByRole("status")).toHaveTextContent("does not confirm a lesson booking");
    expect(mocks.invoke).toHaveBeenCalledWith("submit-lead", { body: expect.objectContaining({
      lead_type: "contact", full_name: "Alex Example", email: "alex@example.com", phone: "250-555-0123",
      source_page: "/driving-lessons-colwood", captcha_provider: "turnstile", captcha_token: "test-token",
      payload: expect.objectContaining({ message: "Free consultation requested. Course interest: Road Test Package. Enquiry context: Preferred area: Colwood. Availability and final booking terms require confirmation.", client_lead_id: expect.any(String) }),
    }) });
    expect(mocks.stored).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Book a time to call" })).toHaveAttribute("href", expect.stringContaining("/book-callback/?from="));
  });

  it("keeps values on failure and retries with the same lead identity", async () => {
    mocks.invoke.mockResolvedValueOnce({ error: new Error("offline") });
    setup(); fillValid(); next(); choose("Just Searching Now"); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("could not be sent"));
    expect(screen.getByRole("radio", { name: "Just Searching Now" })).toBeChecked();
    expect(mocks.stored).not.toHaveBeenCalled();
    const first = mocks.invoke.mock.calls[0][1].body;
    submit();
    await screen.findByRole("status");
    const retry = mocks.invoke.mock.calls[1][1].body;
    expect(retry.payload.client_lead_id).toBe(first.payload.client_lead_id);
    expect(retry.phone).toBe("250-555-0123");
    expect(retry.payload.message).toContain("Just Searching Now");
    expect(mocks.stored).toHaveBeenCalledTimes(1);
  });

  it("prevents repeat submissions while verification is pending and clears success on navigation", async () => {
    let finish!: (value: object) => void;
    mocks.captcha.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    setup(); fillValid(); next(); choose(); submit(); submit();
    expect(mocks.captcha).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    finish({});
    await screen.findByRole("status");
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("link", { name: "Change page" }));
    expect(screen.getByLabelText("Full name")).toHaveValue("");
    fillValid(); next(); choose(); submit();
    await screen.findByRole("status");
    expect(mocks.invoke.mock.calls[1][1].body.source_page).toBe("/driving-lessons-saanich");
  });

  it("preserves the default source for existing contact-service callers", async () => {
    await submitContactLead({ firstName: "Alex", lastName: "Example", email: "alex@example.com", message: "Hello" });
    expect(mocks.invoke.mock.calls[0][1].body.source_page).toBe("/contact");
  });
});


describe("consultation email permission", () => {
  it.each([false, true])("persists the explicit email-offers choice: %s", async (accepted) => {
    setup(); fillValid(); next(); choose();
    const checkbox = screen.getByRole("checkbox", { name: /Email me offers/ });
    expect(checkbox).not.toBeChecked();
    if (accepted) fireEvent.click(checkbox);
    submit();
    await screen.findByRole("status");
    expect(mocks.invoke).toHaveBeenCalledWith("submit-lead", expect.objectContaining({ body: expect.objectContaining({
      payload: expect.objectContaining({ marketing_consent: accepted, marketing_email_consent: accepted,
        marketing_email_consent_at: accepted ? expect.any(String) : null,
        marketing_email_consent_address: accepted ? "alex@example.com" : null }),
    }) }));
  });
});
