import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { courseCatalog } from "@/data/courseCatalog";
import { buildOntendoLead } from "../../supabase/functions/_shared/ontendo";
import { buildCartItems } from "@/lib/cart";
import { roadTestServices } from "@/lib/roadTestBooking";
import CourseProductPage from "./CourseProductPage";
import PaidLandingPage from "./PaidLandingPage";

const mocks = vi.hoisted(() => ({ invoke: vi.fn(), addCourse: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: vi.fn(async () => ({ provider: null, token: null, action: null })) }));
vi.mock("@/hooks/usePublicCourses", () => ({ usePublicCourses: () => ({ data: courseCatalog }) }));
vi.mock("@/components/cart/CartProvider", () => ({ useCart: () => ({ addCourse: mocks.addCourse, itemCount: 0, entries: [], replaceItem: vi.fn() }) }));
vi.mock("@/components/SiteFooter", () => ({ default: () => null }));
const events = () => window.dataLayer.filter((e: { event?: string }) => e.event === "lead_submit");
const Back = () => { const navigate = useNavigate(); return <button onClick={() => navigate(-1)}>Browser back</button>; };
const coursePage = (id: string, search = "") => render(<MemoryRouter initialEntries={[`/courses/${id}${search}`]}><Back /><Routes><Route path="/courses/:slug" element={<CourseProductPage />} /></Routes></MemoryRouter>);
const landing = () => render(<MemoryRouter initialEntries={["/lp/icbc-road-test-preparation/"]}><PaidLandingPage pageId="road-test" /></MemoryRouter>);
beforeEach(() => {
  vi.clearAllMocks(); sessionStorage.clear(); window.dataLayer = []; delete window.sdsConfirmedLeadEvents;
  window.history.replaceState({}, "", "/?gclid=qa-gclid&gbraid=qa-gbraid&wbraid=qa-wbraid&utm_campaign=qa");
  const observer = class { observe() {} unobserve() {} disconnect() {} };
  vi.stubGlobal("IntersectionObserver", observer); vi.stubGlobal("ResizeObserver", observer);
  Element.prototype.scrollIntoView = vi.fn();
  mocks.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000071" } });
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

describe("road-test enquiry flow", () => {
  it.each(roadTestServices)("preselects $name and sends a phone-only enquiry once after storage", async service => {
    let complete!: (value: unknown) => void;
    mocks.invoke.mockReturnValue(new Promise(resolve => { complete = resolve; }));
    landing(); fireEvent.click(screen.getByRole("button", { name: service.action }));
    const dialog = within(screen.getByRole("dialog"));
    expect(dialog.getByLabelText("Requested service")).toHaveValue(service.id);
    fireEvent.change(dialog.getByLabelText("Full name"), { target: { value: "Test Learner" } });
    fireEvent.change(dialog.getByLabelText("Phone number (required)"), { target: { value: "2505550123" } });
    expect(dialog.queryByLabelText(/Email address/)).not.toBeInTheDocument();
    fireEvent.click(dialog.getByRole("button", { name: "Next" }));
    expect(mocks.invoke).not.toHaveBeenCalled(); expect(events()).toHaveLength(0);
    fireEvent.change(dialog.getByLabelText("Preferred area (optional)"), { target: { value: "saanich" } });
    const form = dialog.getByRole("form"); fireEvent.submit(form); fireEvent.submit(form);
    await waitFor(() => expect(mocks.invoke).toHaveBeenCalledTimes(1)); expect(events()).toHaveLength(0);
    const body = mocks.invoke.mock.calls[0][1].body;
    expect(body.email).toBeUndefined();
    expect(body.payload).toMatchObject({ requested_service: service.id, preferred_contact_method: "phone", service_area: "saanich", attribution: { gclid: "qa-gclid", gbraid: "qa-gbraid", wbraid: "qa-wbraid", utm_campaign: "qa" } });
    const crm = buildOntendoLead(body);
    expect(crm).toMatchObject({ phone: "+12505550123", service: service.name }); expect(crm).not.toHaveProperty("email");
    expect(crm.answers).toContainEqual({ question: "Preferred area", answer: "Saanich" });
    await act(async () => complete({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000071" } }));
    expect(events()).toHaveLength(1); expect(JSON.stringify(events())).not.toMatch(/Test Learner|250555|qa-gclid/);
    fireEvent.click(screen.getByRole("button", { name: "Close" })); fireEvent.click(screen.getByRole("button", { name: service.action }));
    expect(within(screen.getByRole("dialog")).getByRole("status")).toHaveTextContent("No lesson, vehicle or ICBC test appointment"); expect(events()).toHaveLength(1);
  });
  it("accepts email only, retains entries through failure, and retries with the same ID", async () => {
    mocks.invoke.mockRejectedValueOnce(new Error("offline")); landing();
    const form = within(screen.getByRole("form", { name: "Contact our team" }));
    fireEvent.change(form.getByLabelText("Requested service"), { target: { value: "mock-test-evaluation" } });
    fireEvent.change(form.getByLabelText("Full name"), { target: { value: "Email Learner" } });
    fireEvent.click(form.getByRole("radio", { name: "Email" }));
    fireEvent.change(form.getByLabelText("Email address (required)"), { target: { value: "learner@example.test" } });
    fireEvent.click(form.getByRole("button", { name: "Next" }));
    expect(form.getByLabelText("Have you booked your ICBC road test?")).toHaveValue("not-booked");
    expect(form.queryByLabelText("Test date (optional)")).not.toBeInTheDocument();
    fireEvent.click(form.getByRole("button", { name: "Send availability enquiry" }));
    await form.findByRole("alert"); expect(events()).toHaveLength(0);
    const first = mocks.invoke.mock.calls[0][1].body;
    expect(buildOntendoLead(first)).not.toHaveProperty("phone");
    fireEvent.click(form.getByRole("button", { name: "Back" }));
    expect(form.getByLabelText("Email address (required)")).toHaveValue("learner@example.test");
    fireEvent.click(form.getByRole("button", { name: "Next" })); fireEvent.click(form.getByRole("button", { name: "Send availability enquiry" }));
    await waitFor(() => expect(events()).toHaveLength(1));
    expect(mocks.invoke.mock.calls[1][1].body.payload.client_lead_id).toBe(first.payload.client_lead_id);
  });
});

describe("road-test course configuration", () => {
  it.each(roadTestServices)("offers all seven requested locations and blocks unpriced checkout for $id", service => {
    coursePage(service.id);
    expect(screen.queryByRole("button", { name: "Buy now" })).not.toBeInTheDocument();
    for (const name of ["Saanich", "Victoria", "Langford", "Colwood", "Sidney", "Sooke", "Metchosin"]) {
      fireEvent.click(screen.getByRole("button", { name: /Select your location/ }));
      fireEvent.click(screen.getByRole("button", { name }));
      if (name === "Saanich") {
        expect(screen.getAllByRole("status").find(el => el.textContent?.includes("Request"))).toHaveTextContent("Request a Saanich quote");
        expect(screen.queryByRole("button", { name: "Buy now" })).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Add to cart" })).not.toBeInTheDocument();
      } else {
        expect(screen.getByRole("button", { name: "Buy now" })).toBeInTheDocument();
      }
    }
    expect(screen.queryByText(/Use the same detail-page pattern/)).not.toBeInTheDocument();
  });
  it("keeps both mock durations consistent through browser back, reload and a cart return", () => {
    const view = coursePage("mock-test-evaluation", "?location=victoria&duration=60");
    expect(screen.getAllByText("1 x 60 min class")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: /90-minute class/ }));
    expect(screen.getAllByText("1 x 90 min class")).toHaveLength(2);
    expect(screen.queryByText("1 x 60 min class")).not.toBeInTheDocument();
    expect(screen.getByText(/Total including GST: CA\$103.95/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Browser back" }));
    expect(screen.getAllByText("1 x 60 min class")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: /90-minute class/ }));
    fireEvent.click(screen.getByRole("button", { name: "Add to cart" }));
    const saved = mocks.addCourse.mock.calls[0][0];
    const [item] = buildCartItems([{ itemType: "course", productId: saved.courseId, ...saved, quantity: 1 }]);
    expect(item.sessionDetail).toBe("1 x 90 min class"); expect(item.price).toBe(99);
    view.unmount(); coursePage("mock-test-evaluation");
    expect(screen.getAllByText("1 x 90 min class")).toHaveLength(2);
    expect(screen.getByRole("button", { name: /Select your location Victoria/ })).toBeInTheDocument();
    cleanup(); coursePage("mock-test-evaluation", item.editHref.split("?")[1] ? `?${item.editHref.split("?")[1]}` : "");
    expect(screen.getAllByText("1 x 90 min class")).toHaveLength(2);
    fireEvent.click(screen.getByRole("radio", { name: /60-minute class/ }));
    expect(screen.getByText(/Total including GST: CA\$126/)).toBeInTheDocument();
  });
});
