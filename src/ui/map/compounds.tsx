// Site compounds (21.0 map art brief, section 3b): close in, each site sits in a fenced yard of its kind, drawn in map
// units under the routes and the marker, so the marker stays the readable symbol and the yard shows round it as a place.
// Arsenals have rows of earth-covered magazines, refineries tank farms in bund walls, mines spoil cones and a tailings
// pond, ports a basin and a quay with stacks, air bases a runway, depots warehouses and sidings. The layout of each yard
// comes from a hash of the site's id, so it is the same every time. Every shape of one kind of material, over all the
// sites, is one path, so the layer is a dozen elements.
import { memo } from 'react';
import { SITES, type SiteKind } from '../../sim/world';
import * as G from './geo';

type Pt = [number, number];

/** Owner colours for the fence (cyan yours, steel private, violet foreign), at low strength: decoration, not status. */
const FENCE = { state: 'rgba(56, 214, 245, 0.45)', private: 'rgba(169, 180, 194, 0.45)', foreign: 'rgba(167, 139, 250, 0.45)' } as const;

/** What each layer of the yards is drawn in. Steel and earth only: nothing warm, so nothing reads as strain. */
const PAINT = {
  pad: '#262E36',
  shadow: 'rgba(4, 8, 14, 0.5)',
  roof: '#66707c',
  roofLight: '#8c96a3',
  earth: '#3c5244',
  tank: '#9aa5b2',
  spoil: '#4f4a44',
  water: '#1d3a4c',
  track: 'rgba(170, 180, 194, 0.55)',
  quay: '#aab4c0',
  stack: '#55606d',
} as const;
type Paint = keyof typeof PAINT;

/** Half the yard's length by kind, in km (the yard is about 1.5 times as long as it is deep). */
const HALF: Partial<Record<SiteKind, number>> = {
  arsenal: 5, explosives: 4.5, artillery: 4.5, steelworks: 5, smelter: 4.5, refinery: 5, chemical: 4.5, well: 3.5,
  mine: 4.5, quarry: 4, port: 5, airBase: 6, airfield: 5.5, adBase: 4.5, depot: 4.5, fab: 3.5, components: 3.5,
  motors: 4, demil: 4, testRange: 5, forestry: 3.5,
};

