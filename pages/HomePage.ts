import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the B&B Demo homepage - the Availability Checker (User
 * Stories 1 & 2) and the room results/booking entry points.
 *
 * ACCESSIBILITY DEFECT FOUND while building this: the "Check In" and
 * "Check Out" <label> elements use for="checkin" / for="checkout", but the
 * actual react-datepicker <input> underneath has no matching id (or any id
 * at all) - so the label is not programmatically associated with its
 * control. This means getByLabel() cannot be used reliably here, and a
 * screen reader user would not hear the field's purpose announced when
 * focusing it. Locators below are scoped by column/section instead, which
 * works for automation but does not fix the underlying accessibility gap -
 * see the note added to Task2_Scenarios.pdf's non-functional testing scope.
 */
export class HomePage {
  readonly page: Page;
  readonly checkInColumn: Locator;
  readonly checkOutColumn: Locator;
  readonly checkAvailabilityButton: Locator;
  readonly bookNowLinks: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkInColumn = page.locator('.col-md-6', { hasText: 'Check In' });
    this.checkOutColumn = page.locator('.col-md-6', { hasText: 'Check Out' });
    this.checkAvailabilityButton = page.getByRole('button', { name: 'Check Availability' });
    this.bookNowLinks = page.getByRole('link', { name: 'Book now' });
  }

  get checkInInput(): Locator {
    return this.checkInColumn.locator('input');
  }

  get checkOutInput(): Locator {
    return this.checkOutColumn.locator('input');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
    await expect(this.checkAvailabilityButton).toBeVisible();
  }

  async checkAvailability(): Promise<void> {
    await this.checkAvailabilityButton.click();
  }

  async expectRoomsDisplayed(): Promise<void> {
    await expect(this.bookNowLinks.first()).toBeVisible();
  }
}
