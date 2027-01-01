import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { featuredGoogleReviews } from "@/data/googleReviews";
import { paidLandingVariants, getPaidLandingVariantUrl } from "@/data/paidLandingVariants";
import PaidLandingPage from "./PaidLandingPage";
import { paidLandingPages } from "@/data/paidLandingPages";
import { submitFreeTrialLead } from "@/lib/leadService";
import { getCaptchaVerification } from "@/lib/captcha";

const backend = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: backend.invoke } } }));
vi.mock("@/lib/leadService", async importOriginal => { const real = await importOriginal<typeof import("@/lib/leadService")>(); return { ...real, submitFreeTrialLead: vi.fn(real.submitFreeTrialLead) }; });
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: vi.fn() }));

const renderPage = (pageId: "road-test" | "beginner" = "beginner") => render(
  <MemoryRouter initialEntries={[paidLandingPages.find((page) => page.id === pageId)!.path]}>
    <PaidLandingPage pageId={pageId} />
  </MemoryRouter>,
);
const openForm = () => fireEvent.click(screen.getAllByRole("button", { name: "Book My Free Consultation" })[0]);
const fillContacts = () => {
  fireEvent.focus(within(screen.getByRole("dialog")).getByLabelText(/Full name/));
  fireEvent.change(within(screen.getByRole("dialog")).getByLabelText(/Full name/), { target: { value: "Test Learner" } });
  fireEvent.change(within(screen.getByRole("dialog")).getByLabelText(/Phone number/), { target: { value: "2505550123" } });
  fireEvent.change(within(screen.getByRole("dialog")).getByLabelText(/Email address/), { target: { value: "learner@example.com" } });
};
const fillForm = (course = "Road Test Package") => {
  fillContacts();
  const dialog = within(screen.getByRole("dialog"));
  fireEvent.click(dialog.getByRole("button", { name: "Next" }));
  fireEvent.click(dialog.getByRole("radio", { name: course }));
};
const conversions = () => window.dataLayer.filter((event: { event?: string }) => event.event === "lead_submit");

