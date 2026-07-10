import { test, expect } from '../fixtures/pageFixtures';
import { RoomsResponse } from '../types/api';

/**
 * User Story 1 & 2 - Availability Checker
 *
 * The UI test below uses HomePage (see pages/HomePage.ts) with locators
 * verified against the live DOM. The remaining tests hit GET /api/room
 * directly - it does not require authorisation, so these don't rely on the
 * stored auth state at all, matching the "push logic-heavy checks to API
 * level" approach described in Task2_Scenarios.pdf.
 */

test.describe('Availability Checker - happy path', () => {
  test('the Availability Checker is visible and searching returns rooms', async ({ homePage }) => {
    await homePage.goto();
    // Check-in/check-out default to today/tomorrow - not overridden here, so
    // this exercises the default happy path rather than driving the
    // react-datepicker widget, which is complex to interact with reliably
    // (see the accessibility note in HomePage.ts re: the broken label
    // association, which also makes typing a specific date less trivial
    // than a simple .fill()).
    await homePage.checkAvailability();
    await homePage.expectRoomsDisplayed();
  });

  test('a valid date range returns a filtered list of available rooms', async ({ request }) => {
    const response = await request.get('/api/room', {
      params: { checkin: '2026-09-01', checkout: '2026-09-02' },
    });

    expect(response.status()).toBe(200);
    const body = (await response.json()) as RoomsResponse;
    expect(Array.isArray(body.rooms)).toBeTruthy();
  });
});

test.describe('Availability Checker - date validation (known defects, see Task1/Task2 PDFs)', () => {
  /**
   * Confirmed defect: GET /api/room only applies its date filter when both dates
   * are well-formed and logical. For invalid ranges it silently falls back to
   * returning every room instead of an error.
   *
   * These tests currently assert the DEFECTIVE behaviour on purpose, so the suite
   * has a red flag the moment the defect is fixed - at that point each test below
   * should be updated to assert a proper rejection (400) instead, not deleted.
   */

  test('checkout before checkin currently bypasses the filter instead of being rejected', async ({
    request,
  }) => {
    const response = await request.get('/api/room', {
      params: { checkin: '2026-09-05', checkout: '2026-09-01' },
    });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as RoomsResponse;
    expect(body.rooms.length).toBeGreaterThan(0); // documents the bypass, see Task1_Approach.pdf
  });

  test('a past date range currently bypasses the filter instead of being rejected', async ({
    request,
  }) => {
    const response = await request.get('/api/room', {
      params: { checkin: '2020-01-01', checkout: '2020-01-02' },
    });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as RoomsResponse;
    expect(body.rooms.length).toBeGreaterThan(0);
  });

  test('a malformed year currently bypasses the filter instead of being rejected', async ({
    request,
  }) => {
    const response = await request.get('/api/room', {
      params: { checkin: '0205-07-07', checkout: '0205-07-08' },
    });
    expect(response.status()).toBe(200);
    const body = (await response.json()) as RoomsResponse;
    expect(body.rooms.length).toBeGreaterThan(0);
  });
});
