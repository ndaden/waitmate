import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

const sampleStats = {
  score: 140,
  highScore: 140,
  clicks: 0,
  cps: 0,
  multiplier: 1,
  elapsedSeconds: 24,
};

test('MiniGame renders Cozy Terminal header and 3 keycap hub cards', async () => {
  const { MiniGame } = await loadTsxModule('src/components/MiniGame.tsx');
  const html = renderToStaticMarkup(
    React.createElement(MiniGame, {
      stats: sampleStats,
      startPayload: { model: 'Claude' },
      keepOpen: true,
      onToggleKeepOpen: () => {},
      onClose: () => {},
    })
  );

  assert.ok(html.includes('bit-panel'), 'MiniGame must use bit-panel container');
  assert.ok(html.includes('&gt;_ Claude'), 'Header should show >_ Claude terminal badge');
  assert.ok(html.includes('0:24'), 'Header should format elapsed time');
  assert.ok(html.includes('Pinned'), 'Header should show Pinned keycap state');
  assert.ok(html.includes('keycap-sm-active'), 'Pinned button should apply keycap-sm-active');
  assert.ok(html.includes('timer-chip'), 'Timer readout should use timer-chip');
  assert.ok(html.includes('wm-anim-dot'), 'Header status dot should pulse with wm-anim-dot');
  assert.ok(html.includes('Pixel Snake'), 'Hub should include Pixel Snake card');
  assert.ok(html.includes('Lo-Fi &amp; Clips'), 'Hub should include Lo-Fi & Clips card');
  assert.ok(html.includes('Dev &amp; World Wire'), 'Hub should include Dev & World Wire card');
  assert.ok(html.includes('[esc] Hide panel'), 'Hub should include [esc] Hide panel button');
  assert.doesNotMatch(html, /\bshadow-(xs|sm|md|lg|xl|2xl)\b/, 'MiniGame must not use outer shadows');

  const unpinnedHtml = renderToStaticMarkup(
    React.createElement(MiniGame, {
      stats: sampleStats,
      startPayload: null,
      keepOpen: false,
      onToggleKeepOpen: () => {},
      onClose: () => {},
    })
  );
  assert.ok(unpinnedHtml.includes('&gt;_ AI'), 'Fallback model label should be >_ AI');
  assert.ok(unpinnedHtml.includes('Auto'), 'Unpinned header should show Auto keycap state');
  assert.ok(!unpinnedHtml.includes('keycap-sm-active'), 'Unpinned button should not apply keycap-sm-active');
});

test('WelcomeCard introduces Bit with embedded BitMascot and English copy', async () => {
  const { WelcomeCard } = await loadTsxModule('src/components/WelcomeCard.tsx');
  const html = renderToStaticMarkup(React.createElement(WelcomeCard, { onDismiss: () => {} }));

  assert.ok(html.includes('bit-panel'), 'WelcomeCard must use bit-panel');
  assert.ok(html.includes("Hi, I&#x27;m Bit") || html.includes("Hi, I'm Bit"), 'WelcomeCard should introduce Bit');
  assert.ok(html.includes('data-bit-state="active"'), 'WelcomeCard should embed active BitMascot');
  assert.ok(html.includes("Let&#x27;s code together") || html.includes("Let's code together"), 'CTA copy expected');
  assert.ok(html.includes('border-b-[3px]'), 'WelcomeCard CTA should have 3px keycap bottom bevel');
  assert.doesNotMatch(html, /\bshadow-(xs|sm|md|lg|xl|2xl)\b/, 'WelcomeCard must not use outer shadows');
});

test('SuccessBanner renders >_ READY! monospace header and NEW HI! badge on high score', async () => {
  const { SuccessBanner } = await loadTsxModule('src/components/SuccessBanner.tsx');
  const html = renderToStaticMarkup(
    React.createElement(SuccessBanner, {
      stats: sampleStats,
      stopPayload: { summary: 'Refactoring complete.' },
      onClose: () => {},
    })
  );

  assert.ok(html.includes('bit-panel'), 'SuccessBanner must use bit-panel');
  assert.ok(html.includes('border-[#a6e3a1]/70!'), 'SuccessBanner must apply Tailwind v4 important mint border accent');
  assert.ok(html.includes('border-b-[#11111b]!'), 'SuccessBanner must preserve dark #11111b bottom bevel');
  assert.ok(html.includes('&gt;_ READY!'), 'SuccessBanner should display >_ READY!');
  assert.ok(html.includes('Refactoring complete.'), 'SuccessBanner should display summary');
  assert.ok(html.includes('NEW HI!'), 'SuccessBanner should celebrate new high score');
  assert.doesNotMatch(html, /\bshadow-(xs|sm|md|lg|xl|2xl)\b/, 'SuccessBanner must not use outer shadows');

  const regularHtml = renderToStaticMarkup(
    React.createElement(SuccessBanner, {
      stats: { ...sampleStats, score: 80, highScore: 140 },
      stopPayload: null,
    })
  );
  assert.ok(regularHtml.includes('AI response is ready.'), 'SuccessBanner should display fallback summary');
  assert.ok(regularHtml.includes('BEST: 140'), 'SuccessBanner should show BEST score when not a new high score');
  assert.ok(!regularHtml.includes('NEW HI!'), 'SuccessBanner should hide NEW HI! when score < highScore');
});