function rng(seed: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

const f = (n: number) => n.toFixed(2);

interface Yards {
  paint: Record<Paint, string>;
  /** Fences by owner, and the strokes (tracks, quay edges, bund walls). */
  fence: Record<keyof typeof FENCE, string>;
  bund: string;
}

function build(kinds: Record<string, SiteKind | undefined>, hidden: Set<string>): Yards {
  const paint = Object.fromEntries(Object.keys(PAINT).map((k) => [k, ''])) as Record<Paint, string>;
  const fence = { state: '', private: '', foreign: '' };
  let bund = '';
  const live = SITES.filter((s) => !hidden.has(s.id));
  for (const s of live) {
    const kind = kinds[s.id] ?? s.kind;
    const half0 = HALF[kind];
    if (!half0) continue;
    // Never into a neighbour's yard: at most 45% of the way to the nearest other site.
    let near = Infinity;
    for (const o of live) if (o !== s) near = Math.min(near, Math.hypot(o.x - s.x, o.y - s.y));
    const w = Math.min(half0, near * 0.45);
    if (w < 1.5) continue;
    const h = w * 0.66;
    const r = rng(s.id);
    const ang = (r() - 0.5) * 0.9;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);
    const at = (u: number, v: number): Pt => [s.x + u * cos - v * sin, s.y + u * sin + v * cos];
    if (!G.onLand(s.x, s.y) && kind !== 'port') continue;
    const poly = (pts: Pt[], dx = 0, dy = 0) => `M${pts.map(([u, v]) => at(u, v)).map(([x, y]) => `${f(x + dx)} ${f(y + dy)}`).join('L')}Z`;
    const rect = (u0: number, v0: number, u1: number, v1: number, dx = 0, dy = 0) => poly([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], dx, dy);
    const line = (u0: number, v0: number, u1: number, v1: number) => {
      const a = at(u0, v0);
      const b = at(u1, v1);
      return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
    };
    const circle = (u: number, v: number, rr: number, dx = 0, dy = 0) => {
      const [x, y] = at(u, v);
      return `M${f(x + dx - rr)} ${f(y + dy)}a${f(rr)} ${f(rr)} 0 1 0 ${f(rr * 2)} 0a${f(rr)} ${f(rr)} 0 1 0 ${f(-rr * 2)} 0`;
    };
    /** A building with its shadow to the south-east (the light is from the north-west). */
    const shed = (u0: number, v0: number, u1: number, v1: number, tone: Paint = 'roof') => {
      paint.shadow += rect(u0, v0, u1, v1, 0.18, 0.18);
      paint[tone] += rect(u0, v0, u1, v1);
    };
    // The hardstanding and the fence, with a gate gap at the middle of the south side.
    paint.pad += rect(-w, -h, w, h);
    const g = 0.6;
    const fl = (u0: number, v0: number, u1: number, v1: number) => (fence[s.owner] += line(u0, v0, u1, v1));
    fl(-w, -h, w, -h);
    fl(w, -h, w, h);
    fl(w, h, g, h);
    fl(-g, h, -w, h);
    fl(-w, h, -w, -h);
    const iw = w - 0.5;
    const ih = h - 0.5;
    switch (kind) {
      case 'arsenal':
      case 'explosives':
      case 'artillery': {
        // Long assembly sheds on the north side; rows of earth-covered magazines, spaced for blast, to the south.
        shed(-iw, -ih, -0.4, -ih + 1.1, 'roofLight');
        shed(0.4, -ih, iw, -ih + 1.1);
        for (let v = -ih + 2.2; v < ih - 0.4; v += 1.3)
          for (let u = -iw + 0.3; u < iw - 0.5; u += 1.2) {
            if (r() < 0.15) continue;
            paint.shadow += rect(u, v, u + 0.6, v + 0.45, 0.12, 0.12);
            paint.earth += rect(u, v, u + 0.6, v + 0.45);
          }
        break;
      }
      case 'steelworks':
      case 'smelter': {
        // Long sheds, a row of coke ovens, a slag heap.
        shed(-iw, -ih, iw * 0.4, -ih + 1.4, 'roofLight');
        shed(-iw, -ih + 1.9, iw * 0.2, -ih + 3.0);
        paint.stack += rect(-iw, ih - 1.0, iw * 0.3, ih - 0.4);
        paint.spoil += circle(iw * 0.65, ih * 0.3, Math.min(1.6, h * 0.45));
        break;
      }
      case 'refinery':
      case 'chemical':
      case 'well': {
        // A grid of tanks inside bund walls; a pipe rack along the north; a process shed.
        const u0 = -iw + 0.2;
        const v0 = -ih + 1.4;
        bund += rect(u0 - 0.2, v0 - 0.2, iw - 0.1, ih - 0.1);
        paint.track += line(-iw, -ih + 0.8, iw, -ih + 0.8);
        shed(-iw, -ih, -iw + 2.2, -ih + 0.6);
        for (let v = v0 + 0.6; v < ih - 0.4; v += 1.5)
          for (let u = u0 + 0.6; u < iw - 0.5; u += 1.5) {
            paint.shadow += circle(u, v, 0.55, 0.12, 0.12);
            paint.tank += circle(u, v, 0.55);
          }
        break;
      }
      case 'mine':
      case 'quarry': {
        // Spoil cones, a tailings pond, the haul road, the winding shed.
        paint.water += rect(-iw, ih * 0.1, -iw * 0.2, ih - 0.2);
        paint.spoil += circle(iw * 0.55, -ih * 0.4, Math.min(1.3, h * 0.4));
        paint.spoil += circle(iw * 0.2, ih * 0.5, Math.min(0.9, h * 0.3));
        paint.track += line(-iw, -ih * 0.2, iw, -ih * 0.2);
        shed(-iw * 0.6, -ih, -iw * 0.1, -ih + 1.0, 'roofLight');
        break;
      }
      case 'port': {
        // The basin and the quay, cranes along it as short bars, container stacks behind.
        paint.water += rect(-iw, ih * 0.05, iw, ih);
        paint.quay += rect(-iw, ih * 0.05 - 0.15, iw, ih * 0.05);
        for (let u = -iw + 0.8; u < iw - 0.5; u += 1.6) paint.roofLight += rect(u, ih * 0.05 - 0.05, u + 0.18, ih * 0.05 + 0.9);
        for (let v = -ih + 0.3; v < -0.4; v += 0.7)
          for (let u = -iw + 0.3; u < iw - 0.6; u += 1.3) if (r() > 0.25) paint.stack += rect(u, v, u + 1.0, v + 0.45);
        break;
      }
      case 'airBase':
      case 'airfield':
      case 'adBase': {
        // The runway the length of the yard, a taxiway, an apron and hangars.
        paint.quay += rect(-iw, -0.35, iw, 0.35);
        paint.track += line(-iw + 0.5, 1.0, iw - 0.5, 1.0);
        paint.stack += rect(-iw * 0.5, 1.4, iw * 0.4, ih - 0.3);
        for (let u = -iw * 0.45; u < iw * 0.35; u += 1.5) shed(u, -ih + 0.2, u + 1.1, -ih + 1.1, 'roofLight');
        break;
      }
      case 'depot': {
        // Warehouses in two rows and a fan of sidings between them.
        for (let u = -iw; u < iw - 1.6; u += 2.0) {
          shed(u, -ih, u + 1.7, -ih + 1.2);
          shed(u, ih - 1.2, u + 1.7, ih, 'roofLight');
        }
        for (let k = 0; k < 4; k++) paint.track += line(-iw, -0.9 + k * 0.6, iw, -0.9 + k * 0.6);
        break;
      }
      default: {
        // Plants and workshops: a main shed, smaller ones, a car park.
        shed(-iw, -ih, iw * 0.2, ih * 0.1, 'roofLight');
        shed(iw * 0.35, -ih, iw, -ih * 0.2);
        paint.stack += rect(-iw, ih * 0.4, iw * 0.1, ih);
        if (kind === 'forestry') for (let u = iw * 0.35; u < iw - 0.4; u += 0.6) paint.spoil += rect(u, ih * 0.2, u + 0.4, ih - 0.2);
      }
    }
  }
  return { paint, fence, bund };
}

