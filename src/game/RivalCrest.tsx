// The rival's crest (21.0, studio review Phase 3): a fictional heraldic shield for the Vardan Directorate, so the
// other side has a face in the Intel tab. Plain heraldry only: a shield, a chevron, a tower and a star.

/** The Vardan Directorate's crest, `size` pixels wide. */
export default function RivalCrest({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 40 46" role="img" aria-label="Crest of the Vardan Directorate" className="shrink-0">
      <defs>
        <linearGradient id="rival-crest-field" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#8e2a2a" />
          <stop offset="1" stopColor="#4a1214" />
        </linearGradient>
      </defs>
      {/* The shield, with a bronze rim. */}
      <path d="M3 3H37V22Q37 36 20 43Q3 36 3 22Z" fill="url(#rival-crest-field)" stroke="rgb(var(--fc-bronze))" strokeWidth={1.6} />
      {/* A black chevron across the lower field. */}
      <path d="M5 32L20 20L35 32V26L20 14L5 26Z" fill="#1a0b0c" opacity={0.9} />
      {/* A tower on the chief. */}
      <g fill="#e6d2b0">
        <path d="M15 13V7H17V9H19V7H21V9H23V7H25V13Z" />
        <rect x={19} y={10.6} width={2} height={2.4} fill="#4a1214" />
      </g>
      {/* A star in the base. */}
      <path d="M20 29.5L21.2 32.6L24.4 32.7L21.9 34.7L22.8 37.8L20 36L17.2 37.8L18.1 34.7L15.6 32.7L18.8 32.6Z" fill="#e6d2b0" />
      {/* Light across the top. */}
      <path d="M4.5 4.5H35.5V9Q20 7 4.5 11Z" fill="rgba(255,255,255,0.08)" />
    </svg>
  );
}
