// The chief of staff orders one expansion at a time on an arsenal line. An expansion raises the plant's crew need at
// once and comes on stream over most of a year, so output falls first; ordering another every week while stock stayed
// low emptied a rich treasury into plants nobody could crew, and games with more money went worse than games with less.
import { describe, expect, it } from 'vitest';
import { applyInPlace } from '../../src/sim/actions';
import { automationDay, AUTO_AREA_IDS, proposals } from '../../src/sim/automation';
import { DEFAULT_CUSTOM } from '../../src/sim/custom';
import { newSim } from '../../src/sim/setup';
import { advanceDays, openCampaign } from '../../src/sim/tick';
import { SITES } from '../../src/sim/world';

/** A start with the depots a fifth short, so the shell and rocket lines want capacity from the first week. */
const SHORT = { ...DEFAULT_CUSTOM, name: 'short', reserve: 0.8 };
const RICH = 50000;
const short = (automation = AUTO_AREA_IDS) => ({ ...openCampaign(newSim({ seed: 1, custom: SHORT, automation })), treasury: RICH });
const expansions = (s: ReturnType<typeof short>) => proposals(s, 'production').filter((a) => a.type === 'expand');

describe('expansion pacing', () => {
  it('asks for an expansion on a line that is short of its target', () => {
    expect(expansions(short()).length).toBeGreaterThan(0);
  });

  it('does not ask again for a line whose last expansion is still coming on stream', () => {
    // Arrange: order what the chief of staff asks for.
    const s = short();
    const first = expansions(s);
    for (const a of first) applyInPlace(s, a);
    // Act
    const again = expansions(s);
    // Assert: none of the same lines.
    for (const a of first) if (a.type === 'expand') expect(again.some((b) => b.type === 'expand' && b.site === a.site && b.process === a.process)).toBe(false);
  });

  it('asks again once the new capacity is on stream', () => {
    // Arrange: the first expansion ordered and finished.
    const s = short();
    const first = expansions(s);
    for (const a of first) applyInPlace(s, a);
    for (const d of SITES)
      for (const p of s.sites[d.id].processes) {
        for (const r of p.ramp ?? []) p.capacity += r.cap;
        p.ramp = [];
      }
    // Act and assert
    expect(expansions(s).length).toBe(first.length);
  });

  it('with money to spare, never has two expansions under way on one arsenal line', () => {
    // Arrange
    let s = short();
    // Act: ten weeks of the chief of staff's rounds, the treasury kept full.
    for (let week = 0; week < 10; week++) {
      s = { ...advanceDays(s, 7), treasury: RICH };
      automationDay(s);
      // Assert
      for (const d of SITES.filter((x) => x.kind === 'arsenal')) for (const p of s.sites[d.id].processes) expect((p.ramp ?? []).length).toBeLessThanOrEqual(1);
    }
  });
});
