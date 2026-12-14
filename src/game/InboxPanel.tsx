// The situation log (17.1: the inbox and the feed in one place): what needs you or happened to you, newest first,
// with filters and unread marks, and "Everything" for the full record of the game.
import { useState } from 'react';
import type { SimState } from '../sim/types';
import { Btn, Segmented } from '../ui/kit';
import { inboxItems, type InboxItem, type InboxKind } from './inbox';
import { Feed } from './OpsPanels';
import type { PanelId } from './nav';
import type { Tip } from './Tips';
import { dateLabel } from './useSim';
import { tr } from '../sim/worldgen';
import { Icon, type IconName } from '../ui/icons';
import type { EventKind } from './events';

type Filter = 'all' | InboxKind | 'everything';
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Important' },
  { id: 'decision', label: 'Decisions' },
  { id: 'alert', label: 'Alerts' },
  { id: 'warning', label: 'Bad news' },
  { id: 'note', label: 'Notes' },
  { id: 'everything', label: 'Everything' },
];

const TONE_TILE: Record<InboxItem['tone'], string> = {
  bad: 'border-ops-red/50 bg-ops-red/10 text-ops-red',
  warn: 'border-ops-amber/50 bg-ops-amber/10 text-ops-amber',
  good: 'border-ops-green/50 bg-ops-green/10 text-ops-green',
  info: 'border-ops-cyan/50 bg-ops-cyan/10 text-ops-cyan',
};

/** An icon for each kind of event (21.0), so the log can be scanned by eye; the tone still colours the tile. */
const EVENT_ICON: Record<EventKind | 'decision-card' | 'note', IconName> = {
  decision: 'report',
  'decision-card': 'report',
  note: 'flask',
  crisis: 'alert',
  rival: 'crosshair',
  security: 'lock',
  labour: 'people',
  power: 'bolt',
  disruption: 'truck',
  money: 'coin',
  good: 'check',
  other: 'shield',
};

export default function InboxPanel({
  state,
  readKey,
  tip,
  onMarkRead,
  onPanel,
  onSite,
}: {
  state: SimState;
  readKey: string;
  tip: Tip | null;
  onMarkRead: () => void;
  onPanel: (p: PanelId) => void;
  onSite: (id: string) => void;
}) {
  const [filter, setFilter] = useState<Filter>('all');
  const all = inboxItems(state, readKey, tip);
  const items = filter === 'all' ? all : all.filter((i) => i.kind === filter);
  const unread = all.filter((i) => i.unread && i.kind !== 'decision' && i.kind !== 'note').length;
  const open = (i: InboxItem) => (i.site && i.kind !== 'decision' ? onSite(i.site) : onPanel(i.panel));
  return (
    <div className="space-y-3 p-3 text-[11px]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Segmented<Filter> label="Show" value={filter} onChange={setFilter} options={FILTERS} />
        <Btn onClick={onMarkRead} why={unread ? null : 'Nothing unread.'}>
          Mark all read
        </Btn>
      </div>
      {filter === 'everything' ? (
        <div className="-mx-3">
          <Feed state={state} onSite={onSite} limit={200} />
        </div>
      ) : items.length === 0 ? (
        <p className="text-ops-dim">{filter === 'all' ? 'Nothing important yet.' : 'Nothing here.'}</p>
      ) : (
        <ol className="space-y-1">
          {items.map((i) => (
            <li key={i.key}>
              <button
                type="button"
                onClick={() => open(i)}
                className={`grid w-full grid-cols-[auto_minmax(0,1fr)] items-start gap-2 rounded border p-2 text-left hover:border-ops-dim ${i.unread ? 'border-ops-cyan/40 bg-ops-cyan/5' : 'border-ops-line/60'}`}
              >
                <span className={`mt-0.5 grid h-6 w-6 place-items-center rounded-sm border ${TONE_TILE[i.tone]}`} aria-hidden="true">
                  <Icon name={EVENT_ICON[i.event ?? (i.kind === 'note' ? 'note' : 'decision-card')]} size={13} />
                </span>
                <span className="min-w-0">
                  <span className="flex flex-wrap justify-between gap-x-2 text-[10px] text-ops-dim">
                    <span>
                      {i.about}
                      {i.unread && <span className="text-ops-cyan"> · new</span>}
                    </span>
                    {i.day >= 0 && <span>{dateLabel(i.day)}</span>}
                  </span>
                  <span className={`block break-words ${i.unread ? 'text-white' : 'text-ops-text'}`}>{tr(i.text)}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
