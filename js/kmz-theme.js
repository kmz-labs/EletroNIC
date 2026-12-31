// KMZ — temas, modal próprio pt-BR e aviso de atualização do EletroNIC.
// Padrão visual KMZ (Treino 0.4.1 / Secure 2.2.0 / TomPlay 1.2.0):
// claro/escuro/sistema, cores prontas + cor livre com prévia ao vivo,
// contraste automático >= 4.5, barras do sistema seguindo o tema,
// preferência salva no aparelho. Nada aqui toca cálculos, PDF ou suporte.
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.KMZTheme = api;
  if (typeof document !== 'undefined') api.init();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const PRESETS = [
    { nome: 'Azul EletroNIC', cor: '#2563eb' }, { nome: 'Verde KMZ', cor: '#15803d' },
    { nome: 'Roxo', cor: '#7c3aed' }, { nome: 'Laranja', cor: '#ea580c' },
    { nome: 'Vermelho', cor: '#dc2626' }, { nome: 'Rosa', cor: '#db2777' },
    { nome: 'Ciano', cor: '#0891b2' }, { nome: 'Âmbar', cor: '#d97706' },
    { nome: 'Cobre PCB', cor: '#b45309' }
  ];
  const MODES = ['claro', 'escuro', 'sistema'];
  const KEY = 'eletronic-kmz-tema-v1';
  const UPDATE_URL = 'https://kmz-labs.github.io/KMZ-SITE/versoes.json';
  const DOWNLOADS_URL = 'https://kmz-labs.github.io/KMZ-SITE/downloads.html';

  function resolveMode(mode, systemDark) {
    if (mode === 'claro') return 'claro';
    if (mode === 'escuro') return 'escuro';
    return systemDark ? 'escuro' : 'claro';
  }
  function hexToRgb(hex) {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }
  const toHex = c => '#' + [c.r, c.g, c.b].map(v =>
    Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (hexA, hexB, amount) => {
    const a = hexToRgb(hexA) || { r: 0, g: 0, b: 0 };
    const b = hexToRgb(hexB) || { r: 0, g: 0, b: 0 };
    return toHex({ r: a.r + (b.r - a.r) * amount,
      g: a.g + (b.g - a.g) * amount, b: a.b + (b.b - a.b) * amount });
  };
  function luminance(hex) {
    const c = hexToRgb(hex) || { r: 0, g: 0, b: 0 };
    const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
  }
  function contrastRatio(a, b) {
    const la = luminance(a), lb = luminance(b);
    return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
  }
  // Toda a interface nasce da cor escolhida: fundos, superfícies, texto,
  // bordas e topo são misturas dela com neutros do modo claro/escuro.
  // Assim trocar a cor não deixa restos da cor original em nenhum canto.
  function themeFor(hex, mode) {
    const rgb = hexToRgb(hex) || { r: 37, g: 99, b: 235 };
    const norm = toHex(rgb);
    const dark = mode === 'escuro';
    const onAccent = contrastRatio(norm, '#ffffff') >= contrastRatio(norm, '#000000') ? '#ffffff' : '#000000';
    const palette = dark ? {
      bg: mix(norm, '#0a0c10', 0.94), card: mix(norm, '#12151b', 0.93),
      surface: mix(norm, '#1c2129', 0.91), input: mix(norm, '#0e1116', 0.94),
      text: mix(norm, '#f1f5f9', 0.93), muted: mix(norm, '#9aa5b1', 0.84),
      line: mix(norm, '#232a35', 0.78), tableBg: mix(norm, '#020304', 0.96)
    } : {
      bg: mix(norm, '#f2f4f7', 0.94), card: mix(norm, '#ffffff', 0.98),
      surface: mix(norm, '#f6f7f9', 0.94), input: mix(norm, '#ffffff', 0.98),
      text: mix(norm, '#161a20', 0.88), muted: mix(norm, '#525d69', 0.80),
      line: mix(norm, '#d2d9e1', 0.78), tableBg: mix(norm, '#ffffff', 0.97)
    };
    let header2 = mix(norm, '#000000', 0.25), guardH = 0;
    while (contrastRatio(header2, '#ffffff') < 4.5 && guardH++ < 40)
      header2 = mix(header2, '#000000', 0.12);
    const header = mix(header2, '#000000', 0.35);
    const bg = palette.surface;
    let text = norm, guard = 0;
    const cur = { ...rgb };
    while (contrastRatio(text, bg) < 4.5 && guard++ < 60) {
      if (dark) { cur.r += (255 - cur.r) * 0.12; cur.g += (255 - cur.g) * 0.12; cur.b += (255 - cur.b) * 0.12; }
      else { cur.r *= 0.9; cur.g *= 0.9; cur.b *= 0.9; }
      text = toHex(cur);
    }
    return { accent: norm, onAccent, accentText: text,
      header, header2, onHeader: '#ffffff', ...palette };
  }
  const parseVer = v => String(v || '').split('+')[0].split('.').map(n => parseInt(n, 10) || 0);
  function isNewer(remote, local) {
    const a = parseVer(remote), b = parseVer(local);
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return false;
  }
  async function checkUpdate({ versaoLocal, url, fetchFn }) {
    try {
      const res = await (fetchFn || fetch)(url || UPDATE_URL, { cache: 'no-store' });
      if (!res.ok) return null;
      const data = await res.json();
      const info = data && data.apps && data.apps.eletronic;
      if (!info || !info.disponivel || !isNewer(info.versao, versaoLocal)) return null;
      return info;
    } catch { return null; } // offline: silêncio, nunca travar o app
  }

  // ---------- DOM (só no aparelho/navegador) ----------
  let pref = { mode: 'sistema', color: '#2563eb' };
  const $ = id => document.getElementById(id);
  function loadPref() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (raw && MODES.includes(raw.mode) && hexToRgb(raw.color)) pref = raw;
    } catch { /* preferência corrompida: padrão, sem travar */ }
  }
  function savePref() { try { localStorage.setItem(KEY, JSON.stringify(pref)); } catch { /* sem storage */ } }
  const systemDark = () => !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);

  function applyAppearance() {
    const mode = resolveMode(pref.mode, systemDark());
    document.documentElement.dataset.theme = mode;
    const th = themeFor(pref.color, mode);
    const root = document.documentElement.style;
    root.setProperty('--primary', th.accent);
    root.setProperty('--primary-dark', th.header2);
    root.setProperty('--primary-gradient', `linear-gradient(135deg, ${th.accent} 0%, ${th.header2} 100%)`);
    root.setProperty('--on-primary', th.onAccent);
    root.setProperty('--accent', th.accentText);
    root.setProperty('--accent-bright', th.accent);
    root.setProperty('--bg', th.bg);
    root.setProperty('--surface', th.card);
    root.setProperty('--surface-light', th.surface);
    root.setProperty('--input', th.input);
    root.setProperty('--text', th.text);
    root.setProperty('--text-muted', th.muted);
    root.setProperty('--border', th.line);
    root.setProperty('--table-bg', th.tableBg);
    root.setProperty('--header', th.header);
    root.setProperty('--on-header', th.onHeader);
    root.setProperty('color-scheme', mode === 'escuro' ? 'dark' : 'light');
    const meta = document.querySelector('meta[name=theme-color]');
    if (meta) meta.setAttribute('content', th.header);
    try {
      if (window.statusbar && window.statusbar.setBackgroundColor)
        window.statusbar.setBackgroundColor(th.header);
    } catch { /* fora do Cordova */ }
    try {
      if (window.KMZSystemBars && window.KMZSystemBars.setColors)
        window.KMZSystemBars.setColors(th.header, th.card);
    } catch { /* fora do Cordova */ }
    const input = $('kmz-cor-input');
    if (input) input.value = th.accent;
    document.querySelectorAll('[data-kmz-mode]').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.kmzMode === pref.mode)));
    document.querySelectorAll('#kmz-swatches .kmz-swatch').forEach(b =>
      b.setAttribute('aria-pressed', String(b.dataset.cor === th.accent)));
  }

  // Modal próprio pt-BR (nunca confirm/alert nativos): cor do tema,
  // foco preso, Esc/toque fora = cancelar, fila para não sobrepor.
  let modalChain = Promise.resolve();
  function showModal({ title, message, confirmText = 'Entendi', cancelText = null,
                       danger = false, icon = '?' }) {
    const run = () => new Promise(resolve => {
      const backdrop = $('kmz-modal-backdrop');
      if (!backdrop) { resolve(true); return; }
      const box = backdrop.querySelector('.kmz-modal');
      const btnOk = $('kmz-modal-confirm'), btnCancel = $('kmz-modal-cancel');
      const previousFocus = document.activeElement;
      $('kmz-modal-title').textContent = title;
      $('kmz-modal-message').textContent = message;
      $('kmz-modal-icon').textContent = icon;
      box.classList.toggle('danger', !!danger);
      btnOk.textContent = confirmText;
      btnOk.classList.toggle('danger', !!danger);
      btnCancel.textContent = cancelText || 'Cancelar';
      btnCancel.classList.toggle('hidden', !cancelText);
      backdrop.querySelector('.kmz-modal-actions').classList.toggle('single', !cancelText);
      backdrop.classList.remove('hidden');
      document.body.classList.add('kmz-modal-open');
      let done = false;
      const finish = value => {
        if (done) return; done = true;
        backdrop.classList.add('hidden');
        document.body.classList.remove('kmz-modal-open');
        btnOk.removeEventListener('click', onOk);
        btnCancel.removeEventListener('click', onCancel);
        backdrop.removeEventListener('click', onBackdrop);
        document.removeEventListener('keydown', onKey, true);
        if (previousFocus && previousFocus.focus) previousFocus.focus();
        resolve(value);
      };
      const onOk = () => finish(true);
      const onCancel = () => finish(false);
      const onBackdrop = e => { if (e.target === backdrop) finish(false); };
      const onKey = e => {
        if (e.key === 'Escape') { e.preventDefault(); finish(false); }
        else if (e.key === 'Tab') {
          const focusables = cancelText ? [btnCancel, btnOk] : [btnOk];
          const i = focusables.indexOf(document.activeElement);
          e.preventDefault();
          const next = e.shiftKey
            ? focusables[(i <= 0 ? focusables.length : i) - 1]
            : focusables[(i + 1) % focusables.length];
          if (next.focus) next.focus();
        }
      };
      btnOk.addEventListener('click', onOk);
      btnCancel.addEventListener('click', onCancel);
      backdrop.addEventListener('click', onBackdrop);
      document.addEventListener('keydown', onKey, true);
      const first = danger && cancelText ? btnCancel : btnOk;
      if (first.focus) first.focus();
    });
    modalChain = modalChain.then(run, run);
    return modalChain;
  }
  const confirmDialog = (title, message, confirmText, danger = false) =>
    showModal({ title, message, confirmText, cancelText: 'Cancelar', danger, icon: danger ? '!' : '?' });
  let lastNotice = { key: '', at: 0 };
  const noticeDialog = (title, message, icon = '✓') => {
    const key = title + '|' + message;
    if (key === lastNotice.key && Date.now() - lastNotice.at < 1500)
      return Promise.resolve(true);
    lastNotice = { key, at: Date.now() };
    return showModal({ title, message, confirmText: 'Entendi', icon });
  };

  function renderSwatches() {
    const box = $('kmz-swatches');
    if (!box) return;
    box.innerHTML = PRESETS.map(pr =>
      '<button type="button" class="kmz-swatch" data-cor="' + pr.cor + '" aria-pressed="false">' +
      '<i style="background:' + pr.cor + '"></i>' + pr.nome + '</button>').join('');
    box.querySelectorAll('.kmz-swatch').forEach(b => b.addEventListener('click', () => {
      pref.color = b.dataset.cor; applyAppearance(); savePref();
    }));
  }

  async function maybeNotifyUpdate() {
    const local = (typeof APP_VERSION !== 'undefined' && APP_VERSION) || '0.0.0';
    const info = await checkUpdate({ versaoLocal: local });
    if (!info) return;
    try {
      if (localStorage.getItem('eletronic-kmz-update-visto') === info.versao) return;
      localStorage.setItem('eletronic-kmz-update-visto', info.versao);
    } catch { /* sem storage: avisa mesmo assim, uma vez por abertura */ }
    const go = await confirmDialog('Atualização disponível',
      `O EletroNIC ${info.versao} já está disponível para baixar. Quer abrir a página de downloads da KMZ?`,
      'Baixar agora');
    if (go) window.open(info.downloads || DOWNLOADS_URL, '_blank');
  }

  function init() {
    loadPref();
    const start = () => {
      renderSwatches();
      document.querySelectorAll('[data-kmz-mode]').forEach(b =>
        b.addEventListener('click', () => { pref.mode = b.dataset.kmzMode; applyAppearance(); savePref(); }));
      const input = $('kmz-cor-input');
      if (input) input.addEventListener('input', e => { pref.color = e.target.value; applyAppearance(); savePref(); });
      const reset = $('kmz-cor-reset');
      if (reset) reset.addEventListener('click', () => {
        pref = { mode: 'sistema', color: '#2563eb' }; applyAppearance(); savePref();
      });
      applyAppearance();
      setTimeout(maybeNotifyUpdate, 3500); // depois da abertura, sem travar nada
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
    if (window.matchMedia) {
      const mq = matchMedia('(prefers-color-scheme: dark)');
      const onSys = () => { if (pref.mode === 'sistema') applyAppearance(); };
      if (mq.addEventListener) mq.addEventListener('change', onSys);
    }
    document.addEventListener('deviceready', applyAppearance, false);
    document.addEventListener('resume', applyAppearance, false);
  }

  return { PRESETS, MODES, resolveMode, hexToRgb, contrastRatio, themeFor,
           isNewer, checkUpdate, showModal, confirmDialog, noticeDialog,
           applyAppearance, init };
});
