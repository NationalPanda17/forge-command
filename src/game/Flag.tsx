// Flags for the world's fictional nations and allies (21.0, studio review Phase 3). The named nations have flags drawn
// here by hand; any other name (a generated world) gets a field laid out from a hash of the name with a central emblem.
// Every design carries a device (rings, islands, a gear, a peak, roundels in a band) so none reads as a real country's
// plain tricolour or bicolour. Muted colours, to sit with the rest of the UI.

type Draw = () => JSX.Element;

const NAVY = '#24406e';
const RED = '#8e2a2a';
const GREEN = '#2f6a46';
const GOLD = '#c9a24a';
const IVORY = '#e8e2d4';
const SLATE = '#2a3038';
const PLUM = '#5a3a6e';
const OCHRE = '#b0782e';
const SAND = '#cdb98a';

/** Hand-drawn flags for the nations the world names. */
const NAMED: Record<string, Draw> = {
  // A sea power: navy, a wave along the foot, and gold rings for the old treaty.
  'Merrow Compact': () => (
    <>
      <rect width={30} height={20} fill={NAVY} />
      <path d="M0 15Q5 12.5 10 15T20 15T30 15V20H0Z" fill={IVORY} />
      <circle cx={15} cy={8} r={4.2} fill="none" stroke={GOLD} strokeWidth={1.3} />
      <circle cx={15} cy={8} r={1.6} fill={GOLD} />
    </>
  ),
  // An island federation: green over sand, three white islands in a row.
  'Calder League': () => (
    <>
      <rect width={30} height={12} fill={GREEN} />
      <rect y={12} width={30} height={8} fill={SAND} />
      {[8, 15, 22].map((x) => (
        <circle key={x} cx={x} cy={12} r={2.4} fill={IVORY} stroke={GREEN} strokeWidth={0.6} />
      ))}
    </>
  ),
  // An industrial union: plum over slate, a white gear at the centre.
  'Corvane Union': () => (
    <>
      <rect width={30} height={10} fill={PLUM} />
      <rect y={10} width={30} height={10} fill={SLATE} />
      <g transform="translate(15 10)" fill={IVORY}>
        {Array.from({ length: 8 }, (_, i) => (
          <rect key={i} x={-0.9} y={-5} width={1.8} height={2.2} transform={`rotate(${i * 45})`} />
        ))}
        <circle r={3.6} />
        <circle r={1.4} fill={SLATE} />
      </g>
    </>
  ),
  // A mountain federation: slate field, a red band rising from the hoist, a white peak.
  'Karsk Federation': () => (
    <>
      <rect width={30} height={20} fill={SLATE} />
      <path d="M0 20L0 14L30 4V10L6 20Z" fill={RED} />
      <path d="M17 13L22 5L27 13Z" fill={IVORY} />
    </>
  ),
  // A republic: an ochre field, a navy band at the hoist with three white roundels, a white bar along the foot.
  'Ostrel Republic': () => (
    <>
      <rect width={30} height={20} fill={OCHRE} />
      <rect width={10} height={20} fill={NAVY} />
      {[5, 10, 15].map((y) => (
        <circle key={y} cx={5} cy={y} r={1.7} fill={IVORY} />
      ))}
      <rect x={10} y={16} width={20} height={1.6} fill={IVORY} />
    </>
  ),
};

const PALETTE = [NAVY, RED, GREEN, GOLD, PLUM, OCHRE, SLATE];

function hash(t: string): number {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) h = Math.imul(h ^ t.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** A flag for a name the world does not list: a split field and a ringed star at the centre. */
function generated(name: string): JSX.Element {
  const h = hash(name);
  const a = PALETTE[h % PALETTE.length];
  let b = PALETTE[(h >> 4) % PALETTE.length];
  if (b === a) b = PALETTE[((h >> 4) + 2) % PALETTE.length];
  const diagonal = (h >> 9) % 2 === 0;
  return (
    <>
      <rect width={30} height={20} fill={a} />
      <path d={diagonal ? 'M30 0V20H0Z' : 'M0 10H30V20H0Z'} fill={b} />
      <circle cx={15} cy={10} r={5} fill={IVORY} />
      <path d="M15 6.4L16 9L18.6 9.1L16.6 10.7L17.3 13.3L15 11.8L12.7 13.3L13.4 10.7L11.4 9.1L14 9Z" fill={a} />
    </>
  );
}

/** A small 3:2 flag for the nation called `name`, `width` pixels wide. Decorative: the name is always written beside it. */
export default function Flag({ name, width = 24 }: { name: string; width?: number }) {
  const draw = NAMED[name];
  return (
    <svg width={width} height={(width * 2) / 3} viewBox="0 0 30 20" aria-hidden="true" className="shrink-0">
      {draw ? draw() : generated(name)}
      <rect x={0.25} y={0.25} width={29.5} height={19.5} fill="none" stroke="rgba(0,0,0,0.5)" strokeWidth={0.5} />
      <rect width={30} height={7} fill="rgba(255,255,255,0.06)" />
    </svg>
  );
}
