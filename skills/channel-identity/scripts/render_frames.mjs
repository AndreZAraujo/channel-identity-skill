// Render a test-scene page to JPEG frames (or one still) with headless Chrome over CDP.
// No npm dependencies: Node 22+ ships a global WebSocket.
//
//   node render_frames.mjs <pageUrl> <outDir> [--secs 6] [--fps 30] [--still] [--quality 0.92]
//
// The page must draw into <canvas id="c">, expose window.renderFrame(t) and set
// window.READY = true once fonts are loaded. --still writes <outDir>/still.jpg from
// the frame the page drew on load. Encode frames with:
//   ffmpeg -framerate 30 -i <outDir>/f_%04d.jpg -c:v libx264 -pix_fmt yuv420p -crf 22 -movflags +faststart out.mp4
// Set CHROME=/path/to/chrome if it is not found automatically.
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir, platform } from 'node:os';

const args = process.argv.slice(2);
const flag = (name, def) => { const i = args.indexOf(name); return i >= 0 ? args[i + 1] : def; };
const [url, outDir] = args.filter((a, i) => !a.startsWith('--') && !(args[i - 1] || '').match(/^--(secs|fps|quality)$/));
if (!url || !outDir) { console.error('usage: node render_frames.mjs <pageUrl> <outDir> [--secs 6] [--fps 30] [--still]'); process.exit(1); }
const secs = +flag('--secs', 6), fps = +flag('--fps', 30), quality = +flag('--quality', 0.92), still = args.includes('--still');

const CANDIDATES = {
  win32: ['C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'],
  darwin: ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Chromium.app/Contents/MacOS/Chromium'],
  linux: ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'],
};
const chromePath = process.env.CHROME || (CANDIDATES[platform()] || []).find(existsSync);
if (!chromePath) { console.error('Chrome not found; set CHROME=/path/to/chrome'); process.exit(1); }

mkdirSync(outDir, { recursive: true });
const port = 9300 + Math.floor(Math.random() * 500);
const profile = join(tmpdir(), 'scene-cdp-' + port);
const chrome = spawn(chromePath, ['--headless=new', '--disable-gpu', '--hide-scrollbars', `--remote-debugging-port=${port}`, '--window-size=1280,720', `--user-data-dir=${profile}`, '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
const sleep = ms => new Promise(r => setTimeout(r, ms));

let targets = [];
for (let i = 0; i < 60; i++) { try { targets = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json(); if (targets.some(t => t.type === 'page')) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } });
const send = (method, params = {}) => new Promise(r => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const ev = async expr => (await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true })).result?.result?.value;
const grab = async expr => Buffer.from((await ev(`${expr}; document.getElementById('c').toDataURL('image/jpeg', ${quality})`)).split(',')[1], 'base64');

try {
  await send('Page.enable'); await send('Page.navigate', { url });
  let ok = false;
  for (let i = 0; i < 150 && !ok; i++) { ok = await ev('window.READY === true'); if (!ok) await sleep(200); }
  if (!ok) throw new Error('page never set window.READY (fonts or script error?)');
  if (still) {
    writeFileSync(join(outDir, 'still.jpg'), await grab('0'));
    console.log('still', join(outDir, 'still.jpg'));
  } else {
    const N = Math.round(secs * fps);
    for (let f = 0; f < N; f++) writeFileSync(join(outDir, `f_${String(f).padStart(4, '0')}.jpg`), await grab(`renderFrame(${f / fps})`));
    console.log('frames', N, outDir);
  }
} finally {
  ws.close(); chrome.kill();
  await sleep(300); try { rmSync(profile, { recursive: true, force: true }); } catch {}
}
process.exit(0);
