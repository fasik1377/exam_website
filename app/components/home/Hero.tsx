"use client";
import { useReducedMotionSafe } from "@/app/components/useReducedMotionSafe";
import { ArrowRight, Atom, BookOpenText, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { useSubjects } from "@/app/components/useSubjects";
import GeoGlobe from "./GeoGlobe";
import HistoryTimeline from "./HistoryTimeline";
import SolarSystem from "./SolarSystem";

const STATS = [
  { value: 4, label: "Grades (9–12)" },
  { value: 2, label: "Streams" },
  { value: 0, label: "Exam subjects" }, // filled with the live subject count
  { value: 10, label: "Free questions per subject" },
];


export default function Hero() {
  const SUBJECTS = useSubjects();
  const NATURAL = SUBJECTS.filter((s) => s.streams.length === 1 && s.streams[0] === "natural").map((s) => s.name);
  const SOCIAL = SUBJECTS.filter((s) => s.streams.length === 1 && s.streams[0] === "social").map((s) => s.name);
  const COMMON = SUBJECTS.filter((s) => s.streams.length > 1).map((s) => s.name);
  const stats = STATS.map((s) => (s.label === "Exam subjects" ? { ...s, value: SUBJECTS.length } : s));
  const reduce = useReducedMotionSafe();

  return (
    <section id="home" className="relative overflow-hidden bg-navy text-white">

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 pb-16 pt-12 lg:grid-cols-[1.05fr_.95fr] lg:px-8 lg:pb-20 lg:pt-16">
        <div className="min-w-0">
          <h1 className="max-w-2xl text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.4rem]">
            Prepare for the Ethiopian national exam, Grades 9 to 12.
          </h1>

          <p className="mt-5 font-amharic text-lg font-bold text-gold">እውቀት ለሁሉም!</p>

          <p className="mt-3 max-w-xl text-lg leading-8 text-white/80">
            Practise past and model exam questions in every Natural and Social Science subject. Each answer is marked straight away and explained by a teacher.
          </p>

          <div className="mt-6 grid max-w-xl gap-2.5 text-sm">
            <StreamRow icon={<Atom size={15} />} label="Natural Science" subjects={NATURAL} />
            <StreamRow icon={<BookOpenText size={15} />} label="Social Science" subjects={SOCIAL} />
            <StreamRow icon={<CheckCircle2 size={15} />} label="Both streams" subjects={COMMON} muted />
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#grades" className="inline-flex items-center gap-2 rounded-xl bg-gold px-6 py-3.5 text-sm font-bold text-navy transition-colors hover:bg-[#ffc95c]">
              Start practising <ArrowRight size={17} />
            </a>
            <Link href="/signup" className="inline-flex items-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold text-white ring-1 ring-white/30 transition-colors hover:bg-white/10">
              Create a free account
            </Link>
          </div>
        </div>

        {/* Learning universe: solar system (science), timeline (history), globe (geography) */}
        <div className="min-w-0">
          <div className="relative mx-auto w-full max-w-[34rem]">
            <div className="mx-auto w-[88%] sm:w-[80%]"><SolarSystem reduce={reduce} /></div>
            <div className="mt-6 flex flex-col items-center gap-3 sm:mt-0 sm:block">
              <div className="sm:absolute sm:-left-4 sm:top-0"><HistoryTimeline reduce={reduce} /></div>
              <div className="sm:absolute sm:-right-2 sm:bottom-[8%]"><GeoGlobe reduce={reduce} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="relative border-t border-white/10">
        <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-5 py-8 sm:grid-cols-4 lg:px-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="mt-1 text-sm text-white/65">{stat.label}</dt>
              <dd className="text-3xl font-extrabold tabular-nums text-white">{stat.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function StreamRow({ icon, label, subjects, muted = false }: { icon: ReactNode; label: string; subjects: string[]; muted?: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className={`inline-flex w-36 shrink-0 items-center gap-1.5 text-sm font-semibold ${muted ? "text-white/60" : "text-gold"}`}>{icon}{label}</span>
      {subjects.map((name) => (
        <span key={name} className="rounded-md bg-white/10 px-2.5 py-1 text-xs font-semibold text-white">{name}</span>
      ))}
    </div>
  );
}

