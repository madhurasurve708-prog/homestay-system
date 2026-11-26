import type { Booking, Room } from '../types/hms';

/**
 * Checks whether two date ranges [startA, endA) and [startB, endB) overlap.
 * Same-day turnover (endA === startB) is allowed and does NOT overlap.
 */
export function datesOverlap(
  startA: string,
  endA: string,
  startB: string,
  endB: string
): boolean {
  return startA < endB && endA > startB;
}

export function findOverlappingBooking(
  bookings: Booking[],
  roomNumber: string,
  checkInDate: string,
  checkOutDate: string,
  excludeBookingId?: string
): Booking | undefined {
  return bookings.find((b) => {
    if (b.id === excludeBookingId) return false;
    if (b.roomNumber !== roomNumber) return false;
    if (b.status === 'Cancelled' || b.status === 'Checked-out') return false;
    return datesOverlap(checkInDate, checkOutDate, b.checkInDate, b.checkOutDate);
  });
}

export interface BookingValidationResult {
  valid: boolean;
  error?: string;
  errorKey?: string;
  errorParams?: Record<string, string | number>;
}

export function validateNewBooking(params: {
  guestName: string;
  guestPhone: string;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  rooms: Room[];
  bookings: Booking[];
  excludeBookingId?: string;
}): BookingValidationResult {
  const {
    guestName,
    guestPhone,
    roomNumber,
    checkInDate,
    checkOutDate,
    guestsCount,
    rooms,
    bookings,
    excludeBookingId,
  } = params;

  if (!guestName.trim()) {
    return {
      valid: false,
      error: 'Please enter the guest full name.',
      errorKey: 'validation.nameRequired',
    };
  }

  const digits = guestPhone.replace(/\D/g, '');
  if (digits.length < 10) {
    return {
      valid: false,
      error: 'Please enter a valid 10-digit contact number.',
      errorKey: 'validation.phoneInvalid',
    };
  }

  if (!checkInDate || !checkOutDate) {
    return {
      valid: false,
      error: 'Both check-in and check-out dates are required.',
      errorKey: 'validation.datesRequired',
    };
  }

  if (checkOutDate <= checkInDate) {
    return {
      valid: false,
      error: 'Check-out date must be at least 1 night after check-in date.',
      errorKey: 'validation.checkOutAfterCheckIn',
    };
  }

  const room = rooms.find((r) => r.roomNumber === roomNumber);
  if (!room) {
    return {
      valid: false,
      error: 'Please select a valid room (S1–S5 or B1–B4).',
      errorKey: 'validation.roomNotFound',
    };
  }

  if (room.status === 'Maintenance') {
    return {
      valid: false,
      error: `Room ${roomNumber} is currently marked under Maintenance.`,
      errorKey: 'validation.roomMaintenance',
      errorParams: { room: roomNumber },
    };
  }

  // Exact room capacity rules
  const maxAllowed = room.maxCapacity ?? room.capacity;
  if (guestsCount < 1 || guestsCount > maxAllowed) {
    return {
      valid: false,
      error: `Guest count for Room ${roomNumber} must be between 1 and ${maxAllowed}.`,
      errorKey: 'validation.capacityExceeded',
      errorParams: { room: roomNumber, max: maxAllowed },
    };
  }

  const overlap = findOverlappingBooking(
    bookings,
    roomNumber,
    checkInDate,
    checkOutDate,
    excludeBookingId
  );

  if (overlap) {
    return {
      valid: false,
      error: `Room ${roomNumber} already has a booking (${overlap.bookingCode}: ${overlap.guest.fullName}) overlapping from ${overlap.checkInDate} to ${overlap.checkOutDate}.`,
      errorKey: 'validation.roomOccupiedOverlap',
      errorParams: { room: roomNumber },
    };
  }

  return { valid: true };
}
