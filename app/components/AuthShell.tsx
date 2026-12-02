"use client";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/app/components/useReducedMotionSafe";
import ThemeToggle from "@/app/components/ThemeToggle";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useState, type InputHTMLAttributes, type ReactNode } from "react";

type ShellProps = { eyebrow: string; title: string; description: string; points: string[]; children: ReactNode };

/** Centred sign-in / sign-up layout: the logo sits on top of a white card on the brand navy. */
export default function AuthShell({ eyebrow, title, points, children }: ShellProps) {
  const reduce = useReducedMotionSafe();
  return (
    <main className="flex min-h-dvh flex-col bg-navy text-navy">

      <header className="relative flex items-center justify-between px-5 py-5 sm:px-8">
        <Link href="/" className="inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-white/85 transition-colors hover:bg-white/10 hover:text-white"><ArrowLeft size={16} /> Back home</Link>
        <span className="flex items-center gap-3"><span className="hidden text-sm text-white/60 sm:block">{eyebrow}</span><ThemeToggle tone="light" /></span>
      </header>

      <div className="relative flex flex-1 flex-col items-center justify-center px-4 pb-10 pt-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="relative w-full max-w-md"
        >
          {/* Logo, centred on the card's top edge */}
          <div className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1/2">
            <div className="grid h-28 w-28 place-items-center rounded-full bg-gold p-1">
              <Link href="/" aria-label="እውቀትNET home" className="grid h-full w-full place-items-center rounded-full bg-white p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/logo-trimmed.png" alt="እውቀትNET" className="h-full w-full object-contain" />
              </Link>
            </div>
          </div>

          <div className="rounded-2xl bg-white px-6 pb-8 pt-18 sm:px-9">
            <p className="text-center text-sm font-semibold text-slate-500">{title}</p>
            <div className="mt-6">{children}</div>
          </div>
        </motion.div>

        <ul className="mt-8 flex max-w-2xl flex-wrap justify-center gap-x-5 gap-y-2">
          {points.map((point) => (
            <li key={point} className="inline-flex items-center gap-1.5 text-sm text-white/80">
              <CheckCircle2 size={15} className="text-gold" />{point}
            </li>
          ))}
        </ul>
        <p className="mt-5 font-amharic text-sm text-white/50">ዕውቀት ለሁሉም፣ ስኬት ለሁሉም።</p>
      </div>
    </main>
  );
}


type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string; icon?: ReactNode };

export function Field({ label, icon, type, ...props }: FieldProps) {
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return (
    <label className="block text-sm font-semibold">
      {label}
      <span className="mt-2 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/60 px-3.5 transition focus-within:border-royal focus-within:bg-white focus-within:ring-4 focus-within:ring-royal/10">
        {icon && <span className="text-slate-400">{icon}</span>}
        <input {...props} type={isPassword && show ? "text" : type} className="w-full bg-transparent py-3 font-normal outline-none placeholder:text-slate-400" />
        {isPassword && (
          <button type="button" onClick={() => setShow(!show)} className="text-slate-400 hover:text-navy" aria-label={show ? "Hide password" : "Show password"}>
            {show ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        )}
      </span>
    </label>
  );
}

export function SubmitButton({ loading, children, loadingText }: { loading: boolean; children: ReactNode; loadingText: string }) {
  return (
    <motion.button whileHover={loading ? undefined : { y: -1 }} whileTap={loading ? undefined : { scale: 0.98 }} disabled={loading} className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy px-4 py-3.5 font-bold text-white transition hover:shadow-royal/40 disabled:opacity-70">
      {loading ? <><LoaderCircle size={18} className="animate-spin" /> {loadingText}</> : children}
    </motion.button>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <motion.p role="alert" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }} transition={{ duration: 0.4 }} className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm font-semibold text-red-700">
      {message}
    </motion.p>
  );
}
