// Drawn sites (21.0): each site on the map is a small building of its kind, in place of a counter with an icon, so the
// map reads as an industry. Drawn in a 32-unit box centred on the site (the same footprint the layout keeps markers
// apart for), lit from the top left, in quiet steel tones. Colour is kept for strain, as the art direction asks
// ("light means strain"): an amber light when a site is short of something, a red glow under it when it is closed,
// banned or broken down, and a faded building when it stands idle. Smoke rises from working plants; it stops under
// reduced motion.
import type { SiteKind } from '../../sim/world';

// The palette of the buildings (the art bible's steel and bronze, desaturated so status colour stands out). Status
// colours come from the game's variables, so the colour-blind palettes apply to them.
const LIT = '#d9e1ec';
const MID = '#a3b0c2';
const SHADE = '#66758a';
const ROOF = '#7b889b';
const DARK = '#2b3442';
const BRONZE = '#b08448';
/** Window glass (21.0 map art brief): cool, so the only warm light on a marker is strain. */
const GLASS = '#CFE3EE';
const EARTH = '#8a7a63';
const EARTH_DARK = '#5e5244';
const TREE = '#56735d';
const TREE_DARK = '#3d5545';
const WATER = '#3d6f95';

/** A box in a simple oblique view: front face lit, side face in shade, roof on top. x, y: the front face's top left. */
function Box({ x, y, w, h, d = 6, front = LIT, side = SHADE, top = ROOF }: { x: number; y: number; w: number; h: number; d?: number; front?: string; side?: string; top?: string }) {
  const dx = d * 0.7;
  const dy = -d * 0.5;
  return (
    <>
      <path d={`M${x + w} ${y}l${dx} ${dy}v${h}l${-dx} ${-dy}Z`} fill={side} />
      <path d={`M${x} ${y}l${dx} ${dy}h${w}l${-dx} ${-dy}Z`} fill={top} />
      <path d={`M${x} ${y}h${w}v${h}h${-w}Z`} fill={front} />
    </>
  );
}

/** A chimney stack; smoke rises from it when the site is working. */
function Stack({ x, y, h, smoke }: { x: number; y: number; h: number; smoke: boolean }) {
  return (
    <>
      <rect x={x - 1.3} y={y - h} width={2.6} height={h} fill={DARK} />
      <rect x={x - 1.7} y={y - h - 1} width={3.4} height={1.4} fill={SHADE} />
      {smoke && (
        <g className="fcm-puffs" fill="rgba(222, 228, 236, 0.55)">
          <circle className="fcm-puff" cx={x} cy={y - h - 2.5} r={1.8} />
          <circle className="fcm-puff fcm-puff2" cx={x + 1} cy={y - h - 2.5} r={1.5} />
        </g>
      )}
    </>
  );
}

/** A row of lit windows along a front face. */
function Windows({ x, y, w, n }: { x: number; y: number; w: number; n: number }) {
  const gap = w / n;
  return (
    <g fill={GLASS} opacity={0.85}>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={x + i * gap + gap * 0.25} y={y} width={gap * 0.5} height={1.6} />
      ))}
    </g>
  );
}

/** A factory hall with a sawtooth roof of north lights. */
function SawtoothHall({ x, y, w, h, teeth }: { x: number; y: number; w: number; h: number; teeth: number }) {
  const tw = w / teeth;
  return (
    <>
      <Box x={x} y={y} w={w} h={h} d={7} />
      <path d={Array.from({ length: teeth }, (_, i) => `M${x + i * tw} ${y}l${tw * 0.85} -3.2v3.2Z`).join('')} fill={ROOF} stroke={DARK} strokeWidth={0.4} />
      <path d={Array.from({ length: teeth }, (_, i) => `M${x + i * tw + tw * 0.85} ${y - 3.2}v3.2`).join('')} stroke={GLASS} strokeWidth={0.6} opacity={0.8} />
      <Windows x={x} y={y + h * 0.45} w={w} n={teeth + 1} />
    </>
  );
}

function Tank({ x, y, r, h }: { x: number; y: number; r: number; h: number }) {
  return (
    <>
      <path d={`M${x - r} ${y}v${h}a${r} ${r * 0.4} 0 0 0 ${r * 2} 0v${-h}Z`} fill={MID} />
      <path d={`M${x} ${y}h${r}v${h}a${r} ${r * 0.4} 0 0 1 ${-r} ${r * 0.4}Z`} fill={SHADE} />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.4} fill={LIT} stroke={SHADE} strokeWidth={0.4} />
    </>
  );
}

