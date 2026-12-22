// Faults the browser game shared with the Unreal port (task 202), put right in both the same way.
import { describe, expect, it } from 'vitest';
import { apply } from '../../src/sim/actions';
import { PRESETS } from '../../src/sim/automation';
import { projectName } from '../../src/sim/build';
import { mandateGoals } from '../../src/sim/mandate';
import { dealReadiness } from '../../src/sim/scenarios';
import { newSim } from '../../src/sim/setup';
import { advanceDays, openCampaign } from '../../src/sim/tick';
import type { SimState } from '../../src/sim/types';
import { SITES } from '../../src/sim/world';

const SECOND_YEAR = 1;

describe('a new term starts without the last term’s budget deals', () => {
  /** A finished two-year peacetime term whose second year was run on the given budget. */
  const ended = (deal: 'hawks' | 'treasury'): SimState => {
    const s = structuredClone(advanceDays(openCampaign(newSim({ seed: 101, months: 24, automation: PRESETS.full })), 24 * 30 + 1));
    expect(s.over && s.outcome).toBe('complete');
    s.budgetDeals = { [SECOND_YEAR]: deal };
    return s;
  };

  it('the deals are gone, so neither the weights nor the readiness asked for carry over', () => {
    const s = ended('treasury');
    const plain = mandateGoals({ ...s, budgetDeals: undefined }, SECOND_YEAR);
    expect(mandateGoals(s, SECOND_YEAR)).not.toEqual(plain);
    const next = apply(s, { type: 'secondTerm' });
    expect(next.budgetDeals).toBeUndefined();
    expect(mandateGoals(next, SECOND_YEAR)).toEqual(plain);
    expect(dealReadiness(apply(ended('hawks'), { type: 'secondTerm' }), SECOND_YEAR)).toBe(0);
  });

  it('the Committee holds a budget round again in the new term’s second year', () => {
    let next = apply(ended('treasury'), { type: 'secondTerm' });
    for (let m = 0; m < 14 && !next.strategy.decisions.some((d) => d.kind === 'budgetRound') && !next.budgetDeals?.[SECOND_YEAR]; m++) next = advanceDays(next, 30);
    expect(next.strategy.decisions.some((d) => d.kind === 'budgetRound') || !!next.budgetDeals?.[SECOND_YEAR]).toBe(true);
    expect(next.term).toBe(2);
    expect(next.history.length - (next.termMonth ?? 0)).toBeGreaterThanOrEqual(12);
  });
});

describe('automation outlives a withdrawn plant', () => {
  const PERMIT = 9001;
  const DECISION = 9002;
  /** A game with a line of one of your plants being automated, and a town's objection to that plant still open. */
  const automating = (): { s: SimState; site: string } => {
    const start = { ...openCampaign(newSim({ seed: 1 })), treasury: 50000 };
    const site = SITES.find((d) => d.owner === 'state' && start.sites[d.id].processes.some((p) => !p.automated))!.id;
    const process = start.sites[site].processes.findIndex((p) => !p.automated);
    const s = structuredClone(apply(start, { type: 'build', kind: 'automate', target: site, process }));
    expect(s.network.projects.map((p) => p.kind)).toEqual(['automate']);
    s.communities.permits.push({ id: PERMIT, kind: 'plant', target: site, town: 0 });
    s.strategy.decisions.push({ id: DECISION, kind: 'permit', title: 'A town objects', body: '', options: [{ id: 'withdraw', label: 'Withdraw', detail: '' }], fallback: 'override', value: 0, site, data: { chain: PERMIT } });
    return { s, site };
  };

  it('the project is named without its line, and is dropped when its days run out', () => {
    const { s, site } = automating();
    const named = projectName(s, s.network.projects[0]);
    expect(named).toMatch(/^Automation: .+ at /);
    const withdrawn = apply(s, { type: 'decide', decision: DECISION, option: 'withdraw' });
    expect(withdrawn.sites[site].processes).toEqual([]);
    expect(withdrawn.network.projects).toHaveLength(1);
    expect(projectName(withdrawn, withdrawn.network.projects[0])).toBe(`Automation at ${named.split(' at ')[1]}`);
    let later = withdrawn;
    expect(() => (later = advanceDays(withdrawn, withdrawn.network.projects[0].days + 1))).not.toThrow();
    expect(later.network.projects).toEqual([]);
    expect(later.feed.some((f) => /^Automation.* is complete/.test(f.text))).toBe(false);
  });

  it('a line that is still there is automated as before', () => {
    const { s, site } = automating();
    const later = advanceDays(s, s.network.projects[0].days + 1);
    expect(later.sites[site].processes.some((p) => p.automated)).toBe(true);
    expect(later.feed.some((f) => /^Automation: .* is complete/.test(f.text))).toBe(true);
  });
});
