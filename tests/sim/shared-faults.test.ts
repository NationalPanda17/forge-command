// Faults the browser game shared with the Unreal port (task 202), put right in both the same way.
import { describe, expect, it } from 'vitest';
import { apply } from '../../src/sim/actions';
import { PRESETS } from '../../src/sim/automation';
import { mandateGoals } from '../../src/sim/mandate';
import { dealReadiness } from '../../src/sim/scenarios';
import { newSim } from '../../src/sim/setup';
import { advanceDays, openCampaign } from '../../src/sim/tick';
import type { SimState } from '../../src/sim/types';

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