function Tree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <>
      <path d={`M${x} ${y - 9 * s}l${4 * s} ${7 * s}h${-8 * s}Z`} fill={TREE} />
      <path d={`M${x} ${y - 9 * s}l${4 * s} ${7 * s}h${-4 * s}Z`} fill={TREE_DARK} />
      <path d={`M${x} ${y - 6 * s}l${5 * s} ${7 * s}h${-10 * s}Z`} fill={TREE} />
      <path d={`M${x} ${y - 6 * s}l${5 * s} ${7 * s}h${-5 * s}Z`} fill={TREE_DARK} />
      <rect x={x - 0.6 * s} y={y + s} width={1.2 * s} height={2 * s} fill={EARTH_DARK} />
    </>
  );
}

/** The building itself, by kind. */
function Building({ kind, smoke }: { kind: SiteKind; smoke: boolean }) {
  switch (kind) {
    case 'arsenal':
      return (
        <>
          <SawtoothHall x={-14} y={-2} w={20} h={11} teeth={4} />
          <Box x={-6} y={-9} w={7} h={7} d={4} />
          <Stack x={10} y={6} h={17} smoke={smoke} />
          <Stack x={-11} y={-2} h={9} smoke={smoke} />
          <rect x={-14} y={8} width={20} height={1.2} fill={BRONZE} />
        </>
      );
    case 'components':
    case 'fab':
      return (
        <>
          <SawtoothHall x={-13} y={-1} w={19} h={10} teeth={kind === 'fab' ? 2 : 3} />
          {kind === 'fab' ? <path d="M-9 -4h3v-2h-3ZM-2 -4h3v-2h-3Z" fill={SHADE} /> : <Stack x={9} y={6} h={14} smoke={smoke} />}
        </>
      );
    case 'motors':
      return (
        <>
          <SawtoothHall x={-14} y={0} w={15} h={9} teeth={3} />
          {/* A static test stand: the frame a rocket motor is fired in. */}
          <path d="M5 9V-6M11 9V-6M5 -6h6M5 0h6M5 4l6 -4" stroke={SHADE} strokeWidth={1.4} fill="none" />
          <rect x={6.5} y={-4} width={3} height={8} fill={MID} />
          <Stack x={-10} y={0} h={8} smoke={smoke} />
        </>
      );
    case 'steelworks':
    case 'smelter':
      return (
        <>
          <Box x={-14} y={0} w={14} h={9} d={6} />
          {/* The furnace: a tapering tower with a glowing mouth. */}
          <path d="M3 9V-6l2 -3h4l2 3V9Z" fill={SHADE} />
          <path d="M3 9V-6l2 -3h2V9Z" fill={MID} />
          <rect x={5} y={5} width={4} height={2.4} fill={smoke ? '#ff9a3c' : DARK} />
          <Stack x={-10} y={0} h={9} smoke={smoke} />
          <Stack x={13} y={9} h={18} smoke={smoke} />
        </>
      );
    case 'refinery':
    case 'chemical':
      return (
        <>
          <Tank x={-8} y={1} r={5.5} h={8} />
          <Tank x={4} y={4} r={4} h={5} />
          {/* A distillation column with its bands. */}
          <rect x={10} y={-12} width={3.4} height={21} fill={MID} />
          <rect x={11.7} y={-12} width={1.7} height={21} fill={SHADE} />
          <path d="M10 -6h3.4M10 0h3.4M10 5h3.4" stroke={DARK} strokeWidth={0.6} />
          {kind === 'refinery' ? <Stack x={-1} y={-1} h={10} smoke={smoke} /> : <path d="M-2 -6h8v2h-8Z" fill={BRONZE} />}
        </>
      );
    case 'explosives':
      return (
        <>
          {/* Earth-covered magazines, set apart from each other. */}
          <path d="M-15 9q5 -12 10 0Z" fill={EARTH} />
          <path d="M-10 9q2.5 -6 5 0Z" fill={EARTH_DARK} />
          <path d="M-3 9q5 -12 10 0Z" fill={EARTH} />
          <path d="M2 9q2.5 -6 5 0Z" fill={EARTH_DARK} />
          <Box x={8} y={0} w={6} h={9} d={3} />
          <rect x={-12} y={4} width={3} height={5} fill={DARK} />
          <rect x={0} y={4} width={3} height={5} fill={DARK} />
        </>
      );
    case 'mine':
      return (
        <>
          {/* A spoil heap and a headframe with its winding wheel. */}
          <path d="M-16 10l9 -10 9 10Z" fill={EARTH} />
          <path d="M-7 0l9 10h-6Z" fill={EARTH_DARK} />
          <path d="M5 10L8 -9M15 10L12 -9M7 -2h7M6 4h9" stroke={SHADE} strokeWidth={1.4} fill="none" />
          <circle cx={10} cy={-10} r={3.2} fill="none" stroke={LIT} strokeWidth={1.3} />
          <circle cx={10} cy={-10} r={0.8} fill={LIT} />
        </>
      );
    case 'quarry':
      return (
        <>
          {/* A terraced pit, cut in steps. */}
          <ellipse cx={-1} cy={3} rx={14} ry={7} fill={EARTH} />
          <ellipse cx={-1} cy={4} rx={10} ry={5} fill={EARTH_DARK} />
          <ellipse cx={-1} cy={5} rx={6} ry={3} fill={DARK} opacity={0.7} />
          <path d="M8 -2l6 -9M14 -11l-6 3" stroke={SHADE} strokeWidth={1.3} fill="none" />
        </>
      );
    case 'well':
      return (
        <>
          {/* A pump jack nodding on its frame, and a small tank. */}
          <path d="M-10 9l4 -9 4 9" stroke={SHADE} strokeWidth={1.5} fill="none" />
          <path d="M-14 -2l14 -4" stroke={LIT} strokeWidth={2} />
          <path d="M-15 -4q-2 3 0 6" stroke={LIT} strokeWidth={2} fill="none" />
          <path d="M-14 -1v10" stroke={DARK} strokeWidth={0.8} />
          <Tank x={8} y={1} r={5} h={8} />
        </>
      );
    case 'forestry':
      return (
        <>
          <Tree x={-9} y={6} s={1} />
          <Tree x={0} y={4} s={1.2} />
          <Tree x={9} y={7} s={0.9} />
          <path d="M-6 11h14M-5 9.4h12" stroke={EARTH} strokeWidth={1.6} strokeLinecap="round" />
        </>
      );
    case 'testRange':
      return (
        <>
          {/* A launch rail on its berm, and a range flag. */}
          <path d="M-16 10q8 -6 16 0Z" fill={EARTH} />
          <path d="M-9 5L5 -9" stroke={LIT} strokeWidth={2} />
          <path d="M-6 6L3 -3" stroke={SHADE} strokeWidth={1} />
          <path d="M10 10V-10" stroke={SHADE} strokeWidth={1.2} />
          <path d="M10 -10h6l-2 2.5 2 2.5h-6Z" fill="#c95b4f" />
        </>
      );
    case 'depot':
      return (
        <>
          {/* Two long stores with curved roofs. */}
          <path d="M-15 -1q7 -8 14 0v9h-14Z" fill={MID} />
          <path d="M-15 -1q7 -8 14 0" stroke={LIT} strokeWidth={1} fill="none" />
          <path d="M-1 -1l4 -2v9l-4 2Z" fill={SHADE} />
          <path d="M1 3q7 -8 14 0v8h-14Z" fill={MID} />
          <path d="M1 3q7 -8 14 0" stroke={LIT} strokeWidth={1} fill="none" />
          <rect x={-10} y={3} width={4} height={5} fill={DARK} />
          <rect x={6} y={6} width={4} height={5} fill={DARK} />
        </>
      );
    case 'adBase':
      return (
        <>
          {/* A launcher raised on its vehicle, and a radar on a mast. */}
          <rect x={-15} y={5} width={14} height={4} rx={1} fill={SHADE} />
          <circle cx={-12} cy={10} r={1.6} fill={DARK} />
          <circle cx={-4} cy={10} r={1.6} fill={DARK} />
          <path d="M-13 5l9 -12 4 3 -9 12Z" fill={MID} />
          <path d="M-13 5l9 -12" stroke={LIT} strokeWidth={0.8} />
          <path d="M9 10V-2" stroke={SHADE} strokeWidth={1.4} />
          <path d="M3 -3q6 -9 12 0Z" fill={LIT} />
          <path d="M9 -2l-3 -6" stroke={DARK} strokeWidth={0.6} />
        </>
      );
    case 'artillery':
      return (
        <>
          {/* A gun in its emplacement, behind sandbags. */}
          <ellipse cx={0} cy={6} rx={14} ry={5} fill={EARTH} />
          <ellipse cx={0} cy={5} rx={9} ry={3.2} fill={EARTH_DARK} />
          <rect x={-5} y={0} width={10} height={5} rx={1.5} fill={SHADE} />
          <path d="M2 1L15 -8" stroke={LIT} strokeWidth={2.2} strokeLinecap="round" />
          <circle cx={-3} cy={6} r={1.6} fill={DARK} />
          <circle cx={3} cy={6} r={1.6} fill={DARK} />
        </>
      );
    case 'airBase':
    case 'airfield':
      return (
        <>
          {/* A runway and a hangar. */}
          <path d="M-16 8l20 -12h12l-20 12Z" fill={DARK} />
          <path d="M-10 6l20 -12" stroke={LIT} strokeWidth={0.7} strokeDasharray="2 2" />
          <path d="M-15 12q6 -10 12 0Z" fill={MID} />
          <path d="M-15 12q6 -10 12 0" stroke={LIT} strokeWidth={0.8} fill="none" />
          {kind === 'airBase' && <path d="M8 -12l3 1.2 4 -0.6-3 2 1 2.6-2-1.4-2 1.4 0.6-2.4Z" fill={LIT} />}
        </>
      );
    case 'port':
      return (
        <>
          {/* A quay with its gantry crane and stacked containers. */}
          <path d="M-16 10h32v4h-32Z" fill={WATER} />
          <rect x={-16} y={7} width={32} height={3} fill={SHADE} />
          <path d="M-10 7V-10M-4 7V-10M-12 -10h20" stroke={MID} strokeWidth={1.6} />
          <path d="M8 -10v4" stroke={LIT} strokeWidth={0.8} />
          <rect x={1} y={1} width={5} height={3} fill="#8c5a47" />
          <rect x={6} y={1} width={5} height={3} fill="#4f6f86" />
          <rect x={3} y={-2} width={5} height={3} fill="#7d7a52" />
          <rect x={11} y={1} width={4} height={3} fill="#8c5a47" />
        </>
      );
    case 'demil':
      return (
        <>
          {/* A fenced burning pit. */}
          <ellipse cx={0} cy={5} rx={12} ry={5} fill={DARK} />
          <ellipse cx={0} cy={4} rx={8} ry={3} fill={EARTH_DARK} />
          {smoke && <path className="fcm-flame" d="M0 4c-3 -3 -1 -6 0 -10c1 4 3 6 0 10Z" fill="#f0913a" />}
          <path d="M-15 -2v10M15 -2v10M-15 0h30" stroke={SHADE} strokeWidth={0.8} strokeDasharray="1.5 1" />
        </>
      );
    case 'plot':
      return (
        <>
          {/* An empty, surveyed plot. */}
          <path d="M-13 -6h26v15h-26Z" fill="rgba(138, 122, 99, 0.35)" stroke={MID} strokeWidth={0.8} strokeDasharray="2 1.5" />
          <path d="M0 8V-8" stroke={LIT} strokeWidth={1} />
          <path d="M0 -8h5l-1.5 2 1.5 2h-5Z" fill={BRONZE} />
        </>
      );
    default:
      // A foreign supplier's works: a plain hall with its loading bay.
      return (
        <>
          <Box x={-13} y={-2} w={18} h={11} d={7} />
          <Windows x={-13} y={2} w={18} n={4} />
          <rect x={-2} y={4} width={5} height={5} fill={DARK} />
          <Stack x={9} y={6} h={11} smoke={smoke} />
        </>
      );
  }
}

