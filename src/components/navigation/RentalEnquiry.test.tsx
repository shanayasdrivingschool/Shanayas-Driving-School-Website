import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import RoadTestEnquiry from "@/components/RoadTestEnquiry";
const submit = vi.hoisted(() => vi.fn());
vi.mock("@/lib/leadService", () => ({ submitFreeTrialLead: submit }));
vi.mock("@/lib/captcha", () => ({ getCaptchaVerification: async () => ({}) }));
beforeEach(() => { sessionStorage.clear(); submit.mockReset().mockResolvedValue({}); });
afterEach(cleanup);
function enterContact() {
  render(<MemoryRouter><RoadTestEnquiry sourcePage="/road-test-vehicle" service="lesson-road-test-prep-course" rentalOnly promotion="$99 road-test car rental promotion" locationId="victoria" onServiceChange={() => {}} formLocation="embedded" /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText("Full name"), { target: { value: "Test Learner" } });
  fireEvent.change(screen.getByLabelText("Phone number (required)"), { target: { value: "2505550123" } });
  fireEvent.click(screen.getByText("Next"));
}
it("sends test time and rental preferences through the existing lead answers, retaining the promotion", async () => {
  enterContact();
  fireEvent.change(screen.getByLabelText("Have you booked your ICBC road test?"), { target: { value: "booked" } });
  fireEvent.change(screen.getByLabelText("Test centre (optional)"), { target: { value: "McKenzie" } });
  fireEvent.change(screen.getByLabelText("Test date (optional)"), { target: { value: "2027-02-15" } });
  fireEvent.change(screen.getByLabelText("Test time (optional)"), { target: { value: "13:30" } });
  fireEvent.change(screen.getByLabelText("Licence class"), { target: { value: "Class 5" } });
  fireEvent.change(screen.getByLabelText("Warm-up lesson requirement"), { target: { value: "Yes, please" } });
  fireEvent.click(screen.getByText("Send availability enquiry"));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(1));
  expect(submit.mock.calls[0][0]).toMatchObject({ serviceArea: "victoria", testDate: "2027-02-15", marketingConsent: false });
  expect(submit.mock.calls[0][0].ontendoAnswers).toEqual(expect.arrayContaining([{ question: "Test time", answer: "13:30" }, { question: "Licence class", answer: "Class 5" }, { question: "Requested promotion", answer: "$99 road-test car rental promotion" }]));
  expect(await screen.findByRole("status")).toHaveTextContent("No lesson, vehicle or ICBC test appointment has been booked");
});
it("accepts an unbooked test and retains details and lead identity on retry", async () => {
  submit.mockRejectedValueOnce(new Error("offline")); enterContact();
  fireEvent.click(screen.getByText("Send availability enquiry"));
  await screen.findByRole("alert");
  fireEvent.click(screen.getByText("Send availability enquiry"));
  await waitFor(() => expect(submit).toHaveBeenCalledTimes(2));
  expect(submit.mock.calls[1][0].leadId).toBe(submit.mock.calls[0][0].leadId);
  expect(submit.mock.calls[1][0].testDate).toBeUndefined();
});
