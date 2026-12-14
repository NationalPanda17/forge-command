// Towns as places (21.0): each town is a cluster of buildings around its centre, sized by its population, with a
// couple of streets through it, so the map shows where people live and not only a dot. Drawn in map units, so towns
// grow as you zoom in, under the routes and the sites. The layout of each town comes from a hash of its name, so it is
// the same every time; no building is placed in the sea.
import { memo } from 'react';
import { CITIES } from '../../sim/world';
import * as G from './geo';

interface House {
  x: number;
  y: number;
  w: number;
  h: number;
  roof: string;
}

interface Town {
  name: string;
  houses: House[];
  streets: string;
  civic: House | null;
}

/** Roofs: slate and tile, muted so they read as a place and not as a signal. */
const ROOFS = ['#6f7b8c', '#7d8796', '#8a7466', '#946f5c', '#6a7483', '#a08371'];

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

function buildTown(c: { name: string; x: number; y: number; pop: number; capital?: boolean }): Town {
  const r = rng(c.name);
  // The town's radius and how many buildings it has, both by population (thousands).
  const radius = 3 + Math.sqrt(c.pop) * 0.38;
  const count = Math.round(5 + Math.sqrt(c.pop) * 1.15);
  const houses: House[] = [];
  // Streets run on a slight angle of their own, and the buildings line up with them.
  const angle = r() * Math.PI;
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const cell = 2.6;
  const span = Math.ceil(radius / cell);
  const slots: [number, number][] = [];
  for (let i = -span; i <= span; i++) for (let j = -span; j <= span; j++) slots.push([i, j]);
  // Nearer the centre first, with a little scatter, so towns are dense in the middle and thin at the edges.
  slots.sort((a, b) => Math.hypot(a[0], a[1]) + r() * 1.6 - (Math.hypot(b[0], b[1]) + r() * 1.6));
  for (const [i, j] of slots) {
    if (houses.length >= count) break;
    if (i === 0 || j === 0) continue; // the two main streets
    const lx = i * cell + (r() - 0.5) * 0.6;
    const ly = j * cell + (r() - 0.5) * 0.6;
    if (Math.hypot(lx, ly) > radius) continue;
    const x = c.x + lx * cos - ly * sin;
    const y = c.y + lx * sin + ly * cos;
    if (!G.onLand(x, y)) continue;
    houses.push({ x, y, w: 1.3 + r() * 1.1, h: 1.1 + r() * 0.9, roof: ROOFS[Math.floor(r() * ROOFS.length)] });
  }
  const street = (dx: number, dy: number) => {
    const ax = c.x - dx * radius;
    const ay = c.y - dy * radius;
    const bx = c.x + dx * radius;
    const by = c.y + dy * radius;
    return `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}`;
  };
  return {
    name: c.name,
    houses,
    streets: street(cos, sin) + street(-sin, cos),
    // The capital has a larger civic building at its heart.
    civic: c.capital ? { x: c.x + cos * 2.2, y: c.y + sin * 2.2, w: 3.6, h: 2.6, roof: '#b08448' } : null,
  };
}

let cache: { sig: string; towns: Town[] } | null = null;
function towns(): Town[] {
  const sig = CITIES.map((c) => `${c.name}:${c.x}:${c.y}`).join('|');
  if (!cache || cache.sig !== sig) cache = { sig, towns: CITIES.map(buildTown) };
  return cache.towns;
}

/** The towns' buildings and streets, in map units (drawn inside the map's transform, under routes and sites). */
export const TownsLayer = memo(function TownsLayer({ world, night = false }: { world: string; /** Lit windows (the Night layer). */ night?: boolean }) {
  void world; // Redrawn when the world changes; the towns themselves are cached per world.
  return (
    <g pointerEvents="none" aria-hidden="true">
      {towns().map((t) => (
        <g key={t.name}>
          <path d={t.streets} stroke="rgba(214, 206, 190, 0.35)" strokeWidth={0.7} fill="none" />
          {t.houses.map((hs, i) => (
            <g key={i} transform={`translate(${hs.x.toFixed(1)} ${hs.y.toFixed(1)})`}>
              {/* Shadow and the lit edge only when zoomed in (the map's level-of-detail classes): zoomed out a roof is enough,
                  and the fewer shapes keep the frame budget. */}
              <rect className="l1" x={-hs.w / 2 + 0.35} y={-hs.h / 2 + 0.35} width={hs.w} height={hs.h} fill="rgba(4, 8, 14, 0.55)" />
              <rect x={-hs.w / 2} y={-hs.h / 2} width={hs.w} height={hs.h} fill={hs.roof} />
              <rect className="l1" x={-hs.w / 2} y={-hs.h / 2} width={hs.w} height={hs.h * 0.35} fill="rgba(255, 255, 255, 0.16)" />
              {/* At night (21.0) some windows are lit: two out of three houses, a warm square each. */}
              {night && i % 3 !== 2 && <rect x={-0.35} y={-0.3} width={0.7} height={0.6} fill="#ffd38a" opacity={0.9} />}
            </g>
          ))}
          {t.civic && (
            <g transform={`translate(${t.civic.x.toFixed(1)} ${t.civic.y.toFixed(1)})`}>
              <rect x={-t.civic.w / 2 + 0.4} y={-t.civic.h / 2 + 0.4} width={t.civic.w} height={t.civic.h} fill="rgba(4, 8, 14, 0.6)" />
              <rect x={-t.civic.w / 2} y={-t.civic.h / 2} width={t.civic.w} height={t.civic.h} fill={t.civic.roof} />
              <circle r={0.9} fill="#d9c08f" />
            </g>
          )}
        </g>
      ))}
    </g>
  );
});
