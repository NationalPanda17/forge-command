// The map's frame budget (21.0). Plays a busy game (War footing, a year in, the chief of staff running it, about 50
// shipments on the road) at 8x in headless Chrome at 1100 x 800 with automatic pauses off, and reports frame times at
// the default view and zoomed in, at full CPU speed and with the CPU slowed 4x as a stand-in for a low-end laptop.
//
//   npm run dev                      (in another terminal; the port defaults to 5174)
//   URL=http://localhost:5174/ npx vite-node scripts/frame-budget.ts
//
// The budget it checks: at 4x slowdown, the 95th-percentile frame stays under 50 ms (20 frames a second) and no more
// than 5% of frames take longer than 50 ms, at least 50 frames a second, and the main thread is busy under 80% of the
// time (measured 76% with the drawn sites and towns of 21.0; 65% before them,
// most of it the simulation at 8x). It prints observations; read them against the budget.
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const URL_ = process.env.URL ?? 'http://localhost:5174/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9334;
const SECONDS = Number(process.env.SECONDS ?? 6);
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

let ws: WebSocket;
let nextId = 1;
const pending = new Map<number, (v: { result?: unknown; error?: { message: string } }) => void>();
function send<T = Record<string, unknown>>(method: string, params: Record<string, unknown> = {}): Promise<T> {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((res, rej) => pending.set(id, (m) => (m.error ? rej(new Error(`${method}: ${m.error.message}`)) : res(m.result as T))));
}
async function evaluate<T = unknown>(expression: string): Promise<T> {
  const r = await send<{ result: { value: T }; exceptionDetails?: { exception?: { description?: string } } }>('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? 'evaluate failed');
  return r.result.value;
}

/** Frame times over `ms`, measured in the page with requestAnimationFrame. */
const MEASURE = (ms: number) => `(async () => {
  const d = []; let last = performance.now(); const t0 = last;
  await new Promise((res) => { const f = (t) => { d.push(t - last); last = t; if (t - t0 < ${ms}) requestAnimationFrame(f); else res(); }; requestAnimationFrame(f); });
  d.shift(); d.sort((a, b) => a - b);
  const q = (x) => d[Math.min(d.length - 1, Math.floor(x * d.length))];
  return { fps: d.length / (${ms} / 1000), p50: q(0.5), p95: q(0.95), max: d[d.length - 1], slow: d.filter((x) => x > 50).length / d.length,
    vehicles: document.querySelectorAll('.fcm-vehicle').length, flows: document.querySelectorAll('.fcm-flow').length };
})()`;

async function main() {
  const profile = mkdtempSync(join(tmpdir(), 'forge-frames-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--mute-audio', '--no-first-run', '--window-size=1100,800', 'about:blank'], { stdio: 'ignore' });
  try {
    let target: { webSocketDebuggerUrl: string; type: string } | undefined;
    for (let i = 0; i < 40 && !target; i++) {
      await sleep(250);
      target = await fetch(`http://127.0.0.1:${PORT}/json/list`).then((r) => r.json() as Promise<{ webSocketDebuggerUrl: string; type: string }[]>).then((l) => l.find((t) => t.type === 'page')).catch(() => undefined);
    }
    if (!target) throw new Error('Chrome did not start');
    ws = new WebSocket(target.webSocketDebuggerUrl);
    await new Promise((r) => ws.addEventListener('open', r, { once: true }));
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(String(e.data)) as { id?: number };
      if (m.id && pending.has(m.id)) {
        pending.get(m.id)!(m as never);
        pending.delete(m.id);
      }
    });
    await send('Page.enable');
    await send('Runtime.enable');
    await send('Performance.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1100, height: 800, deviceScaleFactor: 1, mobile: false });
    await send('Page.navigate', { url: URL_ });
    await sleep(2500);
    // A busy game, sound off, automatic pauses off, so the clock keeps running while we measure.
    await evaluate(`(async () => {
      const { newSim } = await import('/src/sim/setup.ts');
      const { advanceDays, openCampaign } = await import('/src/sim/tick.ts');
      const { PRESETS } = await import('/src/sim/automation.ts');
      let s = openCampaign(newSim({ seed: 11, scenario: 'warFooting', automation: PRESETS.full }));
      s = advanceDays(s, 400);
      localStorage.setItem('forge-command-2-autosave', JSON.stringify(s));
      localStorage.setItem('forge-command-audio', JSON.stringify({ sfx: false, music: false }));
      localStorage.setItem('forge-command-tips', 'off');
      localStorage.setItem('forge-command-pause', JSON.stringify({ on: false }));
    })()`);
    await send('Page.navigate', { url: URL_ });
    await sleep(2500);
    await evaluate(`[...document.querySelectorAll('button')].find((b) => b.textContent.trim().startsWith('Continue')).click()`);
    await sleep(2500);
    await evaluate(`document.querySelector('[aria-label="Speed 8×"]').click()`);
    await sleep(1000);
    const rows: string[] = [];
    for (const rate of [1, 4]) {
      await send('Emulation.setCPUThrottlingRate', { rate });
      // Default, a region (two clicks in), and close in (three more), where the site yards and the track to scale show.
      for (const view of ['default', 'zoomed in', 'close in']) {
        if (view !== 'default') {
          for (let i = 0; i < (view === 'zoomed in' ? 2 : 3); i++) await evaluate(`document.querySelector('[aria-label="Zoom in"]').click()`);
          await sleep(800);
        } else {
          await evaluate(`document.querySelector('[aria-label="Reset view"]').click()`);
          await sleep(800);
        }
        const metric = async () => Object.fromEntries((await send<{ metrics: { name: string; value: number }[] }>('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
        const m0 = await metric();
        const r = await evaluate<{ fps: number; p50: number; p95: number; max: number; slow: number; vehicles: number; flows: number }>(MEASURE(SECONDS * 1000));
        const m1 = await metric();
        // How busy the main thread was: seconds of work per second of play, as a share (Chrome's own counters).
        const busy = (k: string) => (((m1[k] ?? 0) - (m0[k] ?? 0)) / SECONDS) * 100;
        rows.push(`CPU ${rate}x · ${view.padEnd(9)} · ${r.fps.toFixed(0)} fps · p95 ${r.p95.toFixed(1)} ms · max ${r.max.toFixed(0)} ms · over 50 ms ${(r.slow * 100).toFixed(1)}% · main thread busy ${busy('TaskDuration').toFixed(0)}% (script ${busy('ScriptDuration').toFixed(0)}%, style ${busy('RecalcStyleDuration').toFixed(0)}%, layout ${busy('LayoutDuration').toFixed(0)}%) · vehicles ${r.vehicles}`);
      }
    }
    console.log(rows.join('\n'));
  } finally {
    ws?.close();
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
