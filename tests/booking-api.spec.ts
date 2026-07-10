import { test, expect } from '@playwright/test';
import {
  checkoutBeforeCheckin,
  bothDatesInPast,
  sameDayCheckInCheckOut,
  malformedYear,
} from '../utils/testDates';

/**
 * User Story 1 - booking creation date validation
 *
 * These tests hit POST /api/booking directly, confirming the cross-endpoint
 * comparison described in Task1_Approach.pdf: unlike GET /api/room, booking
 * creation DOES reject most bad date ranges, just not a malformed year.
 *
 * The `chromium` project already carries an authenticated storage state from
 * global-setup.ts, but POST /api/booking does not itself require auth (only
 * read/update/delete of an existing booking do), so no extra setup is needed here.
 *
 * Dates come from utils/testDates.ts rather than fixed literals, so repeated
 * runs against this shared, slowly-resetting demo environment don't collide
 * with bookings created by earlier runs.
 */

function bookingPayload(checkin: string, checkout: string) {
  return {
    roomid: 1,
    firstname: 'James',
    lastname: 'Dean',
    depositpaid: true,
    bookingdates: { checkin, checkout },
  };
}

test.describe('Booking creation - date validation', () => {
  // Each test generates its own unique dates (see utils/testDates.ts), so
  // there's no shared state between them - they run independently.

  test('rejects a checkout date before the checkin date', async ({ request }) => {
    const { checkin, checkout } = checkoutBeforeCheckin();
    const response = await request.post('/api/booking/', {
      data: bookingPayload(checkin, checkout),
    });
    expect(response.status()).toBe(409); // see Task1_Approach.pdf re: 409 vs 400 observation
  });

  /**
   * Not automated as a hard assertion: this has returned both 409 and 201
   * across repeated runs, including with freshly generated dates, so the
   * expected behaviour isn't actually confirmed (see Task1_Approach.pdf).
   * Left as fixme rather than guessing, consistent with the principle in
   * Task1/Task2: don't automate a fixed assertion for unconfirmed behaviour.
   */
  test.fixme('rejects a booking with both dates in the past', async ({ request }) => {
    const { checkin, checkout } = bothDatesInPast();
    const response = await request.post('/api/booking/', {
      data: bookingPayload(checkin, checkout),
    });
    expect(response.status()).toBe(409);
  });

  test('rejects a booking with the same check-in and check-out date', async ({ request }) => {
    const { checkin, checkout } = sameDayCheckInCheckOut();
    const response = await request.post('/api/booking/', {
      data: bookingPayload(checkin, checkout),
    });
    expect(response.status()).toBe(409);
  });

  /**
   * Confirmed defect: this check only compares date order, not whether the year
   * itself is plausible, so a malformed year is accepted and a real booking is
   * created (201). This test documents the current behaviour; once a sensible
   * year range check is added, it should be updated to expect a rejection instead.
   */
  test('currently accepts a malformed year instead of rejecting it (known defect)', async ({
    request,
  }) => {
    const { checkin, checkout } = malformedYear();
    const response = await request.post('/api/booking/', {
      data: bookingPayload(checkin, checkout),
    });
    expect(response.status()).toBe(201);
  });
});

test.describe('Authorisation enforcement - User Story 3', () => {
  test('a request with an invalid token is rejected', async ({ request }) => {
    const response = await request.get('/api/booking/1', {
      headers: { Cookie: 'token=invalid-token-value' },
    });
    expect(response.status()).toBe(403);
  });
});
