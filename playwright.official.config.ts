import { defineConfig, devices } from '@playwright/test'
// Checks the Santa page + promo widget as deployed inside tierra-automation-site.
export default defineConfig({
  testDir: './tests-official',
  timeout: 60_000,
  retries: 1,
  reporter: 'list',
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
})
