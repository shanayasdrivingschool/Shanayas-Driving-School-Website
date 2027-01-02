import { CalendarDays } from "lucide-react";

export default function CallbackThankYouButton({ sourcePage }: { sourcePage?: string }) {
  const source = sourcePage ?? (typeof window !== "undefined" ? window.location.pathname : "/");
  return <div className="mt-5">
    <a href={`/book-callback/?from=${encodeURIComponent(source)}`} className="inline-flex min-h-12 max-w-full items-center justify-center gap-2 rounded-full bg-[#c3232b] px-6 py-3 text-center text-base font-bold text-white transition-colors hover:bg-[#a51b23] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1d52a1]">
      <CalendarDays className="h-5 w-5 shrink-0" aria-hidden="true" />
      Book a time to call
    </a>
  </div>;
}
