// Full-size screenshots of the map at three zoom levels (21.0), for art review: before and after a change to the map's
// look. It drives a headless Chrome (muted, throwaway profile) against the dev server, builds a game in the page the way
// store-shots.ts does, then zooms the map on Corran with the mouse wheel. Nothing is uploaded.
//
//   URL=http://localhost:5175/ OUT=production/qa/map/before npx vite-node scripts/map-shots.ts
//
// Writes map-1-default.png, map-2-region.png, map-3-close.png and map-4-yards.png to OUT (default production/qa/map).
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const URL_ = process.env.URL ?? 'http://localhost:5174/';
const CHROME = process.env.CHROME ?? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const OUT = resolve(process.env.OUT ?? join(import.meta.dirname, '..', 'production', 'qa', 'map'));
const PORT = 9334;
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
async function go(url: string) {
  await send('Page.navigate', { url });
  await sleep(2500);
}
async function shot(name: string) {
  const { data } = await send<{ data: string }>('Page.captureScreenshot', { format: 'png' });
  writeFileSync(join(OUT, name), Buffer.from(data, 'base64'));
  console.log(`  ${name}`);
}
/** Turns the mouse wheel `n` notches in (negative deltaY) over a point. */
async function wheel(x: number, y: number, n: number) {
  for (let i = 0; i < n; i++) {
    await send('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY: -120 });
    await sleep(150);
  }
  await sleep(1200);
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  const profile = mkdtempSync(join(tmpdir(), 'forge-map-'));
  const chrome = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`, '--mute-audio', '--no-first-run', '--hide-scrollbars', 'about:blank'], { stdio: 'ignore' });
  try {
    let target: { webSocketDebuggerUrl: string; type: string } | undefined;
    for (let i = 0; i < 40 && !target; i++) {
      await sleep(250);
      target = await fetch(`http://127.0.0.1:${PORT}/json/list`)
        .then((r) => r.json() as Promise<{ webSocketDebuggerUrl: string; type: string }[]>)
        .then((l) => l.find((t) => t.type === 'page'))
        .catch(() => undefined);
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
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });

    // The same game as the store's first shot: most of a year into a war.
    await go(URL_);
    await evaluate(`(async () => {
      const { newSim } = await import('/src/sim/setup.ts');
      const { advanceDays, openCampaign } = await import('/src/sim/tick.ts');
      const { newAutomation, AUTO_AREA_IDS } = await import('/src/sim/automation.ts');
      let s = openCampaign(newSim({ seed: 11, scenario: 'warFooting' }));
      s.automation = newAutomation(AUTO_AREA_IDS);
      s = advanceDays(s, 300);
      s.automation = newAutomation([]);
      s = advanceDays(s, 40);
      localStorage.setItem('forge-command-2-autosave', JSON.stringify(s));
      localStorage.setItem('forge-command-audio', JSON.stringify({ sfx: false, music: false }));
      localStorage.setItem('forge-command-tips', 'off');
    })()`);
    await go(URL_);
    await evaluate(`[...document.querySelectorAll('button')].find((b) => b.textContent.includes('Continue')).click()`);
    await sleep(3000);
    await shot('map-1-default.png');

    // Zoom on Corran, the capital: first to the region, then close in.
    const at = await evaluate<{ x: number; y: number }>(`(() => {
      const t = [...document.querySelectorAll('svg text')].find((e) => e.textContent.trim().toUpperCase() === 'CORRAN');
      const r = t.getBoundingClientRect();
      return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top) };
    })()`);
    await wheel(at.x, at.y, 3);
    await shot('map-2-region.png');
    await wheel(at.x, at.y, 4);
    await shot('map-3-close.png');
    // Closer still, where the sites' yards show.
    await wheel(at.x, at.y, 4);
    await shot('map-4-yards.png');
  } finally {
    ws?.close();
    chrome.kill();
    await sleep(500);
    rmSync(profile, { recursive: true, force: true });
  }
  console.log(`Written to ${OUT}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
