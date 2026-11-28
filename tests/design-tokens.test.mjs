import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('App.css defines Catppuccin Cozy tokens, keycap classes, animations, and shadow-free rule', () => {
  const css = fs.readFileSync('src/App.css', 'utf8');

  const requiredTokens = [
    '--wm-crust: #11111b',
    '--wm-mantle: #181825',
    '--wm-base: #1e1e2e',
    '--wm-surface0: #313244',
    '--wm-surface1: #45475a',
    '--wm-text: #cdd6f4',
    '--wm-title: #f5e0dc',
    '--wm-mauve: #cba6f7',
    '--wm-sky: #89dceb',
    '--wm-mint: #a6e3a1',
    '--wm-peach: #fab387',
    '--wm-pink: #f38ba8',
    '--wm-yellow: #f9e2af',
  ];

  for (const token of requiredTokens) {
    assert.ok(css.includes(token), `Missing CSS token: ${token}`);
  }

  for (const cls of ['.bit-panel', '.keycap-row', '.keycap-sm', '.keycap-sm-active', '.timer-chip']) {
    assert.ok(css.includes(cls), `Missing utility class: ${cls}`);
  }

  for (const anim of ['wm-breathe', 'wm-head-bob', 'wm-eye-scan', 'wm-joy-hop', 'wm-blink-cursor', 'wm-zzz']) {
    assert.ok(css.includes(`@keyframes ${anim}`), `Missing keyframe: ${anim}`);
  }

  assert.match(css, /\.bit-panel\s*\{[^}]*box-shadow:\s*none\s*!important/s);
});

test('.gitignore excludes .superpowers/ and index.html sets WaitMate title', () => {
  const gitignore = fs.readFileSync('.gitignore', 'utf8');
  assert.ok(gitignore.includes('.superpowers/'), '.gitignore must ignore .superpowers/');

  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('<title>WaitMate</title>'), 'index.html should set <title>WaitMate</title>');
});
