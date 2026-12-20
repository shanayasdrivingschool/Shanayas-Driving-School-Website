import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import LanguageEnquiryForm from "./LanguageEnquiryForm";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), captcha: vi.fn(), conversion: vi.fn(), start: vi.fn(), stored: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: mocks.conversion, pushLandingFormStart: mocks.start }));
vi.mock("@/lib/metaLeadTracking", async original => ({ ...await original<typeof import("@/lib/metaLeadTracking")>(), trackStoredMetaLead: mocks.stored }));
afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks(); sessionStorage.clear();
  mocks.invoke.mockResolvedValue({ error: null });
  mocks.captcha.mockResolvedValue({ provider: "turnstile", token: "test-token", action: "language_support_enquiry" });
});
const fill = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => fireEvent.submit(screen.getByRole("form", { name: "Language support enquiry" }));
const setup = (language = "العربية") => {
  render(<LanguageEnquiryForm />);
  fill("Preferred language", language); fill("Your name", "علي أحمد"); fill("Phone number", "250-555-0123");
};

describe("language support enquiry", () => {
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
    expect(screen.getByLabelText(/Email/)).toHaveFocus();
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
    let resolve!: (value: { error: null }) => void;
    mocks.invoke.mockReturnValue(new Promise(done => { resolve = done; }));
    setup("Punjabi"); submit(); submit();
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1));
    expect(mocks.conversion).not.toHaveBeenCalled(); expect(screen.getByRole("button", { name: /Sending/ })).toBeDisabled();
    resolve({ error: null }); await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("preserves inputs and lead identity for retry after failure", async () => {
    mocks.invoke.mockResolvedValueOnce({ error: new Error("temporary failure") });
    setup("Hindi"); fill(/Email/, "learner@example.com"); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("couldn’t be sent"));
    expect(screen.getByLabelText("Preferred language")).toHaveValue("Hindi"); expect(screen.getByLabelText(/Email/)).toHaveValue("learner@example.com");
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
