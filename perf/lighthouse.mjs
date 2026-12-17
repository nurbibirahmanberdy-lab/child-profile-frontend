// Usage: node lighthouse.mjs --dist ../dist --label baseline [--runs 3] [--out results]
// Lighthouse (desktop preset, simulated throttling) on the signed-in /records page.
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';
import { chromium } from 'playwright-core';
import { startServer } from './serve.mjs';

const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, all) => (v.startsWith('--') ? [...a, [v.slice(2), all[i + 1]]] : a), []));
const DIST = path.resolve(args.dist ?? '../dist');
const LABEL = args.label ?? 'run';
const RUNS = Number(args.runs ?? 3);
const METHOD = args.method ?? 'simulate'; // 'simulate' (Lantern model) or 'devtools' (applied throttling, observed metrics)
const PAGE = args.page ?? 'records'; // 'records' (signed in) or 'login' (public entry page)
const SUFFIX = (PAGE === 'records' ? '' : '-' + PAGE) + (METHOD === 'simulate' ? '' : '-' + METHOD);
const OUT = path.resolve(args.out ?? 'results');
const median = (a) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)];

const { server, url } = await startServer(DIST, { noStore: true });
const rows = [];
for (let i = 0; i < RUNS; i += 1) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-'));
  const chrome = await chromeLauncher.launch({ chromePath: '/usr/bin/google-chrome', userDataDir: profile, chromeFlags: ['--headless=new', '--no-sandbox', '--disable-dev-shm-usage'] });
  try {
    // sign in once so Lighthouse sees the real, authenticated registry page
    if (PAGE === 'records') {
    const browser = await chromium.connectOverCDP(`http://127.0.0.1:${chrome.port}`);
    const page = await (browser.contexts()[0] ?? (await browser.newContext())).newPage();
    await page.goto(`${url}/login`);
    await page.fill('input[type=email]', 'demo@childprofile.dev');
    await page.fill('input[type=password]', 'demo123');
    await page.click('button[type=submit]');
    await page.waitForSelector('nav[aria-label=Main]');
    await page.close();
    await browser.close().catch(() => {});
    }
    const result = await lighthouse(`${url}/${PAGE}`, { port: chrome.port, output: ['json', 'html'], logLevel: 'error', onlyCategories: ['performance'] }, {
      extends: 'lighthouse:default',
      settings: { formFactor: 'desktop', screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false }, throttlingMethod: METHOD, disableStorageReset: true, onlyCategories: ['performance'] },
    });
    const a = result.lhr.audits;
    rows.push({
      score: Math.round(result.lhr.categories.performance.score * 100),
      fcp: a['first-contentful-paint'].numericValue,
      lcp: a['largest-contentful-paint'].numericValue,
      tbt: a['total-blocking-time'].numericValue,
      si: a['speed-index'].numericValue,
      cls: a['cumulative-layout-shift'].numericValue,
      bytes: a['total-byte-weight'].numericValue,
      dom: (a['dom-size-insight'].numericValue ?? a['dom-size-insight'].details?.items?.[0]?.value?.value ?? null),
      bootupMs: a['bootup-time'].numericValue,
      mainThreadMs: a['mainthread-work-breakdown'].numericValue,
      scriptEvalMs: a['mainthread-work-breakdown'].details?.items?.find((x) => x.group === 'scriptEvaluation')?.duration ?? null,
      unusedJsKB: (a['unused-javascript'].details?.overallSavingsBytes ?? 0) / 1024,
    });
    if (i === 0) {
      fs.mkdirSync(OUT, { recursive: true });
      fs.writeFileSync(path.join(OUT, `lighthouse-${LABEL}${SUFFIX}.html`), result.report[1]);
      fs.writeFileSync(path.join(OUT, `lighthouse-${LABEL}${SUFFIX}.json`), result.report[0]);
    }
  } finally {
    await chrome.kill();
    fs.rmSync(profile, { recursive: true, force: true });
  }
}
server.close();
const summary = Object.fromEntries(Object.keys(rows[0]).map((k) => [k, median(rows.map((r) => r[k]).filter((v) => v !== null))]));
fs.writeFileSync(path.join(OUT, `lighthouse-${LABEL}${SUFFIX}-summary.json`), JSON.stringify({ label: LABEL, runs: RUNS, summary, raw: rows }, null, 1));
console.log(LABEL, JSON.stringify(summary));
