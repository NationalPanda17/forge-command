// The Courier: the month's news, as the country's papers saw it. Printed (21.0): cream newsprint, black ink, a serif
// masthead and column rules, so it reads as a newspaper and not as another panel. System serif fonts only; nothing loads.
import { useState } from 'react';
import type { SimState } from '../sim/types';
import { countryName, tr } from '../sim/worldgen';
import { monthLabel2 } from './useSim';

/** Ink for each kind of story's kicker: a word as well as a colour, so it reads in either palette. */
const KICKER = {
  good: { word: 'Good news', ink: '#1f5a3a' },
  bad: { word: 'Trouble', ink: '#8f1f1f' },
  warn: { word: 'Concern', ink: '#7a4b0c' },
  info: { word: 'Home news', ink: '#3b3a36' },
} as const;

const SERIF = "Georgia, 'Times New Roman', 'Liberation Serif', serif";
const PAPER = '#ebe3d0';
const INK = '#1e1a15';
const RULE = 'rgba(30, 26, 21, 0.55)';

function NavButton({ disabled, why, onClick, children }: { disabled: boolean; why: string; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      disabled={disabled}
      title={disabled ? why : undefined}
      onClick={onClick}
      className="rounded-sm px-1.5 py-0.5 uppercase tracking-wider hover:bg-black/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 disabled:cursor-default disabled:opacity-35 disabled:hover:bg-transparent"
      style={{ color: INK, outlineColor: INK }}
    >
      {children}
    </button>
  );
}

export default function NewsPanel({ state }: { state: SimState }) {
  const editions = state.news;
  const [pick, setPick] = useState<number | null>(null);
  if (!editions.length) return <p className="p-3 text-[11px] text-ops-dim">The first edition of the Courier comes out at the end of the month.</p>;
  const i = pick === null ? editions.length - 1 : Math.min(pick, editions.length - 1);
  const ed = editions[i];
  const [lead, ...rest] = ed.headlines;
  // The volume is the year of the term; the number counts every edition so far.
  const volume = Math.floor(ed.month / 12) + 1;
  return (
    <div className="p-3">
      <article
        className="rounded-sm px-4 pb-4 pt-3"
        style={{
          color: INK,
          fontFamily: SERIF,
          background: `radial-gradient(120% 90% at 50% 0%, #f3ecdb 0%, ${PAPER} 55%, #dfd5bd 100%)`,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.55), inset 0 0 40px rgba(120, 95, 50, 0.18)',
        }}
      >
        <header className="text-center">
          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em]" style={{ borderBottom: `1px solid ${RULE}` }}>
            <span>Vol. {volume} · No. {i + 1}</span>
            <span>Price 25 cents</span>
          </div>
          <div className="py-1.5 text-[27px] font-bold leading-none tracking-[0.04em]" style={{ fontFamily: SERIF }}>
            The {countryName()} Courier
          </div>
          <div className="text-[9.5px] italic opacity-80">Independent · Read in every works canteen in the country</div>
          <div className="mt-1.5 flex items-center justify-between text-[10px]" style={{ borderTop: `3px double ${RULE}`, borderBottom: `1px solid ${RULE}` }}>
            <NavButton disabled={i === 0} why="No older edition" onClick={() => setPick(i - 1)}>
              ← Older
            </NavButton>
            <span className="uppercase tracking-[0.14em]">{monthLabel2(ed.month)} edition</span>
            <NavButton disabled={i === editions.length - 1} why="This is the latest" onClick={() => setPick(i + 1)}>
              Newer →
            </NavButton>
          </div>
        </header>
        {lead && (
          <section className="py-3" style={{ borderBottom: `1px solid ${RULE}` }}>
            <div className="text-[9.5px] font-bold uppercase tracking-[0.16em]" style={{ color: KICKER[lead.tone].ink }}>
              {KICKER[lead.tone].word}
            </div>
            <h2 className="mt-0.5 text-[23px] font-bold normal-case leading-[1.1] tracking-normal" style={{ fontFamily: SERIF }}>{tr(lead.title)}</h2>
            <p className="mt-1.5 text-[13px] leading-[1.45] [hyphens:auto]" lang="en">
              <span className="float-left mr-1 mt-0.5 text-[34px] font-bold leading-[0.8]">{tr(lead.body).charAt(0)}</span>
              {tr(lead.body).slice(1)}
            </p>
          </section>
        )}
        {rest.length > 0 && (
          <div className="grid sm:grid-cols-2">
            {rest.map((h, k) => (
              <section
                key={k}
                className="py-2 sm:odd:pr-2.5 sm:even:border-l sm:even:pl-2.5"
                style={{ borderBottom: `1px solid ${RULE}`, borderLeftColor: RULE }}
              >
                <div className="text-[9px] font-bold uppercase tracking-[0.16em]" style={{ color: KICKER[h.tone].ink }}>
                  {KICKER[h.tone].word}
                </div>
                <h3 className="text-[15px] font-bold normal-case leading-[1.15] tracking-normal" style={{ fontFamily: SERIF }}>{tr(h.title)}</h3>
                <p className="mt-0.5 text-[12px] leading-[1.4] [hyphens:auto]" lang="en">
                  {tr(h.body)}
                </p>
              </section>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}
