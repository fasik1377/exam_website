"use client";
import { AnimatePresence, motion } from "framer-motion";
import { BookOpenText, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, Coffee, Lightbulb, Pause, Play, RotateCcw, Timer } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useHydrated } from "@/app/components/useHydrated";
import { METHODS } from "@/lib/studyMethods";

/* Everything here is saved in the browser only (localStorage), so it works offline and needs no account data. */
const KEY = { log: "ewket.focusLog", note: "ewket.sq3r", exam: "ewket.examDate" };
const read = <T,>(key: string, fallback: T): T => { try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const write = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const today = () => new Date().toLocaleDateString("en-CA");

type Tab = "timer" | "sq3r" | "methods";
const TABS: { id: Tab; label: string; icon: typeof Timer }[] = [
  { id: "timer", label: "Focus timer", icon: Timer },
  { id: "sq3r", label: "SQ3R notebook", icon: BookOpenText },
  { id: "methods", label: "Study methods", icon: Lightbulb },
];

export default function StudyToolkit() {
  const hydrated = useHydrated();
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6">
      {hydrated ? <Toolkit /> : <div className="h-72 animate-pulse rounded-2xl bg-slate-100" />}
    </section>
  );
}

function Toolkit() {
  const [tab, setTab] = useState<Tab>("timer");
  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold">Study toolkit</h2>
          <p className="text-sm text-slate-500">Plan your time, read a chapter properly, and try a new way to study.</p>
        </div>
        <ExamCountdown />
      </div>
      <div role="tablist" aria-label="Study toolkit" className="mt-5 inline-flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-bold transition-colors ${tab === t.id ? "bg-white text-navy shadow-sm" : "text-slate-500 hover:text-navy"}`}>
            <t.icon size={15} />{t.label}
          </button>
        ))}
      </div>
      <div className="mt-6">
        {tab === "timer" && <FocusTimer />}
        {tab === "sq3r" && <Sq3rNotebook />}
        {tab === "methods" && <MethodList />}
      </div>
    </>
  );
}

/* ---------------- Exam countdown ---------------- */
function ExamCountdown() {
  const [date, setDate] = useState<string>(() => read(KEY.exam, ""));
  const [editing, setEditing] = useState(false);
  const days = date ? Math.ceil((new Date(`${date}T00:00:00`).getTime() - new Date(`${today()}T00:00:00`).getTime()) / 86_400_000) : null;
  const save = (v: string) => { setDate(v); write(KEY.exam, v); };

  if (!date || editing) {
    return (
      <label className="flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm">
        <CalendarDays size={16} className="text-royal" />
        <span className="text-slate-600">My exam date</span>
        <input type="date" min={today()} value={date} onChange={(e) => { save(e.target.value); if (e.target.value) setEditing(false); }} className="rounded-md bg-transparent text-sm font-semibold text-navy outline-none" />
      </label>
    );
  }
  return (
    <button type="button" onClick={() => setEditing(true)} title="Change exam date" className="rounded-xl border border-slate-200 px-4 py-2 text-left transition-colors hover:border-royal/40">
      {days !== null && days > 0 ? (
        <>
          <span className="block text-2xl font-extrabold tabular-nums text-navy">{days} <span className="text-sm font-semibold text-slate-500">day{days === 1 ? "" : "s"} to your exam</span></span>
          <span className="block text-xs text-slate-500">Two focus sessions a day is {days * 2} sessions before then.</span>
        </>
      ) : days === 0 ? <span className="font-extrabold text-navy">Your exam is today. Good luck.</span>
        : <span className="text-sm text-slate-500">Exam date has passed. Set a new one.</span>}
    </button>
  );
}

/* ---------------- Focus timer (Pomodoro) ---------------- */
const MODES = [
  { id: "25", focus: 25, rest: 5, label: "25 / 5" },
  { id: "50", focus: 50, rest: 10, label: "50 / 10" },
];
type Log = { date: string; sessions: number; minutes: number };
const readLog = (): Log => { const l = read<Log>(KEY.log, { date: today(), sessions: 0, minutes: 0 }); return l.date === today() ? l : { date: today(), sessions: 0, minutes: 0 }; };
const clock = (ms: number) => { const s = Math.ceil(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };

function chime() {
  try {
    const ctx = new AudioContext();
    [0, 0.25].forEach((at, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.value = i ? 1046 : 784;
      g.gain.setValueAtTime(0.15, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + 0.6);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + 0.6);
    });
  } catch {}
}

