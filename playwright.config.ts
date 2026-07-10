import { defineConfig, devices } from '@playwright/test';
import * as dotenv from 'dotenv';
import path from 'path';

dotenv.config({ quiet: true });

const isCI = !!process.env.CI;
const AUTH_FILE = path.join(__dirname, 'playwright/.auth/admin.json');

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  // Capped below Playwright's default (CPU-count based) since this targets
  // a small, shared, public demo instance that resets its data every 10
  // minutes - a starting point, not a tuned number.
  workers: 3,
  globalSetup: require.resolve('./global-setup'),

  // list: live console feedback. html: browsable evidence (screenshots,
  // traces). junit: a standard, cross-tool format a CI step can parse into
  // a job summary without needing to open the HTML report.
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['junit', { outputFile: 'test-results/junit-results.xml' }],
  ],

  use: {
    baseURL: process.env.BASE_URL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      // Single browser only for this sample - deliberately consistent with
      // Task2_Scenarios.pdf, which flags cross-browser scope as a question
      // to confirm with the team rather than something to assume here.
      // Starts already authenticated via the token captured in
      // global-setup.ts, so most tests never touch the login screen at all.
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        storageState: AUTH_FILE,
      },
    },
  ],
});
