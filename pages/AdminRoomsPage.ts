import { Page, Locator, expect } from '@playwright/test';

/**
 * Page Object for the post-login Rooms management page (/admin/rooms).
 *
 * Confirmed (9 July 2026): visiting /admin/rooms directly while logged out
 * redirects to /admin (the login page), so the room listing rendering here
 * is a genuine, verified signal of a successful login - not an assumption.
 *
 * DOM reference (captured 9 July 2026):
 *   <div data-testid="roomlisting" data-type="room" id="room1" ...>
 *   <button id="createRoom" type="submit">Create</button>
 */
export class AdminRoomsPage {
  readonly page: Page;
  readonly roomListings: Locator;
  readonly createRoomButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.roomListings = page.getByTestId('roomlisting');
    this.createRoomButton = page.getByRole('button', { name: 'Create' });
  }

  async expectLoadedSuccessfully(): Promise<void> {
    await expect(this.page).toHaveURL(/\/admin\/rooms$/);
    await expect(this.createRoomButton).toBeVisible();
    await expect(this.roomListings.first()).toBeVisible();
  }
}
