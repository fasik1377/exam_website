"use client";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Atom, BatteryCharging, BookOpen, Calculator, GraduationCap, Lightbulb, ListChecks, PenLine, Target, X } from "lucide-react";
import { useState } from "react";
import { useHydrated } from "@/app/components/useHydrated";
import SantaSleigh from "@/app/components/SantaSleigh";

/**
 * Christmas greeting in the site's navy and gold, with a study theme: a Christmas tree made of
 * books. Shown from 1 December to 10 January (covers 25 December and Ethiopian Christmas, Genna,
 * on 7 January). Closing it hides it for the rest of that season.
 */
const SEASON = { from: [12, 1], to: [1, 10] } as const; // [month, day]
const NAVY_CARD = "#0f2747"; // a touch lighter than the navy page so the card stands out on the hero

function seasonKey(now: Date) {
  const m = now.getMonth() + 1, d = now.getDate();
  const afterStart = m > SEASON.from[0] || (m === SEASON.from[0] && d >= SEASON.from[1]);
  const beforeEnd = m < SEASON.to[0] || (m === SEASON.to[0] && d <= SEASON.to[1]);
  if (!afterStart && !beforeEnd) return null;
  // The season that starts in December 2026 is "2026", including its January days.
  return `ewket.christmas.${afterStart ? now.getFullYear() : now.getFullYear() - 1}`;
}

const AMHARIC = "እንኳን ለጌታችንና ለመድኃኒታችን ለኢየሱስ ክርስቶስ የልደት በዓል በሰላም አደረሳችሁ";

/* Study icons drifting in the background: [icon, left %, top %, size, delay s] */
const FLOATERS = [
  [GraduationCap, 4, 12, 30, 0], [BookOpen, 88, 10, 28, 1.2], [PenLine, 70, 74, 24, 0.6], [Atom, 46, 8, 22, 2],
  [Calculator, 94, 62, 24, 1.6], [Lightbulb, 30, 80, 22, 2.4], [BookOpen, 14, 70, 20, 0.9],
] as const;
/* Gold sparkles: [left %, top %, size px, delay s] */
const SPARKS: [number, number, number, number][] = [[10, 30, 3, 0], [24, 14, 2, 1.1], [38, 88, 2, 2], [58, 20, 3, 0.5], [66, 90, 2, 1.7], [80, 36, 2, 0.8], [96, 24, 3, 2.3], [52, 60, 2, 1.4]];

const GOALS = [
  { icon: BatteryCharging, text: "Rest and recharge" },
  { icon: ListChecks, text: "Practise 10 questions a day" },
  { icon: Target, text: "Start the new year ready" },
];

export default function ChristmasGreeting({ className = "", practiceHref = "#grades" }: { className?: string; practiceHref?: string }) {
  const hydrated = useHydrated();
  // Depends on today's date and on this browser's storage, so it is decided in the browser only.
  if (!hydrated) return null;
  return <Greeting className={className} practiceHref={practiceHref} />;
}

