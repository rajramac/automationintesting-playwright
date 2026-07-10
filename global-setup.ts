import { request, FullConfig } from '@playwright/test';
import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { AuthLoginResponse } from './types/api';

// Loaded directly here (not just in playwright.config.ts) since global-setup
// runs as its own entry point before the rest of the config is evaluated.
dotenv.config({ quiet: true });

/**
 * Runs once before the whole suite.
 *
 * Rather than logging in through the UI in every test that needs to be authenticated,
 * this calls the real login endpoint (POST /api/auth/login) directly, once, and saves
 * the resulting token as a Playwright storageState file. Any test/project configured
 * with `storageState: AUTH_FILE` then starts already logged in, with no UI login step.
 *
 * The one exception is tests/login.spec.ts, which deliberately overrides storageState
 * to an empty/logged-out state, since its whole purpose is to test the login journey
 * itself end to end - see the comment at the top of that file.
 */
const AUTH_FILE = path.join(__dirname, 'playwright/.auth/admin.json');

export default async function globalSetup(config: FullConfig) {
  const baseURL = config.projects[0].use.baseURL as string;
  const requestContext = await request.newContext({ baseURL });

  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    throw new Error(
      'ADMIN_USERNAME and ADMIN_PASSWORD must be set (see .env.example) - global setup ' +
        'has no hardcoded fallback, so a missing value fails loudly rather than silently ' +
        'running against an unintended default.',
    );
  }

  const response = await requestContext.post('/api/auth/login', {
    data: { username, password },
  });

  if (!response.ok()) {
    throw new Error(
      `Global setup could not log in via POST /api/auth/login (status ${response.status()}). ` +
        `Note: this environment resets its data, including tokens, every 10 minutes.`,
    );
  }

  const { token } = (await response.json()) as AuthLoginResponse;

  // The platform expects the token in a `token` cookie for authenticated requests
  // (confirmed against the collection and by manual testing in Postman), so it's
  // written here as a cookie rather than local storage.
  const storageState = {
    cookies: [
      {
        name: 'token',
        value: token,
        domain: new URL(baseURL).hostname,
        path: '/',
        expires: -1,
        httpOnly: false,
        secure: true,
        sameSite: 'Lax' as const,
      },
    ],
    origins: [],
  };

  fs.mkdirSync(path.dirname(AUTH_FILE), { recursive: true });
  fs.writeFileSync(AUTH_FILE, JSON.stringify(storageState, null, 2));

  await requestContext.dispose();
}

export { AUTH_FILE };
