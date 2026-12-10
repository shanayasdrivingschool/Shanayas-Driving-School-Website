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
  mocks.invoke.mockResolvedValue({ error: null });
  mocks.captcha.mockResolvedValue({ provider: "turnstile", token: "test-token", action: "contact_form_submit" });
});
const setup = () => render(<MemoryRouter initialEntries={["/driving-lessons-colwood?utm_source=test"]}><ContactForm /><Link to="/driving-lessons-saanich">Change page</Link></MemoryRouter>);
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const fillValid = () => {
  fill("Name", " Alex Example ");
  fill("Email address", "alex@example.com"); fill("Message (optional)", " Lessons in Colwood, please. ");
};
const submit = () => fireEvent.submit(screen.getByRole("form", { name: "Contact our team" }));

describe("shared contact form", () => {
  it("accepts a name and email without requiring phone or message", async () => {
    setup(); fill("Name", "Alex"); fill("Email address", "alex@example.com"); submit();
    await screen.findByRole("status");
    expect(mocks.invoke.mock.calls[0][1].body).toEqual(expect.objectContaining({ full_name: "Alex", phone: undefined, payload: expect.objectContaining({ message: "" }) }));
  });

  it("validates before captcha, focuses a linked summary and explains each invalid field", () => {
    setup();
    fill("Name", "   "); fill("Phone (optional)", "123");
    submit();
    expect(screen.getByRole("alert")).toHaveFocus();
    expect(screen.getByLabelText("Name")).toHaveAttribute("aria-invalid", "true");
    fireEvent.click(screen.getByRole("link", { name: "Enter a valid phone number, or leave this blank." }));
    expect(screen.getByLabelText("Phone (optional)")).toHaveFocus();
    expect(mocks.captcha).not.toHaveBeenCalled();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("stores the originating page, captcha and trimmed details, allowing an omitted phone", async () => {
    setup(); fillValid(); submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveFocus());
    expect(screen.getByRole("status")).toHaveTextContent("does not confirm a lesson booking");
    expect(mocks.invoke).toHaveBeenCalledWith("submit-lead", { body: expect.objectContaining({
      lead_type: "contact", full_name: "Alex Example", email: "alex@example.com", phone: undefined,
      source_page: "/driving-lessons-colwood", captcha_provider: "turnstile", captcha_token: "test-token",
      payload: expect.objectContaining({ message: "Lessons in Colwood, please.", client_lead_id: expect.any(String) }),
    }) });
    expect(mocks.stored).toHaveBeenCalledTimes(1);
  });

  it("keeps values on failure and retries with the same lead identity", async () => {
    mocks.invoke.mockResolvedValueOnce({ error: new Error("offline") });
    setup(); fillValid(); fill("Phone (optional)", "250-555-0123"); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("could not be sent"));
    expect(screen.getByLabelText("Name")).toHaveValue(" Alex Example ");
    expect(mocks.stored).not.toHaveBeenCalled();
    const first = mocks.invoke.mock.calls[0][1].body;
    submit();
    await screen.findByRole("status");
    const retry = mocks.invoke.mock.calls[1][1].body;
    expect(retry.payload.client_lead_id).toBe(first.payload.client_lead_id);
    expect(retry.phone).toBe("250-555-0123");
    expect(mocks.stored).toHaveBeenCalledTimes(1);
  });

  it("prevents repeat submissions while verification is pending and clears success on navigation", async () => {
    let finish!: (value: object) => void;
    mocks.captcha.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
    setup(); fillValid(); submit(); submit();
    expect(mocks.captcha).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Sending…" })).toBeDisabled();
    finish({});
    await screen.findByRole("status");
    expect(mocks.invoke).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("link", { name: "Change page" }));
    expect(screen.getByLabelText("Name")).toHaveValue("");
    fillValid(); submit();
    await screen.findByRole("status");
    expect(mocks.invoke.mock.calls[1][1].body.source_page).toBe("/driving-lessons-saanich");
  });

  it("preserves the default source for existing contact-service callers", async () => {
    await submitContactLead({ firstName: "Alex", lastName: "Example", email: "alex@example.com", message: "Hello" });
    expect(mocks.invoke.mock.calls[0][1].body.source_page).toBe("/contact");
  });
});
