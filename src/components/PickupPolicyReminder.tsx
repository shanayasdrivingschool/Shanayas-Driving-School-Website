import { Link } from "react-router-dom";
import { STUDENT_SERVICE_POLICY_PATH } from "@/data/policies";

export default function PickupPolicyReminder({ className = "" }: { className?: string }) {
  return (
    <p className={`text-sm leading-relaxed text-slate-600 ${className}`}>
      For pickup and drop-off, choose up to two school-approved addresses in total for your course or package.
      Changes need advance school approval; frequent or lesson-by-lesson address changes cannot be accommodated.{" "}
      <Link to={STUDENT_SERVICE_POLICY_PATH} target="_blank" rel="noreferrer" className="font-semibold text-[#1d52a1] underline underline-offset-2">
        Pickup and drop-off policy
      </Link>.
    </p>
  );
}
