"use client";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookOpenText, Brain, CalendarClock, ClipboardCheck, Lightbulb, Timer, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CHALLENGES, METHODS } from "@/lib/studyMethods";

const ICONS: Record<string, LucideIcon> = { sq3r: BookOpenText, pomodoro: Timer, "active-recall": Brain, spaced: CalendarClock, feynman: Lightbulb, exam: ClipboardCheck };

/** Home page: pick a study problem or a method, see the steps and an example. */
export default function StudyMethods() {
  const [active, setActive] = useState(METHODS[0].id);
  const [challenge, setChallenge] = useState<string | null>(null);
  const reduce = useReducedMotion();
  const method = METHODS.find((m) => m.id === active) ?? METHODS[0];
  const Icon = ICONS[method.id];

  return (
    <div className="mt-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <p className="text-sm font-semibold text-navy">What is your biggest challenge?</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {CHALLENGES.map((c) => {
            const on = challenge === c.label;
            return (
              <button key={c.label} type="button" aria-pressed={on}
                onClick={() => { setChallenge(c.label); setActive(c.method); }}
                className={`rounded-full border px-3.5 py-2 text-sm transition-colors ${on ? "border-navy bg-navy text-white" : "border-slate-200 text-slate-600 hover:border-royal/40 hover:text-navy"}`}>
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[18rem_1fr]">
        <div role="tablist" aria-label="Study methods" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {METHODS.map((m) => {
            const MIcon = ICONS[m.id];
            const on = m.id === active;
            return (
              <button key={m.id} type="button" role="tab" aria-selected={on} onClick={() => { setActive(m.id); setChallenge(null); }}
                className={`flex shrink-0 items-center gap-3 rounded-xl border px-4 py-3 text-left transition-colors ${on ? "border-navy bg-navy text-white" : "border-slate-200 bg-white hover:border-royal/40"}`}>
                <MIcon size={18} className={on ? "text-gold" : "text-royal"} />
                <span>
                  <span className="block text-sm font-bold">{m.name}</span>
                  <span className={`hidden text-xs lg:block ${on ? "text-white/65" : "text-slate-500"}`}>{m.short}</span>
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.article key={method.id} role="tabpanel" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? undefined : { opacity: 0, y: -8 }} transition={{ duration: 0.2 }}
            className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy text-gold"><Icon size={22} /></span>
              <div>
                <h3 className="text-2xl font-extrabold tracking-tight">{method.name}</h3>
                <p className="text-slate-500">{method.short}</p>
              </div>
            </div>
            {challenge && <p className="mt-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-slate-700">&ldquo;{challenge}&rdquo; is very common. This method is a good place to start.</p>}
            <p className="mt-5 text-sm"><span className="font-semibold text-navy">Best for:</span> <span className="text-slate-600">{method.bestFor}</span></p>

            <ol className="mt-6 grid gap-4 sm:grid-cols-2">
              {method.steps.map((s, i) => (
                <li key={s.title} className="flex gap-3">
                  <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-extrabold ${method.id === "sq3r" ? "bg-gold text-navy" : "bg-slate-100 text-navy"}`}>
                    {method.id === "sq3r" ? s.title.charAt(0) : i + 1}
                  </span>
                  <span>
                    <span className="block font-bold">{s.title}</span>
                    <span className="mt-1 block text-sm leading-6 text-slate-600">{s.text}</span>
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-6 rounded-xl border-l-4 border-gold bg-amber-50 px-4 py-3 text-sm leading-6 text-slate-700">
              <span className="font-semibold text-navy">Example. </span>{method.example}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <Link href="/signup" className="inline-flex items-center gap-2 rounded-lg bg-navy px-4 py-2.5 font-bold text-white hover:bg-royal">Practise with a free account <ArrowRight size={15} /></Link>
              <span className="text-slate-500">Students get a focus timer and an SQ3R notebook in their dashboard.</span>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>
    </div>
  );
}