let cache: { sig: string; yards: Yards } | null = null;

/** The yards of every site, under the routes; shown only close in (the map's level-of-detail class `l3`). */
export const CompoundsLayer = memo(function CompoundsLayer({ kinds, hidden }: { kinds: Record<string, SiteKind | undefined>; hidden: string[] }) {
  const sig = `${SITES.map((s) => `${s.id}:${s.x}:${s.y}:${kinds[s.id] ?? ''}`).join('|')}#${hidden.join(',')}`;
  if (!cache || cache.sig !== sig) cache = { sig, yards: build(kinds, new Set(hidden)) };
  const { paint, fence, bund } = cache.yards;
  return (
    <g className="l3" pointerEvents="none" aria-hidden="true">
      <path d={paint.pad} fill={PAINT.pad} fillOpacity={0.85} />
      <path d={paint.water} fill={PAINT.water} />
      <path d={bund} fill="none" stroke="rgba(170, 180, 194, 0.35)" strokeWidth={0.12} />
      <path d={paint.track} fill="none" stroke={PAINT.track} strokeWidth={0.1} />
      <path d={paint.shadow} fill={PAINT.shadow} />
      {(['earth', 'spoil', 'stack', 'quay', 'roof', 'roofLight', 'tank'] as Paint[]).map((k) => (
        <path key={k} d={paint[k]} fill={PAINT[k]} />
      ))}
      {(Object.keys(FENCE) as (keyof typeof FENCE)[]).map((o) => (
        <path key={o} d={fence[o]} fill="none" stroke={FENCE[o]} strokeWidth={0.1} strokeDasharray="0.35 0.25" />
      ))}
    </g>
  );
});
