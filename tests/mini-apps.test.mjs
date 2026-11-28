import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

globalThis.localStorage = {
  getItem: () => null,
  setItem: () => {},
};

test('SnakeGame uses Catppuccin CRT canvas palette, cute head eyes, and monospace controls', async () => {
  const src = fs.readFileSync('src/components/SnakeGame.tsx', 'utf8');
  assert.ok(src.includes('#11111b'), 'Snake canvas background must be CRT crust #11111b');
  assert.ok(src.includes('#a6e3a1'), 'Snake head must use mint #a6e3a1');
  assert.ok(src.includes('#f38ba8'), 'Regular food must use pink #f38ba8');
  assert.ok(src.includes('#f9e2af'), 'Bonus food must use yellow #f9e2af');
  assert.ok(src.includes('#94e2d5') && src.includes('#89dceb'), 'Snake body must alternate #94e2d5 and #89dceb');
  assert.ok(src.includes('ctx.moveTo(e2[0] + 1.35, e2[1])'), 'Snake head eyes must use separate canvas subpaths');
  assert.ok(src.includes('waitmate_snake_highscore'), 'Must preserve waitmate_snake_highscore key');
  assert.doesNotMatch(src, /\bshadow-/, 'SnakeGame must contain zero shadow-* classes');

  const { SnakeGame } = await loadTsxModule('src/components/SnakeGame.tsx');
  const html = renderToStaticMarkup(React.createElement(SnakeGame));
  assert.ok(html.includes('SCORE'), 'Score readout expected');
  assert.ok(html.includes('[WASD / ZQSD / Arrows]'), 'Monospace movement hint expected');
  assert.ok(html.includes('[SPACE] Replay'), 'Monospace replay hint expected');
});

test('YouTubePlayer renders terminal search bar and keycap topic presets', async () => {
  const src = fs.readFileSync('src/components/YouTubePlayer.tsx', 'utf8');
  const { YouTubePlayer } = await loadTsxModule('src/components/YouTubePlayer.tsx');
  const html = renderToStaticMarkup(React.createElement(YouTubePlayer));
  assert.ok(html.includes('keycap-sm'), 'YouTube presets and buttons should use keycap-sm');
  assert.ok(html.includes('Lo-Fi'), 'Lo-Fi preset expected');
  assert.ok(html.includes('bg-[#f38ba8]'), 'Pink keycap Go button expected');
  assert.ok(html.includes('border-b-[2.5px]'), 'Pink Go button must use border-b-[2.5px] keycap bevel');
  assert.ok(src.includes('waitmate_yt_query') && src.includes('waitmate_yt_seen'), 'Must preserve YouTube localStorage keys');
  assert.doesNotMatch(src, /\bshadow-/, 'YouTubePlayer must contain zero shadow-* classes');
});

test('NewsReader uses keycap tabs and enforces max-h-[220px] vertical budget', async () => {
  const src = fs.readFileSync('src/components/NewsReader.tsx', 'utf8');
  const { NewsReader } = await loadTsxModule('src/components/NewsReader.tsx');
  const html = renderToStaticMarkup(React.createElement(NewsReader, { onBack: () => {} }));
  assert.ok(html.includes('keycap-sm'), 'Category tabs should use keycap-sm');
  assert.ok(html.includes('max-h-[220px]'), 'News list must cap height at 220px to fit 460px window without clipping');
  assert.ok(src.includes('keycap-row'), 'News article items should use keycap-row');
  assert.doesNotMatch(src, /\bshadow-/, 'NewsReader must contain zero shadow-* classes');
});
