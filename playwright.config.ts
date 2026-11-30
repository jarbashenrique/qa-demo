import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  reporter: [['list'], ['json', { outputFile: 'results/last.json' }]],
  use: { channel: process.env.PW_CHANNEL ?? 'msedge', baseURL: 'https://www.saucedemo.com', trace: 'retain-on-failure' },
});
