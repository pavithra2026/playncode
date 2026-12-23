import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright configuration for the PlayNCode website test suite.
 *
 * - Builds the production site (website/dist) and serves it with `vite preview` on port 4173.
 *   Port 5173 is left alone for the developer's own `npm run dev` server.
 * - Set WEBSITE_BASE_URL to test an already running / deployed copy instead; the web server
 *   is then not started.
 */
const PORT = 4173
const baseURL = process.env.WEBSITE_BASE_URL ?? `http://localhost:${PORT}`
const useOwnServer = !process.env.WEBSITE_BASE_URL

export default defineConfig({
  testDir: './tests',
  outputDir: './reports/test-results',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  timeout: 45_000,
  expect: { timeout: 7_000 },
  reporter: [
    ['list'],
    ['html', { outputFolder: './reports/html', open: 'never' }],
    ['junit', { outputFile: './reports/junit.xml' }],
    ['json', { outputFile: './reports/results.json' }],
  ],
  use: {
    baseURL,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
    { name: 'tablet', use: { ...devices['iPad (gen 7)'] } },
  ],
  webServer: useOwnServer
    ? {
        command: `npm --prefix ../../website run build && npm --prefix ../../website run preview -- --port ${PORT} --strictPort`,
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
        stdout: 'ignore',
        stderr: 'pipe',
      }
    : undefined,
})