/** The kinds that burn or make something, and so smoke while they work. */
const SMOKY = new Set<SiteKind>(['arsenal', 'components', 'motors', 'steelworks', 'smelter', 'refinery', 'explosives', 'demil', 'foreign']);

export type SiteTone = 'ok' | 'warn' | 'bad' | 'idle' | 'build';

/**
 * A site drawn as a building of its kind, on a pad that shows its owner (a square plate for yours, a round one for a
 * private firm, a diamond for a foreign one), with a light for strain. `size` is the marker's footprint in pixels.
 */
export function SiteArt({ kind, size, tone, owner, rim, still = false, damaged = false }: { kind: SiteKind; size: number; tone?: SiteTone; owner: 'state' | 'private' | 'foreign'; rim: string; /** No smoke (the map key). */ still?: boolean; /** Struck: scorched, burning and smoking black. */ damaged?: boolean }) {
  const s = size / 32;
  const working = !still && tone !== 'bad' && tone !== 'idle' && tone !== 'build';
  const pad =
    owner === 'state' ? (
      <rect x={-15.5} y={-5} width={31} height={20} rx={3} />
    ) : owner === 'foreign' ? (
      <path d="M0 -4L17 6L0 16L-17 6Z" />
    ) : (
      <ellipse cx={0} cy={6} rx={16} ry={10} />
    );
  return (
    <g transform={`scale(${s})`}>
      {/* Trouble lights the ground under the site: red when it is down, amber when it is short. */}
      {tone === 'bad' && <ellipse cx={0} cy={6} rx={20} ry={13} fill="url(#fcm-glow-bad)" />}
      {tone === 'warn' && <ellipse cx={0} cy={6} rx={18} ry={11} fill="url(#fcm-glow-warn)" />}
      {/* The pad is a gravel plate lit from the top (21.0); the owner's rim and shape stay the owner code. */}
      <g fill="url(#fcm-pad) rgba(21, 27, 34, 0.85)" stroke={rim} strokeOpacity={0.55} strokeWidth={1.1}>
        {pad}
      </g>
      {/* The building's shadow on the plate, to the south-east (the light is from the north-west). */}
      <ellipse cx={2} cy={10} rx={11} ry={3.6} fill="rgba(0, 0, 0, 0.45)" />
      <g opacity={tone === 'idle' ? 0.5 : tone === 'build' ? 0.42 : 1}>
        <Building kind={kind} smoke={working && SMOKY.has(kind)} />
      </g>
      {/* A site being built (21.0): scaffolding over the half-made building, and a tower crane beside it. */}
      {tone === 'build' && (
        <g fill="none" strokeLinecap="square">
          {/* Steel livery, with bronze counterweights (21.0): no amber on a marker but strain. */}
          <g stroke="#9aa6b4" strokeWidth={0.9} strokeOpacity={0.9}>
            <path d="M-11 9V-5M-3 9V-5M5 9V-5M-11 -5H5M-11 2H5M-11 9L-3 2L5 9M-11 2L-3 -5L5 2" />
          </g>
          <g stroke="#D3DAE4" strokeWidth={1.2}>
            <path d="M10 11V-15" />
            <path d="M3 -14H20" />
            <path d="M10 -15L14 -19L20 -14" strokeWidth={0.8} />
            <path d="M17 -14V-7" strokeWidth={0.6} />
          </g>
          <rect x={15.6} y={-7} width={2.8} height={2.2} fill="#B08448" />
          <rect x={1.8} y={-15.2} width={3} height={2.6} fill="#B08448" />
        </g>
      )}
      {/* A struck site (21.0): a scorch mark, flames and black smoke, so damage reads apart from a site that is merely down. */}
      {damaged && (
        <g>
          <ellipse cx={-2} cy={8} rx={12} ry={5} fill="rgba(12, 8, 6, 0.6)" />
          <g fill="#ff8a2a">
            <path className="fcm-flame" d="M-6 6Q-8 0 -5 -4Q-4 0 -2 -1Q-2 3 -3 6Z" />
            <path className="fcm-flame" d="M2 6Q0 1 3 -3Q4 1 6 2Q6 5 5 6Z" style={{ animationDelay: '0.35s' }} />
          </g>
          <g fill="#ffd36a">
            <path className="fcm-flame" d="M-5 6Q-6 2 -4.5 0Q-3.5 3 -3.5 6Z" />
            <path className="fcm-flame" d="M3 6Q2.4 3 3.6 1Q4.6 4 4.4 6Z" style={{ animationDelay: '0.35s' }} />
          </g>
          {!still && (
            <g className="fcm-puffs" fill="rgba(24, 22, 22, 0.75)">
              <circle className="fcm-puff" cx={-4} cy={-8} r={3} />
              <circle className="fcm-puff fcm-puff2" cx={3} cy={-7} r={2.6} />
            </g>
          )}
        </g>
      )}
      {(tone === 'warn' || tone === 'bad') && (
        <g>
          <circle cx={13} cy={-12} r={3.6} fill="rgba(6, 11, 20, 0.9)" />
          <circle cx={13} cy={-12} r={2.5} fill={tone === 'bad' ? 'rgb(var(--ops-red))' : 'rgb(var(--ops-amber))'} />
        </g>
      )}
    </g>
  );
}

/** The gradients the strain glows use: put once in the map's defs. */
export function SiteArtDefs() {
  return (
    <>
      <linearGradient id="fcm-pad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2A323B" stopOpacity={0.92} />
        <stop offset="100%" stopColor="#151B22" stopOpacity={0.92} />
      </linearGradient>
      <radialGradient id="fcm-glow-bad">
        <stop offset="0%" style={{ stopColor: 'rgb(var(--ops-red))', stopOpacity: 0.75 }} />
        <stop offset="100%" style={{ stopColor: 'rgb(var(--ops-red))', stopOpacity: 0 }} />
      </radialGradient>
      <radialGradient id="fcm-glow-warn">
        <stop offset="0%" style={{ stopColor: 'rgb(var(--ops-amber))', stopOpacity: 0.5 }} />
        <stop offset="100%" style={{ stopColor: 'rgb(var(--ops-amber))', stopOpacity: 0 }} />
      </radialGradient>
    </>
  );
}
