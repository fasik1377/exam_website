"use client";
import { BookOpenText, ChevronDown } from "lucide-react";
import { useState } from "react";
import RichText from "@/app/components/RichText";

/**
 * Reading passage shown above a question. Long passages scroll inside the box so the question
 * and its choices stay close; students can fold it away once they have read it.
 */
export default function PassageBox({ text, className = "" }: { text: string; className?: string }) {
  const [open, setOpen] = useState(true);
  if (!text.trim()) return null;
  return (
    <section className={`rounded-2xl border border-slate-200 bg-slate-50 ${className}`} aria-label="Reading passage">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
        <span className="inline-flex items-center gap-2 text-sm font-bold text-royal"><BookOpenText size={16} /> Reading passage</span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">{open ? "Hide" : "Show"}<ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} /></span>
      </button>
      {open && (
        <div className="max-h-[50vh] overflow-y-auto border-t border-slate-200 px-4 py-3 text-[15px] font-normal leading-7 text-slate-700">
          <RichText text={text} />
        </div>
      )}
    </section>
  );
}
