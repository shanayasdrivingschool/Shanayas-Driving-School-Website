import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import PartnershipEnquiryForm from "./PartnershipEnquiryForm";
const mocks = vi.hoisted(() => ({ invoke: vi.fn(), captcha: vi.fn(), conversion: vi.fn(), start: vi.fn(), stored: vi.fn() }));
vi.mock("@/lib/supabaseClient", () => ({ supabase: { functions: { invoke: mocks.invoke } } }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: mocks.conversion, pushLandingFormStart: mocks.start }));
vi.mock("@/lib/metaLeadTracking", async importOriginal => ({ ...await importOriginal<typeof import("@/lib/metaLeadTracking")>(), trackStoredMetaLead: mocks.stored }));
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks();sessionStorage.clear();mocks.invoke.mockResolvedValue({ error: null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" } });mocks.captcha.mockResolvedValue({provider:"turnstile",token:"test-token",action:"partnership_enquiry"}); });
const fill = (label: string | RegExp, value: string) => fireEvent.change(screen.getByLabelText(label), {target:{value}});
const submit = () => fireEvent.submit(screen.getByRole("form", {name:"Partnership enquiry"}));
const setup = () => {
 render(<PartnershipEnquiryForm />);
 fill("Organisation name", " Example Organisation ");fill("Organisation type", "Local business / employer");fill("Partnership interest", "Employee or student lessons");fill("Your name", "Alex Example");fill("Email address", "alex@example.com");fireEvent.click(screen.getByRole("checkbox", { name: /contact me about this partnership enquiry/ }));
};
describe("partnership enquiry", () => {
 it("validates required fields and optional phone without creating a lead", () => {
  render(<PartnershipEnquiryForm />);submit();expect(screen.getByLabelText("Organisation name")).toHaveFocus();expect(screen.getAllByRole("alert")).toHaveLength(6);expect(mocks.invoke).not.toHaveBeenCalled();expect(mocks.captcha).not.toHaveBeenCalled();expect(mocks.conversion).not.toHaveBeenCalled();
 });
 it("saves a contact lead with organisation details, consent and attribution, then records conversion", async () => {
  sessionStorage.setItem("shanayas_lead_attribution",JSON.stringify({utm_source:"partner-newsletter",utm_campaign:"local"}));setup();fill(/Phone number/,"250-555-0123");fill(/What would you like/,"Lessons for staff in Langford");submit();
  await waitFor(()=>expect(screen.getByRole("status")).toHaveTextContent("Your partnership enquiry is with us"));
  expect(screen.getByRole("status")).toHaveFocus();
  expect(mocks.invoke).toHaveBeenCalledWith("submit-lead",{body:expect.objectContaining({lead_type:"contact",source_page:"/partnerships",full_name:"Alex Example",email:"alex@example.com",phone:"250-555-0123",captcha_token:"test-token",captcha_action:"partnership_enquiry",payload:expect.objectContaining({request_type:"partnership_enquiry",organisation:"Example Organisation",organisation_type:"Local business / employer",partnership_interest:"Employee or student lessons",message:"Lessons for staff in Langford",contact_consent:true,marketing_consent:false,consent_timestamp:expect.any(String),client_lead_id:expect.any(String),attribution:expect.objectContaining({landing_page_id:"partnerships",utm_source:"partner-newsletter"})})})});
  expect(mocks.conversion).toHaveBeenCalledTimes(1);expect(mocks.stored).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "Book a time to call" })).toHaveAttribute("href", expect.stringContaining("/book-callback/?from="));expect(mocks.start).toHaveBeenCalledTimes(1);
  expect(JSON.stringify(mocks.conversion.mock.calls)).not.toContain("alex@example.com");
 });
 it("accepts blank optional fields and blocks concurrent submissions until storage confirms", async () => {
  let resolve!: (value: {error:null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" }})=>void;mocks.invoke.mockReturnValue(new Promise(r=>{resolve=r;}));setup();submit();submit();
  await waitFor(()=>expect(mocks.invoke).toHaveBeenCalledTimes(1));expect(mocks.conversion).not.toHaveBeenCalled();expect(screen.getByRole("button",{name:/Sending/})).toBeDisabled();
  resolve({error:null, data: { ok: true, lead_id: "00000000-0000-4000-8000-000000000001" }});await waitFor(()=>expect(screen.getByRole("status")).toBeInTheDocument());expect(mocks.conversion).toHaveBeenCalledTimes(1);
 });
 it("retains values after a server failure and reuses its tracking identity on retry", async () => {
  mocks.invoke.mockResolvedValueOnce({error:new Error("temporary error")});setup();submit();
  await waitFor(()=>expect(screen.getByRole("alert")).toHaveTextContent("couldn’t be sent"));expect(screen.getByLabelText("Email address")).toHaveValue("alex@example.com");expect(mocks.conversion).not.toHaveBeenCalled();expect(mocks.stored).not.toHaveBeenCalled();
  const id=mocks.invoke.mock.calls[0][1].body.payload.client_lead_id;submit();await waitFor(()=>expect(screen.getByRole("status")).toBeInTheDocument());expect(mocks.invoke.mock.calls[1][1].body.payload.client_lead_id).toBe(id);expect(mocks.conversion).toHaveBeenCalledTimes(1);
 });
 it("does not store a lead or count conversion when CAPTCHA fails", async () => {
  mocks.captcha.mockRejectedValueOnce(new Error("captcha failed"));setup();submit();await waitFor(()=>expect(screen.getByRole("alert")).toHaveTextContent("couldn’t be sent"));expect(mocks.invoke).not.toHaveBeenCalled();expect(mocks.conversion).not.toHaveBeenCalled();
 });
 it("validates an entered optional phone and unselected consent", () => {
  setup();fill(/Phone number/,"123");fireEvent.click(screen.getByRole("checkbox", { name: /contact me about this partnership enquiry/ }));submit();expect(screen.getByLabelText(/Phone number/)).toHaveFocus();expect(screen.getAllByRole("alert")).toHaveLength(2);expect(mocks.captcha).not.toHaveBeenCalled();
 });
});
