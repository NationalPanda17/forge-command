// What the explanations say must be what the rules do (task 202): the readiness the Committee expects is the floor in
// tuning/mandate.json, with the scenario's allowance and the later terms' step, as the month's judgement applies it.
import { describe, expect, it } from 'vitest';
import { readinessWhy } from '../../src/game/explain';
import { mandateConfidence, readinessFloor } from '../../src/sim/mandate';
import { newSim } from '../../src/sim/setup';
import { openCampaign } from '../../src/sim/tick';
import MANDATE from '../../src/sim/tuning/mandate.json';
import type { Difficulty, ScenarioId } from '../../src/sim/types';

const C = MANDATE.confidence;
const DIFFICULTIES: Difficulty[] = ['easy', 'normal', 'hard'];
const game = (difficulty: Difficulty, scenario: ScenarioId = 'standard') => openCampaign(newSim({ seed: 1, difficulty, scenario }));
const expects = (lines: string[]) => lines.at(-1)!;
const pct = (v: number) => `${Math.round(v * 100)}%`;
/** Far enough from the floor to be on one side of it whatever the rounding. */
const MARGIN = 0.01;

describe('the readiness explanation', () => {
  it('gives the floor of each difficulty as the data has it', () => {
    for (const d of DIFFICULTIES) {
      expect(readinessFloor(game(d))).toBe(C.floor[d]);
      expect(expects(readinessWhy(game(d)))).toBe(`The Committee expects ${pct(C.floor[d])} on ${d}.`);
    }
  });

  it('allows for the scenario, and asks a little more in each later term', () => {
    const war = game('normal', 'warFooting');
    expect(readinessFloor(war)).toBe(C.floor.normal + C.scenarioOffset.warFooting);
    expect(expects(readinessWhy(war))).toBe(`The Committee expects ${pct(C.floor.normal + C.scenarioOffset.warFooting)} on normal.`);
    const third = { ...game('hard'), term: 3 };
    expect(expects(readinessWhy(third))).toBe(`The Committee expects ${pct(C.floor.hard + 2 * C.perLaterTerm)} on hard.`);
  });

  it('names the very mark below which readiness costs confidence', () => {
    for (const s of [game('easy'), game('hard', 'sanctions'), { ...game('normal', 'rebuild'), term: 2 }]) {
      const floor = readinessFloor(s);
      expect(mandateConfidence(s, floor + MARGIN).floor).toBe(-0);
      expect(mandateConfidence(s, floor - MARGIN).floor).toBeLessThan(0);
    }
  });
});
