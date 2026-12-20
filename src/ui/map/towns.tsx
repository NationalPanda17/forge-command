// Towns as places (21.0): each town is a cluster of buildings around its centre, sized by its population, with a
// couple of streets through it, so the map shows where people live and not only a dot. Drawn in map units, so towns
// grow as you zoom in, under the routes and the sites. The layout of each town comes from a hash of its name, so it is
// the same every time; no building is placed in the sea.
import { memo } from 'react';
import { CITIES } from '../../sim/world';
import * as G from './geo';

type Pt = [number, number];

interface Town {
  name: string;
  /** One path per roof tone, then shadows, ridges, industrial sheds, lit windows. */
  roofs: string[];
  shadows: string;
  ridges: string;
  sheds: string;
  windows: string;
  /** The two main streets, and a ring road for a town over 100k. */
  avenues: string;
  ring: string;
  square: string;
  civic: { d: string; roof: string; mark: Pt; dome: boolean } | null;
}

/**
 * Roofs (21.0 map art brief, section 4): slate, and tile moved away from amber so a town never reads as a signal.
 */
const ROOFS = ['#6f7b8c', '#7d8796', '#6a7483', '#7E6A63', '#857570'];
/** Street spacing, street width and roof depth, in km. */
const BLOCK = 1.7;
const STREET = 0.38;
const DEPTH = 0.44;

/** A small deterministic generator from a town's name. */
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

/**
 * A town as blocks between streets (21.0 map art brief, section 4). The streets run on the town's own angle; each
 * block has roofs packed along its edges and a courtyard in the middle; blocks thin out toward the edge. The centre
 * block is the square, with a civic building on it. A city (over 400k) has a fringe of industrial sheds on one side.
 */
function buildTown(c: { name: string; x: number; y: number; pop: number; capital?: boolean }): Town {
  const r = rng(c.name);
  const radius = G.cityRadius(c.pop) * 1.05;
  const angle = r() * Math.PI;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const at = (u: number, v: number): Pt => [c.x + u * cos - v * sin, c.y + u * sin + v * cos];
  const quad = (u0: number, v0: number, u1: number, v1: number, dx = 0, dy = 0) => {
    const pts = [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)];
    return `M${pts.map(([x, y]) => `${f(x + dx)} ${f(y + dy)}`).join('L')}Z`;
  };
  const line = (u0: number, v0: number, u1: number, v1: number) => {
    const a = at(u0, v0);
    const b = at(u1, v1);
    return `M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}`;
  };
  const roofs = ROOFS.map(() => '');
  let shadows = '';
  let ridges = '';
  let sheds = '';
  let windows = '';
  const city = c.pop > 400;
  const fringe = r() * Math.PI * 2;
  const span = Math.ceil(radius / BLOCK);
  const b = BLOCK - STREET;
  for (let i = -span; i <= span; i++) {
    for (let j = -span; j <= span; j++) {
      if (i === 0 && j === 0) continue; // the square
      const cu = i * BLOCK;
      const cv = j * BLOCK;
      const d = Math.hypot(cu, cv) / radius;
      if (d > 1) continue;
      const [bx, by] = at(cu, cv);
      if (!G.onLand(bx, by)) continue;
      // Dense in the middle, broken at the edges.
      if (r() > 1.05 - d * d * 0.75) continue;
      const u0 = cu - b / 2;
      const v0 = cv - b / 2;
      // A city's industrial fringe: one big shed to a block, on the side toward `fringe`.
      if (city && d > 0.55 && Math.cos(Math.atan2(cv, cu) - fringe) > 0.55) {
        sheds += quad(u0 + 0.05, v0 + 0.12, u0 + b - 0.05, v0 + b - 0.12);
        shadows += quad(u0 + 0.05, v0 + 0.12, u0 + b - 0.05, v0 + b - 0.12, 0.16, 0.16);
        continue;
      }
      // Roofs along the block's four edges: the long sides first, then the short ones between them.
      const edges: [number, number, number, number, boolean][] = [
        [u0, v0, u0 + b, v0 + DEPTH, true],
        [u0, v0 + b - DEPTH, u0 + b, v0 + b, true],
        [u0, v0 + DEPTH, u0 + DEPTH, v0 + b - DEPTH, false],
        [u0 + b - DEPTH, v0 + DEPTH, u0 + b, v0 + b - DEPTH, false],
      ];
      for (const [a0, c0, a1, c1, along] of edges) {
        if (d > 0.6 && r() < (d - 0.6) * 1.6) continue; // gaps toward the edge
        const n = along ? 2 + Math.floor(r() * 2) : 1;
        for (let k = 0; k < n; k++) {
          const g = 0.04;
          const s0 = along ? a0 + ((a1 - a0) * k) / n + g : a0;
          const s1 = along ? a0 + ((a1 - a0) * (k + 1)) / n - g : a1;
          const t0 = along ? c0 : c0 + g;
          const t1 = along ? c1 : c1 - g;
          const tone = Math.floor(r() * ROOFS.length);
          roofs[tone] += quad(s0, t0, s1, t1);
          shadows += quad(s0, t0, s1, t1, 0.12, 0.12);
          ridges += along ? line(s0, (t0 + t1) / 2, s1, (t0 + t1) / 2) : line((s0 + s1) / 2, t0, (s0 + s1) / 2, t1);
          if (r() < 0.6) {
            const [wx, wy] = at((s0 + s1) / 2, (t0 + t1) / 2);
            windows += `M${f(wx - 0.08)} ${f(wy - 0.07)}h0.16v0.14h-0.16Z`;
          }
        }
      }
    }
  }
  const sq = b / 2 + STREET / 2;
  const R = span * BLOCK;
  const avenues = line(-R, 0, R, 0) + line(0, -R, 0, R);
  const ring = c.pop > 100 ? (() => {
    const rr = radius * 0.92;
    let d = '';
    for (let k = 0; k <= 24; k++) {
      const a = (k / 24) * Math.PI * 2;
      const [x, y] = at(Math.cos(a) * rr, Math.sin(a) * rr);
      d += `${k ? 'L' : 'M'}${f(x)} ${f(y)}`;
    }
    return d;
  })() : '';
  return {
    name: c.name,
    roofs,
    shadows,
    ridges,
    sheds,
    windows,
    avenues,
    ring,
    square: quad(-sq, -sq, sq, sq),
    // The civic building on the square's north side: bronze with a dome for the capital, slate with a spire elsewhere.
    civic: {
      d: quad(-sq * 0.55, -sq * 0.95, sq * 0.55, -sq * 0.35),
      roof: c.capital ? '#B08448' : '#5d6876',
      mark: at(0, -sq * 0.65),
      dome: !!c.capital,
    },
  };
}

