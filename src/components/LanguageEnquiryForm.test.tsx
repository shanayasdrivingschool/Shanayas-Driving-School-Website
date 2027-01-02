import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import LanguageEnquiryForm from "./LanguageEnquiryForm";
import { nativeLanguagePages } from "@/data/nativeLanguagePages";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), captcha: vi.fn(), conversion: vi.fn(), start: vi.fn(), stored: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: mocks.conversion, pushLandingFormStart: mocks.start }));
vi.mock("@/lib/metaLeadTracking", async original => ({ ...await original<typeof import("@/lib/metaLeadTracking")>(), trackStoredMetaLead: mocks.stored }));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks(); sessionStorage.clear();
  mocks.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } });
  mocks.captcha.mockResolvedValue({ provider: "turnstile", token: "test-token", action: "language_support_enquiry" });
});
const fill = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label, { selector: "input:not([type=checkbox]), textarea, select" }), { target: { value } });
const submit = () => fireEvent.submit(screen.getByRole("form", { name: "Language support enquiry" }));
const setup = (language = "العربية") => {
  render(<LanguageEnquiryForm />);
  fill("Preferred language", language); fill("Your name", "علي أحمد"); fill("Phone number", "250-555-0123");
};

describe("language support enquiry", () => {
  it.each(nativeLanguagePages)("localises validation, retry and success for $name and keeps the native page source", async page => {
    render(<LanguageEnquiryForm defaultLanguage={page.native} sourcePage={page.path} copy={page.form} />);
    const form = screen.getByRole("form", { name: page.form.ariaLabel });
    fireEvent.submit(form);
    expect(screen.getByText(page.form.nameError)).toBeInTheDocument();
    expect(screen.getByText(page.form.phoneError)).toBeInTheDocument();
    expect(screen.getByLabelText(page.form.name)).toHaveFocus();
    expect(mocks.captcha).not.toHaveBeenCalled();
    fill(page.form.name, page.native + " Learner");
    fill(`${page.form.area} ${page.form.optional}`, "Victoria");
    fill(page.form.phone, page.locale === "ur" ? "۲۵۰-۵۵۵-۰۱۲۳" : "250-555-0123");
    mocks.invoke.mockResolvedValueOnce({ error: new Error("temporary failure") });
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(page.form.failure));
    expect(screen.getByLabelText(page.form.language)).toHaveValue(page.native);
    fireEvent.submit(form);
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(page.form.bookingNote));
    expect(screen.getByRole("status")).toHaveFocus();
    expect(screen.getByRole("link", { name: "Book a time to call" })).toHaveAttribute("href", expect.stringContaining("/book-callback/?from="));
    expect(mocks.invoke.mock.calls[1][1].body.source_page).toBe(page.path);
    expect(mocks.invoke.mock.calls[1][1].body.phone).toBe("250-555-0123");
    expect(mocks.invoke.mock.calls[1][1].body.payload.goal).toBe(`Language support: ${page.native}`);
    expect(mocks.invoke.mock.calls[1][1].body.payload.ontendo_answers).toEqual([{ question: `${page.form.area} ${page.form.optional}`, answer: "Victoria" }]);
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("prefills a language page without counting a form start and retains its source when the learner edits the language", async () => {
    render(<LanguageEnquiryForm defaultLanguage="Mandarin" sourcePage="/multilingual-driving-lessons/mandarin/" />);
    expect(screen.getByLabelText("Preferred language")).toHaveValue("Mandarin");
    expect(mocks.start).not.toHaveBeenCalled();
    fill("Preferred language", "Cantonese");
    fill("Your name", "Test Learner"); fill("Phone number", "250-555-0123"); submit();
    await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(mocks.invoke.mock.calls[0][1].body.source_page).toBe("/multilingual-driving-lessons/mandarin/");
    expect(mocks.invoke.mock.calls[0][1].body.payload.goal).toBe("Language support: Cantonese");
    expect(mocks.invoke.mock.calls[0][1].body.payload.attribution.landing_page_id).toBe("multilingual-driving-lessons-mandarin");
    expect(mocks.start).toHaveBeenCalledTimes(1);
  });
  it("uses the selected hero language, lets the learner change it, and submits the current choice", async () => {
    function ConnectedForm() {
      const [language, setLanguage] = useState("Hindi");
      return <><button onClick={() => setLanguage("Punjabi")}>Choose Punjabi</button><LanguageEnquiryForm language={language} onLanguageChange={setLanguage} /></>;
    }
    render(<ConnectedForm />);
    expect(screen.getByLabelText("Preferred language")).toHaveValue("Hindi");
    fill("Your name", "Test Learner"); fill("Phone number", "250-555-0123");
    fireEvent.click(screen.getByRole("button", { name: "Choose Punjabi" }));
    expect(screen.getByLabelText("Preferred language")).toHaveValue("Punjabi");
    expect(screen.getByLabelText("Your name")).toHaveValue("Test Learner");
    fill("Preferred language", "اردو"); submit();
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    expect(mocks.invoke.mock.calls[0][1].body.payload.goal).toBe("Language support: اردو");
  });
  it("opens optional fields and focuses an invalid email even after the learner collapses them", () => {
    setup("English");
    const disclosure = screen.getByText("Add email or learning preferences (optional)").closest("details")!;
    disclosure.open = true;
    fill(/Email/, "invalid-email"); disclosure.open = false; submit();
    expect(disclosure.open).toBe(true);
    expect(screen.getByRole("textbox", { name: /Email/ })).toHaveFocus();
    expect(mocks.invoke).not.toHaveBeenCalled();
  });

  it("validates required fields before CAPTCHA or storage and focuses the first error", () => {
    render(<LanguageEnquiryForm />); submit();
    expect(screen.getByLabelText("Preferred language")).toHaveFocus();
    expect(screen.getAllByRole("alert")).toHaveLength(3);
    expect(mocks.captcha).not.toHaveBeenCalled(); expect(mocks.invoke).not.toHaveBeenCalled();
  });
  it("accepts an unlisted language in its own script and preserves it, attribution and consent in the CRM payload", async () => {
    sessionStorage.setItem("shanayas_lead_attribution", JSON.stringify({ utm_source: "language-campaign", utm_campaign: "welcome" }));
    setup(); fill(/City or neighbourhood/, "Langford"); fill(/What would help/, "Explain English driving terms"); submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("not a confirmed lesson booking"));
    expect(screen.getByRole("status")).toHaveFocus();
    expect(mocks.invoke).toHaveBeenCalledWith("submit-lead", { body: expect.objectContaining({
      lead_type: "student_assessment", full_name: "علي أحمد", phone: "250-555-0123", source_page: "/multilingual-driving-lessons/",
      captcha_token: "test-token", captcha_action: "language_support_enquiry",
      payload: expect.objectContaining({ request_type: "lesson_plan_request", goal: "Language support: العربية", note: expect.stringContaining("Preferred language: العربية"), service_area: "Langford", email_provided: false, marketing_consent: false, consent_timestamp: expect.any(String), client_lead_id: expect.any(String), attribution: expect.objectContaining({ landing_page_id: "multilingual-driving-lessons", utm_source: "language-campaign" }) }),
    }) });
    expect(mocks.conversion).toHaveBeenCalledTimes(1); expect(mocks.stored).toHaveBeenCalledTimes(1); expect(mocks.start).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(mocks.conversion.mock.calls)).not.toContain("علي");
  });
  it("blocks concurrent submissions and waits for storage before counting a conversion", async () => {
    let resolve!: (value: { error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } }) => void;
    mocks.invoke.mockReturnValue(new Promise(done => { resolve = done; }));
    setup("Punjabi"); submit(); submit();
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    expect(mocks.conversion).not.toHaveBeenCalled(); expect(screen.getByRole("button", { name: /Sending/ })).toBeDisabled();
    resolve({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } }); await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("preserves inputs and lead identity for retry after failure", async () => {
    mocks.invoke.mockResolvedValueOnce({ error: new Error("temporary failure") });
    setup("Hindi"); fill(/Email/, "learner@example.com"); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("couldn’t be sent"));
    expect(screen.getByLabelText("Preferred language")).toHaveValue("Hindi"); expect(screen.getByRole("textbox", { name: /Email/ })).toHaveValue("learner@example.com");
    expect(mocks.conversion).not.toHaveBeenCalled();
    const id = mocks.invoke.mock.calls[0][1].body.payload.client_lead_id;
    submit(); await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(mocks.invoke.mock.calls[1][1].body.payload.client_lead_id).toBe(id); expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("does not store or count a lead when CAPTCHA fails", async () => {
    mocks.captcha.mockRejectedValueOnce(new Error("captcha unavailable")); setup(); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("couldn’t be sent"));
    expect(mocks.invoke).not.toHaveBeenCalled(); expect(mocks.conversion).not.toHaveBeenCalled();
  });
});
