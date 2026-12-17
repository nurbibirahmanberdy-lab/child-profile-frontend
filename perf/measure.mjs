// Usage: node measure.mjs --dist ../dist --label baseline [--runs 7] [--cpu 4] [--out results]
// Measures load, rendering and interaction cost of the registry page in headless Chrome.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((acc, v, i, a) => (v.startsWith('--') ? [...acc, [v.slice(2), a[i + 1]]] : acc), []));
const DIST = path.resolve(args.dist ?? '../dist');
const LABEL = args.label ?? 'run';
const RUNS = Number(args.runs ?? 7);
const CPU = Number(args.cpu ?? 4);
const OUT = path.resolve(args.out ?? 'results');
const CHROME = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
// Network profile (similar to "Regular 4G"): 4 Mbit/s down, 100 ms RTT.
const NET = { offline: false, latency: 100, downloadThroughput: (4 * 1024 * 1024) / 8, uploadThroughput: (1 * 1024 * 1024) / 8 };
const EXPECTED_AFTER_SEARCH = 100; // search "c-004" matches C-00400..C-00499

const INIT = () => {
  const m = (window.__m = { fcp: null, lcp: null, longTasks: [], events: [], textChanges: [], keys: [] });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => e.name === 'first-contentful-paint' && (m.fcp = e.startTime))).observe({ type: 'paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => (m.lcp = e.startTime))).observe({ type: 'largest-contentful-paint', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => m.longTasks.push([e.startTime, e.duration]))).observe({ type: 'longtask', buffered: true });
  new PerformanceObserver((l) => l.getEntries().forEach((e) => m.events.push({ name: e.name, start: e.startTime, duration: e.duration, processing: e.processingEnd - e.processingStart, delay: e.processingStart - e.startTime }))).observe({ type: 'event', durationThreshold: 16, buffered: true });
  addEventListener('keydown', () => m.keys.push(performance.now()), true);
  const watch = () => {
    const el = document.querySelector('[data-testid=result-count]');
    if (!el) return requestAnimationFrame(watch);
    new MutationObserver(() => m.textChanges.push([performance.now(), el.textContent])).observe(el, { childList: true, characterData: true, subtree: true });
    m.textChanges.push([performance.now(), el.textContent]);
  };
  document.addEventListener('DOMContentLoaded', watch);
  window.__watchCount = watch;
};

const median = (a) => (a.length ? [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)] : null);
const tbt = (tasks, from = 0) => tasks.filter(([s]) => s >= from).reduce((sum, [, d]) => sum + Math.max(0, d - 50), 0);

