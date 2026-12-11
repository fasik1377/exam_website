/**
 * Santa's sleigh, pulled by two reindeer, flying across the Christmas card. His sack is full of
 * books (a study theme). Pure SVG + CSS animation (globals.css, "santa-"), so it costs no JavaScript.
 * With reduced motion it is parked, still, in the top corner.
 */
const SUIT = "#d63a3a";
const GOLD = "#F4B740";
const FUR = "#ffffff";
const SKIN = "#f2c9a8";
const DEER = "#9a6a3f";

function Reindeer({ x, delay }: { x: number; delay: number }) {
  // Legs swing in pairs: front and back legs move opposite each other.
  const leg = (lx: number, phase: number) => (
    <line x1={lx} y1="52" x2={lx} y2="64" stroke={DEER} strokeWidth="2.6" strokeLinecap="round" className="santa-leg" style={{ animationDelay: `${delay + phase}s` }} />
  );
  return (
    <g transform={`translate(${x} 0)`}>
      {leg(4, 0)}{leg(8, 0.18)}{leg(22, 0.18)}{leg(26, 0)}
      <ellipse cx="15" cy="48" rx="15" ry="7.5" fill={DEER} />
      <path d="M26 46 Q30 38 33 34" stroke={DEER} strokeWidth="5" strokeLinecap="round" fill="none" />
      <ellipse cx="36" cy="32" rx="6" ry="4.5" fill={DEER} />
      <circle cx="41" cy="33" r="1.6" fill="#3b2414" />
      <circle cx="35.5" cy="30.5" r="1" fill="#1f130a" />
      {/* Antlers */}
      <path d="M33 28 L30 19 M31 22 L27 20 M36 28 L38 18 M37.5 21 L41 18" stroke={GOLD} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      <path d="M1 46 Q-3 44 -2 41" stroke={DEER} strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </g>
  );
}

export default function SantaSleigh() {
  return (
    <div aria-hidden className="santa-fly pointer-events-none absolute top-3 z-0 w-44 sm:top-4 sm:w-60">
      {/* Gold sparkle trail behind the sleigh */}
      <div className="absolute -left-10 top-1/2 flex -translate-y-1/2 gap-2.5">
        {[0, 0.2, 0.4, 0.6].map((d, i) => (
          <span key={i} className="santa-spark block rounded-full" style={{ width: 6 - i, height: 6 - i, background: GOLD, animationDelay: `${d}s` }} />
        ))}
      </div>
      <svg viewBox="-6 0 232 78" className="santa-bob block h-auto w-full overflow-visible">
        {/* Reins */}
        <path d="M86 40 Q120 34 150 44 M150 44 L186 44" stroke="#c9a46a" strokeWidth="1.2" fill="none" />

        <Reindeer x={146} delay={0} />
        <Reindeer x={182} delay={0.1} />

        {/* Sack of books behind Santa */}
        <g>
          <rect x="17" y="12" width="7" height="18" rx="1.2" fill={GOLD} transform="rotate(-14 20 21)" />
          <rect x="25" y="9" width="7" height="20" rx="1.2" fill={FUR} />
          <rect x="33" y="13" width="6" height="16" rx="1.2" fill="#155EEF" transform="rotate(12 36 21)" />
          <ellipse cx="29" cy="36" rx="16" ry="12" fill="#155EEF" />
          <path d="M18 27 Q29 31 40 27" stroke="#0B1F3A" strokeWidth="1.6" fill="none" opacity="0.5" />
        </g>

        {/* Santa */}
        <g>
          <ellipse cx="64" cy="42" rx="13" ry="12" fill={SUIT} />
          <rect x="52" y="44" width="24" height="3.5" rx="1.5" fill="#0B1F3A" />
          <rect x="62" y="43.5" width="4.5" height="4.5" rx="1" fill={GOLD} />
          <circle cx="66" cy="25" r="7.5" fill={SKIN} />
          <path d="M58.5 26 Q59 37 66 38 Q73 37 73.5 26 Q70 30 66 30 Q62 30 58.5 26 Z" fill={FUR} />
          <circle cx="63.5" cy="24" r="1" fill="#1f130a" />
          <circle cx="68.5" cy="24" r="1" fill="#1f130a" />
          <circle cx="66" cy="27" r="1.4" fill="#e89a86" />
          {/* Hat */}
          <path d="M58 20 Q60 9 70 8 Q78 9 80 15 L74 19 Z" fill={SUIT} />
          <rect x="57" y="18" width="18" height="4.5" rx="2.2" fill={FUR} />
          <circle cx="80" cy="15.5" r="3" fill={FUR} />
          {/* Waving arm */}
          <g className="santa-wave" style={{ transformOrigin: "74px 37px" }}>
            <path d="M74 37 L84 26" stroke={SUIT} strokeWidth="5.5" strokeLinecap="round" />
            <circle cx="85" cy="24.5" r="3.4" fill="#0B1F3A" />
          </g>
        </g>

        {/* Sleigh */}
        <path d="M6 38 Q4 62 26 62 L84 62 Q96 62 96 48 L96 40 L78 46 L30 46 Q20 46 18 38 Z" fill={GOLD} />
        <path d="M26 54 L84 54" stroke="#0B1F3A" strokeWidth="1.4" opacity="0.35" />
        <path d="M2 70 L90 70 Q104 70 104 60" stroke={GOLD} strokeWidth="3" strokeLinecap="round" fill="none" />
        <path d="M26 62 L24 70 M76 62 L78 70" stroke={GOLD} strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
