import { describe,it,expect } from "vitest";
import { callbackDay,callbackTime,callbackCalendarFile } from "./callbackScheduler";
describe("callback time and calendar export",()=>{
 it("uses Victoria's permanent UTC-7 in winter and summer",()=>{
  expect(callbackTime("2027-01-04T16:00:00Z")).toMatch(/9:00/);
  expect(callbackTime("2027-07-04T16:00:00Z")).toMatch(/9:00/);
  expect(callbackDay("2027-01-04T06:59:00Z")).toBe("2027-01-03");
  expect(callbackDay("2027-01-04T07:00:00Z")).toBe("2027-01-04");
 });
 it("exports absolute UTC appointments without customer contact data",()=>{
  const file=callbackCalendarFile({id:"fixture-id",startsAt:"2027-01-04T16:00:00Z",endsAt:"2027-01-04T16:15:00Z",status:"scheduled"});
  expect(file).toContain("DTSTART:20270104T160000Z\r\nDTEND:20270104T161500Z");
  expect(file).toContain("UID:fixture-id@shanayasdrivingschool.com");
  expect(file).not.toContain("ATTENDEE");expect(file).not.toContain("mailto:");
 });
});
