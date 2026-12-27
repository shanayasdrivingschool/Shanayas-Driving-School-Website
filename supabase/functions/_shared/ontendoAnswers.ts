export type Answer = { question: string; answer: string };
type Submission = { lead_type: string; source_page?: string; payload: Record<string, unknown> };

const valueText = (value: unknown, choices: Record<string, string> = {}): string => {
  if (Array.isArray(value)) return value.map(item => valueText(item, choices)).filter(Boolean).join(", ");
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  if (typeof value !== "string") return "";
  const clean = value.trim();
  return choices[clean] ?? clean;
};

/** Only visitor-facing questions, in their displayed order. No tracking or internal metadata.
 * Historical labels are taken from Apply/EmployeeApply and the pre-callback PaidLandingPage.
 * Dynamic translated labels are captured by the form when it is submitted.
 */
export function buildOntendoAnswers(lead: Submission, body: Record<string, unknown>): Answer[] {
  const p = lead.payload;
  const answers: Answer[] = [];
  const add = (question: string, value: unknown, choices: Record<string, string> = {}, inBrief = false) => {
    const answer = valueText(value, choices);
    if (!answer) return;
    if (inBrief && typeof body.brief === "string" && body.brief.includes(answer)) return;
    answers.push({ question, answer });
  };
  const yesNo = { yes: "Yes", no: "No" };
  if (lead.lead_type === "student_assessment" && !p.request_type) {
    add("Preferred Contact Method", p.preferred_contact_methods, { call: "Call", text: "Text", email: "Email" });
    if (p.student_name !== body.full_name) add("Student's Full Name (if different)", p.student_name);
    add("Student Age", p.student_age);
    add("Current Licence Status (BC)", p.licence_status, {
      "no-licence": "No Licence Yet", "class-7l": "Learner (Class 7L)", "class-7n": "Novice (Class 7N)",
      "class-5": "Class 5", international: "International Licence",
    });
    add("Do you currently hold a valid BC Learner's Licence?", p.has_valid_bc_learner_licence, yesNo);
    add("Current Driving Experience Level", p.driving_experience_level, {
      none: "No driving experience", limited: "Limited practice", comfortable: "Comfortable but need improvement",
      "road-test": "Preparing for road test", refresher: "Refresher training",
    });
    add("Have you booked your ICBC road test?", p.road_test_booking_status, { ...yesNo, "need-help": "Need assistance booking" });
    add("Preferred ICBC Road Test Location", p.preferred_road_test_location);
    // training_goals is already the brief.
    add("Preferred Lesson Times", p.preferred_lesson_times, {
      "weekday-mornings": "Weekday Mornings", "weekday-afternoons": "Weekday Afternoons", evenings: "Evenings", weekends: "Weekends",
    });
    add("Do you need pickup?", p.needs_pickup, yesNo);
    if (p.needs_pickup === "yes") add("Pick-Up Location", p.pickup_location);
  } else if (lead.lead_type === "employee_application") {
    add("Date of Birth", p.date_of_birth);
    add("Home Address", p.address);
    add("Position", p.position_title);
    add("Years of Work Experience", p.years_of_experience);
    add("Available Start Date", p.available_start_date);
    if (p.requires_license === true) {
      add("Licence Number", p.license_number);
      add("Licence Type", p.license_type, {
        "Class 4": "Class 4 - Unrestricted", "Class 5": "Class 5 - Full Privilege", "Class 7": "Class 7 - Novice / Learner",
        "ICBC Instructor": "ICBC Driving Instructor Licence",
      });
      add("Issue Date", p.license_issue_date);
      add("Expiry Date", p.license_expiry_date);
      add("Years of Driving Experience", p.license_years_experience);
      add("Suspension History", p.suspension_history);
      add("Traffic Violations", p.traffic_violations);
    }
    // File names are the saved replies to upload questions, never file contents or URLs.
    add("Resume / CV", p.resume_file_name);
    if (p.requires_license === true) {
      add("Police Clearance Certificate", p.police_clearance_file_name);
      add("Medical Fitness Certificate", p.medical_fitness_file_name);
    }
  } else if (p.request_type === "partnership_enquiry") {
    add("Organisation type", p.organisation_type, {}, true);
    add("Partnership interest", p.partnership_interest, {}, true);
    add("I agree that Shanaya’s Driving School may contact me about this partnership enquiry.", p.contact_consent);
  } else if (p.request_type === "free_assessment_drive" && p.pickup_address) {
    add("Preferred pickup address", p.pickup_address, {}, true);
    add("City or community", p.service_area, {}, true);
    add("Preferred date", p.preferred_date, {}, true);
    add("Preferred time", p.preferred_time, {}, true);
  } else if (p.request_type === "lesson_booking") {
    // Pickup neighbourhood and preferred days/times are already in the brief.
    add("Licence stage and lesson goals", p.goal, {}, true);
  } else if (p.start_timing) {
    // The historical landing form (before the current callback flow).
    add("Main goal", p.goal, { beginner: "Beginner", "road-test": "Road test preparation", refresher: "Confidence / refresher", general: "Other / not sure" });
    add("Preferred start", p.start_timing, { "within-7-days": "Within 7 days", "within-30-days": "Within 30 days", researching: "Just researching" });
    add("Pickup or lesson area", p.service_area, { other: "Another area" });
    add("Licence class", p.licence_class, { "class-7l": "Class 7L", "class-7n": "Class 7N", "class-5": "Class 5", other: "Other / not sure" });
    add("Road-test date", p.test_date);
    add("Optional: I agree to receive future promotions. This is separate from contacting me about this request.", p.marketing_consent);
  }
  if (Array.isArray(p.ontendo_answers)) {
    for (const entry of p.ontendo_answers.slice(0, 50)) {
      if (entry && typeof entry === "object" && typeof entry.question === "string") add(entry.question, entry.answer);
    }
  }
  return boundOntendoAnswers(answers, body);
}

export function boundOntendoAnswers(answers: Answer[], body: Record<string, unknown>): Answer[] {
  const result: Answer[] = [];
  const encoder = new TextEncoder();
  for (const item of answers.slice(0, 50)) {
    const question = Array.from(item.question.trim()).slice(0, 300).join("");
    const answer = Array.from(item.answer.trim()).slice(0, 2000).join("");
    if (!question || !answer) continue;
    // Reserve space for the database timestamp added when the submission is saved.
    if (encoder.encode(JSON.stringify({ ...body, submitted_at: "2026-12-27T00:00:00.000000Z", answers: [...result, { question, answer }] })).length > 65536) break;
    result.push({ question, answer });
  }
  return result;
}
