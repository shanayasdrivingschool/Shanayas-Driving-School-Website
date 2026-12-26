import { useId, type RefObject } from "react";
import { consultationCourses } from "@/data/consultationCourses";

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  firstInputRef?: RefObject<HTMLInputElement>;
  invalid?: boolean;
};

export default function ConsultationCourseChoices({ value, onChange, disabled, firstInputRef, invalid }: Props) {
  const id = useId();
  return <fieldset disabled={disabled} className="min-w-0 border-0 p-0">
    <legend className="mb-3 text-base font-bold text-slate-900">Which course do you want to enrol in?</legend>
    <div className="grid gap-2">
      {consultationCourses.map((course, index) => <label key={course} htmlFor={`${id}-${index}`} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium text-slate-900 ${value === course ? "border-[#1d52a1] bg-blue-50" : "border-slate-300 bg-white"}`}>
        <input ref={index === 0 ? firstInputRef : undefined} id={`${id}-${index}`} name="course" type="radio" required value={course} checked={value === course} aria-invalid={invalid || undefined} onChange={() => onChange(course)} className="h-4 w-4 shrink-0 accent-[#1d52a1] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]" />
        {course}
      </label>)}
    </div>
  </fieldset>;
}
