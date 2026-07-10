/**
 * Generates booking dates that are unique to each test run.
 *
 * The demo environment resets its data every 10 minutes rather than per
 * request, so fixed literal dates on a repeatable run risk colliding with a
 * booking created by an earlier run (a genuine 409 double-booking conflict,
 * not the date-validation behaviour actually being tested). Deriving each
 * scenario's dates from the current timestamp avoids that.
 */

/** A small, changing offset (in days) derived from the current time. */
function runOffset(): number {
  return Math.floor(Date.now() / 1000) % 1000;
}

function toISODate(date: Date): string {
  return date.toISOString().split('T')[0];
}

/** checkout before checkin - same invalid shape, different dates each run. */
export function checkoutBeforeCheckin(): { checkin: string; checkout: string } {
  const offset = runOffset();
  const checkin = new Date();
  checkin.setDate(checkin.getDate() + 100 + offset);
  const checkout = new Date();
  checkout.setDate(checkout.getDate() + 100 + offset - 4);
  return { checkin: toISODate(checkin), checkout: toISODate(checkout) };
}

/** Both dates in the past - varies which past dates, always well before today. */
export function bothDatesInPast(): { checkin: string; checkout: string } {
  const offset = runOffset();
  const checkin = new Date();
  checkin.setDate(checkin.getDate() - 2000 - offset);
  const checkout = new Date(checkin);
  checkout.setDate(checkout.getDate() + 1);
  return { checkin: toISODate(checkin), checkout: toISODate(checkout) };
}

/** Same date for check-in and check-out - a different date each run. */
export function sameDayCheckInCheckOut(): { checkin: string; checkout: string } {
  const offset = runOffset();
  const date = new Date();
  date.setDate(date.getDate() + 200 + offset);
  const iso = toISODate(date);
  return { checkin: iso, checkout: iso };
}

/**
 * A malformed (implausible) year - varies which nonsensical year is used,
 * keeping the same "clearly not a real year" shape the defect is about.
 */
export function malformedYear(): { checkin: string; checkout: string } {
  const year = String(100 + (runOffset() % 900)).padStart(4, '0');
  return { checkin: `${year}-08-08`, checkout: `${year}-08-09` };
}
