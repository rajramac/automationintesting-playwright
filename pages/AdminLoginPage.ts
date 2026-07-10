import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the Restful-Booker-Platform admin login page.
 *
 * Locators follow Playwright's recommended priority: label-based first,
 * since the form has real <label for="..."> elements (unlike SauceDemo,
 * where no labels exist), then role-based for the submit button, which
 * exposes an implicit "button" role with "Login" as its accessible name.
 * Verified directly against the live DOM (see comments below), not guessed.
 *
 * DOM reference (captured 9 July 2026):
 *   <input id="username" placeholder="Enter username" type="text">
 *   <input id="password" placeholder="Password" type="password">
 *   <button type="submit" id="doLogin">Login</button>
 *   <div class="alert alert-danger" role="alert">Invalid credentials</div>
 *
 * NOTE: the error alert is NOT selected with a plain getByRole('alert').
 * This Next.js app also renders its own route-announcer element with
 * role="alert" (id="__next-route-announcer__") for accessibility purposes,
 * on every page, so an unscoped role query matches two elements and fails
 * in strict mode. Confirmed by running against the live site (10 July
 * 2026), not assumed - see the class-scoped locator below instead.
 */
export class AdminLoginPage {
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorAlert: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.getByLabel('Username');
    this.passwordInput = page.getByLabel('Password');
    this.loginButton = page.getByRole('button', { name: 'Login' });
    this.errorAlert = page.locator('.alert-danger[role="alert"]');
  }

  async goto(): Promise<void> {
    await this.page.goto('/admin');
    await expect(this.loginButton).toBeVisible();
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }

  async expectErrorMessage(expectedMessage: string): Promise<void> {
    await expect(this.errorAlert).toBeVisible();
    await expect(this.errorAlert).toContainText(expectedMessage);
  }

  async expectOnLoginPage(): Promise<void> {
    await expect(this.loginButton).toBeVisible();
  }
}