beforeEach(async () => {
  vi.resetAllMocks();
  // jsdom has no layout observers; carousel gestures are checked in a real browser.
  const observer = class { observe() {} unobserve() {} disconnect() {} };
  vi.stubGlobal("IntersectionObserver", observer);
  vi.stubGlobal("ResizeObserver", observer);
  window.sessionStorage.clear();
  window.dataLayer = [];
  delete window.sdsConfirmedLeadEvents;
  window.history.replaceState({}, "", "/?gclid=test-click&utm_campaign=test-campaign&adgroup=road-test");
  vi.mocked(getCaptchaVerification).mockResolvedValue({ provider: null, token: null, action: null });
  const real = await vi.importActual<typeof import("@/lib/leadService")>("@/lib/leadService");
  vi.mocked(submitFreeTrialLead).mockImplementation(real.submitFreeTrialLead);
  backend.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } });
  Element.prototype.scrollIntoView = vi.fn();
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("paid landing callbacks", () => {
  it.each(paidLandingPages)("keeps the landing-page structure and intent-specific pricing on $id", (config) => {
    const view = render(<MemoryRouter initialEntries={[config.path]}><PaidLandingPage pageId={config.id} /></MemoryRouter>);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(config.hero.h1);
    if (config.id === "road-test") {
      expect(screen.getByRole("region", { name: "Choose road-test support" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Check car availability" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Request a mock test" })).toBeInTheDocument();
      expect(conversions()).toHaveLength(0);
      return; // Road-test contact choices and submission cases have dedicated integration coverage.
    }
    expect(view.container.querySelectorAll("main > section")).toHaveLength(8);
    expect(view.container.querySelector("footer")).toBeTruthy();
    expect(view.container.querySelectorAll("#learner-review-slides figure")).toHaveLength(featuredGoogleReviews.length);
    const sections = view.container.querySelectorAll("main > section");
    expect(sections[1]).toHaveAttribute("aria-labelledby", "pricing-heading");
    expect(sections[2]).toHaveAttribute("aria-labelledby", "reviews-heading");
    if (!config.supportProgramme) expect(within(sections[0] as HTMLElement).getByLabelText("Standard lesson rates")).toHaveTextContent("$89 CAD");
    expect(screen.getByRole("button", { name: "Next reviews" })).toBeInTheDocument();
    expect(screen.queryByRole("form", { name: "Request a callback" })).not.toBeInTheDocument();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Contact our team" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: config.pricingHeading })).toBeInTheDocument();
    expect(view.container.querySelectorAll("#pricing-heading")).toHaveLength(1);
    openForm();
    const dialog = screen.getByRole("dialog", { name: "Book My Free Consultation" });
    expect(dialog.querySelectorAll("input[required]")).toHaveLength(3);
    expect(within(dialog).queryByLabelText(/Notes/)).not.toBeInTheDocument();
    expect(within(dialog).getAllByRole("textbox").map(input => input.getAttribute("name"))).toEqual(["fullName", "email", "phone"]);
    expect(within(dialog).queryByRole("radio")).not.toBeInTheDocument();
    fillContacts();
    fireEvent.click(within(dialog).getByRole("button", { name: "Next" }));
    expect(within(dialog).getAllByRole("radio").map(input => input.getAttribute("value"))).toEqual(["Mock Road Test", "Road Test Package", "Beginners Driving Package", "Single Lesson or Refresher", "Just Searching Now"]);
    expect(within(dialog).getAllByRole("radio")[0]).toHaveFocus();
    expect(within(dialog).queryByRole("textbox")).not.toBeInTheDocument();
    expect(getCaptchaVerification).not.toHaveBeenCalled();
    expect(submitFreeTrialLead).not.toHaveBeenCalled();
    expect(screen.queryByLabelText(/Preferred callback time/)).not.toBeInTheDocument();
  });

  it("carries the selected confidence package into the callback and stored enquiry", async () => {
    render(<MemoryRouter initialEntries={["/lp/road-test-confidence"]}><PaidLandingPage pageId="road-test-confidence" /></MemoryRouter>);
    expect(document.querySelector("#confidence-packages")).toHaveTextContent("$1,999");
    fireEvent.click(screen.getByRole("button", { name: "Book My Free Consultation about Road Test Confidence Plus" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Package interest: Road Test Confidence Plus")).toBeInTheDocument();
    fillForm();
    fireEvent.submit(within(dialog).getByRole("form"));
    await waitFor(() => expect(submitFreeTrialLead).toHaveBeenCalledTimes(1));
    expect(submitFreeTrialLead).toHaveBeenCalledWith(expect.objectContaining({
      goal: "Road Test Package",
      note: "Free callback requested. Programme: Road Test Confidence. Package interest: Road Test Confidence Plus. Course interest: Road Test Package.",
      attribution: expect.objectContaining({ landingPageId: "road-test-confidence" }),
    }));
    await waitFor(() => expect(within(dialog).getByRole("status")).toHaveTextContent("You’ll receive a call shortly"));
  });

  it("separates dialog opens from the first field edit and deduplicates engagement", async () => {
    renderPage();
    openForm();
    const events = (name: string) => window.dataLayer.filter((event: { event?: string }) => event.event === name);
    fireEvent.focus(within(screen.getByRole("dialog")).getByLabelText(/Full name/));
    expect(events("callback_open")).toHaveLength(1);
    expect(events("form_start")).toHaveLength(0);
    fireEvent.change(within(screen.getByRole("dialog")).getByLabelText(/Full name/), { target: { value: "Learner" } });
    fireEvent.change(within(screen.getByRole("dialog")).getByLabelText(/Phone number/), { target: { value: "2505550123" } });
    expect(events("form_start")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    openForm();
    expect(events("callback_open")).toHaveLength(2);
    expect(events("form_start")).toHaveLength(1);
    expect(conversions()).toHaveLength(0);
  });

  it.each(paidLandingPages.filter((page) => !page.supportProgramme && page.id !== "road-test"))("links $id course cards to their booking pages without opening a callback", (config) => {
    render(<MemoryRouter initialEntries={[config.path]}><PaidLandingPage pageId={config.id} /></MemoryRouter>);
    const links = screen.getAllByRole("link", { name: "Book Your Course Now" });
    expect(links).toHaveLength(config.products.length);
    links.forEach((link, index) => expect(link).toHaveAttribute("href", `/courses/${config.products[index].id}${config.id === "victoria" ? "?location=victoria" : ""}#product-location`));
    fireEvent.click(links[0]);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(window.dataLayer.filter((event: { event?: string }) => event.event === "callback_open")).toHaveLength(0);
    expect(window.dataLayer.find((event: { cta_name?: string }) => event.cta_name === "Book Your Course Now")).toMatchObject({ cta_location: `product-${config.products[0].id}` });
    expect(submitFreeTrialLead).not.toHaveBeenCalled();
    expect(conversions()).toHaveLength(0);
  });

  it("stores email, selected course and attribution, and counts only a stored lead", async () => {
    let resolveLead!: (response: unknown) => void;
    backend.invoke.mockReturnValue(new Promise((resolve) => { resolveLead = resolve; }));
    renderPage();
    openForm();
    fillForm();
    const form = screen.getByRole("form", { name: "Request a callback" });
    fireEvent.submit(form);
    fireEvent.submit(form);
    await waitFor(() => expect(submitFreeTrialLead).toHaveBeenCalledTimes(1));
    expect(conversions()).toHaveLength(0);
    expect(submitFreeTrialLead).toHaveBeenCalledWith(expect.objectContaining({
      fullName: "Test Learner", phone: "2505550123", email: "learner@example.com", goal: "Road Test Package", intent: "lesson_plan_request",
      note: "Free callback requested. Course interest: Road Test Package.",
      marketingConsent: false,
      attribution: expect.objectContaining({ gclid: "test-click", utmCampaign: "test-campaign", adGroup: "road-test", landingPageId: "beginner" }),
    }));
    await act(async () => resolveLead({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } }));
    expect(within(screen.getByRole("dialog")).getByRole("status")).toHaveTextContent("You’ll receive a call shortly");
    expect(conversions()).toHaveLength(1);
    expect(window.dataLayer.filter((event: { event?: string }) => event.event === "form_start")).toHaveLength(1);
    expect(screen.queryByRole("form", { name: "Request a callback" })).not.toBeInTheDocument();
    expect(within(within(screen.getByRole("dialog")).getByRole("status")).getByRole("link", { name: /Call/ })).toHaveAttribute("href", "tel:+12505423673");
    expect(conversions()[0]).toMatchObject({ lead_email_provided: true });
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    openForm();
    expect(within(screen.getByRole("dialog")).getByRole("status")).toHaveTextContent("You’ll receive a call shortly");
    expect(screen.queryByRole("form", { name: "Request a callback" })).not.toBeInTheDocument();
  });

  it("retains form progress on CTA clicks and failed requests, and reuses the lead ID on retry", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(submitFreeTrialLead).mockRejectedValueOnce(new Error("offline"));
    renderPage();
    openForm();
    fillForm();
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    openForm();
    const reopened = within(screen.getByRole("dialog"));
    expect(reopened.getByRole("radio", { name: "Road Test Package" })).toBeChecked();
    fireEvent.click(reopened.getByRole("button", { name: "Back" }));
    expect(reopened.getByLabelText(/Full name/)).toHaveValue("Test Learner");
    expect(reopened.getByLabelText(/Email address/)).toHaveValue("learner@example.com");
    fireEvent.click(reopened.getByRole("button", { name: "Next" }));
    fireEvent.submit(screen.getByRole("form", { name: "Request a callback" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("We could not send your request");
    expect(conversions()).toHaveLength(0);
    expect(within(screen.getByRole("dialog")).getByRole("radio", { name: "Road Test Package" })).toBeChecked();
    const firstId = vi.mocked(submitFreeTrialLead).mock.calls[0][0].leadId;
    fireEvent.submit(screen.getByRole("form", { name: "Request a callback" }));
    await within(screen.getByRole("dialog")).findByRole("status");
    expect(vi.mocked(submitFreeTrialLead).mock.calls[1][0].leadId).toBe(firstId);
    expect(conversions()).toHaveLength(1);
  });

  it("validates both steps before captcha and does not count captcha failures as conversions", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    renderPage(); openForm();
    const dialog = within(screen.getByRole("dialog"));
    const submit = () => fireEvent.submit(dialog.getByRole("form"));
    submit();
    expect(dialog.getByRole("alert")).toHaveTextContent("Please enter your full name");
    fillContacts();
    fireEvent.change(dialog.getByLabelText(/Email address/), { target: { value: "invalid" } });
    submit(); expect(dialog.getByRole("alert")).toHaveTextContent("valid email address");
    fireEvent.change(dialog.getByLabelText(/Email address/), { target: { value: "learner@example.com" } });
    submit();
    expect(getCaptchaVerification).not.toHaveBeenCalled();
    submit(); expect(dialog.getByRole("alert")).toHaveTextContent("Choose a course");
    expect(getCaptchaVerification).not.toHaveBeenCalled();
    expect(submitFreeTrialLead).not.toHaveBeenCalled();
    fireEvent.click(dialog.getByRole("radio", { name: "Mock Road Test" }));
    vi.mocked(getCaptchaVerification).mockRejectedValueOnce(new Error("captcha unavailable"));
    submit();
    await waitFor(() => expect(dialog.getByRole("alert")).toHaveTextContent("We could not send"));
    expect(submitFreeTrialLead).not.toHaveBeenCalled();
    expect(conversions()).toHaveLength(0);
  });

  it("accepts Just Searching Now as a course choice", async () => {
    renderPage(); openForm(); fillForm("Just Searching Now");
    fireEvent.submit(screen.getByRole("form", { name: "Request a callback" }));
    await within(screen.getByRole("dialog")).findByRole("status");
    expect(submitFreeTrialLead).toHaveBeenCalledWith(expect.objectContaining({
      email: "learner@example.com", goal: "Just Searching Now", note: "Free callback requested. Course interest: Just Searching Now.",
    }));
  });

  it("shows the correct road-test options and tracks calls separately", () => {
    renderPage("road-test");
    fireEvent.change(screen.getByLabelText("Your lesson or pickup area"), { target: { value: "victoria" } });
    const choices = within(screen.getByRole("region", { name: "Choose road-test support" }));
    expect(choices.getByText("CA$250 + GST")).toBeInTheDocument();
    expect(choices.getByText("60 minutes: CA$120 + GST")).toBeInTheDocument();
    expect(choices.getByText("90 minutes: CA$99 + GST")).toBeInTheDocument();
    expect(choices.getByText("90 minutes: CA$133.50 + GST")).toBeInTheDocument();
    const callLink = screen.getAllByRole("link", { name: /Call \(250\)/ })[0];
    callLink.addEventListener("click", event => event.preventDefault());
    fireEvent.click(callLink);
    expect(window.dataLayer.filter((event: { event?: string }) => event.event === "click_to_call")).toHaveLength(1);
    expect(conversions()).toHaveLength(0);
  });
});


describe("playbook variant enquiries", () => {
  it.each(paidLandingVariants)("renders the $id audience with the compact lead form", (variant) => {
    const view = render(<MemoryRouter initialEntries={[getPaidLandingVariantUrl(variant)]}><PaidLandingPage pageId={variant.pageId} /></MemoryRouter>);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(variant.heading);
    if (variant.pageId !== "road-test") expect(screen.getByRole("heading", { name: variant.choicesHeading })).toBeInTheDocument();
    expect(screen.getByRole("form", { name: "Contact our team" })).toBeInTheDocument();
    if (variant.pageId === "road-test") {
      expect(screen.getByRole("region", { name: "Choose road-test support" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Check car availability" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Request a mock test" })).toBeInTheDocument();
      expect(conversions()).toHaveLength(0);
      return; // Road-test contact choices and submission cases have dedicated integration coverage.
    }
    expect(view.container.querySelectorAll("main > section")).toHaveLength(8);
    expect(screen.queryByRole("form", { name: "Request a callback" })).not.toBeInTheDocument();
    expect(view.container.querySelectorAll("main > section")[1]).toHaveAttribute("aria-labelledby", "pricing-heading");
    expect(screen.getByRole("button", { name: "Next reviews" })).toBeInTheDocument();
    expect(window.dataLayer.find((event: { event?: string }) => event.event === "landing_view")).toMatchObject({ landing_variant: variant.id });
  });

  it("preserves variant, chosen lesson, contact details and ad attribution through submission", async () => {
    const variant = paidLandingVariants.find((v) => v.id === "specific-skills")!;
    render(<MemoryRouter initialEntries={[getPaidLandingVariantUrl(variant)]}><PaidLandingPage pageId={variant.pageId} /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: "Book My Free Consultation about Lane changes and merging" }));
    expect(screen.getByText("Lesson interest: Lane changes and merging")).toBeInTheDocument();
    fillForm();
    fireEvent.submit(screen.getByRole("form", { name: "Request a callback" }));
    await waitFor(() => expect(submitFreeTrialLead).toHaveBeenCalledTimes(1));
    expect(submitFreeTrialLead).toHaveBeenCalledWith(expect.objectContaining({
      note: "Free callback requested. Landing variant: specific-skills (Specific Driving Training). Lesson interest: Lane changes and merging. Course interest: Road Test Package.",
      attribution: expect.objectContaining({ gclid: "test-click", utmCampaign: "test-campaign" }),
    }));
    await within(screen.getByRole("dialog")).findByRole("status");
    expect(conversions()).toHaveLength(1);
    expect(conversions()[0]).toMatchObject({ landing_variant: "specific-skills", landing_page_id: "icbc" });
    expect(window.dataLayer.find((event: { event?: string }) => event.event === "form_start")).toMatchObject({ landing_variant: "specific-skills" });
  });
});


describe("conversion coverage for every paid landing page", () => {
  it.each(paidLandingPages)("$path: embedded and popup use confirmed IDs with independent new enquiries", async config => {
    render(<MemoryRouter initialEntries={[config.path]}><PaidLandingPage pageId={config.id} /></MemoryRouter>);
    if (config.id === "road-test") {
      const embedded = within(screen.getByRole("form", { name: "Contact our team" }));
      fireEvent.change(embedded.getByLabelText("Requested service"), { target: { value: "mock-test-evaluation" } });
      fireEvent.change(embedded.getByLabelText("Full name"), { target: { value: "Tracking QA" } });
      fireEvent.change(embedded.getByLabelText("Phone number (required)"), { target: { value: "2505550123" } });
      fireEvent.click(embedded.getByRole("button", { name: "Next" }));
      expect(conversions()).toHaveLength(0);
      const form = screen.getByRole("form", { name: "Contact our team" });
      fireEvent.submit(form); fireEvent.submit(form);
      await waitFor(() => expect(conversions()).toHaveLength(1));
      expect(backend.invoke).toHaveBeenCalledTimes(1);
      expect(conversions()[0]).toMatchObject({ form_location: "embedded", landing_page_id: config.id });
      backend.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000002" } });
      fireEvent.click(screen.getByRole("button", { name: "Check car availability" }));
      const popup = within(screen.getByRole("dialog"));
      fireEvent.change(popup.getByLabelText("Full name"), { target: { value: "Tracking QA" } });
      fireEvent.click(popup.getByRole("radio", { name: "Email" }));
      fireEvent.change(popup.getByLabelText("Email address (required)"), { target: { value: "qa@example.com" } });
      fireEvent.click(popup.getByRole("button", { name: "Next" }));
      expect(conversions()).toHaveLength(1);
      fireEvent.submit(popup.getByRole("form")); fireEvent.submit(popup.getByRole("form"));
      await waitFor(() => expect(conversions()).toHaveLength(2));
      expect(backend.invoke).toHaveBeenCalledTimes(2);
      expect(conversions()[1]).toMatchObject({ form_location: "popup", landing_page_id: config.id });
      fireEvent.click(screen.getByRole("button", { name: "Close" }));
      fireEvent.click(screen.getByRole("button", { name: "Check car availability" }));
      expect(conversions()).toHaveLength(2);
      return;
    }
    const embedded = within(screen.getByRole("form", { name: "Contact our team" }));
    for (const [label, value] of [["Full name", "Tracking QA"], ["Email address", "qa@example.com"], ["Phone number", "2505550123"]]) fireEvent.change(embedded.getByLabelText(label), { target: { value } });
    fireEvent.click(embedded.getByRole("button", { name: "Next" }));
    expect(conversions()).toHaveLength(0);
    fireEvent.click(embedded.getByRole("radio", { name: "Just Searching Now" }));
    const form = screen.getByRole("form", { name: "Contact our team" });
    fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(conversions()).toHaveLength(1));
    expect(backend.invoke).toHaveBeenCalledTimes(1);
    expect(conversions()[0]).toMatchObject({ form_location: "embedded", landing_page_id: config.id, lead_id: "00000000-0000-4000-8000-000000000001" });
    backend.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000002" } });
    openForm(); fillForm("Just Searching Now");
    expect(conversions()).toHaveLength(1);
    const popup = screen.getByRole("form", { name: "Request a callback" });
    fireEvent.submit(popup); fireEvent.submit(popup);
    await within(screen.getByRole("dialog")).findByRole("status");
    expect(backend.invoke).toHaveBeenCalledTimes(2);
    expect(conversions()).toHaveLength(2);
    expect(conversions()[1]).toMatchObject({ form_location: "popup", landing_page_id: config.id, lead_id: "00000000-0000-4000-8000-000000000002" });
    fireEvent.click(screen.getByRole("button", { name: "Close" })); openForm();
    expect(conversions()).toHaveLength(2);
  });
});
