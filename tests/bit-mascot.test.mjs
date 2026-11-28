import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { loadTsxModule } from './render-tsx.mjs';

test('BitMascot renders distinct SVG states for idle, hover, active, and success', async () => {
  const { BitMascot } = await loadTsxModule('src/components/BitMascot.tsx');

  const idleHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'idle', isHovered: false }));
  assert.ok(idleHtml.includes('data-bit-state="idle"'), 'idle state attribute expected');
  assert.ok(idleHtml.includes('zZz'), 'idle state should show sleeping zZz');
  assert.ok(idleHtml.includes('wm-anim-breathe'), 'idle state should breathe slowly');

  const hoverHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'idle', isHovered: true }));
  assert.ok(hoverHtml.includes('data-bit-state="hover"'), 'hover wink state expected');
  assert.ok(!hoverHtml.includes('zZz'), 'hover state should hide zZz');

  const activeHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'active' }));
  assert.ok(activeHtml.includes('data-bit-state="active"'), 'active state expected');
  assert.ok(activeHtml.includes('&gt;_'), 'active state should show >_ terminal prompt on CRT');
  assert.ok(activeHtml.includes('wm-anim-bob'), 'active state should bob head');
  assert.ok(activeHtml.includes('fill-box'), 'active LED circle should anchor transform-box to fill-box');

  const successHtml = renderToStaticMarkup(React.createElement(BitMascot, { mood: 'success' }));
  assert.ok(successHtml.includes('data-bit-state="success"'), 'success state expected');
  assert.ok(successHtml.includes('✦'), 'success state should show celebratory sparkles');
  assert.ok(successHtml.includes('wm-anim-hop'), 'success state should hop joyfully');
});

test('CompanionAvatar adapts mascot size between idle (76) and active (64) and shows keycap badge only in idle', async () => {
  const { CompanionAvatar } = await loadTsxModule('src/components/CompanionAvatar.tsx');

  const idleHtml = renderToStaticMarkup(React.createElement(CompanionAvatar, { mood: 'idle' }));
  assert.ok(idleHtml.includes('width="76"'), 'idle avatar should render at 76px');
  assert.ok(idleHtml.includes('WaitMate'), 'idle avatar should show WaitMate keycap badge');
  assert.ok(idleHtml.includes('shadow-none!'), 'avatar container and badge should enforce shadow-none!');
  assert.ok(idleHtml.includes('[box-shadow:none]!'), 'avatar container and badge should emit literal box-shadow:none!important');
  assert.ok(idleHtml.includes('border-b-[2.5px]'), 'idle WaitMate badge should have 2.5px bottom bevel');

  const activeHtml = renderToStaticMarkup(React.createElement(CompanionAvatar, { mood: 'active' }));
  assert.ok(activeHtml.includes('width="64"'), 'active avatar should render at 64px to preserve 460px window height');
  assert.ok(!activeHtml.includes('WaitMate'), 'active avatar should hide idle WaitMate badge');
});