let cache: { sig: string; towns: Town[] } | null = null;
function towns(): Town[] {
  const sig = CITIES.map((c) => `${c.name}:${c.x}:${c.y}`).join('|');
  if (!cache || cache.sig !== sig) cache = { sig, towns: CITIES.map(buildTown) };
  return cache.towns;
}

/**
 * The towns' blocks, streets and squares, in map units (drawn inside the map's transform, under routes and sites).
 * Far out the town is its urban patch (drawn with the terrain); blocks and streets show from a region's zoom (l1),
 * single roofs with ridges, shadows and the civic building from l2. Every town's roofs of one tone are one path.
 */
export const TownsLayer = memo(function TownsLayer({ world, night = false }: { world: string; /** Lit windows (the Night layer). */ night?: boolean }) {
  void world; // Redrawn when the world changes; the towns themselves are cached per world.
  const all = towns();
  const join = (k: (t: Town) => string) => all.map(k).join('');
  return (
    <g pointerEvents="none" aria-hidden="true" className="l1">
      <path d={join((t) => t.ring)} fill="none" stroke="rgba(214, 206, 190, 0.22)" strokeWidth={0.45} />
      <path className="l2" d={join((t) => t.shadows)} fill="rgba(4, 8, 14, 0.5)" />
      <path d={join((t) => t.sheds)} fill="#4A525C" />
      {ROOFS.map((tone, i) => (
        <path key={tone} d={join((t) => t.roofs[i])} fill={tone} />
      ))}
      <path className="l2" d={join((t) => t.ridges)} fill="none" stroke="rgba(230, 236, 244, 0.28)" strokeWidth={0.07} />
      <path d={join((t) => t.avenues)} fill="none" stroke="rgba(214, 206, 190, 0.38)" strokeWidth={0.32} />
      <path d={join((t) => t.square)} fill="#3A3F46" />
      <g className="l2">
        {all.map((t) =>
          t.civic ? (
            <g key={t.name}>
              <path d={t.civic.d} fill={t.civic.roof} stroke="rgba(4, 8, 14, 0.6)" strokeWidth={0.06} />
              {t.civic.dome ? (
                <circle cx={t.civic.mark[0]} cy={t.civic.mark[1]} r={0.2} fill="#d9c08f" />
              ) : (
                <path d={`M${f(t.civic.mark[0])} ${f(t.civic.mark[1] - 0.3)}l0.14 0.3h-0.28Z`} fill="#c9d3dc" />
              )}
            </g>
          ) : null,
        )}
      </g>
      {/* At night (21.0) most houses show a lit window. */}
      {night && <path d={join((t) => t.windows)} fill="#ffd38a" opacity={0.9} />}
    </g>
  );
});
