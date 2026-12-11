"use client";
import { BookOpenText, Plus, X } from "lucide-react";
import { useState } from "react";
import CodeTextarea from "@/app/components/CodeTextarea";

/** Optional reading passage for a question (for comprehension questions). Hidden behind a button until needed. */
export default function PassageField({ value, onChange, className = "", hint }: { value: string; onChange: (value: string) => void; className?: string; hint?: string }) {
  const [adding, setAdding] = useState(false);
  if (!value && !adding) {
    return (
      <button type="button" onClick={() => setAdding(true)} className={`inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-500 hover:border-royal hover:text-royal ${className}`}>
        <Plus size={14} /> Add a reading passage
      </button>
    );
  }
  return (
    <div className={`rounded-2xl border border-blue-100 bg-blue-50/50 p-3 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-sm font-bold text-royal"><BookOpenText size={15} /> Reading passage</span>
        <button type="button" onClick={() => { onChange(""); setAdding(false); }} className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-bold text-slate-500 hover:bg-white hover:text-red-600"><X size={13} /> Remove</button>
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
      <CodeTextarea className="text-sm" rows={5} value={value} onChange={onChange} placeholder="Paste the passage here. Keep paragraphs on separate lines." />
    </div>
  );
}
