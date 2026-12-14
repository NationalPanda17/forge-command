// The term's grade as a struck medal (21.0, studio review Phase 3): a toothed seal on two ribbon tails, in gold for an
// A, silver for a B, bronze for a C or D, and dark iron, cracked, for an F. The letter is always written, so the grade
// never rests on the metal's colour.
type Grade = 'A' | 'B' | 'C' | 'D' | 'F';

const METAL: Record<Grade, { hi: string; mid: string; lo: string; ink: string; ribbon: string }> = {
  A: { hi: '#fff0b8', mid: '#e0b24a', lo: '#8a5f17', ink: '#3b2606', ribbon: '#a3262f' },
  B: { hi: '#ffffff', mid: '#c3ccd8', lo: '#6a7586', ink: '#1d2530', ribbon: '#2a4f8f' },
  C: { hi: '#f6cfa0', mid: '#b97a3e', lo: '#5e3414', ink: '#2d1606', ribbon: '#3c6b46' },
  D: { hi: '#e7c39a', mid: '#9a6a3c', lo: '#4a2c14', ink: '#2a1708', ribbon: '#5c5c5c' },
  F: { hi: '#8d939c', mid: '#4b5058', lo: '#1f2227', ink: '#e8e8e8', ribbon: '#3a1d1f' },
};

/** The seal's toothed rim: `n` teeth between radii `r0` and `r1`. */
function teeth(n: number, r0: number, r1: number): string {
  const pts: string[] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = (i / (n * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? r0 : r1;
    pts.push(`${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
}

export default function GradeSeal({ grade, size = 84 }: { grade: Grade; size?: number }) {
  const m = METAL[grade];
  const id = `seal-${grade}`;
  return (
    <svg width={size} height={size * 1.18} viewBox="-50 -50 100 118" role="img" aria-label={`Grade ${grade}`} className="fc-seal">
      <defs>
        <radialGradient id={`${id}-face`} cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={m.hi} />
          <stop offset="0.45" stopColor={m.mid} />
          <stop offset="1" stopColor={m.lo} />
        </radialGradient>
        <linearGradient id={`${id}-rim`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={m.hi} />
          <stop offset="1" stopColor={m.lo} />
        </linearGradient>
      </defs>
      {/* Ribbon tails behind the seal. */}
      <path d="M-24 20L-34 66L-22 58L-12 68L-6 24Z" fill={m.ribbon} />
      <path d="M24 20L34 66L22 58L12 68L6 24Z" fill={m.ribbon} />
      <path d="M-24 20L-34 66L-22 58L-12 68L-6 24Z" fill="rgba(0,0,0,0.25)" transform="translate(1.5 0)" opacity={0.4} />
      {/* The seal: toothed rim, a sunk ring, the face. */}
      <path d={teeth(28, 40, 45)} fill={`url(#${id}-rim)`} stroke="rgba(0,0,0,0.45)" strokeWidth={0.8} />
      <circle r={37} fill={m.lo} />
      <circle r={34} fill={`url(#${id}-face)`} />
      <circle r={29} fill="none" stroke={m.lo} strokeOpacity={0.55} strokeWidth={1} strokeDasharray="1.5 2.2" />
      {/* The letter, struck. */}
      <text y={14} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill="rgba(255,255,255,0.35)" transform="translate(0.8 0.8)">
        {grade}
      </text>
      <text y={14} textAnchor="middle" fontFamily="'Barlow Condensed', sans-serif" fontWeight={700} fontSize={44} fill={m.ink}>
        {grade}
      </text>
      {/* A failed term's seal is cracked, off to one side so the letter stays clear. */}
      {grade === 'F' && <path d="M30 -20L21 -12L27 -3L19 6L25 15L33 19" fill="none" stroke="#0b0c0e" strokeWidth={2} strokeLinejoin="round" />}
      {/* A glint across the face. */}
      <ellipse className="fc-seal-glint" cx={-12} cy={-16} rx={14} ry={5} fill="rgba(255,255,255,0.35)" transform="rotate(-30 -12 -16)" />
    </svg>
  );
}
