export type VillaBooking = {
  from: Date;
  to: Date;
  middayCheckout?: boolean;
};

/**
 * Occupancy used by the availability calendar on the pricelist page.
 * Check-in is `from`, checkout is `to`. With middayCheckout the checkout
 * morning is free for a new arrival.
 */
export const bookings: VillaBooking[] = [
  {
    from: new Date("04-12-2025"),
    to: new Date("04-19-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("04-23-2025"),
    to: new Date("05-04-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("05-07-2025"),
    to: new Date("05-12-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("05-16-2025"),
    to: new Date("07-02-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("07-04-2025"),
    to: new Date("08-15-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("08-22-2025"),
    to: new Date("09-19-2025"),
    middayCheckout: true,
  },
  {
    from: new Date("09-21-2025"),
    to: new Date("09-28-2025"),
    middayCheckout: true,
  },
];
