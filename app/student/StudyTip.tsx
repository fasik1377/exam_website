"use client";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { ChevronLeft, ChevronRight, Lightbulb, Pause, Play } from "lucide-react";
import { useState } from "react";
import { useHydrated } from "@/app/components/useHydrated";
import { useReducedMotionSafe } from "@/app/components/useReducedMotionSafe";
import { TIPS, tipFor } from "@/lib/studyMethods";

const SECONDS = 12;

/**
 * Study tip carousel: today's tip first, then a new one every 12 seconds (paused on hover or
 * with the pause button). Each change switches the bulb on and writes the tip in word by word.
 */
export default function StudyTip() {
  const hydrated = useHydrated();
  // The tip depends on today's date, so it is only chosen in the browser.
  if (!hydrated) return <div className="mt-4 h-[7.5rem] animate-pulse rounded-2xl bg-slate-100" />;
  return <TipCarousel />;
}

function TipCarousel() {
  const [offset, setOffset] = useState(0);
  const [dir, setDir] = useState(1);
  const [playing, setPlaying] = useState(true);
  const [hover, setHover] = useState(false);
  const reduce = useReducedMotionSafe();
  const [start] = useState(() => new Date());
  const tip = tipFor(start, offset);
  const number = TIPS.indexOf(tip) + 1;
  const go = (step: number) => { setDir(step); setOffset((o) => o + step); };
  const auto = playing && !reduce;

  return (
    <MotionConfig reducedMotion="user">
      <div className="group relative mt-4 overflow-hidden rounded-2xl bg-navy p-4 text-white" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
        <div className="flex items-start gap-4">
          {/* The bulb switches on for every new tip */}
          <span className="relative mt-0.5 grid h-11 w-11 shrink-0 place-items-center">
            {!reduce && <motion.span key={`ring-${offset}`} aria-hidden className="absolute inset-0 rounded-full bg-gold/40" initial={{ scale: 0.6, opacity: 0.9 }} animate={{ scale: 1.9, opacity: 0 }} transition={{ duration: 0.9, ease: "easeOut" }} />}
            <motion.span key={`bulb-${offset}`} className="relative grid h-11 w-11 place-items-center rounded-full bg-gold text-navy" initial={{ rotate: -18, scale: 0.7, backgroundColor: "#334155" }} animate={{ rotate: [-18, 10, 0], scale: 1, backgroundColor: "#F4B740" }} transition={{ duration: 0.6 }}>
              <Lightbulb size={20} />
            </motion.span>
          </span>

          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-gold">{offset === 0 ? "Tip of the day" : "Study tip"} <span className="text-white/50">· {number} of {TIPS.length}</span></p>
              <div className="flex items-center gap-0.5">
                <button type="button" onClick={() => go(-1)} aria-label="Previous tip" className="grid h-7 w-7 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"><ChevronLeft size={16} /></button>
                {!reduce && (
                  <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause tips" : "Play tips"} className="grid h-7 w-7 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white">
                    {playing ? <Pause size={14} /> : <Play size={14} />}
                  </button>
                )}
                <button type="button" onClick={() => go(1)} aria-label="Next tip" className="grid h-7 w-7 place-items-center rounded-md text-white/70 hover:bg-white/10 hover:text-white"><ChevronRight size={16} /></button>
              </div>
            </div>

            <div className="relative mt-1 min-h-[3.25rem]" aria-live="polite">
              <AnimatePresence mode="wait" custom={dir} initial={false}>
                <motion.p key={offset} custom={dir} className="text-[15px] font-medium leading-6"
                  initial="enter" animate="center" exit="leave"
                  variants={{
                    enter: (d: number) => ({ opacity: 0, x: d * 24 }),
                    center: { opacity: 1, x: 0, transition: { staggerChildren: 0.03 } },
                    leave: (d: number) => ({ opacity: 0, x: d * -24, transition: { duration: 0.18 } }),
                  }}>
                  {tip.split(" ").map((w, i) => (
                    <motion.span key={i} className="inline-block whitespace-pre" variants={{ enter: { opacity: 0, y: 6, filter: "blur(3px)" }, center: { opacity: 1, y: 0, filter: "blur(0px)" } }}>
                      {w}{" "}
                    </motion.span>
                  ))}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Time until the next tip; restarts for every tip and stops while paused or hovered. */}
        {auto && (
          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 bg-white/10">
            <span key={offset} className="tip-progress block h-full bg-gold" style={{ animationDuration: `${SECONDS}s`, animationPlayState: hover ? "paused" : "running" }} onAnimationEnd={() => go(1)} />
          </span>
        )}
      </div>
    </MotionConfig>
  );
}