function FocusTimer() {
  const [modeId, setModeId] = useState(MODES[0].id);
  const mode = MODES.find((m) => m.id === modeId) ?? MODES[0];
  const [phase, setPhase] = useState<"focus" | "rest">("focus");
  const [endsAt, setEndsAt] = useState<number | null>(null);
  const [left, setLeft] = useState(mode.focus * 60_000);
  const [now, setNow] = useState(0);
  const [log, setLog] = useState<Log>(readLog);
  const [task, setTask] = useState("");
  const baseTitle = useRef("");

  const total = (phase === "focus" ? mode.focus : mode.rest) * 60_000;
  const remaining = endsAt ? Math.max(0, endsAt - now) : left;

  useEffect(() => {
    baseTitle.current = document.title;
    return () => { document.title = baseTitle.current; };
  }, []);

  // Put the page title back whenever the timer stops.
  useEffect(() => { if (endsAt === null && baseTitle.current) document.title = baseTitle.current; }, [endsAt]);

  useEffect(() => {
    if (!endsAt) return;
    const id = setInterval(() => {
      const t = Date.now();
      setNow(t);
      document.title = `${clock(Math.max(0, endsAt - t))} ${phase === "focus" ? "Focus" : "Break"}`;
      if (t < endsAt) return;
      chime();
      if (phase === "focus") {
        // Focus done: record it and roll straight into the break.
        setLog((l) => { const next = { date: today(), sessions: (l.date === today() ? l.sessions : 0) + 1, minutes: (l.date === today() ? l.minutes : 0) + mode.focus }; write(KEY.log, next); return next; });
        setPhase("rest");
        setEndsAt(t + mode.rest * 60_000);
      } else {
        // Break done: wait for the student to start the next round.
        setPhase("focus");
        setEndsAt(null);
        setLeft(mode.focus * 60_000);
      }
    }, 250);
    return () => clearInterval(id);
  }, [endsAt, phase, mode]);

  const start = () => { const t = Date.now(); setNow(t); setEndsAt(t + left); };
  const pause = () => { if (endsAt) setLeft(Math.max(0, endsAt - Date.now())); setEndsAt(null); };
  const reset = (m = mode) => { setEndsAt(null); setPhase("focus"); setLeft(m.focus * 60_000); };
  const skipBreak = () => reset();

  const R = 70, C = 2 * Math.PI * R;
  const progress = 1 - remaining / total;
  const running = endsAt !== null;

  return (
    <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-center">
      <div className="relative mx-auto h-48 w-48">
        <svg viewBox="0 0 160 160" className="h-full w-full -rotate-90">
          <circle cx="80" cy="80" r={R} fill="none" strokeWidth="10" className="stroke-slate-100" />
          <circle cx="80" cy="80" r={R} fill="none" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
            className={`transition-[stroke-dashoffset] duration-300 ${phase === "focus" ? "stroke-royal" : "stroke-emerald-500"}`} />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <p className={`text-xs font-bold ${phase === "focus" ? "text-royal" : "text-emerald-600"}`}>{phase === "focus" ? "Focus" : "Break"}</p>
            <p className="text-4xl font-extrabold tabular-nums text-navy">{clock(remaining)}</p>
            {task && phase === "focus" && <p className="mx-auto mt-1 max-w-[8.5rem] truncate text-xs text-slate-500">{task}</p>}
          </div>
        </div>
      </div>

      <div>
        <div className="flex flex-wrap items-center gap-2">
          {MODES.map((m) => (
            <button key={m.id} type="button" disabled={running} onClick={() => { setModeId(m.id); reset(m); }}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-colors disabled:opacity-50 ${m.id === modeId ? "border-navy bg-navy text-white" : "border-slate-200 text-slate-600 hover:border-royal/40"}`}>
              {m.label} min
            </button>
          ))}
        </div>
        <input value={task} onChange={(e) => setTask(e.target.value)} maxLength={60} placeholder="What are you working on? e.g. Physics, Unit 2"
          className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-royal" />
        <div className="mt-4 flex flex-wrap gap-2">
          {running
            ? <button type="button" onClick={pause} className="inline-flex items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white hover:bg-royal"><Pause size={16} /> Pause</button>
            : <button type="button" onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-2.5 text-sm font-bold text-navy hover:bg-[#ffc95c]"><Play size={16} /> {left < total ? "Resume" : phase === "focus" ? "Start focus" : "Start break"}</button>}
          <button type="button" onClick={() => reset()} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:border-royal/40"><RotateCcw size={15} /> Reset</button>
          {phase === "rest" && <button type="button" onClick={skipBreak} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-600 hover:border-royal/40"><Coffee size={15} /> Skip break</button>}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-sm">
          <p><b className="tabular-nums text-navy">{log.sessions}</b> <span className="text-slate-500">focus session{log.sessions === 1 ? "" : "s"} today</span></p>
          <p><b className="tabular-nums text-navy">{log.minutes}</b> <span className="text-slate-500">minutes focused</span></p>
          <div className="flex gap-1" aria-label={`${log.sessions % 4} of 4 rounds before a long break`}>
            {Array.from({ length: 4 }, (_, i) => <span key={i} className={`h-2.5 w-6 rounded-full ${i < log.sessions % 4 ? "bg-royal" : "bg-slate-200"}`} />)}
          </div>
        </div>
        <p className="mt-2 text-xs text-slate-500">{log.sessions > 0 && log.sessions % 4 === 0 ? "Four rounds done. Take a longer break of 20 to 30 minutes." : "Phone away, one task only. A chime plays when the time is up."}</p>
      </div>
    </div>
  );
}

/* ---------------- SQ3R notebook ---------------- */
type Note = { subject: string; chapter: string; survey: string; questions: string; read: string; recite: string; known: number[] };
const EMPTY: Note = { subject: "", chapter: "", survey: "", questions: "", read: "", recite: "", known: [] };
const STEPS: { letter: string; title: string; field?: keyof Pick<Note, "survey" | "questions" | "read" | "recite">; help: string; placeholder: string }[] = [
  { letter: "S", title: "Survey", field: "survey", help: "Skim the chapter for two or three minutes: headings, bold words, diagrams and the summary. What is it about?", placeholder: "Main headings and what the chapter covers..." },
  { letter: "Q", title: "Question", field: "questions", help: "Turn each heading into a question. Write one question per line.", placeholder: "What are the stages of mitosis?\nWhy do cells divide?" },
  { letter: "R", title: "Read", field: "read", help: "Read one section at a time and note the answers to your questions, briefly.", placeholder: "Short notes and key facts..." },
  { letter: "R", title: "Recite", field: "recite", help: "Close the book. Answer your questions from memory, in your own words.", placeholder: "Answers from memory..." },
  { letter: "R", title: "Review", help: "Go through your questions without looking at the book. Tick the ones you can answer.", placeholder: "" },
];

function Sq3rNotebook() {
  const [note, setNote] = useState<Note>(() => ({ ...EMPTY, ...read<Partial<Note>>(KEY.note, {}) }));
  const [step, setStep] = useState(0);
  useEffect(() => { write(KEY.note, note); }, [note]);

  const questions = note.questions.split("\n").map((q) => q.trim()).filter(Boolean);
  const current = STEPS[step];
  const filled = (i: number) => { const f = STEPS[i].field; return f ? note[f].trim().length > 0 : questions.length > 0 && note.known.length >= questions.length; };
  const set = (patch: Partial<Note>) => setNote((n) => ({ ...n, ...patch }));

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={note.subject} onChange={(e) => set({ subject: e.target.value })} placeholder="Subject, e.g. Biology" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-royal" />
        <input value={note.chapter} onChange={(e) => set({ chapter: e.target.value })} placeholder="Chapter or unit, e.g. Unit 3: Cell division" className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-royal" />
      </div>

      <ol className="mt-5 grid grid-cols-5 gap-2">
        {STEPS.map((s, i) => (
          <li key={s.title}>
            <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
              className={`flex w-full flex-col items-center gap-1 rounded-xl border px-1 py-2.5 transition-colors ${i === step ? "border-navy bg-navy text-white" : "border-slate-200 hover:border-royal/40"}`}>
              <span className={`grid h-8 w-8 place-items-center rounded-lg text-sm font-extrabold ${i === step ? "bg-gold text-navy" : filled(i) ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-navy"}`}>
                {filled(i) && i !== step ? <Check size={15} /> : s.letter}
              </span>
              <span className="text-xs font-bold">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div key={step} initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} transition={{ duration: 0.15 }} className="mt-5">
          <p className="text-sm text-slate-600"><b className="text-navy">{current.title}.</b> {current.help}</p>
          {step === 3 && questions.length > 0 && (
            <ul className="mt-3 grid gap-1 rounded-xl bg-slate-50 p-3 text-sm text-slate-700">{questions.map((q, i) => <li key={i}>{i + 1}. {q}</li>)}</ul>
          )}
          {current.field ? (
            <textarea value={note[current.field]} onChange={(e) => set({ [current.field as string]: e.target.value } as Partial<Note>)} rows={6} placeholder={current.placeholder}
              className="mt-3 w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm leading-6 outline-none focus:border-royal" />
          ) : questions.length ? (
            <div className="mt-3">
              <ul className="grid gap-2">
                {questions.map((q, i) => {
                  const ok = note.known.includes(i);
                  return (
                    <li key={i}>
                      <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${ok ? "border-emerald-200 bg-emerald-50" : "border-slate-200 hover:border-royal/40"}`}>
                        <input type="checkbox" checked={ok} onChange={() => set({ known: ok ? note.known.filter((k) => k !== i) : [...note.known, i] })} className="mt-0.5 h-4 w-4 accent-emerald-600" />
                        <span>{q}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-sm text-slate-600">
                {note.known.filter((k) => k < questions.length).length === questions.length
                  ? "You can answer every question. Review again tomorrow, then practise exam questions on this chapter."
                  : `${note.known.filter((k) => k < questions.length).length} of ${questions.length} answered. Read the sections for the rest again, then come back.`}
              </p>
            </div>
          ) : <p className="mt-3 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">Write your questions in the Question step first.</p>}
        </motion.div>
      </AnimatePresence>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <button type="button" onClick={() => { if (window.confirm("Clear this notebook and start a new chapter?")) { setNote(EMPTY); setStep(0); } }} className="text-sm font-bold text-slate-500 hover:text-red-600">Start a new chapter</button>
        <div className="flex gap-2">
          <button type="button" disabled={step === 0} onClick={() => setStep((s) => s - 1)} className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-4 py-2 text-sm font-bold text-slate-600 hover:border-royal/40 disabled:opacity-40"><ChevronLeft size={16} /> Back</button>
          <button type="button" disabled={step === STEPS.length - 1} onClick={() => setStep((s) => s + 1)} className="inline-flex items-center gap-1 rounded-xl bg-navy px-4 py-2 text-sm font-bold text-white hover:bg-royal disabled:opacity-40">Next <ChevronRight size={16} /></button>
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-400">Saved on this device as you type.</p>
    </div>
  );
}

/* ---------------- Study methods ---------------- */
function MethodList() {
  const [open, setOpen] = useState<string | null>(METHODS[0].id);
  return (
    <ul className="grid gap-2">
      {METHODS.map((m) => {
        const on = open === m.id;
        return (
          <li key={m.id} className="rounded-xl border border-slate-200">
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? null : m.id)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
              <span><span className="block font-bold">{m.name}</span><span className="text-sm text-slate-500">{m.short}</span></span>
              <ChevronDown size={18} className={`shrink-0 text-slate-400 transition-transform ${on ? "rotate-180" : ""}`} />
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                  <div className="border-t border-slate-100 px-4 py-4">
                    <p className="text-sm text-slate-600"><b className="text-navy">Best for:</b> {m.bestFor}</p>
                    <ol className="mt-3 grid gap-2.5">
                      {m.steps.map((s, i) => (
                        <li key={s.title} className="flex gap-3 text-sm">
                          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-slate-100 text-xs font-extrabold text-navy">{m.id === "sq3r" ? s.title.charAt(0) : i + 1}</span>
                          <span><b>{s.title}.</b> <span className="text-slate-600">{s.text}</span></span>
                        </li>
                      ))}
                    </ol>
                    <p className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-slate-700"><b className="text-navy">Example.</b> {m.example}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}
