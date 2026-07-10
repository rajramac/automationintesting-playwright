import { test, expect } from '../fixtures/pageFixtures';

/**
 * User Story 3 - admin login
 *
 * This is the ONE spec in the suite that exercises the login screen itself.
 * Every other test that needs to be authenticated uses the token captured
 * once in global-setup.ts instead (see playwright.config.ts), rather than
 * repeating the login journey - this is the deliberate exception, since
 * proving this specific journey works is the whole point of this file.
 *
 * It overrides the project's default storageState with a logged-out state,
 * so it genuinely starts from the login screen rather than skipping it.
 */
test.use({ storageState: { cookies: [], origins: [] } });

// Read once at module scope rather than inline in the test body, so the
// nullish-coalescing fallback doesn't register as a conditional inside the
// test itself (flagged by playwright/no-conditional-in-test).
const ADMIN_USERNAME = process.env.ADMIN_USERNAME ?? '';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? '';

test.describe('Admin login', () => {
  test('valid credentials log in successfully', async ({ adminLoginPage, adminRoomsPage }) => {
    await adminLoginPage.goto();

    await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);

    await adminRoomsPage.expectLoadedSuccessfully();
  });

  test('invalid credentials are rejected with a message', async ({ adminLoginPage }) => {
    await adminLoginPage.goto();

    await adminLoginPage.login('admin', 'wrong-password');

    await adminLoginPage.expectErrorMessage('Invalid credentials');
    await adminLoginPage.expectOnLoginPage();
  });

  // Non-functional (performance), User Story 3 row 3.3. A soft client-side
  // check, not a server response-time measurement - see Task2_Scenarios.pdf.
  test('login completes within roughly 5 seconds', async ({ adminLoginPage, adminRoomsPage }) => {
    await adminLoginPage.goto();

    const start = Date.now();
    await adminLoginPage.login(ADMIN_USERNAME, ADMIN_PASSWORD);
    await adminRoomsPage.expectLoadedSuccessfully();
    const elapsedMs = Date.now() - start;

    expect(elapsedMs).toBeLessThan(5000);
  });
});
