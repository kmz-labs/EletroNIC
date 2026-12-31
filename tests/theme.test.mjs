import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const T = require('../js/kmz-theme.js');
const idx = readFileSync('index.html', 'utf8');
const cfg = readFileSync('config.xml', 'utf8');

test('tema: modos claro/escuro/sistema resolvem certo', () => {
  assert.equal(T.resolveMode('claro', true), 'claro');
  assert.equal(T.resolveMode('escuro', false), 'escuro');
  assert.equal(T.resolveMode('sistema', true), 'escuro');
  assert.equal(T.resolveMode('sistema', false), 'claro');
  assert.equal(T.resolveMode('lixo', true), 'escuro');
});

test('tema: contraste >= 4.5 em todas as cores prontas e extremas', () => {
  const cores = [...T.PRESETS.map(p => p.cor),
    '#ffffff', '#000000', '#ffff00', '#00ff00', '#ff00ff', '#808080', '#123456'];
  for (const cor of cores) {
    for (const mode of ['claro', 'escuro']) {
      const th = T.themeFor(cor, mode);
      assert.ok(T.contrastRatio(th.accentText, th.surface) >= 4.5,
        `accentText ${cor} ${mode}`);
      assert.ok(T.contrastRatio(th.onAccent, th.accent) >= 4.5,
        `onAccent ${cor} ${mode}`);
      assert.ok(T.contrastRatio(th.onHeader, th.header) >= 4.5,
        `onHeader ${cor} ${mode}`);
      assert.ok(T.contrastRatio(th.text, th.bg) >= 4.5, `text ${cor} ${mode}`);
      assert.ok(T.contrastRatio(th.text, th.card) >= 4.5, `text/card ${cor} ${mode}`);
    }
  }
});

test('tema: cor inválida cai no azul EletroNIC sem travar', () => {
  assert.equal(T.themeFor('não-é-cor', 'escuro').accent, '#2563eb');
  assert.equal(T.themeFor(null, 'claro').accent, '#2563eb');
});

test('atualização: só avisa versão maior e disponível, offline silencia', async () => {
  assert.equal(T.isNewer('1.1.0', '1.0.7'), true);
  assert.equal(T.isNewer('1.0.7', '1.1.0'), false);
  assert.equal(T.isNewer('1.1.0+9', '1.1.0'), false);
  const fake = data => async () => ({ ok: true, json: async () => data });
  const nova = { apps: { eletronic: { disponivel: true, versao: '1.2.0' } } };
  assert.equal((await T.checkUpdate({ versaoLocal: '1.1.0', fetchFn: fake(nova) })).versao, '1.2.0');
  const oculta = { apps: { eletronic: { disponivel: false, versao: '9.9.9' } } };
  assert.equal(await T.checkUpdate({ versaoLocal: '1.1.0', fetchFn: fake(oculta) }), null);
  assert.equal(await T.checkUpdate({
    versaoLocal: '1.1.0', fetchFn: async () => { throw new Error('offline'); }
  }), null);
});

test('modal próprio pt-BR e zero diálogo nativo', () => {
  for (const f of ['js/export.js', 'js/history.js']) {
    const src = readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /(^|[^a-zA-Z.])(alert|confirm|prompt)\(/, f);
  }
  assert.match(idx, /id="kmz-modal-backdrop"/);
  assert.match(idx, /id="kmz-modal-confirm"/);
  assert.match(idx, /js\/kmz-theme\.js/);
});

test('aparência e créditos KMZ na tela Ajuda', () => {
  assert.match(idx, /Aparência/);
  assert.match(idx, /data-kmz-mode="claro"/);
  assert.match(idx, /data-kmz-mode="escuro"/);
  assert.match(idx, /data-kmz-mode="sistema"/);
  assert.match(idx, /id="kmz-cor-input"[^>]*type="color"|type="color"[^>]*id="kmz-cor-input"/);
  assert.match(idx, /Créditos KMZ/);
  assert.match(idx, /Kauã Mazur dos Reis/);
  assert.match(idx, /kmzsuportt1@gmail\.com/);
  assert.match(idx, /© 2026 Kauã Mazur dos Reis \/ KMZ — todos os direitos reservados/);
});

test('barras seguem o tema: edge-to-edge, sem fundo fixo, plugin presente', () => {
  assert.match(cfg, /<preference name="AndroidEdgeToEdge" value="true" \/>/);
  assert.doesNotMatch(cfg, /<preference name="BackgroundColor"/);
  assert.match(cfg, /<plugin name="com\.kmz\.systembars" spec="\.\/plugins\/kmz-system-bars" \/>/);
  for (const f of ['plugins/kmz-system-bars/plugin.xml',
                   'plugins/kmz-system-bars/package.json',
                   'plugins/kmz-system-bars/www/system-bars.js',
                   'plugins/kmz-system-bars/src/android/KMZSystemBars.java']) {
    assert.ok(existsSync(f), f);
  }
  const java = readFileSync('plugins/kmz-system-bars/src/android/KMZSystemBars.java', 'utf8');
  assert.match(java, /^package com\.kmz\.eletronic;/m);
});
