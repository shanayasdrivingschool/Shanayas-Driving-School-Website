import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import FreeTrial from "./FreeTrial";
import { trialTimeOptions } from "@/data/freeTrialPage";
const mocks = vi.hoisted(() => ({ submit: vi.fn(), conversion: vi.fn(), captcha: vi.fn(async () => ({})) }));
vi.mock("@/lib/leadService", () => ({ submitFreeTrialLead: mocks.submit }));
vi.mock("@/lib/analytics", () => ({ pushLeadConversion: mocks.conversion }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: mocks.captcha }));
vi.mock("@/components/SiteHeader", () => ({ default: () => <header /> }));
vi.mock("@/components/SiteFooter", () => ({ default: () => <footer /> }));
afterEach(cleanup);
beforeEach(() => { vi.clearAllMocks(); mocks.submit.mockResolvedValue(undefined); });
const setup = () => {
  render(<MemoryRouter><FreeTrial /></MemoryRouter>);
  for (const [label, value] of [["Full name", "Test Learner"], ["Phone number", "2505550123"], ["Email address", "learner@example.com"], ["Preferred pickup address", "123 Example Street"], ["City or community", "Langford"], ["Preferred date", "2030-01-10"], ["Preferred time", trialTimeOptions[0]]]) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  fireEvent.click(screen.getByRole("checkbox"));
};
const submit = () => fireEvent.submit(screen.getByRole("form", { name: "Request a free trial lesson" }));
describe("free trial request", () => {
  it("saves contact, address and preferred time, then shows a request receipt without reserving a lesson", async () => {
    setup(); submit();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("Your time is not reserved yet"));
    expect(mocks.submit).toHaveBeenCalledWith(expect.objectContaining({
      fullName: "Test Learner", email: "learner@example.com", phone: "2505550123",
      pickupAddress: "123 Example Street", serviceArea: "Langford", preferredDate: "2030-01-10", preferredTime: trialTimeOptions[0],
      sourcePage: "/free-trial/", intent: "free_assessment_drive", marketingConsent: false,
      note: expect.stringContaining("30–60 minutes"), leadId: expect.any(String),
    }));
    expect(screen.getByRole("status")).toHaveTextContent("123 Example Street, Langford");
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
    expect(mocks.conversion.mock.calls[0][0]).not.toHaveProperty("email");
    expect(mocks.conversion.mock.calls[0][0]).not.toHaveProperty("pickupAddress");
  });
  it("keeps details and the lead ID for a retry after failure and counts only success", async () => {
    mocks.submit.mockRejectedValueOnce(new Error("offline")); setup(); submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Your details are still here"));
    expect(screen.getByLabelText("Preferred pickup address")).toHaveValue("123 Example Street");
    expect(mocks.conversion).not.toHaveBeenCalled();
    const leadId = mocks.submit.mock.calls[0][0].leadId;
    submit();
    await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
    expect(mocks.submit.mock.calls[1][0].leadId).toBe(leadId);
    expect(mocks.conversion).toHaveBeenCalledTimes(1);
  });
  it("prevents duplicate requests while a submission is pending", async () => {
    let resolve: () => void = () => {};
    mocks.submit.mockImplementationOnce(() => new Promise<void>(done => { resolve = done; }));
    setup(); submit(); submit();
    await waitFor(() => expect(mocks.submit).toHaveBeenCalledTimes(1));
    expect(screen.getByRole("button", { name: "Sending your request…" })).toBeDisabled();
    resolve(); await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
  });
  it("rejects past dates and missing consent without sending a request", () => {
    setup(); fireEvent.change(screen.getByLabelText("Preferred date"), { target: { value: "2020-01-01" } }); submit();
    expect(screen.getByRole("alert")).toBeInTheDocument(); expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Preferred date"), { target: { value: "2030-01-10" } }); fireEvent.click(screen.getByRole("checkbox")); submit();
    expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("rejects blank addresses and invalid contact information", () => {
    setup(); fireEvent.change(screen.getByLabelText("Preferred pickup address"), { target: { value: "   " } }); submit();
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText("Preferred pickup address"), { target: { value: "123 Example Street" } });
    fireEvent.change(screen.getByLabelText("Phone number"), { target: { value: "123" } }); submit();
    expect(screen.getByRole("alert")).toHaveTextContent("phone number with 10–15 digits"); expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("shows each missing field's error beneath its control and focuses the first invalid field", () => {
    render(<MemoryRouter><FreeTrial /></MemoryRouter>);
    submit();
    expect(screen.getAllByRole("alert")).toHaveLength(8);
    for (const label of ["Full name", "Phone number", "Email address", "Preferred pickup address", "City or community", "Preferred date", "Preferred time"]) {
      const control = screen.getByLabelText(label, { exact: true });
      expect(control).toHaveAttribute("aria-invalid", "true");
      const errorId = control.getAttribute("aria-describedby")!.split(" ")[0];
      const error = document.getElementById(errorId)!;
      expect(error).toHaveClass("trial-field-error");
      expect(control.parentElement).toContainElement(error);
    }
    expect(screen.getByLabelText("Full name", { exact: true })).toHaveFocus();
    expect(mocks.captcha).not.toHaveBeenCalled();
    expect(mocks.submit).not.toHaveBeenCalled();
  });
  it("validates on blur, clears corrected errors and preserves the other field's error", async () => {
    setup();
    const email = screen.getByLabelText("Email address", { exact: true });
    const phone = screen.getByLabelText("Phone number", { exact: true });
    fireEvent.change(email, { target: { value: "wrong-email" } });
    expect(email).toHaveAttribute("aria-invalid", "false");
    fireEvent.blur(email);
    expect(email).toHaveAccessibleDescription("Enter a valid email address, like name@example.com.");
    fireEvent.change(phone, { target: { value: "abcdefghij2505550123" } });
    submit();
    expect(screen.getAllByRole("alert")).toHaveLength(2);
    expect(phone).toHaveFocus();
    expect(mocks.submit).not.toHaveBeenCalled();
    fireEvent.change(email, { target: { value: "learner@example.com" } });
    expect(email).toHaveAttribute("aria-invalid", "false");
    expect(email).not.toHaveAttribute("aria-describedby");
    expect(phone).toHaveAttribute("aria-invalid", "true");
    fireEvent.change(phone, { target: { value: "+1 (250) 555-0123" } });
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    submit();
    await waitFor(() => expect(screen.getByRole("status")).toBeInTheDocument());
  });

});
