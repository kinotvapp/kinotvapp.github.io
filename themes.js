/* Theme gallery: discovers "appThemes" plugins published with the kino-plugin
   GitHub topic (via kinotvapp/kino-plugins' index.json), lets you try one in a
   live mock-up of the app, and remembers your pick in localStorage. */
(function () {
  const STORE_KEY = 'kino-active-theme';
  const HEX_RE = /^#[0-9a-fA-F]{6}$/;
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'es';
  const BASE_PATH = LANG === 'en' ? '../' : ''; // depth of assets/ relative to this page

  const DEFAULTS = {
    colors: {
      accent: '#E50914', onAccent: '#FFFFFF', background: '#0E0E0E', surface: '#181818',
      surfaceHigh: '#242424', textPrimary: '#F5F5F5', textSecondary: '#B3B3B3',
    },
    shape: { cardRadius: 10, buttonRadius: 8, heroRadius: 16 },
  };

  // ---------- small DOM helpers (no innerHTML with untrusted strings) ----------
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const svgEl = (tag, attrs) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    return n;
  };
  const pickName = (name) => (typeof name === 'string' ? name : (name && (name[LANG] || name.es || name.en)) || '');
  const hex = (v, fallback) => (typeof v === 'string' && HEX_RE.test(v) ? v : fallback);
  const mergeColors = (variant) => Object.assign({}, DEFAULTS.colors, variant && variant.colors);
  const mergeShape = (variant) => Object.assign({}, DEFAULTS.shape, variant && variant.shape);

  // Lighten a hex color by mixing it with white, used for the --red-hi
  // hover/accent-text shade that themes don't specify on their own.
  function lighten(hexColor, amount) {
    if (!HEX_RE.test(hexColor)) return hexColor;
    const n = parseInt(hexColor.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const mix = (ch) => Math.round(ch + (255 - ch) * amount);
    return '#' + [mix(r), mix(g), mix(b)].map((ch) => ch.toString(16).padStart(2, '0')).join('');
  }

  // Readable text color for a filled accent button: dark on light accents, white on dark.
  function contrastText(hexColor) {
    if (!HEX_RE.test(hexColor)) return '#fff';
    const n = parseInt(hexColor.slice(1), 16);
    const L = 0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255);
    return L > 150 ? '#0a0a0c' : '#fff';
  }

  function resolveFill(token, colors) {
    if (typeof token !== 'string') return colors.textPrimary || DEFAULTS.colors.textPrimary;
    if (HEX_RE.test(token)) return token;
    return hex(colors[token], DEFAULTS.colors[token] || DEFAULTS.colors.textPrimary);
  }

  // Builds a theme's wordmark/mark as inline SVG (or a plain "Kino" fallback),
  // reused for the stage preview and for the real nav/footer logo.
  function buildLogo(logo, colors) {
    const box = el('div', 'stage-logo-fallback', 'Kino');
    if (!logo) {
      const img = document.createElement('img');
      img.src = BASE_PATH + 'assets/kino-tv-logo.svg';
      img.alt = 'Kino';
      return img;
    }
    const art = logo.wordmark || logo.mark;
    if (!art || !Array.isArray(art.paths) || !Array.isArray(art.size)) return box;
    const [w, h] = art.size;
    if (!(w > 0 && h > 0)) return box;
    const svg = svgEl('svg', { viewBox: `0 0 ${w} ${h}`, width: '100%', height: '100%' });
    svg.style.maxHeight = '28px';
    svg.style.width = 'auto';
    art.paths.slice(0, 8).forEach((p) => {
      if (!p || typeof p.d !== 'string') return;
      svg.appendChild(svgEl('path', { d: p.d, fill: resolveFill(p.fill, colors) }));
    });
    return svg;
  }

  function applyBackground(target, bg, fallbackColor) {
    target.style.backgroundImage = '';
    target.style.backgroundColor = fallbackColor;
    if (!bg) return;
    if (bg.type === 'solid' && bg.colors && bg.colors[0]) {
      target.style.backgroundColor = hex(bg.colors[0], fallbackColor);
    } else if (bg.type === 'gradient' && Array.isArray(bg.colors) && bg.colors.length >= 2) {
      const stops = bg.colors.filter((c) => HEX_RE.test(c));
      if (stops.length >= 2) {
        const angle = Number.isFinite(bg.angle) ? bg.angle : 180;
        target.style.backgroundImage = `linear-gradient(${angle}deg, ${stops.join(',')})`;
      }
    }
  }

  // ---------- site-wide theming: colors, shape, background AND logo, on ----------
  // ---------- every page that loads this script, not only the one with   ----------
  // ---------- the theme gallery on it.                                    ----------
  const SITE_ROOT = document.documentElement;
  const SITE_VARS = ['--ink', '--red', '--red-hi', '--on-red', '--paper', '--mut', '--radius-btn', '--radius-card', '--radius-hero'];
  const siteLogoNav = document.getElementById('siteLogoNav');
  const siteLogoFooter = document.getElementById('siteLogoFooter');
  const originalNavLogo = siteLogoNav ? siteLogoNav.cloneNode(true) : null;
  const originalFooterLogo = siteLogoFooter ? siteLogoFooter.cloneNode(true) : null;

  function setSiteLogo(container, originalClone, logo, colors) {
    if (!container) return;
    container.innerHTML = '';
    if (logo) {
      container.appendChild(buildLogo(logo, colors));
    } else if (originalClone) {
      container.appendChild(originalClone.cloneNode(true).firstChild);
    }
  }

  function applySiteWide(variant) {
    if (!variant) {
      SITE_VARS.forEach((v) => SITE_ROOT.style.removeProperty(v));
      document.body.style.backgroundImage = '';
      document.body.style.backgroundColor = '';
      setSiteLogo(siteLogoNav, originalNavLogo, null, DEFAULTS.colors);
      setSiteLogo(siteLogoFooter, originalFooterLogo, null, DEFAULTS.colors);
      return;
    }
    const colors = mergeColors(variant);
    const shape = mergeShape(variant);
    const c = (k) => hex(colors[k], DEFAULTS.colors[k]);
    SITE_ROOT.style.setProperty('--ink', c('background'));
    SITE_ROOT.style.setProperty('--red', c('accent'));
    SITE_ROOT.style.setProperty('--red-hi', lighten(c('accent'), 0.18));
    SITE_ROOT.style.setProperty('--on-red', contrastText(c('accent')));
    SITE_ROOT.style.setProperty('--paper', c('textPrimary'));
    SITE_ROOT.style.setProperty('--mut', c('textSecondary'));
    SITE_ROOT.style.setProperty('--radius-btn', (Number(shape.buttonRadius) || DEFAULTS.shape.buttonRadius) + 'px');
    SITE_ROOT.style.setProperty('--radius-card', (Number(shape.cardRadius) || DEFAULTS.shape.cardRadius) + 'px');
    SITE_ROOT.style.setProperty('--radius-hero', (Number(shape.heroRadius) || DEFAULTS.shape.heroRadius) + 'px');
    applyBackground(document.body, variant.background, c('background'));
    setSiteLogo(siteLogoNav, originalNavLogo, variant.logo, colors);
    setSiteLogo(siteLogoFooter, originalFooterLogo, variant.logo, colors);
  }

  // Apply any saved theme to the real site chrome right away, so it's live
  // even on a page that has no theme gallery section at all.
  (function applySavedThemeOnLoad() {
    let saved;
    try { saved = JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) { saved = null; }
    if (saved && saved.variant) applySiteWide(saved.variant);
  })();

  const ROOT = document.getElementById('themesGrid');
  if (!ROOT) return; // gallery section not on this page; site-wide theming above still applied

  const INDEX_URL = 'https://raw.githubusercontent.com/kinotvapp/kino-plugins/HEAD/index.json';
  const RAIL_MAX = 30; // most-popular themes shown in the rail; the rest live behind "see all"
  const PLUGINS_MAX = 12; // official Kino plugins showcased in the plugins rail
  const manifestUrl = (address) => `https://raw.githubusercontent.com/${address}/HEAD/kino-plugin.json`;

  const T = {
    es: {
      loading: 'Buscando temas publicados con la etiqueta kino-plugin…',
      count: (n) => `Tenemos hasta ${n} temas`,
      empty: 'No se encontró ningún tema por ahora.',
      error: 'No se pudo cargar el catálogo. ',
      retry: 'Reintentar',
      try: 'Probar',
      trying: 'Cargando…',
      failed: 'No se pudo leer este tema',
      screen: 'Ver pantalla',
      use: 'Usar este tema',
      active: 'Tema activo',
      reset: 'Volver al clásico',
      classic: 'Kino clásico',
      activeBadge: 'Activo',
      variant: (i, n) => `Variante ${i} de ${n}`,
      by: 'por',
      saved: '¡Guardado! Se aplica solo en este sitio, como vista previa.',
      catLabel: { movies: 'Películas', series: 'Series', live: 'En vivo', radio: 'Radio', subtitles: 'Subtítulos', utilities: 'Utilidades', codecs: 'Códecs', anime: 'Anime', manga: 'Manga', tv: 'TV', images: 'Imágenes', wallpaper: 'Fondos' },
      plugLabel: { 'kinotvapp/kino-plugin-archive-audio': 'Música', 'kinotvapp/kino-plugin-podcasts': 'Podcasts', 'kinotvapp/kino-plugin-lector-mobi': 'Libros', 'kinotvapp/kino-plugin-clasicos': 'Cine clásico' },
    },
    en: {
      loading: 'Looking for themes published with the kino-plugin topic…',
      count: (n) => `We have up to ${n} themes`,
      empty: 'No themes found right now.',
      error: 'Could not load the catalog. ',
      retry: 'Retry',
      try: 'Try it',
      trying: 'Loading…',
      failed: 'Could not read this theme',
      screen: 'View screen',
      use: 'Use this theme',
      active: 'Active theme',
      reset: 'Back to classic',
      classic: 'Classic Kino',
      activeBadge: 'Active',
      variant: (i, n) => `Variant ${i} of ${n}`,
      by: 'by',
      saved: 'Saved! This only applies here, as a preview.',
      catLabel: { movies: 'Movies', series: 'Series', live: 'Live', radio: 'Radio', subtitles: 'Subtitles', utilities: 'Utility', codecs: 'Codecs', anime: 'Anime', manga: 'Manga', tv: 'TV', images: 'Images', wallpaper: 'Wallpapers' },
      plugLabel: { 'kinotvapp/kino-plugin-archive-audio': 'Music', 'kinotvapp/kino-plugin-podcasts': 'Podcasts', 'kinotvapp/kino-plugin-lector-mobi': 'Books', 'kinotvapp/kino-plugin-clasicos': 'Classic cinema' },
    },
  }[LANG];

  const manifestCache = new Map();

  // ---------- stage (the live mock-up) ----------
  const stage = document.getElementById('themeStage');
  const stageLogoBox = document.getElementById('stageLogo');
  const stageName = document.getElementById('stageThemeName');
  const stageAuthor = document.getElementById('stageThemeAuthor');
  const stageUseBtn = document.getElementById('stageUseBtn');
  const stageResetBtn = document.getElementById('stageResetBtn');
  const stageVariants = document.getElementById('stageVariants');
  const stageSaved = document.getElementById('stageSaved');

  let current = null; // { address, pluginName, pluginIcon, variants:[...], index, savedId|null }

  function applyVariant(variant, meta) {
    const colors = Object.assign({}, DEFAULTS.colors, variant && variant.colors);
    const shape = Object.assign({}, DEFAULTS.shape, variant && variant.shape);
    const c = (k) => hex(colors[k], DEFAULTS.colors[k]);

    stage.style.setProperty('--t-accent', c('accent'));
    stage.style.setProperty('--t-on-accent', c('onAccent'));
    stage.style.setProperty('--t-bg', c('background'));
    stage.style.setProperty('--t-surface', c('surface'));
    stage.style.setProperty('--t-surface-high', c('surfaceHigh'));
    stage.style.setProperty('--t-text', c('textPrimary'));
    stage.style.setProperty('--t-text-2', c('textSecondary'));
    stage.style.setProperty('--t-card-r', (Number(shape.cardRadius) || DEFAULTS.shape.cardRadius) + 'px');
    stage.style.setProperty('--t-btn-r', (Number(shape.buttonRadius) || DEFAULTS.shape.buttonRadius) + 'px');
    stage.style.setProperty('--t-hero-r', (Number(shape.heroRadius) || DEFAULTS.shape.heroRadius) + 'px');

    applyBackground(stage.querySelector('.stage-bg'), variant && variant.background, c('background'));

    stageLogoBox.innerHTML = '';
    stageLogoBox.appendChild(buildLogo(variant && variant.logo, colors));

    stageName.textContent = meta.name || T.classic;
    stageAuthor.textContent = meta.author ? `${T.by} ${meta.author}` : '';
  }

  function resetStage() {
    current = null;
    stage.dataset.theme = 'classic';
    applyVariant(null, { name: T.classic });
    applySiteWide(null);
    stageUseBtn.hidden = true;
    stageResetBtn.hidden = true;
    stageVariants.innerHTML = '';
    stageVariants.hidden = true;
    stageSaved.hidden = true;
    ROOT.querySelectorAll('.theme-card.is-active').forEach((n) => n.classList.remove('is-active'));
  }

  function markActiveCard(address) {
    ROOT.querySelectorAll('.theme-card').forEach((n) => {
      n.classList.toggle('is-active', !!address && n.dataset.address === address);
    });
  }

  function renderVariantSwitch() {
    stageVariants.innerHTML = '';
    if (!current || current.variants.length < 2) { stageVariants.hidden = true; return; }
    stageVariants.hidden = false;
    current.variants.forEach((v, i) => {
      const chip = el('button', 'variant-chip', pickName(v.name) || String(i + 1));
      chip.type = 'button';
      chip.setAttribute('aria-pressed', String(i === current.index));
      chip.addEventListener('click', () => {
        current.index = i;
        showCurrentVariant();
      });
      stageVariants.appendChild(chip);
    });
  }

  function showCurrentVariant(opts) {
    const v = current.variants[current.index];
    applyVariant(v, { name: pickName(v.name), author: current.author });
    renderVariantSwitch();
    [...stageVariants.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === current.index)));
    stage.dataset.theme = current.address + ':' + v.id;
    const saved = readSaved();
    const isSaved = saved && saved.address === current.address && saved.themeId === v.id;
    stageUseBtn.hidden = !!isSaved;
    stageResetBtn.hidden = false;
    stageSaved.hidden = !isSaved || !(opts && opts.justSaved);
    markActiveCard(isSaved ? current.address : null);
  }

  function readSaved() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)); } catch (_) { return null; }
  }

  function saveCurrent() {
    if (!current) return;
    const v = current.variants[current.index];
    const data = {
      address: current.address, themeId: v.id, pluginName: current.pluginName,
      author: current.author, icon: current.icon, variant: v, savedAt: Date.now(),
    };
    try { localStorage.setItem(STORE_KEY, JSON.stringify(data)); } catch (_) { /* storage disabled */ }
    applySiteWide(v);
    stageUseBtn.hidden = true;
    stageSaved.hidden = false;
    markActiveCard(current.address);
  }

  stageUseBtn.addEventListener('click', saveCurrent);
  stageResetBtn.addEventListener('click', () => { try { localStorage.removeItem(STORE_KEY); } catch (_) {} resetStage(); });

  function restoreSavedOnLoad() {
    const saved = readSaved();
    if (!saved || !saved.variant) { resetStage(); return; }
    current = {
      address: saved.address, pluginName: saved.pluginName, author: saved.author,
      icon: saved.icon, variants: [saved.variant], index: 0,
    };
    showCurrentVariant();
    applySiteWide(saved.variant); // already applied on load; re-applied here in case the gallery changed it meanwhile
  }

  // ---------- catalog + cards ----------
  const status = document.getElementById('themesStatus');
  if (stage) stage.hidden = true; // themes apply directly from each card; no live preview

  // "Back to classic" control, shown in the toolbar while a theme is applied.
  function showResetChip(active) {
    let chip = document.getElementById('themeResetChip');
    if (active) {
      if (!chip) {
        chip = el('button', 'btn btn--ghost', T.reset);
        chip.id = 'themeResetChip';
        chip.type = 'button';
        chip.addEventListener('click', () => {
          try { localStorage.removeItem(STORE_KEY); } catch (_) {}
          applySiteWide(null);
          markActiveCard(null);
          showResetChip(false);
        });
        status.appendChild(chip);
      }
    } else if (chip) {
      chip.remove();
    }
  }

  function cardFor(entry) {
    const card = el('div', 'theme-card');
    card.dataset.address = entry.address;

    const icon = document.createElement('img');
    icon.className = 'theme-card__icon';
    icon.loading = 'lazy';
    icon.alt = '';
    icon.src = entry.icon || '';
    icon.addEventListener('error', () => { icon.style.visibility = 'hidden'; }, { once: true });
    if (!entry.icon) icon.style.visibility = 'hidden';

    const body = el('div', 'theme-card__body');
    body.appendChild(el('h3', null, entry.name || entry.id));
    if (entry.author) body.appendChild(el('small', 'theme-card__by', `${T.by} ${entry.author}`));

    const badge = el('span', 'theme-card__badge', T.activeBadge);

    const btn = el('button', 'btn btn--ghost theme-card__try', T.try);
    btn.type = 'button';
    btn.addEventListener('click', () => onTry(entry, card, btn));

    card.append(icon, body, badge, btn);
    return card;
  }

  const PLUGINS_ROOT = document.getElementById('pluginsGrid');

  // A human label for a plugin: a per-plugin override first (fixes a few mis-tagged
  // official plugins without touching their repos), else its first real category.
  function pluginLabel(entry) {
    if (T.plugLabel && T.plugLabel[entry.address]) return T.plugLabel[entry.address];
    const cat = (entry.categories || []).find((c) => c && c !== 'themes');
    return cat ? ((T.catLabel && T.catLabel[cat]) || cat) : '';
  }

  // A compact card for an official Kino plugin; links out to its GitHub repo and,
  // when a captured screen exists, opens a live replica of the plugin's screen.
  function pluginCardFor(entry) {
    const icon = document.createElement('img');
    icon.className = 'theme-card__icon';
    icon.loading = 'lazy';
    icon.alt = '';
    icon.src = entry.icon || '';
    icon.addEventListener('error', () => { icon.style.visibility = 'hidden'; }, { once: true });
    if (!entry.icon) icon.style.visibility = 'hidden';
    const body = el('div', 'theme-card__body');
    body.appendChild(el('h3', null, entry.name || entry.id));
    const label = pluginLabel(entry);
    if (label) body.appendChild(el('span', 'plugin-cat', label));

    const screens = window.KinoPluginScreens;
    if (screens && screens.has(entry.address)) {
      const card = el('div', 'theme-card plugin-card');
      const link = el('a', 'plugin-card__link');
      link.href = 'https://github.com/' + entry.address;
      link.target = '_blank';
      link.rel = 'noopener';
      link.append(icon, body);
      const btn = el('button', 'btn btn--ghost theme-card__try', T.screen);
      btn.type = 'button';
      btn.addEventListener('click', () => screens.open(entry));
      card.append(link, btn);
      return card;
    }

    const card = el('a', 'theme-card plugin-card');
    card.href = 'https://github.com/' + entry.address;
    card.target = '_blank';
    card.rel = 'noopener';
    card.append(icon, body);
    return card;
  }

  async function onTry(entry, card, btn) {
    const old = btn.textContent;
    btn.disabled = true;
    btn.textContent = T.trying;
    try {
      let data = manifestCache.get(entry.address);
      if (!data) {
        const res = await fetch(manifestUrl(entry.address), { mode: 'cors' });
        if (!res.ok) throw new Error('http ' + res.status);
        data = await res.json();
        manifestCache.set(entry.address, data);
      }
      const variants = Array.isArray(data.appThemes) ? data.appThemes.filter((v) => v && v.id) : [];
      if (!variants.length) throw new Error('no appThemes');
      current = {
        address: entry.address, pluginName: data.name || entry.name, author: data.author || entry.author,
        icon: entry.icon, variants, index: 0,
      };
      saveCurrent();          // apply the theme site-wide at once, no live preview
      showResetChip(true);
    } catch (err) {
      btn.textContent = T.failed;
      setTimeout(() => { btn.textContent = old; }, 2200);
    } finally {
      btn.disabled = false;
      if (btn.textContent === T.trying) btn.textContent = old;
    }
  }

  async function loadCatalog() {
    status.textContent = T.loading;
    try {
      const res = await fetch(INDEX_URL, { mode: 'cors' });
      if (!res.ok) throw new Error('http ' + res.status);
      const data = await res.json();
      const entries = (data.entries || []).filter((e) => Array.isArray(e.categories) && e.categories.includes('themes'));
      if (!entries.length) { status.textContent = T.empty; return; }
      status.textContent = T.count(entries.length);
      const frag = document.createDocumentFragment();
      entries
        .sort((a, b) => (b.popularity || 0) - (a.popularity || 0) || (b.updatedAt || 0) - (a.updatedAt || 0))
        .slice(0, RAIL_MAX)
        .forEach((e) => frag.appendChild(cardFor(e)));
      ROOT.appendChild(frag);
      const saved = readSaved();
      if (saved) { markActiveCard(saved.address); showResetChip(true); }

      // Showcase of official Kino plugins (kinotvapp/*, non-theme), linking to their repos.
      if (PLUGINS_ROOT) {
        const official = (data.entries || [])
          .filter((e) => /^kinotvapp\//i.test(e.address || '') && !(e.categories || []).includes('themes'))
          .sort((a, b) => (b.popularity || 0) - (a.popularity || 0) || (b.updatedAt || 0) - (a.updatedAt || 0));
        // Front-load variety: the most popular of each distinct type first, then the rest.
        const seen = new Set(); const head = []; const tail = [];
        official.forEach((e) => {
          const k = pluginLabel(e) || e.address;
          if (seen.has(k)) { tail.push(e); } else { seen.add(k); head.push(e); }
        });
        const pfrag = document.createDocumentFragment();
        head.concat(tail).slice(0, PLUGINS_MAX).forEach((e) => pfrag.appendChild(pluginCardFor(e)));
        PLUGINS_ROOT.appendChild(pfrag);
      }
    } catch (err) {
      status.textContent = '';
      const wrap = el('span', null, T.error);
      const retry = el('button', 'btn btn--ghost', T.retry);
      retry.type = 'button';
      retry.addEventListener('click', () => { status.textContent = ''; wrap.remove(); retry.remove(); loadCatalog(); });
      status.append(wrap, retry);
    }
  }

  restoreSavedOnLoad();
  loadCatalog();
})();
