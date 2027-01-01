// Self-check for the static pages. Run from repo root: node .github/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
const fails = [], fail = (m) => fails.push(m);
const pages = ['index.html', 'en/index.html'];
const guides = ['instalar/index.html', 'en/install/index.html'];
// Every download the landing offers: both languages and both guides must carry the same file.
const downloads = [/https:[^"]*Setup-x64\.exe/, /https:[^"]*\.AppImage/, /https:[^"]*\.dmg/, /https:[^"]*\.ipk/, /https:[^"]*\.wgt/];
const css = existsSync('styles.css') ? readFileSync('styles.css', 'utf8') : '';
for (const f of ['styles.css', 'app.js']) if (!existsSync(f)) fail(`missing file: ${f}`);
if (/url\(\s*['"]?https?:/i.test(css)) fail('styles.css: external url(http...)');
const ids = {};
for (const p of [...pages, ...guides]) {
  if (!existsSync(p)) { fail(`missing page: ${p}`); continue; }
  const html = readFileSync(p, 'utf8');
  for (const m of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']*)["']/gi)) {
    const u = m[1].trim();
    if (/^(https?:|mailto:|tel:|#)/i.test(u) || u === '/' || u === '/en/' || u === '') continue;
    if (/^src$/i.test(m[0].slice(0, 3)) && /^(https?:)/i.test(u)) fail(`${p}: external src ${u}`);
    const path = u.split(/[?#]/)[0];
    const file = path.startsWith('/') ? path.slice(1) : join(dirname(p), path);
    if (!existsSync(file)) fail(`${p}: broken link ${u}`);
  }
  if (/\bsrc\s*=\s*["']https?:/i.test(html)) fail(`${p}: external src="http..."`);
  if (/url\(\s*['"]?https?:/i.test(html)) fail(`${p}: external url(http...)`);
  ids[p] = [...html.matchAll(/<section\b[^>]*\bid\s*=\s*["']([^"']+)["']/gi)].map((m) => m[1]);
  for (const s of ['play.google.com/store/apps/details?id=app.kinoverse', 'github.com/kinotvapp/kino-light/releases/latest/download/kino.apk', '7702264', '7311825', '7795180', 't.me/Kinoapptv'])
    if (!html.includes(s)) fail(`${p}: missing ${s}`);
  if (/xuper/i.test(html)) fail(`${p}: contains "xuper"`);
  const wanted = guides.includes(p) ? ['android', 'windows', 'mac', 'linux', 'webos', 'samsung', 'vidaa'] : ['inicio', 'que-es', 'plugins', 'comunidad', 'descargar', 'ayuda'];
  for (const id of wanted)
    if (!ids[p].includes(id)) fail(`${p}: missing section id ${id}`);
}
for (const re of downloads) {
  const found = [...pages, ...guides].map((p) => existsSync(p) && readFileSync(p, 'utf8').match(re)?.[0]);
  if (!found[0] || found.some((u) => u !== found[0])) fail(`download differs or is missing ${re}: ${found.join(' | ')}`);
}
if (ids[pages[0]] && ids[pages[1]] && ids[pages[0]].join() !== ids[pages[1]].join())
  fail(`section ids differ: [${ids[pages[0]]}] vs [${ids[pages[1]]}]`);
if (/xuper/i.test(css)) fail('styles.css contains "xuper"');
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
console.log('OK');
