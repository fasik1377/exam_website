/** Leaderboard position: a numbered circle, gold / silver / bronze for the top three. */
const TONE = ["bg-slate-100 text-slate-600", "bg-gold text-navy", "bg-slate-300 text-navy", "bg-[#d9a066] text-navy"];

export default function RankBadge({ rank, size = "sm" }: { rank: number; size?: "sm" | "lg" }) {
  return (
    <span aria-label={`Rank ${rank}`} className={`inline-grid shrink-0 place-items-center rounded-full font-extrabold tabular-nums ${TONE[rank <= 3 ? rank : 0]} ${size === "lg" ? "h-12 w-12 text-lg" : "h-7 w-7 text-xs"}`}>
      {rank}
    </span>
  );
}
