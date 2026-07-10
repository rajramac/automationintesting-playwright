# Automated tests (optional bonus)

Not requested by the technical exercise brief — included alongside `Task1_Approach.pdf`,
`Task2_Scenarios.pdf` and `Task3_CICD_Guide.pdf` to show a working Playwright/TypeScript
implementation of a few of the scenarios described in `Task2_Scenarios.pdf`, rather than only
describing them on paper.

## Tech stack

- **Language:** TypeScript — adds static typing on top of JavaScript, catching errors at compile
  time, while remaining fully compatible with Playwright's test runner.
- **Framework:** Playwright Test
- **Application under test:** [automationintesting.online](https://automationintesting.online) —
  the Restful-Booker-Platform demo application referenced in the exercise brief as the B&B Demo site.

## Project structure

```
.
├── pages/
│   ├── AdminLoginPage.ts      # Page Object for the admin login screen
│   ├── AdminRoomsPage.ts      # Page Object for the post-login rooms view
│   └── HomePage.ts            # Page Object for the Availability Checker
├── fixtures/
│   └── pageFixtures.ts        # Custom fixtures injecting the page objects
├── tests/
│   ├── availability.spec.ts   # User Stories 1 & 2
│   ├── booking-api.spec.ts    # User Stories 1 & 3
│   └── login.spec.ts          # User Story 3 (login journey + timing check)
├── types/
│   └── api.ts                 # Shared response types for the platform's API
├── utils/
│   └── testDates.ts           # Generates unique per-run booking dates
├── global-setup.ts            # Logs in once via the API, reused across tests
├── .github/workflows/
│   └── playwright.yml         # CI pipeline (GitHub Actions)
├── playwright.config.ts
├── tsconfig.json
├── eslint.config.mjs
├── package.json
├── .prettierrc.json
├── .prettierignore
├── .gitignore
└── .env.example
```

## What's covered

- `tests/availability.spec.ts` — the Availability Checker is visible, a valid date range returns a
  filtered room list, and three tests documenting the confirmed date-validation defect in
  `GET /api/room` (see `Task1_Approach.pdf`).

- `tests/booking-api.spec.ts` — booking creation correctly rejects most bad date ranges but accepts
  a malformed year (confirmed defect), plus one authorisation-enforcement check for User Story 3.

- `tests/login.spec.ts` — the one UI-driven login test in the suite (valid and invalid credentials),
  plus a soft 5-second login-timing check (User Story 3, row 3.3 — the one non-functional scenario
  automated here). Every other test reuses a token captured once via the API instead of logging in
  through the UI each time (see `global-setup.ts`).

This is a small, illustrative sample, not the full scenario set from `Task2_Scenarios.pdf`.

## Setup and running the tests

**Prerequisites:** Node.js 18+ and npm.

1. Install dependencies:
   ```bash
   npm install
   npx playwright install --with-deps
   ```
2. Copy `.env.example` to `.env` and fill in real values (required — `BASE_URL` and credentials are
   read directly from the environment, with no hardcoded fallback in the config). For
   `https://automationintesting.online` specifically, the values are `BASE_URL` as shown,
   `ADMIN_USERNAME=admin`, `ADMIN_PASSWORD=password` (the platform's own publicly documented demo
   credentials — see the comment in `.env.example` for where that's from):
   ```bash
   cp .env.example .env
   ```
3. Run the suite:
   ```bash
   npm test
   ```

### Other useful commands

```bash
npm run test:headed     # run with a visible browser window
npm run report           # open the last HTML report
npm run typecheck        # type-check without emitting files
npm run lint             # ESLint (TypeScript + Playwright rules, type-aware)
npm run lint:fix         # ESLint with auto-fix
npm run check            # typecheck + lint + format:check, all together
npm run format            # auto-format all files with Prettier
npm run format:check     # check formatting without writing changes (used in CI)
```

After a run: an HTML report (screenshots, video, trace on failure) is generated in
`playwright-report/`, and a JUnit XML result file is written to `test-results/junit-results.xml`.

## Running in CI

The GitHub Actions workflow (`.github/workflows/playwright.yml`) runs on every push/PR to `main`,
and can also be triggered manually (`workflow_dispatch`). It requires the following repository
variables/secrets under **Settings → Secrets and variables → Actions**:

| Name             | Type     | Value for this environment           |
| ---------------- | -------- | ------------------------------------ |
| `BASE_URL`       | Variable | `https://automationintesting.online` |
| `ADMIN_USERNAME` | Variable | `admin`                              |
| `ADMIN_PASSWORD` | Secret   | `password`                           |

`ADMIN_PASSWORD` is configured as a **secret** rather than a variable, even though this particular
demo environment's credentials are publicly documented, purely to model the pattern correctly for
when this points at a real environment with real credentials.


## Design choices and rationale

- **Page Object Model**: locators and page interactions for the admin UI live in `pages/`
  (`AdminLoginPage`, `AdminRoomsPage`), separate from test intent in `tests/`, injected via custom
  fixtures (`fixtures/pageFixtures.ts`) rather than instantiated per test. Locators were verified
  directly against the live DOM rather than guessed (see comments in each Page Object), following
  Playwright's recommended priority: label-based first (the login form has real `<label for="...">`
  elements), then role-based for buttons and the error alert (`role="alert"`).

- **API-first automation strategy**: scenarios that are about data state (does a room show as
  available, does a booking exist) are tested directly against the API rather than through the UI,
  since API tests are faster, more stable, and don't depend on browser rendering or timing — see
  `Task2_Scenarios.pdf` for the full reasoning.

- **One consolidated auth strategy**: `global-setup.ts` logs in once via `POST /api/auth/login` and
  saves the token as a Playwright `storageState`, reused for both API and UI tests that need to be
  authenticated. `tests/login.spec.ts` is the single deliberate exception, overriding `storageState`
  to a logged-out state, since proving that specific journey works is its whole purpose.

- **Tests documenting known defects, on purpose**: several tests assert today's _actual_ (defective)
  behaviour rather than the _correct_ behaviour, each clearly commented as such. This means the suite
  immediately goes red the moment a fix changes that behaviour — a signal to update the assertion,
  not a false failure — rather than the defect silently slipping back in unnoticed.

- **Typed API responses**: `types/api.ts` defines the response shapes used across tests
  (`RoomsResponse`, `AuthLoginResponse`), so `response.json()` calls are asserted with `as` rather
  than left as implicit `any` — caught by `@typescript-eslint/no-unsafe-assignment` during
  development, not left for someone to find later.

- **Environment configuration**: `BASE_URL` and credentials are read from the environment (`.env`
  locally, repository variables/secrets in CI) with no hardcoded fallback anywhere, so a missing
  value fails loudly rather than silently running against an unintended default.

- **Node.js version**: targets Node 24, the current Active LTS line as of mid-2026 (supported to
  April 2028), not an older pinned version — Node 18 and Node 20 have both already reached end of
  life. `@types/node` is set to `^24.0.0` to match, since its major version tracks the Node.js major
  version it provides type definitions for.

- **Linting beyond type-checking**: `tsc --noEmit` catches type errors but not a missing `await` on a
  Playwright action or assertion — syntactically valid, but a common real cause of test flakiness.
  ESLint with `@typescript-eslint/no-floating-promises` and `await-thenable` closes that gap;
  `eslint-plugin-playwright` adds rules specific to test patterns. Since this suite's assertions live
  inside Page Object methods (e.g. `expectErrorMessage`) rather than as inline `expect()` calls in
  the test body, the default `expect-expect` detection was reconfigured via `assertFunctionPatterns`
  to recognise that convention, rather than disabled outright.

- **Single browser only**: deliberately Chromium-only for this sample, consistent with
  `Task2_Scenarios.pdf`, which treats cross-browser coverage as a question to confirm with the team
  rather than something to assume unscoped.

- **Test data isolation**: `booking-api.spec.ts` generates each scenario's dates from the current
  timestamp (`utils/testDates.ts`) rather than fixed literals, since this demo environment only resets
  every 10 minutes — reused hardcoded dates across runs risked colliding with bookings created moments
  earlier. Worker concurrency is also capped (`workers: 3`, below Playwright's default) given it's a
  small, shared, public instance. One scenario ("both dates in the past") still returns inconsistent
  results even with unique dates, so it's left as `test.fixme` rather than a fixed assertion — the
  expected behaviour genuinely isn't confirmed, and Task1/Task2's own principle is not to automate a
  guess.

- **Error alert locator is class-scoped, not role-scoped**: `AdminLoginPage.errorAlert` uses
  `.alert-danger[role="alert"]` rather than a plain `getByRole('alert')`. This app (built with Next.js)
  renders its own route-announcer element with `role="alert"` on every page for its own accessibility
  purposes, unrelated to the login error message — an unscoped role query matches both and fails
  strict mode. Found by actually running the suite, not anticipated in advance.

- **Reporting**: three reporters (list, HTML, JUnit) — JUnit is a standard format a CI step can parse
  into a summary without opening the HTML report; both HTML and raw JUnit are uploaded as CI
  artifacts for deeper inspection.


## Improvements with more time

- Extend coverage to the remaining scenarios in `Task2_Scenarios.pdf` not yet automated here: the
  overlapping-date-range and zero-rooms-message gaps in User Story 2 (2.2, 2.4), the two User Story 2
  scenarios not attempted at all (2.1, 2.3), the availability-check half of the same-date scenario
  (1.6), and the unbounded stay-length check (1.7).

- Add the accessibility and mobile-viewport checks flagged as out-of-scope in
  `Task2_Scenarios.pdf`'s non-functional testing scope note, once confirmed as in-scope with the team.

- Automate a short results summary to a shared team space (e.g. Confluence), matching the approach
  described in `Task3_CICD_Guide.pdf`.

- Shard the CI run across multiple parallel jobs if the suite grows large enough for wall-clock CI
  time to become a bottleneck — not warranted yet at this size.
