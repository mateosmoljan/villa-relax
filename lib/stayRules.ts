import { handleBookings } from "@/components/AvailabilityCalendar/components/Calendar/Utils";
import { bookings, type VillaBooking } from "@/lib/bookings";

/** Minimum nights stated on the price calendar (every season is stay: 3). */
export const MIN_NIGHTS = 3;

/**
 * Maximum guests stated on the site: "Maximum of 16 people" /
 * "Maksimalno 16 osoba", "up to 16 guests", and schema occupancy maxValue 16.
 */
export const MAX_GUESTS = 16;

export type StayIssue = "min_stay" | "unavailable";

export function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function nightCount(arrival: Date, departure: Date): number {
  const ms = startOfDay(departure).getTime() - startOfDay(arrival).getTime();
  return Math.round(ms / 86_400_000);
}

export function parseFormDate(value: string): Date | null {
  const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value.trim());
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function dayKey(date: Date): string {
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
}

function parseBookedKey(value: string): Date {
  const [month, day, year] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function isStrictlyInsideBooking(day: Date, booking: VillaBooking): boolean {
  const from = startOfDay(booking.from);
  const to = startOfDay(booking.to);
  const current = startOfDay(day);
  return current > from && current < to;
}

/**
 * Days the availability calendar paints as fully booked.
 * Uses handleBookings, then keeps the same exceptions as the calendar CSS:
 * check-in and midday checkout are changeover days, not solid booked days,
 * unless that date also sits inside another stay.
 */
export function fullyBookedDayKeys(source: VillaBooking[] = bookings): Set<string> {
  const years = new Set<number>();
  source.forEach((booking) => {
    years.add(booking.from.getFullYear());
    years.add(booking.to.getFullYear());
  });

  const blocked = new Set<string>();

  years.forEach((year) => {
    const { bookedDays, halfDays } = handleBookings({ bookings: source, year });
    const half = new Set(halfDays);
    const checkIns = new Set(
      source.map((booking) => {
        const from = booking.from;
        return `${from.getMonth() + 1}-${from.getDate()}-${from.getFullYear()}`;
      })
    );

    bookedDays.forEach((key) => {
      const day = parseBookedKey(key);
      const insideAnotherStay = source.some((booking) =>
        isStrictlyInsideBooking(day, booking)
      );
      const changeover =
        (checkIns.has(key) || half.has(key)) && !insideAnotherStay;
      if (changeover) return;
      blocked.add(dayKey(day));
    });
  });

  return blocked;
}

export function isFullyBookedDay(
  date: Date,
  blocked: Set<string> = fullyBookedDayKeys()
): boolean {
  return blocked.has(dayKey(startOfDay(date)));
}

/** Nights [arrival, departure) overlap a booking's nights [from, to). */
export function stayCrossesBookedNights(
  arrival: Date,
  departure: Date,
  source: VillaBooking[] = bookings
): boolean {
  const start = startOfDay(arrival);
  const end = startOfDay(departure);
  if (end <= start) return false;

  return source.some((booking) => {
    const from = startOfDay(booking.from);
    const to = startOfDay(booking.to);
    return start < to && end > from;
  });
}

export function getStayIssues(
  arrival: Date | null,
  departure: Date | null
): StayIssue[] {
  const issues: StayIssue[] = [];
  const nights = arrival && departure ? nightCount(arrival, departure) : -1;

  if (!arrival || !departure || nights < MIN_NIGHTS) {
    issues.push("min_stay");
  }

  if (arrival && departure && nights > 0 && stayCrossesBookedNights(arrival, departure)) {
    issues.push("unavailable");
  }

  return issues;
}

export function exceedsGuestCapacity(adults: number, children: number): boolean {
  if (!Number.isFinite(adults) || !Number.isFinite(children)) return false;
  return adults + children > MAX_GUESTS;
}

export function isBeforeMinimumDeparture(date: Date, arrival: Date): boolean {
  const earliest = startOfDay(arrival);
  earliest.setDate(earliest.getDate() + MIN_NIGHTS);
  return startOfDay(date) < earliest;
}
