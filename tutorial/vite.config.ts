/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import type { Plugin } from 'vite';
import info from '../config/info.json' with { type: 'json' };
import { buildKeyboard } from './src/keyboard/keyboard.ts';

/** Stops the build at a keymap that cannot be read, instead of giving an empty page. */
function checkKeymap(): Plugin {
  return {
    name: 'check-keymap',
    apply: 'build',
    buildStart() {
      const keymap = readFileSync(new URL('../config/adv360.keymap', import.meta.url), 'utf8');
      buildKeyboard(keymap, info.layouts.LAYOUT.layout);
    },
  };
}

export default defineConfig({
  plugins: [react(), checkKeymap()],
  server: {
    // The key data is read from the firmware's own files, beside this project.
    fs: { allow: ['.', '../config'] },
  },
  preview: {
    // Progress is stored per address: a port that moved by itself would look like lost progress.
    port: 3600,
    strictPort: true,
  },
  test: {
    include: ['src/**/*.test.ts'],
  },
});
