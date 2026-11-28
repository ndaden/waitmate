import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

function getPngDimensions(filePath) {
  const out = execSync(`sips -g pixelWidth -g pixelHeight "${filePath}"`, { encoding: 'utf8' });
  const w = Number(out.match(/pixelWidth:\s*(\d+)/)?.[1]);
  const h = Number(out.match(/pixelHeight:\s*(\d+)/)?.[1]);
  return { w, h };
}

test('App master icon and macOS tray template icons match spec dimensions and template config', () => {
  assert.ok(fs.existsSync('scripts/generate-icons.swift'), 'scripts/generate-icons.swift must exist');

  const master = getPngDimensions('assets/icon.png');
  assert.deepEqual(master, { w: 1024, h: 1024 }, 'assets/icon.png must be 1024x1024');

  const tray2x = getPngDimensions('src-tauri/icons/tray-icon.png');
  assert.deepEqual(tray2x, { w: 44, h: 44 }, 'tray-icon.png (@2x) must be 44x44');

  const tray1x = getPngDimensions('src-tauri/icons/tray-icon@1x.png');
  assert.deepEqual(tray1x, { w: 22, h: 22 }, 'tray-icon@1x.png must be 22x22');

  const libRs = fs.readFileSync('src-tauri/src/lib.rs', 'utf8');
  assert.ok(
    libRs.includes('tray_builder = tray_builder.icon_as_template(true);'),
    'lib.rs must enable icon_as_template(true) on macOS'
  );
});
