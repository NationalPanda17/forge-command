// Portrait plates for the Defence Committee's members (21.0, studio review Phase 3): a small framed head-and-shoulders
// drawing on the colour of the member's faction. Every member is fictional; their looks are set here by hand, with a
// hash of the name for anyone not listed, so a face never changes between hearings.
import type { FactionId } from '../sim/strategy';

type Hair = 'short' | 'bun' | 'bald' | 'long' | 'parted' | 'crop';
interface Look {
  hair: Hair;
  /** Hair colour. */
  tone: string;
  glasses?: boolean;
  beard?: boolean;
  /** Officers wear uniform, with shoulder boards. */
  uniform?: boolean;
  /** Tie or scarf colour, for those in civilian clothes. */
  tie?: string;
}

const LOOKS: Record<string, Look> = {
  'Gen. (ret.) Ada Morrow': { hair: 'bun', tone: '#c9c3b8', uniform: true },
  'Col. (ret.) Pell Hasting': { hair: 'crop', tone: '#5b4a3a', uniform: true, glasses: true },
  'Lionel Crane': { hair: 'bald', tone: '#8c8273', glasses: true, tie: '#2e5d3e' },
  'Margit Sallow': { hair: 'long', tone: '#3a2a20', tie: '#8a2a2a' },
  'Tamsin Rook': { hair: 'short', tone: '#a0602e', tie: '#2c4a7a' },
  'Owain Dell': { hair: 'parted', tone: '#2b2420', beard: true, tie: '#6b5a2a' },
  'Harriet Vance': { hair: 'bun', tone: '#6a4a30', glasses: true, tie: '#7a3e1c' },
  'Corwin Ashby': { hair: 'parted', tone: '#7d7466', tie: '#3d3d5a' },
  'Imogen Hale': { hair: 'bun', tone: '#b8b2a8', glasses: true, tie: '#24324a' },
};

/** The plate behind each faction: hawks red, the treasury bench green, the regions blue, the industry caucus bronze. */
const FACTION_TINT: Record<FactionId, [string, string]> = {
  hawks: ['#5a2328', '#2a1214'],
  treasury: ['#23503a', '#10261b'],
  regions: ['#24426a', '#111f33'],
  industry: ['#6a4a22', '#30210e'],
};

const SKIN = ['#e2b896', '#c99a74', '#a97a56', '#f0c9a8', '#8a5c3e'];

function hash(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}

function lookFor(name: string): Look {
  if (LOOKS[name]) return LOOKS[name];
  const h = hash(name);
  const hairs: Hair[] = ['short', 'bun', 'bald', 'long', 'parted', 'crop'];
  return { hair: hairs[h % hairs.length], tone: ['#2b2420', '#5b4a3a', '#8c8273', '#a0602e'][(h >> 3) % 4], glasses: (h >> 5) % 3 === 0, tie: '#3d3d5a', uniform: /^(Gen|Col|Adm|Maj|Brig)\./.test(name) };
}

