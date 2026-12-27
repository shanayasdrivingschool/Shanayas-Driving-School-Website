import { describe, expect, it } from "vitest";
import { buildOntendoAnswers, boundOntendoAnswers } from "../functions/_shared/ontendoAnswers";
const map = (payload: Record<string, unknown>, body = {}, lead_type = "student_assessment") => buildOntendoAnswers({ lead_type, payload }, body);

describe("saved form answers", () => {
  it("preserves application order, renders choices and excludes mapped/technical fields", () => {
    expect(map({ preferred_contact_methods: ["text", "email"], student_name: "Test", student_age: "18", licence_status: "class-7l", has_valid_bc_learner_licence: "yes", driving_experience_level: "limited", road_test_booking_status: "need-help", preferred_road_test_location: "Victoria", training_goals: "Parking", preferred_lesson_times: ["evenings", "weekends"], needs_pickup: "no", pickup_location: "stale hidden answer", meta_tracking: { fbc: "private" }, form_snapshot: { phone: "private" } }, { full_name: "Test", brief: "Parking" })).toEqual([
      { question: "Preferred Contact Method", answer: "Text, Email" },
      { question: "Student Age", answer: "18" },
      { question: "Current Licence Status (BC)", answer: "Learner (Class 7L)" },
      { question: "Do you currently hold a valid BC Learner's Licence?", answer: "Yes" },
      { question: "Current Driving Experience Level", answer: "Limited practice" },
      { question: "Have you booked your ICBC road test?", answer: "Need assistance booking" },
      { question: "Preferred ICBC Road Test Location", answer: "Victoria" },
      { question: "Preferred Lesson Times", answer: "Evenings, Weekends" },
      { question: "Do you need pickup?", answer: "No" },
    ]);
  });
  it("uses historical labels/choices without mistaking marketing permission for ad consent", () => {
    expect(map({ request_type: "lesson_plan_request", goal: "road-test", start_timing: "within-7-days", licence_class: "class-7n", marketing_consent: false })).toEqual([
      { question: "Main goal", answer: "Road test preparation" },
      { question: "Preferred start", answer: "Within 7 days" },
      { question: "Licence class", answer: "Class 7N" },
      { question: "Optional: I agree to receive future promotions. This is separate from contacting me about this request.", answer: "No" },
    ]);
  });
  it("excludes questions already represented by the brief and retains translated labels", () => {
    expect(map({ request_type: "lesson_plan_request", ontendo_answers: [{ question: "شہر یا محلہ (اختیاری)", answer: "Victoria" }] }, { brief: "Preferred language: Urdu. Learning preferences: parking." })).toEqual([{ question: "شہر یا محلہ (اختیاری)", answer: "Victoria" }]);
    expect(map({ request_type: "free_assessment_drive", pickup_address: "123 Test Street", service_area: "Victoria", preferred_date: "2027-01-01", preferred_time: "10:00 AM" }, { brief: "Pickup: 123 Test Street, Victoria. Preferred: 2027-01-01, 10:00 AM" })).toEqual([]);
  });
  it("keeps zero and false answers, omits blanks and bounds Unicode characters and JSON bytes", () => {
    expect(map({ years_of_experience: 0, address: "  ", position_title: "Office" }, {}, "employee_application")).toEqual([{ question: "Position", answer: "Office" }, { question: "Years of Work Experience", answer: "0" }]);
    const results = boundOntendoAnswers(Array.from({ length: 60 }, () => ({ question: "q".repeat(400), answer: "😀".repeat(2500) })), { full_name: "Test" });
    expect(results.length).toBeGreaterThan(0);
    expect(results.length).toBeLessThanOrEqual(50);
    expect(results[0].question.length).toBe(300);
    expect(Array.from(results[0].answer).length).toBe(2000);
    expect(new TextEncoder().encode(JSON.stringify({ full_name: "Test", submitted_at: "2026-12-27T00:00:00.000000Z", answers: results })).length).toBeLessThanOrEqual(65536);
  });
  it("includes employee questions in order, omitting hidden licence fields and cover letter", () => {
    expect(map({ date_of_birth: "1990-01-01", address: "Example", position_title: "Office", years_of_experience: "2", available_start_date: "2027-01-01", cover_letter: "Hello", requires_license: false, license_number: "stale", resume_file_name: "resume.pdf", police_clearance_file_name: "stale.pdf" }, { brief: "Hello" }, "employee_application").map(item => item.question)).toEqual(["Date of Birth", "Home Address", "Position", "Years of Work Experience", "Available Start Date", "Resume / CV"]);
  });
});
