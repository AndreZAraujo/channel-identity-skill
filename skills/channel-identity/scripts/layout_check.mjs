// Check the type size and the use of space of storyboard / scene frames, and save each frame as a PNG.
// No npm dependencies: Node 22+ ships a global WebSocket.
//
//   node layout_check.mjs "<pageUrl with {id}>" <outDir> id1 id2 ... [--t 2.5]
//
// The page must draw into a <canvas>, load scripts/layout_probe.js before it draws, and signal that the frame is done
// with window.READY = true or document.title = 'done'. With --t, window.renderFrame(t) is called first.
// Prints one line per frame (smallest text, words on screen, how much of the safe area is filled) and every problem:
// text under the size floor, text cut off or on top of data or of other text, a large empty area. Exit code 1 if any
// frame fails. Set CHROME=/path/to/chrome if it is not found automatically.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir, platform } from 'node:os';

const args = process.argv.slice(2), ti = args.indexOf('--t'), tt = ti >= 0 ? +args[ti + 1] : null;
const pos = args.filter((a, i) => a !== '--t' && args[i - 1] !== '--t');
const [tpl, outDir, ...ids] = pos;
if (!tpl || !outDir || !ids.length) { console.error('usage: node layout_check.mjs "<url with {id}>" <outDir> id1 id2 ... [--t secs]'); process.exit(2); }
const CANDIDATES = {
  win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'],
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  linux: ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
};
const chromePath = process.env.CHROME || (CANDIDATES[platform()] || []).find(existsSync);
if (!chromePath) { console.error('Chrome not found; set CHROME=/path/to/chrome'); process.exit(2); }
mkdirSync(outDir, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 600);
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, '--window-size=1280,720', `--user-data-dir=${join(tmpdir(), 'layout' + port)}`, 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets; for (let i = 0; i < 80; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.some(t => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => { const r = (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result; if (r?.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r?.result?.value; };
await send('Page.enable');
let bad = 0;
for (const f of ids) {
  let ok = false;
  for (let attempt = 0; attempt < 5 && !ok; attempt++) {
    try { await ev("document.title = 'loading'; window.READY = false"); } catch {}
    await send('Page.navigate', { url: tpl.replace('{id}', encodeURIComponent(f)) }); await sleep(300);
    for (let i = 0; i < 100; i++) { try { if (await ev("window.READY === true || document.title === 'done'")) { await sleep(200); ok = await ev('!!window.__LAYOUT_REPORT'); break; } } catch {} await sleep(150); }
  }
  if (!ok) { console.log(`${f.padEnd(6)} RENDER FAILED (did the page load layout_probe.js and set READY?)`); bad++; continue; }
  if (tt != null) await ev(`window.renderFrame && window.renderFrame(${tt})`);
  const rep = await ev('JSON.stringify(window.__LAYOUT_REPORT())').then(JSON.parse);
  const png = await ev(`document.querySelector('canvas').toDataURL('image/png')`);
  writeFileSync(join(outDir, f + '.png'), Buffer.from(png.split(',')[1], 'base64'));
  if (rep.err.length) bad++;
  console.log(`${f.padEnd(6)} ${rep.err.length ? 'FAIL' : rep.warn.length ? 'warn' : 'ok  '} smallest ${rep.minPx}px · ${rep.words} words · fills ${Math.round(rep.cover.w * 100)}%×${Math.round(rep.cover.h * 100)}%` +
    (rep.err.length ? '\n       ✗ ' + rep.err.join('\n       ✗ ') : '') + (rep.warn.length ? '\n       · ' + rep.warn.join('\n       · ') : ''));
}
ws.close(); chrome.kill(); process.exit(bad ? 1 : 0);
