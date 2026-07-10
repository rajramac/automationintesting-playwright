import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  js.configs.recommended,
  ...tseslint.configs.recommendedTypeChecked,
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
    rules: {
      ...playwright.configs['flat/recommended'].rules,
      // AdminLoginPage/AdminRoomsPage methods wrap real expect() calls
      // behind names like expectErrorMessage/expectLoadedSuccessfully, so
      // the rule's default check (only inline expect() in the test body)
      // would otherwise false-positive on every test in this suite.
      'playwright/expect-expect': ['warn', { assertFunctionPatterns: ['^expect[A-Z]'] }],
    },
  },
  {
    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['eslint.config.mjs'],
        },
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // Missing awaits on Playwright actions/assertions are a common cause of
      // flaky tests - the action fires but the test moves on before it
      // resolves. tsc --noEmit alone does not catch this.
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
    },
  },
  {
    ignores: ['node_modules/', 'playwright-report/', 'test-results/'],
  },
  eslintConfigPrettier,
);