function Greeting({ className, practiceHref }: { className: string; practiceHref: string }) {
  const [key] = useState(() => seasonKey(new Date()));
  const [open, setOpen] = useState(() => { try { return !!key && localStorage.getItem(key) !== "closed"; } catch { return !!key; } });
  const close = () => { setOpen(false); try { if (key) localStorage.setItem(key, "closed"); } catch {} };

  return (
    <AnimatePresence initial>
      {open && (
        <motion.div className={className} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}>
          <motion.section aria-label="Merry Christmas" initial={{ y: -16, scale: 0.98 }} animate={{ y: 0, scale: 1 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ backgroundColor: NAVY_CARD }} className="relative overflow-hidden rounded-3xl px-5 pb-7 pt-20 text-white ring-1 ring-gold/40 sm:px-8 sm:pb-8 sm:pt-28">
            {/* Gold rule along the top, drawn from left to right */}
            <span aria-hidden className="xmas-rule absolute inset-x-0 top-0 h-1 origin-left bg-gold" />

            {/* Background: drifting study icons and gold sparkles */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              {FLOATERS.map(([Icon, x, y, size, delay], i) => (
                <span key={i} className="xmas-float absolute text-white/[.07]" style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${delay}s` }}><Icon size={size} /></span>
              ))}
              {SPARKS.map(([x, y, s, delay], i) => (
                <span key={i} className="xmas-twinkle absolute rounded-full" style={{ background: "#F4B740", left: `${x}%`, top: `${y}%`, width: s, height: s, animationDelay: `${delay}s` }} />
              ))}
            </div>

            {/* Santa flies across the sky lane above the content */}
            <SantaSleigh />

            <button type="button" onClick={close} aria-label="Close the Christmas greeting" className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full text-white/60 transition-colors hover:bg-white/10 hover:text-white">
              <X size={18} />
            </button>

            <div className="relative flex flex-col items-center gap-6 text-center md:flex-row md:items-center md:gap-9 md:text-left">
              <BookTree />

              <div className="min-w-0 flex-1">
                <p className="xmas-rise text-sm font-semibold text-gold" style={{ animationDelay: "0.2s" }}>Season&apos;s greetings from እውቀትNET</p>
                <h2 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {"Merry Christmas".split("").map((c, i) => (
                    <span key={i} className="xmas-letter inline-block whitespace-pre" style={{ animationDelay: `${0.35 + i * 0.045}s` }}>{c}</span>
                  ))}
                </h2>
                <p className="xmas-rise mt-3 font-amharic text-lg font-bold leading-relaxed text-gold sm:text-xl" style={{ animationDelay: "1s" }}>{AMHARIC}</p>
                <p className="xmas-rise mx-auto mt-3 max-w-2xl text-sm leading-6 text-white/80 sm:text-base md:mx-0" style={{ animationDelay: "1.3s" }}>
                  To every student: enjoy the holiday with your family and rest well. When you are ready, keep learning a little every day. Each question you practise brings you closer to success in the national exam.
                </p>

                <ul className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                  {GOALS.map(({ icon: Icon, text }, i) => (
                    <li key={text} className="xmas-pop inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-semibold ring-1 ring-white/10" style={{ animationDelay: `${1.6 + i * 0.15}s` }}>
                      <Icon size={16} className="text-gold" />{text}
                    </li>
                  ))}
                </ul>

                <div className="xmas-rise mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-3 md:justify-start" style={{ animationDelay: "2.1s" }}>
                  <a href={practiceHref} className="group inline-flex items-center gap-2 rounded-xl bg-gold px-5 py-3 text-sm font-bold text-navy transition-colors hover:bg-[#ffc95c]">
                    Start a holiday practice <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                  </a>
                  <span className="text-sm font-semibold text-white/70"><span className="font-amharic text-gold">መልካም በዓል!</span> Happy holidays.</span>
                </div>
              </div>
            </div>
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** A Christmas tree made of stacked books on a pencil trunk, with the star on top. Books drop in one by one. */
function BookTree() {
  // [x, y, width, colour, spine-band colour, delay]
  const books: [number, number, number, string, string, number][] = [
    [42, 34, 36, "#F4B740", "#0B1F3A", 0.55],
    [34, 52, 52, "#155EEF", "#F4B740", 0.4],
    [26, 70, 68, "#ffffff", "#155EEF", 0.25],
    [18, 88, 84, "#F4B740", "#0B1F3A", 0.1],
  ];
  return (
    <div aria-hidden className="relative h-36 w-32 shrink-0 sm:h-40 sm:w-36 md:h-52 md:w-44">
      <span className="xmas-glow absolute left-1/2 top-0 -ml-8 h-16 w-16 rounded-full bg-gold/30 blur-xl" />
      <svg viewBox="0 0 120 140" className="relative h-full w-full overflow-visible">
        {/* Pencil trunk */}
        <g className="xmas-book" style={{ animationDelay: "0s" }}>
          <rect x="54" y="106" width="12" height="20" rx="1.5" fill="#F4B740" />
          <rect x="54" y="106" width="12" height="4" fill="#cbd5e1" />
          <path d="M54 126 L66 126 L60 136 Z" fill="#f5d9a8" />
          <path d="M58 132.6 L62 132.6 L60 136 Z" fill="#0B1F3A" />
        </g>
        {/* Books, widest at the bottom */}
        {books.map(([x, y, w, fill, band, delay], i) => (
          <g key={i} className="xmas-book" style={{ animationDelay: `${delay + 0.15}s` }}>
            <rect x={x} y={y} width={w} height="17" rx="2.5" fill={fill} />
            <rect x={x + w - 6} y={y + 2} width="4" height="13" rx="1" fill="#ffffff" opacity={fill === "#ffffff" ? 0 : 0.85} />
            {fill === "#ffffff" && <rect x={x} y={y} width={w} height="17" rx="2.5" fill="none" stroke="#cbd5e1" />}
            <rect x={x + 6} y={y + 6} width={Math.max(10, w * 0.35)} height="5" rx="1" fill={band} opacity="0.85" />
          </g>
        ))}
        {/* Ornaments */}
        {[[50, 44, "#ffffff"], [74, 60, "#ffffff"], [40, 78, "#F4B740"], [84, 96, "#0B1F3A"], [32, 96, "#ffffff"]].map(([cx, cy, c], i) => (
          <circle key={i} className="xmas-ornament" cx={cx as number} cy={cy as number} r="2.6" fill={c as string} style={{ animationDelay: `${1 + i * 0.12}s` }} />
        ))}
        {/* Star */}
        <g className="xmas-star">
          <path d="M60 2 L63.5 14.5 L76 18 L63.5 21.5 L60 34 L56.5 21.5 L44 18 L56.5 14.5 Z" fill="#F4B740" />
          <circle cx="60" cy="18" r="3" fill="#fffbe9" />
        </g>
      </svg>
    </div>
  );
}