async function oneRun(browser, base) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 800 } });
  const page = await ctx.newPage();
  await page.addInitScript(INIT);
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Performance.enable');
  let jsBytes = 0, requests = 0;
  const scriptIds = new Set();
  cdp.on('Network.responseReceived', (e) => { if (e.type === 'Script') scriptIds.add(e.requestId); });
  cdp.on('Network.loadingFinished', (e) => { requests += 1; if (scriptIds.has(e.requestId)) jsBytes += e.encodedDataLength; });
  const reset = () => { jsBytes = 0; requests = 0; scriptIds.clear(); };
  const r = {};

  // ---- 1. cold load of the public login page (initial bundle cost)
  await cdp.send('Network.emulateNetworkConditions', NET);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  reset();
  const t0 = Date.now();
  await page.goto(`${base}/login`, { waitUntil: 'load' });
  await page.waitForSelector('input[type=email], input[name=email], input');
  r.login = { loadMs: Date.now() - t0, jsKB: jsBytes / 1024, requests, ...(await page.evaluate(() => ({ fcp: window.__m.fcp, lcp: window.__m.lcp, tbt: window.__m.longTasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0) }))) };

  // ---- 2. sign in (unthrottled)
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await page.fill('input[type=email]', 'demo@childprofile.dev');
  await page.fill('input[type=password]', 'demo123');
  await page.click('button[type=submit]');
  await page.waitForSelector('nav[aria-label=Main]');

  // ---- 3. in-app navigation to the registry (route chunk + data + first render)
  await page.waitForTimeout(500);
  await cdp.send('Network.emulateNetworkConditions', NET);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  reset();
  await page.evaluate(() => { window.__perf = {}; window.__m.longTasks.length = 0; window.__m.textChanges.length = 0; window.__t0 = performance.now(); });
  await page.click('a[href="/records"]');
  await page.waitForFunction(() => document.querySelector('[data-testid=result-count]')?.textContent === '5000', null, { timeout: 120000, polling: 50 });
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  const nav = await page.evaluate(() => ({ t: performance.now() - window.__t0, tbt: window.__m.longTasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0), perf: { ...window.__perf } }));
  await page.waitForSelector('.histogram .recharts-surface', { timeout: 120000 });
  const chartMs = await page.evaluate(() => performance.now() - window.__t0);
  r.navigate = { toChartMs: chartMs, toTableMs: nav.t, tbt: nav.tbt, jsKB: jsBytes / 1024, renders: nav.perf };

  // ---- 4. memory and DOM size on the registry page
  await cdp.send('HeapProfiler.enable');
  await cdp.send('HeapProfiler.collectGarbage');
  const metrics = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((x) => [x.name, x.value]));
  r.memory = { heapMB: metrics.JSHeapUsedSize / 1048576, domNodes: await page.evaluate(() => document.getElementsByTagName('*').length) };

  // ---- 5. interactions (CPU throttled, network irrelevant)
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
  await page.evaluate(() => { window.__m.events.length = 0; window.__m.keys.length = 0; window.__m.textChanges.length = 0; window.__m.longTasks.length = 0; window.__perf = {}; });
  await page.click('input[type=search]');
  await page.waitForTimeout(300);
  await page.evaluate(() => { window.__m.events.length = 0; window.__m.keys.length = 0; window.__m.textChanges.length = 0; window.__m.longTasks.length = 0; window.__perf = {}; });
  await page.keyboard.type('c-004', { delay: 150 });
  await page.waitForFunction((n) => document.querySelector('[data-testid=result-count]')?.textContent === String(n), EXPECTED_AFTER_SEARCH, { timeout: 120000, polling: 50 });
  await page.waitForTimeout(400);
  const typing = await page.evaluate((n) => {
    const m = window.__m, lastKey = m.keys[m.keys.length - 1];
    const done = m.textChanges.find(([t, txt]) => t >= lastKey && txt === String(n));
    const ev = m.events.filter((e) => e.name === 'keydown' || e.name === 'input' || e.name === 'keyup');
    return { settleMs: done ? done[0] - lastKey : null, worstEventMs: Math.max(0, ...ev.map((e) => e.duration)), tbt: m.longTasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0), renders: { ...window.__perf } };
  }, EXPECTED_AFTER_SEARCH);
  r.typing = typing;

  // selection toggles: first 5 visible checkboxes
  await page.evaluate(() => { window.__m.events.length = 0; window.__perf = {}; });
  const boxes = page.locator('input[type=checkbox]');
  for (let i = 0; i < 5; i += 1) {
    await boxes.nth(i).click();
    await page.waitForTimeout(350);
  }
  r.select = await page.evaluate(() => {
    const ev = window.__m.events.filter((e) => e.name === 'click' || e.name === 'pointerup' || e.name === 'mouseup');
    const clicks = ev.filter((e) => e.name === 'click').map((e) => e.duration);
    return { medianMs: clicks.sort((a, b) => a - b)[Math.floor((clicks.length - 1) / 2)] ?? null, count: clicks.length, rowRendersPerClick: (window.__perf.row ?? 0) / 5 };
  });

  // sort by age: time from click to first row showing the new first code
  await page.fill('input[type=search]', '');
  await page.waitForFunction(() => document.querySelector('[data-testid=result-count]')?.textContent === '5000', null, { timeout: 120000, polling: 50 });
  await page.waitForTimeout(500);
  await page.evaluate(() => { window.__m.events.length = 0; window.__perf = {}; });
  const before = await page.evaluate(() => document.querySelector('[role=row]:not(:first-child), tbody tr')?.textContent ?? '');
  const tSort = await page.evaluate(async () => {
    const btn = [...document.querySelectorAll('.th-btn')].find((b) => b.textContent.includes('Age'));
    const first = () => (document.querySelector('[data-row]') ?? document.querySelector('tbody tr'))?.textContent ?? '';
    const prev = first();
    const t = performance.now();
    btn.click();
    while (first() === prev) await new Promise((r) => requestAnimationFrame(r));
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return performance.now() - t;
  });
  r.sort = { settleMs: tSort, rowRenders: (await page.evaluate(() => window.__perf.row)) ?? 0 };
  void before;

  // ---- 6. deep link: cold load of /records with an existing session
  await cdp.send('Network.emulateNetworkConditions', NET);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  reset();
  const tDeep = Date.now();
  await page.goto(`${base}/records`, { waitUntil: 'load' });
  await page.waitForFunction(() => document.querySelector('[data-testid=result-count]')?.textContent === '5000', null, { timeout: 120000, polling: 50 });
  await page.evaluate(() => new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(res))));
  const deep = await page.evaluate(() => ({ fcp: window.__m.fcp, lcp: window.__m.lcp, tbt: window.__m.longTasks.reduce((s, [, d]) => s + Math.max(0, d - 50), 0) }));
  r.deepLink = { toTableMs: Date.now() - tDeep, jsKB: jsBytes / 1024, requests, ...deep };

  await ctx.close();
  return r;
}

function flatten(o, prefix = '') {
  return Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [[`${prefix}${k}`, v]]));
}

const { server, url } = await startServer(DIST);
const browser = await chromium.launch({ executablePath: CHROME, args: ['--no-sandbox', '--disable-dev-shm-usage', '--js-flags=--expose-gc'] });
const runs = [];
for (let i = 0; i < RUNS; i += 1) {
  const t = Date.now();
  runs.push(await oneRun(browser, url));
  console.error(`[${LABEL}] run ${i + 1}/${RUNS} ${((Date.now() - t) / 1000).toFixed(1)}s`);
}
await browser.close();
server.close();

const keys = [...new Set(runs.flatMap((r) => flatten(r).map(([k]) => k)))];
const summary = {};
for (const k of keys) {
  const vals = runs.map((r) => Object.fromEntries(flatten(r))[k]).filter((v) => typeof v === 'number' && Number.isFinite(v));
  if (vals.length) summary[k] = { median: median(vals), min: Math.min(...vals), max: Math.max(...vals), n: vals.length };
}
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `${LABEL}.json`), JSON.stringify({ label: LABEL, runs: RUNS, cpuThrottle: CPU, network: NET, summary, raw: runs }, null, 1));
console.log(JSON.stringify(Object.fromEntries(Object.entries(summary).map(([k, v]) => [k, +v.median.toFixed(1)])), null, 1));