/** `faction` sets the plate's colour; officials outside the Committee (the Auditor-General) sit on a plain slate one. */
/** Decorative by default, since the name is always written beside it; `labelled` names it for screen readers. */
export default function Portrait({ name, faction, size = 34, labelled = false }: { name: string; faction?: FactionId; size?: number; labelled?: boolean }) {
  const look = lookFor(name);
  const skin = SKIN[hash(name + 's') % SKIN.length];
  const [t0, t1] = faction ? FACTION_TINT[faction] : ['#3a4454', '#171c25'];
  const id = `pt-${hash(name).toString(36)}`;
  const jacket = look.uniform ? '#3d4632' : '#23262d';
  return (
    <svg width={size} height={size * (42 / 36)} viewBox="0 0 36 42" className="shrink-0" {...(labelled ? { role: 'img', 'aria-label': `Portrait of ${name}` } : { 'aria-hidden': true })}>
      <defs>
        <radialGradient id={`${id}-bg`} cx="50%" cy="35%" r="75%">
          <stop offset="0" stopColor={t0} />
          <stop offset="1" stopColor={t1} />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <rect x={1.5} y={1.5} width={33} height={39} rx={2} />
        </clipPath>
      </defs>
      <rect x={0.5} y={0.5} width={35} height={41} rx={2.5} fill="#0b0f16" stroke="rgb(var(--fc-bronze))" strokeOpacity={0.85} />
      <g clipPath={`url(#${id}-clip)`}>
        <rect x={0} y={0} width={36} height={42} fill={`url(#${id}-bg)`} />
        {/* Long hair falls behind the shoulders. */}
        {look.hair === 'long' && <path d="M9 14Q8 30 11 34H25Q28 30 27 14Z" fill={look.tone} />}
        {/* Shoulders and jacket. */}
        <path d="M3 42Q4 31 12 29L18 32L24 29Q32 31 33 42Z" fill={jacket} />
        {look.uniform ? (
          <>
            {/* Shoulder boards and collar tabs. */}
            <rect x={5} y={30.5} width={6} height={2} rx={0.6} fill="#c9a24a" transform="rotate(-14 8 31.5)" />
            <rect x={25} y={30.5} width={6} height={2} rx={0.6} fill="#c9a24a" transform="rotate(14 28 31.5)" />
            <path d="M14 29.6L18 34L22 29.6L20.5 29L18 31.6L15.5 29Z" fill="#2a3022" />
            <rect x={14.6} y={31} width={1.6} height={1} fill="#a3262f" />
            <rect x={19.8} y={31} width={1.6} height={1} fill="#a3262f" />
          </>
        ) : (
          <>
            {/* Shirt and tie. */}
            <path d="M14.5 29.4L18 35.5L21.5 29.4L18 31Z" fill="#e8e4da" />
            <path d="M17.2 31.6H18.8L19.4 38L18 39.4L16.6 38Z" fill={look.tie ?? '#3d3d5a'} />
          </>
        )}
        {/* Neck and head. */}
        <rect x={15.5} y={24} width={5} height={6} fill={skin} />
        <ellipse cx={18} cy={18} rx={6.6} ry={7.8} fill={skin} />
        <ellipse cx={18} cy={25.4} rx={3.6} ry={0.9} fill="rgba(0,0,0,0.18)" />
        {/* Hair. */}
        {look.hair === 'short' && <path d="M11.3 17Q11 9.5 18 9.6Q25 9.5 24.7 17Q23 12.6 18 12.8Q13 12.6 11.3 17Z" fill={look.tone} />}
        {look.hair === 'crop' && <path d="M11.6 15.5Q12 9.8 18 10Q24 9.8 24.4 15.5Q22 12.4 18 12.4Q14 12.4 11.6 15.5Z" fill={look.tone} />}
        {look.hair === 'parted' && <path d="M11.3 17.5Q10.6 9.6 17 9.5Q25.4 9.4 24.8 16.5Q22.8 12 19.4 12.2L15 13.8Q12.6 14.6 11.3 17.5Z" fill={look.tone} />}
        {look.hair === 'bald' && <path d="M11.4 19Q11.2 15.5 12.2 15.2L12.6 19.5ZM24.6 19Q24.8 15.5 23.8 15.2L23.4 19.5Z" fill={look.tone} />}
        {(look.hair === 'bun' || look.hair === 'long') && (
          <>
            <path d="M11.2 18Q10.8 9.4 18 9.4Q25.2 9.4 24.8 18Q23.4 12.4 18 12.6Q12.6 12.4 11.2 18Z" fill={look.tone} />
            {look.hair === 'bun' && <circle cx={18} cy={8.6} r={2.8} fill={look.tone} />}
          </>
        )}
        {look.beard && <path d="M12.2 20Q12.6 26.6 18 26.8Q23.4 26.6 23.8 20Q22 23.6 18 23.4Q14 23.6 12.2 20Z" fill={look.tone} />}
        {/* Eyes, and glasses. */}
        <circle cx={15.4} cy={18} r={0.7} fill="#1a1512" />
        <circle cx={20.6} cy={18} r={0.7} fill="#1a1512" />
        {look.glasses && (
          <g fill="none" stroke="#1a1512" strokeWidth={0.6}>
            <rect x={13.4} y={16.6} width={4} height={2.8} rx={0.9} />
            <rect x={18.6} y={16.6} width={4} height={2.8} rx={0.9} />
            <path d="M17.4 17.8H18.6" />
          </g>
        )}
        <path d="M16.4 21.9Q18 22.7 19.6 21.9" fill="none" stroke="rgba(60,30,20,0.55)" strokeWidth={0.6} strokeLinecap="round" />
        {/* Light from above. */}
        <rect x={0} y={0} width={36} height={16} fill="rgba(255,255,255,0.05)" />
      </g>
    </svg>
  );
}
