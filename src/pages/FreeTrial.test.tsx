import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FreeTrial from "./FreeTrial";
import { trialTimeOptions } from "@/data/freeTrialPage";
const mocks = vi.hoisted(() => ({ invoke: vi.fn(), submit: vi.fn(), conversion: vi.fn(), captcha: vi.fn(async () => ({})) }));
vi.mock("@/lib/leadService", async importOriginal => ({ ...await importOriginal<typeof import("@/lib/leadService")>(), submitFreeTrialLead: mocks.submit }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: mocks.conversion }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/components/SiteHeader", () => ({ default: () => <header /> }));
vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(async () => {
  vi.clearAllMocks();
  const real = await vi.importActual<typeof import("@/lib/leadService")>("@/lib/leadService");
  mocks.submit.mockImplementation(real.submitFreeTrialLead);
  mocks.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } });
  const observer = class { observe() {} unobserve() {} disconnect() {} };
  vi.stubGlobal("IntersectionObserver", observer);
  vi.stubGlobal("ResizeObserver", observer);
});
const start = () => render(<MemoryRouter><FreeTrial /></MemoryRouter>);
const fill = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label, { exact: true }), { target: { value } });
const next = () => fireEvent.submit(screen.getByRole("form", { name: "Request a free trial lesson" }));
const contact = () => { fill("Full name", "Test Learner"); fill("Phone number", "+1 (250) 555-0123"); fill("Email address", "learner@example.com"); };
const pickup = () => { fill("Preferred pickup address", "123 Example Street"); fill("City or community", "Langford"); fill("Preferred date", "2030-01-10"); fill("Preferred time", trialTimeOptions[0]); };
const setup = () => { start(); contact(); next(); pickup(); next(); fireEvent.click(screen.getByRole("checkbox", { name: /Contact me to arrange my free trial/ })); };
describe("free trial request", () => {
  it("shows one short step at a time and sends the complete request only on final confirmation", async () => {
    start();
    expect(screen.queryByLabelText("Preferred pickup address")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Pickup & time/ })).toBeDisabled();
    contact(); next();
    expect(screen.queryByLabelText("Full name")).not.toBeInTheDocument();
    expect(mocks.submit).not.toHaveBeenCalled();
    pickup(); next();
    expect(screen.getByText("123 Example Street, Langford")).toBeInTheDocument();
    expect(mocks.captcha).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Add a note for your instructor (optional)"));
    fill("Anything your instructor should know? Optional", "Returning to driving");
    fireEvent.click(screen.getByRole("checkbox", { name: /Contact me to arrange my free trial/ })); next();
    await waitFor(() => expect(within(screen.getByRole("region", { name: "Tell us what works for you" })).getByRole("status")).toHaveTextContent("Your time is not reserved yet"));
    expect(mocks.submit).toHaveBeenCalledWith(expect.objectContaining({fullName:"Test Learner",phone:"+1 (250) 555-0123",email:"learner@example.com",pickupAddress:"123 Example Street",serviceArea:"Langford",preferredDate:"2030-01-10",preferredTime:trialTimeOptions[0],sourcePage:"/free-trial/",intent:"free_assessment_drive",marketingConsent:false,note:expect.stringContaining("Returning to driving")}));
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
    expect(mocks.conversion.mock.calls[0][0]).not.toHaveProperty("email");
  });
  it("retains entered values when going back and editing the review", () => {
    setup(); fireEvent.click(screen.getByRole("button", { name: "Edit contact details" }));
    expect(screen.getByLabelText("Full name")).toHaveValue("Test Learner");
    fill("Full name", "Updated Learner"); next();
    expect(screen.getByLabelText("Preferred pickup address")).toHaveValue("123 Example Street");
    next(); expect(screen.getByText("Updated Learner")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: /Contact me to arrange my free trial/ })).toBeChecked();
    expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("validates only the current step with linked errors and first-invalid focus", () => {
    start(); next(); expect(screen.getAllByRole("alert")).toHaveLength(3);
    expect(screen.getByLabelText("Full name")).toHaveFocus();
    for(const label of ["Full name","Phone number","Email address"]) {
      const input=screen.getByLabelText(label); const message=document.getElementById(input.getAttribute("aria-describedby")!);
      expect(input).toHaveAttribute("aria-invalid","true");expect(input.parentElement).toContainElement(message);
    }
    contact(); next(); next(); expect(screen.getAllByRole("alert")).toHaveLength(4);
    expect(screen.getByLabelText("Preferred pickup address")).toHaveFocus();
    pickup(); fill("Preferred date", "2020-01-01"); next();
    expect(screen.getByRole("alert")).toHaveTextContent("today or a future date");
    fill("Preferred date","2030-01-10");next();next();
    expect(screen.getByRole("alert")).toHaveTextContent("agree to be contacted");
    expect(mocks.captcha).not.toHaveBeenCalled();expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("shows errors on blur and clears them as the input is corrected", () => {
    start();contact();fill("Email address","not-an-email");fireEvent.blur(screen.getByLabelText("Email address"));
    expect(screen.getByLabelText("Email address")).toHaveAccessibleDescription("Enter a valid email address, like name@example.com.");
    fill("Phone number","letters2505550123");next();expect(screen.getAllByRole("alert")).toHaveLength(2);
    fill("Email address","learner@example.com");expect(screen.getByLabelText("Email address")).toHaveAttribute("aria-invalid","false");
    fill("Phone number","+1 (250) 555-0123");expect(screen.queryByRole("alert")).not.toBeInTheDocument();next();
    expect(screen.getByLabelText("Preferred pickup address")).toBeInTheDocument();
  });
  it("keeps the review and lead ID for retry and counts only successful submission", async () => {
    mocks.submit.mockRejectedValueOnce(new Error("offline"));setup();next();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Your details are still here"));
    expect(screen.getByText("123 Example Street, Langford")).toBeInTheDocument();expect(mocks.conversion).not.toHaveBeenCalled();
    const id=mocks.submit.mock.calls[0][0].leadId;next();
    await waitFor(() => expect(within(screen.getByRole("region", { name: "Tell us what works for you" })).getByRole("status")).toBeInTheDocument());
    expect(mocks.submit.mock.calls[1][0].leadId).toBe(id);expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("locks navigation and prevents duplicate requests while saving", async () => {
    let resolve=()=>{};mocks.submit.mockImplementationOnce(()=>new Promise<void>(done=>{resolve=done}));setup();next();next();
    await waitFor(()=>expect(mocks.submit).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button",{name:"Sending your request…"})).toBeDisabled();
    expect(screen.getByRole("button",{name:"Back"})).toBeDisabled();
    expect(screen.getByRole("button",{name:/Your details/})).toBeDisabled();
    resolve();await waitFor(()=>expect(within(screen.getByRole("region", { name: "Tell us what works for you" })).getByRole("status")).toBeInTheDocument());
  });
  it("lets readers browse attributed five-star excerpts without changing form details", () => {
    start();fill("Full name","Test Learner");
    expect(screen.getByRole("link",{name:"Read Carls Jr’s full Google review"})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Next review"}));
    expect(screen.getByRole("link",{name:"Read Yogita Bang’s full Google review"})).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"Previous review"}));
    expect(screen.getByRole("link",{name:"Read Carls Jr’s full Google review"})).toBeInTheDocument();
    expect(screen.getByLabelText("Full name")).toHaveValue("Test Learner");
  });
});


describe("free trial hero callback", () => {
  it("uses two callback steps, preserves details and course choice, and sends the selected course", async () => {
    start();
    fireEvent.click(screen.getByRole("button", { name: "Book My Free Consultation" }));
    let dialog = within(screen.getByRole("dialog"));
    expect(dialog.queryByLabelText("Preferred pickup address")).not.toBeInTheDocument();
    fireEvent.submit(dialog.getByRole("form"));
    expect(dialog.getAllByRole("alert")).toHaveLength(3);
    expect(mocks.submit).not.toHaveBeenCalled();
    for (const [label, value] of [["Full name", "Test Callback"], ["Phone number", "2505550123"], ["Email address", "callback@example.com"]]) {
      fireEvent.change(dialog.getByLabelText(label), { target: { value } });
    }
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Book My Free Consultation" }));
    dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByLabelText("Full name")).toHaveValue("Test Callback");
    expect(dialog.getAllByRole("textbox").map(input => input.getAttribute("name"))).toEqual(["fullName", "email", "phone"]);
    fireEvent.click(dialog.getByRole("button", { name: "Next", exact: true }));
    expect(mocks.captcha).not.toHaveBeenCalled();
    expect(mocks.submit).not.toHaveBeenCalled();
    expect(dialog.queryByRole("textbox")).not.toBeInTheDocument();
    expect(dialog.getAllByRole("radio")).toHaveLength(5);
    fireEvent.submit(dialog.getByRole("form"));
    expect(dialog.getByRole("alert")).toHaveTextContent("Choose a course");
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole("radio", { name: "Single Lesson or Refresher", exact: true }));
    fireEvent.click(dialog.getByRole("button", { name: "Back", exact: true }));
    expect(dialog.getByLabelText("Full name")).toHaveValue("Test Callback");
    fireEvent.click(dialog.getByRole("button", { name: "Next", exact: true }));
    fireEvent.click(dialog.getByRole("button", { name: "Close" }));
    fireEvent.click(screen.getByRole("button", { name: "Book My Free Consultation" }));
    dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByRole("radio", { name: "Single Lesson or Refresher", exact: true })).toBeChecked();
    mocks.submit.mockRejectedValueOnce(new Error("offline"));
    fireEvent.submit(dialog.getByRole("form"));
    await waitFor(() => expect(dialog.getByRole("alert")).toHaveTextContent("couldn’t be sent"));
    const id = mocks.submit.mock.calls[0][0].leadId;
    expect(mocks.conversion).not.toHaveBeenCalled();
    fireEvent.submit(dialog.getByRole("form"));
    await waitFor(() => expect(dialog.getByRole("status")).toHaveTextContent("No lesson time has been reserved"));
    expect(mocks.submit).toHaveBeenLastCalledWith(expect.objectContaining({ fullName: "Test Callback", intent: "lesson_plan_request", sourcePage: "/free-trial/", goal: "Single Lesson or Refresher", note: expect.stringContaining("Course interest: Single Lesson or Refresher."), marketingConsent: false, leadId: id }));
    expect(mocks.submit.mock.calls[1][0]).not.toHaveProperty("pickupAddress");
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
});
