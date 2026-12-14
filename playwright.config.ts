import { defineConfig, devices } from '@playwright/test'

const PORT = 4173
// SITE_URL lets the same suite check another deployment, e.g. https://tierraautomation.in/santa/
const BASE = process.env.SITE_URL || `http://localhost:${PORT}/-talk-with-santa-website/`
const gl: string[] = []

export default defineConfig({
  testDir: './tests',
  timeout: 60_000,
  fullyParallel: true,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: { baseURL: BASE, launchOptions: { args: gl } },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet', use: { ...devices['Desktop Chrome'], viewport: { width: 820, height: 1180 }, hasTouch: true } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: process.env.SITE_URL ? undefined : {
    command: `npx vite preview --port ${PORT} --strictPort`,
    url: BASE,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
