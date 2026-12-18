/* Featured plugin screens: renders the real screen tree that each official Kino
   plugin returns from screen(), using local captures in assets/plugin-screens/.
   The drawing rules (scales, tokens, widgets, CSS) follow the Kino app's own
   screen renderer (web/screen.js, screenmodel.js, styles.css, theme.js in the
   APK), adapted to the phone frame (1 dp = 1 px) and to local data. */
(function () {
  const LANG = document.documentElement.lang === 'en' ? 'en' : 'es';
  const BASE = LANG === 'en' ? '../' : '';
  const FIX = {
    'kinotvapp/kino-plugin-archive': 'archive',
    'kinotvapp/kino-plugin-archive-audio': 'archive-audio',
    'kinotvapp/kino-plugin-clasicos': 'clasicos',
    'kinotvapp/kino-plugin-lector-mobi': 'lector-mobi',
    'kinotvapp/kino-plugin-podcasts': 'podcasts',
    'kinotvapp/kino-plugin-radio': 'radio',
    'kinotvapp/kino-plugin-sync-gram-account': 'sync-gram-account',
  };
  const TXT = {
    es: { loading: 'Cargando pantalla…', failed: 'No se pudo cargar la pantalla.', close: 'Cerrar', more: 'Ver más' },
    en: { loading: 'Loading screen…', failed: 'Could not load the screen.', close: 'Close', more: 'See more' },
  }[LANG];

  // Material icons, the app's own set (icons.js in the APK).
  const ICONS = {
    add: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z',
    remove: 'M19 13H5v-2h14v2z',
    close: 'M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
    check: 'M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
    info: 'M11 7h2v2h-2zm0 4h2v6h-2zm1-9C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z',
    warning: 'M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z',
    error: 'M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z',
    arrow_back: 'M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z',
    arrow_forward: 'M12 4l-1.41 1.41L16.17 11H4v2h12.17l-5.58 5.59L12 20l8-8z',
    expand_more: 'M16.59 8.59L12 13.17 7.41 8.59 6 10l6 6 6-6z',
    expand_less: 'M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z',
    more_vert: 'M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z',
    search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
    list: 'M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z',
    settings: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87a.49.49 0 0 0 .12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32a.49.49 0 0 0 .59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96a.49.49 0 0 0 .59-.22l1.92-3.32a.49.49 0 0 0-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z',
    play: 'M8 5v14l11-7z',
    pause: 'M6 19h4V5H6v14zm8-14v14h4V5h-4z',
    music: 'M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z',
    magic: 'M7.5 5.6L10 7 8.6 4.5 10 2 7.5 3.4 5 2l1.4 2.5L5 7zm12 9.8L17 14l1.4 2.5L17 19l2.5-1.4L22 19l-1.4-2.5L22 14zM22 2l-2.5 1.4L17 2l1.4 2.5L17 7l2.5-1.4L22 7l-1.4-2.5zm-7.63 5.29c-.39-.39-1.02-.39-1.41 0L1.29 18.96c-.39.39-.39 1.02 0 1.41l2.34 2.34c.39.39 1.02.39 1.41 0L16.7 11.05c.39-.39.39-1.02 0-1.41l-2.33-2.35zm-1.03 5.49l-2.12-2.12 2.44-2.44 2.12 2.12-2.44 2.44z',
    language: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z',
    heart: 'M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z',
    heart_filled: 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z',
    home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
    bolt: 'M7 2v11h3v9l7-12h-4l4-8z',
    bookmark: 'M17 3H7c-1.1 0-1.99.9-1.99 2L5 21l7-3 7 3V5c0-1.1-.9-2-2-2z',
    tune: 'M3 17v2h6v-2H3zM3 5v2h10V5H3zm10 16v-2h8v-2h-8v-2h-2v6h2zM7 9v2H3v2h4v2h2V9H7zm14 4v-2H11v2h10zm-6-4h2V7h4V5h-4V3h-2v6z',
    movie: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z',
    person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
    refresh: 'M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
    sync: 'M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z',
    tv: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z',
    cc: 'M19 4H5c-1.11 0-2 .9-2 2v12c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-8 7H9.5v-.5h-2v3h2V13H11v1c0 .55-.45 1-1 1H7c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1zm7 0h-1.5v-.5h-2v3h2V13H18v1c0 .55-.45 1-1 1h-3c-.55 0-1-.45-1-1v-4c0-.55.45-1 1-1h3c.55 0 1 .45 1 1v1z',
    lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
    download: 'M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z',
    share: 'M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z',
    open_in_new: 'M19 19H5V5h7V3H5c-1.11 0-2 .9-2 2v14c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2v-7h-2v7zM14 3v2h3.59l-9.83 9.83 1.41 1.41L19 6.41V10h2V3h-7z',
    delete: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
    edit: 'M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z',
  };
  const ICON_ALIAS = { subtitles: 'cc', heart: 'heart_filled', tv: 'tv' };

  // ---------- tiny DOM helpers ----------
  const h = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  function iconEl(name, size) {
    const key = ICON_ALIAS[name] || name;
    const wrap = h('span', 'sk-icon');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', String(size || 24));
    svg.setAttribute('height', String(size || 24));
    svg.setAttribute('aria-hidden', 'true');
    if (ICONS[key]) {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', ICONS[key]);
      p.setAttribute('fill', 'currentColor');
      svg.appendChild(p);
    }
    wrap.appendChild(svg);
    return wrap;
  }
  // Remote/data URLs load as they are; local paths in a capture are relative to the site root.
  function localUrl(u) {
    if (!u) return '';
    return /^(https?:|data:|blob:|\/\/)/.test(u) ? u : BASE + String(u).replace(/^\/+/, '');
  }

  // ---------- style model (screenmodel.js in the APK) ----------
  const dp = (n) => 'calc(' + Number(n) + ' * var(--dp))';
  const SPACING = [0, 4, 8, 12, 16, 24, 32, 48];
  const SIZES = [16, 24, 32, 40, 48, 64, 80, 96, 120, 160, 200, 240, 320, 400, 480, 560, 640];
  const spacing = (n) => (SPACING.indexOf(n) >= 0 ? n : 0);
  const sizeOf = (n) => (SIZES.indexOf(n) >= 0 ? n : null);
  function radiusDp(token) {
    switch (token) {
      case 'none': return 0;
      case 'small': return 4;
      case 'medium': return 8;
      case 'large': return 16;
      case 'full': return 9999;
      default: return null;
    }
  }
  const ROLE_NAMES = ['primary', 'secondary', 'surface', 'muted', 'warning', 'error', 'onPrimary', 'primaryContainer', 'surfaceVariant'];
  const roleVar = (role) => (ROLE_NAMES.indexOf(role) >= 0 ? 'var(--sk-' + role + ')' : '');
  function onRoleVar(role) {
    switch (role) {
      case 'primary': case 'secondary': case 'error': return 'var(--sk-onPrimary)';
      case 'warning': return '#000';
      case 'onPrimary': return 'var(--sk-primary)';
      case 'primaryContainer': return 'var(--sk-onPrimaryContainer)';
      case 'muted': return 'var(--sk-surface)';
      default: return 'var(--sk-onSurface)';
    }
  }
  function edgesOf(value) {
    if (value == null) return null;
    if (typeof value === 'number') { const n = spacing(value); return { top: n, end: n, bottom: n, start: n }; }
    if (typeof value !== 'object') return null;
    const x = value.x != null ? spacing(value.x) : null;
    const y = value.y != null ? spacing(value.y) : null;
    return {
      top: spacing(value.top != null ? value.top : (y != null ? y : 0)),
      end: spacing(value.end != null ? value.end : (x != null ? x : 0)),
      bottom: spacing(value.bottom != null ? value.bottom : (y != null ? y : 0)),
      start: spacing(value.start != null ? value.start : (x != null ? x : 0)),
    };
  }
  const edgesCss = (e) => dp(e.top) + ' ' + dp(e.end) + ' ' + dp(e.bottom) + ' ' + dp(e.start);
  const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' };
  const JUSTIFY = { start: 'flex-start', center: 'center', end: 'flex-end', spaceBetween: 'space-between', spaceAround: 'space-around' };
  const alignCss = (a) => ALIGN[a];
  const justifyCss = (j) => JUSTIFY[j];
  const dpValue = (v) => {
    if (v == null) return null;
    if (typeof v === 'object') return v.dp != null ? dp(v.dp) : null;
    return typeof v === 'number' ? dp(v) : v;
  };
  /** Every node's own style fields as `{property: value}` (styleCss of the app, plus positioned/opacity). */
  function styleCss(node, kind) {
    const css = {};
    const pad = edgesOf(node.padding);
    if (pad) css.padding = edgesCss(pad);
    const mar = edgesOf(node.margin);
    if (mar) css.margin = edgesCss(mar);
    if (node.gap != null && SPACING.indexOf(node.gap) >= 0) css.gap = dp(node.gap);
    if (node.w != null && sizeOf(node.w) != null) { css.width = dp(node.w); css.flex = '0 0 auto'; }
    if (node.h != null && sizeOf(node.h) != null) css.height = dp(node.h);
    if (node.minH != null && sizeOf(node.minH) != null) css.minHeight = dp(node.minH);
    if (node.fill) css.alignSelf = 'stretch';
    if (node.weight != null && node.weight > 0) { css.flex = node.weight + ' 1 0'; css.minWidth = '0'; }
    if (node.maxWidthFraction != null) { css.maxWidth = Math.round(node.maxWidthFraction * 100) + '%'; if (node.fill) css.width = css.maxWidth; }
    if (node.alignSelf && ALIGN[node.alignSelf]) css.alignSelf = ALIGN[node.alignSelf];
    if (node.textAlign) css.textAlign = node.textAlign === 'start' ? 'left' : node.textAlign === 'end' ? 'right' : node.textAlign;
    if (typeof node.radius === 'string' && radiusDp(node.radius) != null) css.borderRadius = radiusDp(node.radius) === 9999 ? '9999px' : dp(radiusDp(node.radius));
    if (node.corners && typeof node.corners === 'object') {
      const c = (t) => (radiusDp(t) == null ? '0' : radiusDp(t) === 9999 ? '50%' : dp(radiusDp(t)));
      css.borderRadius = [c(node.corners.topStart), c(node.corners.topEnd), c(node.corners.bottomEnd), c(node.corners.bottomStart)].join(' ');
    }
    const color = roleVar(node.color);
    if (color) {
      if (kind === 'text') css.color = color;
      else { css.background = color; css.color = onRoleVar(node.color); }
    }
    if (node.background) {
      if (roleVar(node.background)) { css.background = roleVar(node.background); if (!color) css.color = onRoleVar(node.background); }
      else if (typeof node.background === 'string') css.background = node.background;
    }
    if (node.border && typeof node.border === 'object' && node.border.width) {
      css.border = dp(node.border.width) + ' solid ' + (roleVar(node.border.color) || 'var(--sk-outline)');
    }
    if (node.positioned && typeof node.positioned === 'object') {
      css.position = 'absolute';
      ['top', 'left', 'right', 'bottom', 'width', 'height'].forEach((k) => {
        if (node.positioned[k] != null) { const v = dpValue(node.positioned[k]); if (v != null) css[k] = v; }
      });
    }
    if (node.opacity != null) css.opacity = String(node.opacity);
    return css;
  }
  // Phone type scale (the kit's own scale; the TV's is 1.25 times this).
  const TEXT = {
    hero: { size: 72, line: 72, weight: 700 },
    h1: { size: 32, line: 40, weight: 700 },
    h2: { size: 28, line: 36, weight: 700 },
    h3: { size: 22, line: 28, weight: 700 },
    h4: { size: 16, line: 24, weight: 600 },
    h5: { size: 14, line: 20, weight: 600 },
    p: { size: 14, line: 20, weight: 400 },
    caption: { size: 12, line: 16, weight: 400 },
    label: { size: 14, line: 20, weight: 600 },
  };
  const TEXT_ALIASES = { display: 'h1', title: 'h3', subtitle: 'h4', body: 'p' };
  const textVariant = (name) => (TEXT[name] ? name : TEXT_ALIASES[name] || 'p');
  function textCss(name, bold) {
    const t = TEXT[textVariant(name)];
    return { fontSize: dp(t.size), lineHeight: dp(t.line), fontWeight: String(bold ? 700 : t.weight) };
  }
  const inputType = (kind, secret) => {
    if (secret) return 'password';
    switch (kind) {
      case 'number': return 'number';
      case 'email': return 'email';
      case 'url': return 'url';
      case 'search': return 'search';
      default: return 'text';
    }
  };
  const inputValue = (node) => {
    const v = node.value;
    switch (node.type) {
      case 'toggle': case 'checkbox': return v === true;
      case 'slider': case 'stepper': {
        const min = typeof node.min === 'number' ? node.min : 0;
        const n = typeof v === 'number' ? v : min;
        return Math.max(min, typeof node.max === 'number' ? Math.min(node.max, n) : n);
      }
      case 'chips': return node.multiple ? (Array.isArray(v) ? v.slice() : []) : (typeof v === 'string' ? v : '');
      case 'dropdown': case 'radioGroup': case 'tabs': return typeof v === 'string' ? v : '';
      default: return typeof v === 'string' ? v : '';
    }
  };

  // ---------- capture tree -> the shape the app's renderer reads ----------
  // The capture keeps the SDK shape (`style: {...}` object, `pages`, `leading`/`actions` on
  // appBar, `horizontal` on scroll); the app resolves these before drawing.
  const STYLE_KEYS = ['padding', 'margin', 'gap', 'radius', 'w', 'h', 'minH', 'fill', 'weight', 'align', 'justify', 'color', 'span', 'offset',
    'maxWidthFraction', 'alignSelf', 'textAlign', 'border', 'elevation', 'background', 'minWidth', 'maxWidth', 'maxHeight', 'positioned', 'opacity', 'corners', 'minW', 'maxW'];
  function adapt(node) {
    if (Array.isArray(node)) return node.map(adapt).filter(Boolean);
    if (!node || typeof node !== 'object') return node;
    const out = {};
    for (const k of Object.keys(node)) out[k] = node[k];
    const st = node.style && typeof node.style === 'object' ? node.style : null;
    if (st) {
      for (const k of Object.keys(st)) {
        if (STYLE_KEYS.indexOf(k) >= 0) out[k] = st[k];
      }
      if (node.type === 'text' || node.type === 'icon') out.style = st.style || node.variant || 'p';
      else delete out.style;
    }
    if (node.type === 'text') out.style = (st && st.style) || node.variant || 'p';
    if (node.type === 'scroll' && node.direction == null) out.direction = node.horizontal ? 'horizontal' : 'vertical';
    if (node.type === 'spacer' && out.h == null && out.w == null) out.h = 8;
    if (node.type === 'steps' && node.onStepTap) out.stepTap = true;
    for (const k of ['children', 'items', 'pages']) {
      if (Array.isArray(node[k])) out[k] = node[k].map(adapt).filter(Boolean);
    }
    if (node.type === 'pageView') {
      const pg = node.children || node.pages;
      if (Array.isArray(pg)) out.children = pg.map(adapt).filter(Boolean);
      out.page = node.page != null ? node.page : node.initialPage;
    }
    if (node.leading) out.leading = adapt(node.leading);
    if (node.trailing) out.trailing = adapt(node.trailing);
    if (node.titleNode) out.titleNode = adapt(node.titleNode);
    if (Array.isArray(node.actions)) out.actions = node.actions.map(adapt);
    if (node.appBar) out.appBar = adapt(node.appBar);
    if (node.body) out.body = adapt(node.body);
    if (node.bottomBar) out.bottomBar = adapt(node.bottomBar);
    if (node.fallback) out.fallback = adapt(node.fallback);
    if (Array.isArray(node.options)) out.options = node.options.map((o) => ({ value: o.value, label: o.label != null ? o.label : o.value }));
    if (Array.isArray(node.tabs)) out.tabs = node.tabs.map((o) => ({ value: o.value, label: o.label != null ? o.label : o.value }));
    if (node.leading == null && node.icon && (node.type === 'chips' || node.type === 'slider' || node.type === 'textInput')) { /* keep */ }
    return out;
  }

  // ---------- theme (theme.js in the APK) ----------
  function hexToRgb(hex) {
    if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return null;
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  const rgbHex = (rgb) => '#' + rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const ca = hexToRgb(a), cb = hexToRgb(b); return ca && cb ? rgbHex(ca.map((v, i) => v + (cb[i] - v) * t)) : a; };
  function luminance(hex) {
    const c = hexToRgb(hex);
    if (!c) return null;
    const v = c.map((x) => { const f = x / 255; return f <= 0.03928 ? f / 12.92 : Math.pow((f + 0.055) / 1.055, 2.4); });
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }
  function contrast(a, b) {
    const x = luminance(a), y = luminance(b);
    if (x == null || y == null) return 1;
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  }
  function readableOn(bg, text, highlight) {
    if (contrast(text, bg) >= 4.5) return text.toLowerCase();
    if (highlight && contrast(highlight, bg) >= 4.5) return highlight.toLowerCase();
    return contrast('#ffffff', bg) >= 4.5 ? '#ffffff' : '#000000';
  }
  /** Paints a plugin's palette on the screen, as the app's setTheme does. */
  function applyTheme(screenEl, skEl, theme) {
    const t = Object.assign({ background: '#0E0E0E', surface: '#181818', accent: '#E50914', onAccent: '#FFFFFF', highlight: '#F4B860' }, theme || {});
    const text = readableOn(t.surface, '#f5f5f5', t.highlight);
    const muted = readableOn(t.surface, '#b3b3b3', t.highlight);
    const tint = hexToRgb(text) || [245, 245, 245];
    const s = screenEl.style;
    s.setProperty('--accent', t.accent);
    s.setProperty('--on-accent', t.onAccent);
    s.setProperty('--surface', t.surface);
    s.setProperty('--surface-2', mix(t.surface, '#ffffff', 0.06));
    s.setProperty('--text', text);
    s.setProperty('--muted', muted);
    s.setProperty('--tint-rgb', tint.join(', '));
    s.setProperty('--ring', '#ffffff');
    s.background = t.background;
    const k = skEl.style;
    k.setProperty('--sk-primary', t.accent);
    k.setProperty('--sk-onPrimary', t.onAccent);
    k.setProperty('--sk-surface', t.surface);
    k.setProperty('--sk-surfaceVariant', t.surface);
    k.setProperty('--sk-primaryContainer', t.highlight);
    k.setProperty('--sk-onPrimaryContainer', contrast('#000000', t.highlight) >= contrast('#ffffff', t.highlight) ? '#000000' : '#ffffff');
    k.setProperty('--sk-onSurface', text);
    k.setProperty('--sk-muted', muted);
    k.setProperty('--sk-outline', 'rgba(' + tint.join(', ') + ', 0.2)');
  }

  // ---------- renderer (screen.js in the APK, local interactions only) ----------
  let activeTimers = [];
  let modal = null;
  const pageOf = {};

  function addTap(el, node) {
    if (!node || !node.onTap) return;
    el.classList.add('sk-tap');
    el.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const act = node.onTap;
      if (act && act.go && act.go.close && modal && !modal.hidden) closeModal();
    });
  }

  function build(node) {
    if (!node || typeof node !== 'object' || node.hidden) return null;
    switch (node.type) {
      case 'col': return flexBox('sk-col', node);
      case 'row': return row(node);
      case 'box': return flexBox('sk-box', node);
      case 'card': return card(node);
      case 'scroll': return scrollNode(node);
      case 'grid': {
        const g = h('div', 'sk-grid');
        kids(node).forEach((k) => g.appendChild(k));
        g.style.gridTemplateColumns = 'repeat(' + (node.columns || 2) + ', 1fr)';
        styled(g, node, 'box');
        addTap(g, node);
        return g;
      }
      case 'spacer': { const s = h('div', 'sk-spacer'); return styled(s, node, 'box'); }
      case 'divider': return styled(h('div', 'sk-divider'), node, 'box');
      case 'text': return textNode(node);
      case 'image': return imageNode(node);
      case 'icon': { const i = iconEl(node.name, 30); styled(i, node, 'text'); return i; }
      case 'badge': return styled(h('span', 'sk-badge', node.text || ''), node, 'box');
      case 'progress': {
        const bar = h('div', 'sk-progress' + (typeof node.value === 'number' ? '' : ' sk-indeterminate'));
        const b = h('span', 'sk-bar');
        if (typeof node.value === 'number') b.style.width = Math.round(Math.max(0, Math.min(1, node.value)) * 100) + '%';
        bar.appendChild(b);
        const wrap = h('div', 'sk-progress-wrap');
        wrap.appendChild(bar);
        if (node.label) wrap.appendChild(h('p', 'sk-hint', node.label));
        return styled(wrap, node, 'box');
      }
      case 'loading': {
        const l = h('div', 'sk-loading');
        l.appendChild(h('span', 'sk-spin'));
        l.appendChild(h('span', null, node.text || TXT.loading));
        return styled(l, node, 'box');
      }
      case 'button': return buttonNode(node);
      case 'textInput': return textField(node, false);
      case 'textArea': return textField(node, true);
      case 'toggle': return toggleLike(node, false);
      case 'checkbox': return toggleLike(node, true);
      case 'dropdown': return dropdown(node);
      case 'radioGroup': return radioGroup(node);
      case 'slider': return sliderNode(node);
      case 'chips': return chipsNode(node);
      case 'tabs': return tabsNode(node);
      case 'emptyState': return stateBlock(node, false);
      case 'errorState': return stateBlock(node, true);
      case 'banner': return banner(node);
      case 'list': return listNode(node);
      case 'scaffold': return scaffold(node);
      case 'appBar': return appBar(node);
      case 'pageView': case 'pages': return pageView(node);
      case 'heroCard': return heroCard(node);
      case 'titleCard': return titleCard(node.item, node.size, node.key);
      case 'titleRail': return titleRail(node);
      case 'titleGrid': return titleGrid(node);
      case 'avatar': return avatar(node);
      case 'listTile': return listTile(node);
      case 'navigationBar': return navigationBar(node);
      case 'fab': return fab(node);
      case 'accordion': return accordion(node);
      case 'skeleton': return skeleton(node);
      case 'stepper': return stepper(node);
      case 'table': return table(node);
      case 'steps': return steps(node);
      case 'qr': return qr(node);
      case 'form': return flexBox('sk-col sk-form', node);
      default:
        return Array.isArray(node.children) && node.children.length ? flexBox('sk-col', node) : null;
    }
  }

  function styled(target, node, kind) {
    const css = styleCss(node, kind);
    Object.keys(css).forEach((k) => {
      if (k === 'gap') target.style.setProperty('--sk-gap', css[k]);
      else target.style[k] = css[k];
    });
    return target;
  }
  function kids(node) {
    return Array.isArray(node.children) ? node.children.map(build).filter(Boolean) : [];
  }
  function flexBox(cls, node) {
    const box = h('div', cls);
    kids(node).forEach((k) => box.appendChild(k));
    styled(box, node, 'box');
    if (node.justify && justifyCss(node.justify)) box.style.justifyContent = justifyCss(node.justify);
    // Compose: a Column fills its width unless it says otherwise; a Row puts its children at the top.
    const fallback = cls.indexOf('sk-col') === 0 ? 'stretch' : 'flex-start';
    box.style.alignItems = node.align === 'center' ? 'center' : node.align === 'end' ? 'flex-end' : node.align === 'start' ? 'flex-start' : fallback;
    if (node.align === 'center') box.classList.add('sk-center');
    addTap(box, node);
    return box;
  }

  function buttonNode(node) {
    const variant = node.variant || 'primary';
    const b = h('button', 'sk-btn sk-btn-' + variant);
    b.type = 'button';
    b.setAttribute('aria-label', node.label || node.icon || '');
    if (node.icon) b.appendChild(iconEl(node.icon, 26));
    if (variant !== 'icon' && node.label) b.appendChild(h('span', 'sk-btn-label', node.label));
    if (node.enabled === false) b.disabled = true;
    styled(b, node, 'box');
    if (node.color && (variant === 'text' || variant === 'icon')) { b.style.background = ''; b.style.color = roleVar(node.color); }
    addTap(b, node);
    return b;
  }

  function field(node, control, extra) {
    const wrap = h('div', 'sk-field');
    if (node.label) wrap.appendChild(h('label', 'sk-label', node.label));
    wrap.appendChild(control);
    if (extra) wrap.appendChild(extra);
    if (node.error) wrap.appendChild(h('p', 'sk-error', node.error));
    else if (node.hint) wrap.appendChild(h('p', 'sk-hint', node.hint));
    return styled(wrap, node, 'box');
  }

  function textField(node, multiline) {
    const value = inputValue(node);
    const control = multiline
      ? h('textarea', 'sk-input')
      : h('input', 'sk-input');
    if (multiline) control.rows = 4;
    else control.type = inputType(node.kind, node.secret);
    control.placeholder = node.hint || '';
    if (node.maxLength) control.maxLength = node.maxLength;
    control.value = value;
    if (node.enabled === false) control.disabled = true;
    const noHint = Object.assign({}, node, { hint: '' });
    if (node.trailingIcon) {
      const row = h('div', 'sk-input-row');
      row.appendChild(control);
      const t = h('button', 'sk-btn sk-btn-icon sk-trailing');
      t.type = 'button';
      t.appendChild(iconEl(node.trailingIcon, 26));
      row.appendChild(t);
      return field(noHint, row);
    }
    return field(noHint, control);
  }

  function toggleLike(node, checkbox) {
    let on = inputValue(node);
    const box = h('button', 'sk-switch' + (checkbox ? ' sk-check' : '') + (on ? ' on' : ''));
    box.type = 'button';
    box.setAttribute('role', checkbox ? 'checkbox' : 'switch');
    box.setAttribute('aria-checked', String(on));
    box.appendChild(h('span', 'sk-knob'));
    box.addEventListener('click', () => { on = !on; box.classList.toggle('on', on); box.setAttribute('aria-checked', String(on)); });
    const row = h('div', 'sk-toggle');
    const txt = h('span', 'sk-toggle-text');
    txt.appendChild(h('span', 'sk-label', node.label || ''));
    if (node.hint) txt.appendChild(h('span', 'sk-hint', node.hint));
    row.appendChild(txt);
    row.appendChild(box);
    return styled(row, node, 'box');
  }

  function dropdown(node) {
    const sel = h('select', 'sk-input sk-select');
    (node.options || []).forEach((o) => {
      const opt = h('option', null, o.label);
      opt.value = o.value;
      sel.appendChild(opt);
    });
    sel.value = inputValue(node);
    return field(node, sel);
  }
  function radioGroup(node) {
    const current = inputValue(node);
    const group = h('div', 'sk-radios');
    (node.options || []).forEach((o) => {
      const b = h('button', 'sk-radio' + (o.value === current ? ' on' : ''));
      b.type = 'button';
      b.appendChild(h('span', 'sk-dot'));
      b.appendChild(h('span', 'sk-radio-label', o.label));
      b.addEventListener('click', () => {
        [...group.children].forEach((c) => c.classList.toggle('on', c === b));
      });
      group.appendChild(b);
    });
    return field(node, group);
  }
  function sliderNode(node) {
    const min = typeof node.min === 'number' ? node.min : 0;
    const max = typeof node.max === 'number' ? node.max : 100;
    const input = h('input', 'sk-range');
    input.type = 'range';
    input.min = min; input.max = max; input.step = node.step || 1;
    input.value = inputValue(node);
    const out = h('span', 'sk-range-value', String(input.value));
    input.addEventListener('input', () => { out.textContent = input.value; });
    const row = h('div', 'sk-range-row');
    row.appendChild(input);
    row.appendChild(out);
    return field(node, row);
  }
  function chipsNode(node) {
    let cur = inputValue(node);
    const picked = (v) => (node.multiple ? cur.indexOf(v) >= 0 : cur === v);
    const row = h('div', 'sk-chips');
    (node.options || []).forEach((o) => {
      const b = h('button', 'sk-chip' + (picked(o.value) ? ' on' : ''), o.label);
      b.type = 'button';
      b.addEventListener('click', () => {
        if (node.multiple) cur = picked(o.value) ? cur.filter((x) => x !== o.value) : cur.concat([o.value]);
        else cur = picked(o.value) ? '' : o.value;
        [...row.children].forEach((c, i) => {
          const opt = node.options[i];
          c.classList.toggle('on', node.multiple ? cur.indexOf(opt.value) >= 0 : cur === opt.value);
        });
      });
      row.appendChild(b);
    });
    return field(node, row);
  }
  function tabsNode(node) {
    const list = Array.isArray(node.tabs) ? node.tabs : (Array.isArray(node.options) ? node.options : []);
    const cur = typeof node.value === 'string' && node.value ? node.value : (list[0] && list[0].value);
    const bar = h('div', 'sk-tabs');
    list.forEach((t) => {
      const b = h('button', 'sk-tab' + (t.value === cur ? ' on' : ''));
      b.type = 'button';
      b.textContent = t.label;
      b.addEventListener('click', () => {
        [...bar.children].forEach((x) => x.classList.toggle('on', x === b));
      });
      bar.appendChild(b);
    });
    return styled(bar, node, 'box');
  }
  function stateBlock(node, error) {
    const box = h('div', 'sk-state' + (error ? ' sk-state-error' : ''));
    if (node.icon) box.appendChild(iconEl(node.icon, 48));
    box.appendChild(h('p', 'sk-state-title', node.title || ''));
    if (node.text) box.appendChild(h('p', 'sk-state-text', node.text));
    return styled(box, node, 'box');
  }
  function banner(node) {
    const role = node.role || 'info';
    const box = h('div', 'sk-banner sk-banner-' + role);
    const body = h('div', 'sk-banner-body');
    if (node.title) body.appendChild(h('p', 'sk-banner-title', node.title));
    body.appendChild(h('p', 'sk-banner-text', node.text || ''));
    box.appendChild(body);
    if (node.action && node.action.label) box.appendChild(h('button', 'sk-btn sk-btn-text', node.action.label));
    if (node.dismissible) box.appendChild(iconEl('close', 24));
    return styled(box, node, 'box');
  }
  function listNode(node) {
    const items = (node.items || []).map(build).filter(Boolean);
    const cols = node.columns && node.columns > 1 ? node.columns : 1;
    const box = h('div', cols > 1 ? 'sk-grid' : 'sk-col sk-list');
    if (cols > 1) box.style.gridTemplateColumns = 'repeat(' + cols + ', 1fr)';
    (items.length ? items : (node.empty ? [build(node.empty)].filter(Boolean) : [])).forEach((k) => box.appendChild(k));
    return styled(box, node, 'box');
  }

  function imageNode(node) {
    const wrap = h('div', 'sk-image');
    const ratios = { '16:9': [16, 9], '2:3': [2, 3], '1:1': [1, 1], banner: [4, 1] };
    let ratio = null;
    if (node.aspect) {
      if (ratios[node.aspect]) ratio = ratios[node.aspect];
      else {
        const m = String(node.aspect).match(/^(\d+(?:\.\d+)?):(\d+(?:\.\d+)?)$/);
        if (m) ratio = [Number(m[1]), Number(m[2])];
      }
    }
    if (ratio) wrap.style.aspectRatio = ratio[0] + ' / ' + ratio[1];
    const fail = () => {
      while (wrap.firstChild) wrap.removeChild(wrap.firstChild);
      if (node.fallback) { const f = build(node.fallback); if (f) wrap.appendChild(f); }
      else if (node.alt) { const f = h('span', 'sk-image-alt', node.alt); wrap.appendChild(f); }
    };
    if (node.url) {
      const img = document.createElement('img');
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = localUrl(node.url);
      img.alt = node.alt || '';
      img.addEventListener('error', fail, { once: true });
      wrap.appendChild(img);
    } else fail();
    styled(wrap, node, 'box');
    addTap(wrap, node);
    return wrap;
  }

  function textNode(node) {
    const p = h('p', 'sk-text');
    p.textContent = node.text != null ? node.text : '';
    const css = textCss(node.style, node.bold);
    Object.keys(css).forEach((k) => { p.style[k] = css[k]; });
    if (node.maxLines) {
      p.style.display = '-webkit-box';
      p.style.webkitLineClamp = String(node.maxLines);
      p.style.webkitBoxOrient = 'vertical';
      p.style.overflow = 'hidden';
    }
    styled(p, node, 'text');
    if (node.align && !node.textAlign) p.style.textAlign = node.align === 'start' ? 'left' : node.align === 'end' ? 'right' : node.align === 'center' ? 'center' : 'justify';
    addTap(p, node);
    return p;
  }

  function row(node) {
    return flexBox((node.wrap ? 'sk-row sk-flow' : 'sk-row'), node);
  }

  function card(node) {
    const variant = node.variant || 'plain';
    const box = h('div', 'sk-card sk-card-' + variant + (node.flush ? ' sk-flush' : ''));
    kids(node).forEach((k) => box.appendChild(k));
    styled(box, node, 'box');
    addTap(box, node);
    return box;
  }

  // A title card as the phone app draws it: a poster (2:3) with its name under it.
  const CARD_W = { small: 88, medium: 104, large: 128, xlarge: 160 };
  function titleCard(item, size, key) {
    const it = item || {};
    const w = CARD_W[size] || CARD_W.medium;
    const wrap = h('div', 'sk-title-card');
    wrap.style.width = w + 'px';
    const art = h('div', 'sk-card-art');
    art.style.height = Math.round(w * 1.5) + 'px';
    const src = it.poster || it.backdrop || it.art || '';
    if (src) {
      const img = document.createElement('img');
      img.referrerPolicy = 'no-referrer';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.src = localUrl(src);
      img.alt = it.title || '';
      img.addEventListener('error', () => { img.remove(); art.classList.add('sk-card-art--letter'); art.textContent = initialOf(it.title); }, { once: true });
      art.appendChild(img);
    } else {
      art.classList.add('sk-card-art--letter');
      art.textContent = initialOf(it.title);
    }
    wrap.appendChild(art);
    wrap.appendChild(h('p', 'sk-title-cap', it.title || ''));
    return wrap;
  }
  function initialOf(t) {
    const s = String(t || '').trim();
    return s ? Array.from(s)[0].toUpperCase() : '?';
  }
  function titleRail(node) {
    const head = h('div', 'sk-rail-head');
    head.appendChild(h('p', 'sk-rail-title', node.title || ''));
    if (node.more) head.appendChild(h('button', 'sk-btn sk-btn-text', TXT.more));
    const railRow = h('div', 'sk-rail-row');
    (node.items || []).forEach((it, i) => railRow.appendChild(titleCard(it, node.size, node.key + ':' + i)));
    const rail = h('div', 'sk-rail');
    rail.appendChild(head);
    rail.appendChild(railRow);
    return styled(rail, node, 'box');
  }
  function titleGrid(node) {
    const g = h('div', 'sk-grid sk-title-grid');
    (node.items || []).forEach((it, i) => g.appendChild(titleCard(it, node.size, node.key + ':' + i)));
    g.style.gridTemplateColumns = 'repeat(' + (node.columns || 3) + ', 1fr)';
    return styled(g, node, 'box');
  }
  function heroCard(node) {
    const hero = h('div', 'sk-hero');
    if (node.image) { const img = document.createElement('img'); img.className = 'sk-hero-img'; img.src = localUrl(node.image); img.alt = ''; img.referrerPolicy = 'no-referrer'; hero.appendChild(img); }
    hero.appendChild(h('div', 'sk-hero-shade'));
    const copy = h('div', 'sk-hero-copy');
    if (node.logo) { const lg = document.createElement('img'); lg.className = 'sk-hero-logo'; lg.src = localUrl(node.logo); lg.alt = node.title || ''; lg.referrerPolicy = 'no-referrer'; copy.appendChild(lg); }
    else if (node.title) copy.appendChild(h('p', 'sk-hero-title', node.title));
    if (node.text) copy.appendChild(h('p', 'sk-hero-text', node.text));
    const buttons = (node.buttons || node.children || []).map(build).filter(Boolean);
    if (buttons.length) { const acts = h('div', 'sk-hero-actions'); buttons.forEach((b) => acts.appendChild(b)); copy.appendChild(acts); }
    hero.appendChild(copy);
    return styled(hero, node, 'box');
  }

  function pageView(node) {
    const pages = Array.isArray(node.children) ? node.children : [];
    if (!pages.length) return null;
    let idx = pageOf[node.key] != null ? pageOf[node.key] : (typeof node.page === 'number' ? node.page : 0);
    idx = Math.max(0, Math.min(pages.length - 1, idx));
    const built = pages.map(build);
    const view = h('div', 'sk-pages');
    const dots = h('div', 'sk-dots');
    pages.forEach((_, i) => {
      const d = h('button', 'sk-dot-btn' + (i === idx ? ' on' : ''));
      d.type = 'button';
      d.setAttribute('aria-label', String(i + 1));
      d.addEventListener('click', () => go(i));
      dots.appendChild(d);
    });
    function go(i) {
      idx = (i + pages.length) % pages.length;
      pageOf[node.key] = idx;
      while (view.firstChild) view.removeChild(view.firstChild);
      if (built[idx]) view.appendChild(built[idx]);
      [...dots.children].forEach((d, k) => d.classList.toggle('on', k === idx));
    }
    if (built[idx]) view.appendChild(built[idx]);
    const wrap = h('div', 'sk-pageview');
    wrap.appendChild(view);
    if (pages.length > 1) wrap.appendChild(dots);
    if (pages.length > 1 && node.autoPlayMs > 0 && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const timer = setInterval(() => {
        if (!document.body.contains(wrap)) { clearInterval(timer); return; }
        go(idx + 1);
      }, Math.max(2000, node.autoPlayMs));
      activeTimers.push(timer);
    }
    return styled(wrap, node, 'box');
  }

  function scaffold(node) {
    const box = h('div', 'sk-scaffold');
    if (node.appBar) { const ab = build(node.appBar); if (ab) box.appendChild(ab); }
    if (node.body) { const b = build(node.body); if (b) box.appendChild(b); }
    if (node.bottomBar) { const bb = build(node.bottomBar); if (bb) box.appendChild(bb); }
    return styled(box, node, 'box');
  }

  /** The top bar: the leading button, the title, then the actions pushed to the end (screen.js appBar). */
  function appBar(node) {
    const bar = h('div', 'sk-appbar');
    if (node.leading) { const lead = build(node.leading); if (lead) bar.appendChild(lead); }
    if (node.titleNode) { const t = build(node.titleNode); if (t) bar.appendChild(t); }
    else if (typeof node.title === 'string' && node.title) bar.appendChild(h('p', 'sk-appbar-title', node.title));
    const title = bar.lastChild;
    (node.actions || []).forEach((a) => { const b = build(a); if (b) bar.appendChild(b); });
    if (title && title !== bar.lastChild) { const firstAction = title.nextSibling; if (firstAction && firstAction.style) firstAction.style.marginLeft = 'auto'; }
    return styled(bar, node, 'box');
  }

  function avatar(node) {
    const size = typeof node.radius === 'number' && node.radius > 0 ? node.radius * 2 : (typeof node.size === 'number' ? node.size : 48);
    const a = h('div', 'sk-avatar');
    a.style.width = dp(size);
    a.style.height = dp(size);
    if (node.image) { const img = document.createElement('img'); img.src = localUrl(node.image); img.alt = node.alt || ''; a.appendChild(img); }
    else if (node.icon) a.appendChild(iconEl(node.icon, Math.round(size / 2)));
    else a.appendChild(h('span', null, String(node.text || '?').slice(0, 2).toUpperCase()));
    if (node.backgroundColor && roleVar(node.backgroundColor)) { a.style.background = roleVar(node.backgroundColor); a.style.color = onRoleVar(node.backgroundColor); }
    styled(a, node, 'box');
    addTap(a, node);
    return a;
  }

  function listTile(node) {
    const row = h('div', 'sk-tile' + (node.dense ? ' dense' : ''));
    if (node.leading) { const lead = build(node.leading); if (lead) row.appendChild(lead); }
    const mid = h('div', 'sk-tile-text');
    mid.appendChild(h('p', 'sk-tile-title', node.title || ''));
    if (node.subtitle) mid.appendChild(h('p', 'sk-tile-sub', node.subtitle));
    row.appendChild(mid);
    if (node.trailing) { const trail = build(node.trailing); if (trail) row.appendChild(trail); }
    styled(row, node, 'box');
    addTap(row, node);
    return row;
  }

  function navigationBar(node) {
    const items = Array.isArray(node.items) ? node.items : [];
    const bar = h('div', 'sk-navbar');
    items.forEach((it) => {
      const b = h('button', 'sk-nav' + (it.key === node.value ? ' on' : ''));
      b.type = 'button';
      if (it.icon) b.appendChild(iconEl(it.icon, 26));
      b.appendChild(h('span', null, it.label || ''));
      b.addEventListener('click', () => {
        [...bar.children].forEach((c, i) => c.classList.toggle('on', items[i] && items[i].key === it.key));
      });
      bar.appendChild(b);
    });
    return styled(bar, node, 'box');
  }

  function fab(node) {
    const b = h('button', 'sk-fab');
    b.type = 'button';
    if (node.icon) b.appendChild(iconEl(node.icon, 28));
    if (node.label) b.appendChild(h('span', null, node.label));
    addTap(b, node);
    return b;
  }

  function accordion(node) {
    const items = Array.isArray(node.items) ? node.items : [];
    const open = items.filter((it) => it && it.open).map((it) => it.key);
    const roots = [];
    const wrap = h('div', 'sk-accordion');
    items.forEach((it) => {
      const isOpen = open.indexOf(it.key) >= 0;
      const item = h('div', 'sk-acc-item');
      const head = h('button', 'sk-acc-head' + (isOpen ? ' on' : ''));
      head.type = 'button';
      head.appendChild(h('span', 'sk-acc-title', it.title || ''));
      const caret = iconEl(isOpen ? 'expand_less' : 'expand_more', 26);
      head.appendChild(caret);
      let body = null;
      if (isOpen) { body = h('div', 'sk-acc-body'); (it.children || []).map(build).filter(Boolean).forEach((k) => body.appendChild(k)); }
      head.addEventListener('click', () => {
        const nowOpen = !item.classList.contains('is-open');
        item.classList.toggle('is-open', nowOpen);
        head.classList.toggle('on', nowOpen);
        const svgPath = caret.querySelector('path');
        if (svgPath) svgPath.setAttribute('d', ICONS[nowOpen ? 'expand_less' : 'expand_more']);
        if (nowOpen && !body) {
          body = h('div', 'sk-acc-body');
          (it.children || []).map(build).filter(Boolean).forEach((k) => body.appendChild(k));
          item.appendChild(body);
        } else if (!nowOpen && body) { body.remove(); body = null; }
      });
      item.appendChild(head);
      if (body) { item.classList.add('is-open'); item.appendChild(body); }
      wrap.appendChild(item);
      roots.push(item);
    });
    return styled(wrap, node, 'box');
  }

  function skeleton(node) {
    const shape = node.shape || 'line';
    const lines = shape === 'line' ? Math.max(1, Math.min(8, node.lines || 1)) : 1;
    const box = h('div', 'sk-skeleton');
    for (let i = 0; i < lines; i++) box.appendChild(h('span', 'sk-skel sk-skel-' + shape + (shape === 'line' && i === lines - 1 && lines > 1 ? ' last' : '')));
    return styled(box, node, 'box');
  }

  function stepper(node) {
    let value = typeof node.value === 'number' ? node.value : (typeof node.min === 'number' ? node.min : 0);
    const step = typeof node.step === 'number' && node.step > 0 ? node.step : 1;
    const dec = typeof node.decimals === 'number' ? Math.max(0, Math.min(6, node.decimals)) : 0;
    const minus = h('button', 'sk-step-btn'); minus.type = 'button'; minus.appendChild(iconEl('remove', 24));
    const plus = h('button', 'sk-step-btn'); plus.type = 'button'; plus.appendChild(iconEl('add', 24));
    const text = h('span', 'sk-step-value', node.text || value.toFixed(dec));
    function apply(dir) {
      value += dir < 0 ? -step : step;
      if (typeof node.min === 'number') value = Math.max(node.min, value);
      if (typeof node.max === 'number') value = Math.min(node.max, value);
      const f = Math.pow(10, dec);
      value = Math.round(value * f) / f;
      text.textContent = value.toFixed(dec);
    }
    minus.addEventListener('click', () => apply(-1));
    plus.addEventListener('click', () => apply(1));
    const row = h('div', 'sk-stepper');
    row.appendChild(minus); row.appendChild(text); row.appendChild(plus);
    return field(node, row);
  }

  function steps(node) {
    const items = Array.isArray(node.items) ? node.items : [];
    const list = h('div', 'sk-steps');
    items.forEach((it, i) => {
      const state = it.state === 'done' || it.state === 'current' ? it.state : 'pending';
      const mark = h('span', 'sk-step-mark');
      if (state === 'done') mark.appendChild(iconEl('check', 20)); else mark.textContent = String(i + 1);
      const textBox = h('div', 'sk-step-text');
      textBox.appendChild(h('p', 'sk-step-title', it.title || ''));
      if (it.summary) textBox.appendChild(h('p', 'sk-hint', it.summary));
      const head = h('div', 'sk-step-head');
      head.appendChild(mark); head.appendChild(textBox);
      const step = h('div', 'sk-step sk-step-' + state);
      step.appendChild(head);
      if (state === 'current' && Array.isArray(it.children) && it.children.length) {
        const body = h('div', 'sk-step-body');
        it.children.map(build).filter(Boolean).forEach((k) => body.appendChild(k));
        step.appendChild(body);
      }
      list.appendChild(step);
    });
    return styled(list, node, 'box');
  }

  function table(node) {
    const cols = Array.isArray(node.columns) && node.columns.length ? node.columns : null;
    const rows = Array.isArray(node.rows) ? node.rows : (Array.isArray(node.children) ? node.children.map((tr) => ({ key: tr.key, hidden: tr.hidden, cells: tr.children || [] })) : []);
    const widest = rows.reduce((m, r) => Math.max(m, (r.cells || []).length), 0);
    const template = cols ? cols.map((c) => (c.weight || 1) + 'fr').join(' ') : 'repeat(' + Math.max(1, widest) + ', 1fr)';
    const out = h('div', 'sk-table' + (node.zebra ? ' zebra' : ''));
    rows.forEach((r, ri) => {
      if (!r || r.hidden) return;
      const tr = h('div', 'sk-tr' + (node.header && ri === 0 ? ' head' : ''));
      tr.style.gridTemplateColumns = template;
      (r.cells || []).forEach((c) => {
        const kidsList = Array.isArray(c.children) && c.children.length ? c.children.map(build).filter(Boolean) : [String(c.text || '')];
        const td = h('div', 'sk-td');
        kidsList.forEach((k) => td.appendChild(k));
        if (c.colSpan > 1) td.style.gridColumn = 'span ' + c.colSpan;
        if (c.align) td.style.textAlign = c.align === 'start' ? 'left' : c.align === 'end' ? 'right' : 'center';
        tr.appendChild(td);
      });
      out.appendChild(tr);
    });
    return styled(out, node, 'box');
  }

  function qr(node) {
    const box = h('div', 'sk-qr');
    if (node.image) { const img = document.createElement('img'); img.className = 'sk-qr-img'; img.src = localUrl(node.image); img.alt = node.label || ''; box.appendChild(img); }
    else { const miss = h('div', 'sk-qr-missing'); miss.appendChild(iconEl('info', 40)); box.appendChild(miss); }
    if (node.label) box.appendChild(h('p', 'sk-qr-label', node.label));
    return styled(box, node, 'box');
  }

  function scrollNode(node) {
    const horizontal = node.direction === 'horizontal';
    return flexBox('sk-scroll' + (horizontal ? ' sk-hscroll' : ''), node);
  }

  // ---------- modal ----------
  function ensureModal() {
    if (modal) return;
    modal = h('div', 'ps-modal');
    modal.hidden = true;
    modal.innerHTML = `
      <div class="ps-modal__backdrop" data-close></div>
      <div class="ps-modal__panel" role="dialog" aria-modal="true">
        <button class="ps-modal__x" type="button" data-close aria-label=""></button>
        <div class="ps-phone"><div class="ps-screen" data-role="mount"></div></div>
      </div>`;
    document.body.appendChild(modal);
    const x = modal.querySelector('.ps-modal__x');
    x.setAttribute('aria-label', TXT.close);
    x.appendChild(iconEl('close', 20));
    modal.querySelectorAll('[data-close]').forEach((n) => n.addEventListener('click', closeModal));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal && !modal.hidden) closeModal(); });
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
    document.documentElement.classList.remove('ps-lock');
    activeTimers.forEach(clearInterval);
    activeTimers = [];
    modal.querySelector('[data-role="mount"]').innerHTML = '';
  }

  const cache = new Map();
  function loadFixture(id) {
    if (cache.has(id)) return cache.get(id);
    const p = fetch(BASE + 'assets/plugin-screens/' + id + '.json')
      .then((r) => { if (!r.ok) throw new Error('http ' + r.status); return r.json(); });
    cache.set(id, p);
    return p;
  }

  function open(entry) {
    const id = FIX[entry && entry.address];
    if (!id) return;
    ensureModal();
    const mount = modal.querySelector('[data-role="mount"]');
    modal.querySelector('.ps-modal__panel').setAttribute('aria-label', entry.name || '');
    const loader = h('div', 'ps-loading', TXT.loading);
    mount.innerHTML = '';
    mount.appendChild(loader);
    modal.hidden = false;
    document.documentElement.classList.add('ps-lock');
    setTimeout(() => modal.querySelector('.ps-modal__x').focus(), 30);
    loadFixture(id).then((data) => {
      mount.innerHTML = '';
      const sk = h('div', 'sk');
      applyTheme(mount, sk, data.theme);
      const tree = adapt(data[LANG] || data.es);
      const root = build(tree);
      if (root) sk.appendChild(root);
      const screen = h('div', 'sk-screen');
      screen.appendChild(sk);
      mount.appendChild(screen);
    }).catch(() => {
      mount.innerHTML = '';
      mount.appendChild(h('div', 'ps-loading', TXT.failed));
    });
  }

  window.KinoPluginScreens = {
    has(address) { return !!FIX[address]; },
    open,
  };
})();
