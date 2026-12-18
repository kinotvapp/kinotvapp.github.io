// Regenerates the stored plugin screens in assets/plugin-screens/ from the
// plugins' own repositories, using the public Kino plugin SDK.
// Usage: node scripts/update-screens.mjs
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = process.env.SCREENS_OUT || path.join(ROOT, 'assets', 'plugin-screens');
const WORK_DIR = process.env.SCREENS_WORK || path.join(os.tmpdir(), 'kino-screens-work');
const SDK_REPO = 'https://github.com/kinotvapp/kino-plugin-sdk';
const LANGS = ['es', 'en'];

// fixture id -> plugin repository (same mapping as FIX in plugin-screen.js)
const PLUGINS = [
  { id: 'archive', address: 'kinotvapp/kino-plugin-archive' },
  { id: 'archive-audio', address: 'kinotvapp/kino-plugin-archive-audio' },
  { id: 'clasicos', address: 'kinotvapp/kino-plugin-clasicos' },
  { id: 'lector-mobi', address: 'kinotvapp/kino-plugin-lector-mobi' },
  { id: 'podcasts', address: 'kinotvapp/kino-plugin-podcasts' },
  { id: 'radio', address: 'kinotvapp/kino-plugin-radio' },
  { id: 'sync-gram-account', address: 'kinotvapp/kino-plugin-sync-gram-account' },
];

// Internet Archive only serves 180x124 thumbnails, so its hero and Top 10
// images use local frames stored next to the fixtures.
const LOCAL_IMAGES = {
  'sex_madness': 'sex-madness.jpg',
  'charlie_chaplin_film_fest': 'charlie-chaplin-film-fest.jpg',
  'his_girl_friday': 'his-girl-friday.jpg',
  'Dr.Sex': 'dr-sex.jpg',
  'TheFastandtheFuriousJohnIreland1954goofyrip': 'fast-and-furious.jpg',
};

function git(args, cwd) {
  return execFileSync('git', args, { cwd, stdio: ['ignore', 'pipe', 'pipe'] }).toString();
}

function ensureRepo(dir, url) {
  if (fs.existsSync(path.join(dir, '.git'))) {
    git(['fetch', '--depth', '1', 'origin'], dir);
    git(['reset', '--hard', 'FETCH_HEAD'], dir);
  } else {
    fs.mkdirSync(path.dirname(dir), { recursive: true });
    git(['clone', '--depth', '1', url, dir], path.dirname(dir));
  }
}

function runSdk(runMjs, args) {
  const out = execFileSync(process.execPath, [runMjs, ...args], {
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: 240000,
  });
  return JSON.parse(out);
}

// Keep only what the renderer draws: no layout classes, no hidden subtrees,
// no empty values.
const DROP_KEYS = new Set(['byClass', 'headers']);
const isEmpty = (v) => v === '' || v === null || v === undefined ||
  (Array.isArray(v) && v.length === 0) ||
  (v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length === 0);
function clean(v) {
  if (Array.isArray(v)) return v.map(clean).filter((x) => !isEmpty(x));
  if (v && typeof v === 'object') {
    if (v.hidden === true) return '';
    const out = {};
    for (const [k, val] of Object.entries(v)) {
      if (DROP_KEYS.has(k)) continue;
      const c = clean(val);
      if (isEmpty(c)) continue;
      out[k] = c;
    }
    return out;
  }
  return v;
}

function localizeImages(id, tree) {
  if (id !== 'archive') return tree;
  const walk = (v) => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (!v || typeof v !== 'object') return;
    if (v.type === 'image' && typeof v.url === 'string') {
      const m = v.url.match(/^https?:\/\/archive\.org\/services\/img\/([^/?#]+)/);
      const file = m && LOCAL_IMAGES[decodeURIComponent(m[1])];
      if (file) v.url = 'assets/plugin-screens/img/' + file;
    }
    for (const k of Object.keys(v)) walk(v[k]);
  };
  walk(tree);
  return tree;
}

function parseTheme(text) {
  const theme = {};
  for (const line of text.split('\n')) {
    const m = line.match(/^(\w+)\s+(#[0-9A-Fa-f]{6})\b/);
    if (m) theme[m[1]] = m[2];
  }
  return Object.keys(theme).length ? theme : null;
}

function main() {
  const sdkDir = path.join(WORK_DIR, 'kino-plugin-sdk');
  ensureRepo(sdkDir, SDK_REPO);
  const runMjs = path.join(sdkDir, 'sdk', 'run.mjs');
  fs.mkdirSync(OUT_DIR, { recursive: true });

  let changed = 0;
  for (const plugin of PLUGINS) {
    const dir = path.join(WORK_DIR, 'plugins', plugin.address.split('/')[1]);
    const outFile = path.join(OUT_DIR, plugin.id + '.json');
    let old = null;
    try { old = JSON.parse(fs.readFileSync(outFile, 'utf8')); } catch {}
    const fixture = {
      id: plugin.id,
      address: plugin.address,
      theme: old && old.theme ? old.theme : null,
      es: null,
      en: null,
    };
    ensureRepo(dir, 'https://github.com/' + plugin.address);
    if (!fixture.theme) {
      try {
        fixture.theme = parseTheme(execFileSync(process.execPath, [runMjs, dir, 'theme'], { encoding: 'utf8' }));
      } catch {}
      if (!fixture.theme) fixture.theme = { background: '#0E0E0E', surface: '#181818', accent: '#E50914', onAccent: '#FFFFFF' };
    }
    for (const lang of LANGS) {
      const event = runSdk(runMjs, ['--lang', lang, dir, 'screenEvent', 'open']);
      const state = JSON.stringify(event.state ?? {});
      const raw = runSdk(runMjs, ['--state', state, '--lang', lang, dir, 'screen']);
      fixture[lang] = localizeImages(plugin.id, clean(raw));
    }
    const text = JSON.stringify(fixture);
    const prev = fs.existsSync(outFile) ? fs.readFileSync(outFile, 'utf8') : null;
    if (prev !== text) {
      fs.writeFileSync(outFile, text);
      changed++;
      console.log('updated', plugin.id);
    } else {
      console.log('unchanged', plugin.id);
    }
  }
  console.log(changed ? `${changed} screen(s) updated` : 'No changes');
}

main();
