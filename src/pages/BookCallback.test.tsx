import { afterEach,beforeEach,describe,expect,it,vi } from "vitest";
import { cleanup,fireEvent,render,screen,waitFor } from "@testing-library/react";
import { QueryClient,QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import BookCallback from "./BookCallback";
const api=vi.hoisted(()=>({availability:vi.fn(),submit:vi.fn()}));
vi.mock("@/components/SiteHeader",()=>({default:()=>null}));
vi.mock("@/components/SiteFooter",()=>({default:()=>null}));
vi.mock("@/lib/captcha",()=>({getCaptchaVerification:async()=>({})}));
vi.mock("@/lib/leadService",()=>({submitFreeTrialLead:api.submit}));
vi.mock("@/lib/callbackScheduler",async importOriginal=>({...await importOriginal<object>(),getCallbackAvailability:api.availability}));
const slot={startsAt:"2027-01-04T16:00:00Z",endsAt:"2027-01-04T16:15:00Z"};
const available={enabled:true,timezone:"America/Vancouver",durationMinutes:15,today:"2027-01-02",lastDate:"2027-01-31",slots:[slot]};
const clients:QueryClient[]=[];
function mount(){const client=new QueryClient({defaultOptions:{queries:{retry:false},mutations:{retry:false}}});clients.push(client);return render(<QueryClientProvider client={client}><MemoryRouter initialEntries={["/book-callback?from=%2Flp%2Fdriving-lessons-victoria"]}><BookCallback/></MemoryRouter></QueryClientProvider>);}
async function fill(){await screen.findByText("1. Choose your date and time");const day=screen.getAllByRole("gridcell").find(b=>b.textContent==="4"&&!b.hasAttribute("disabled"));expect(day).toBeTruthy();fireEvent.click(day!);fireEvent.click(screen.getByRole("button",{name:/9:00/}));fireEvent.change(screen.getByLabelText("Full name"),{target:{value:"Callback Test"}});fireEvent.change(screen.getByLabelText("Email"),{target:{value:"test@example.invalid"}});fireEvent.change(screen.getByLabelText("Phone number"),{target:{value:"2505550100"}});}
beforeEach(()=>{api.availability.mockReset().mockResolvedValue(available);api.submit.mockReset();});
afterEach(()=>{cleanup();clients.splice(0).forEach(c=>c.clear());});
describe("scheduled callback journey",()=>{
 it("books selected instant, preserves source and confirms only server success",async()=>{
  api.submit.mockResolvedValue({callback:{...slot,id:"test",status:"scheduled"}});mount();await fill();
  fireEvent.click(screen.getByRole("button",{name:"Confirm callback"}));await screen.findByText("Your callback is booked");
  expect(api.submit).toHaveBeenCalledTimes(1);expect(api.submit.mock.calls[0][0]).toMatchObject({callbackStart:slot.startsAt,sourcePage:"/lp/driving-lessons-victoria",marketingConsent:false});
  expect(screen.getByRole("button",{name:"Add to my calendar"})).toBeInTheDocument();
 });
 it("keeps details and refreshes slots after a reservation conflict",async()=>{
  api.submit.mockRejectedValue(new Error("callback_slot_unavailable"));mount();await fill();fireEvent.click(screen.getByRole("button",{name:"Confirm callback"}));
  await screen.findByText(/Someone just booked/);expect(screen.getByLabelText("Full name")).toHaveValue("Callback Test");expect(screen.queryByText("Your callback is booked")).not.toBeInTheDocument();await waitFor(()=>expect(api.availability.mock.calls.length).toBeGreaterThan(1));expect(screen.getByRole("button",{name:"Confirm callback"})).toBeDisabled();
 });
 it("does not confirm a lead response without a reserved callback",async()=>{
  api.submit.mockResolvedValue({ok:true,lead_id:"only-a-lead"});mount();await fill();fireEvent.click(screen.getByRole("button",{name:"Confirm callback"}));await screen.findByText(/couldn’t confirm/);expect(screen.queryByText("Your callback is booked")).not.toBeInTheDocument();
 });
 it("prevents repeated submission while the reservation is pending",async()=>{
  api.submit.mockReturnValue(new Promise(()=>{}));mount();await fill();const form=screen.getByRole("form",{name:"Book a scheduled callback"});fireEvent.submit(form);fireEvent.submit(form);await waitFor(()=>expect(api.submit).toHaveBeenCalledTimes(1));
 });
 it("offers existing contact routes when booking is closed",async()=>{
  api.availability.mockResolvedValue({...available,enabled:false,slots:[]});mount();await screen.findByText(/no callback times available/);expect(screen.getByRole("link",{name:"Send an enquiry"})).toHaveAttribute("href","/contact");expect(screen.queryByRole("button",{name:"Confirm callback"})).not.toBeInTheDocument();
 });
});
