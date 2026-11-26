import { createInitialHmsState } from '../data/mockData';
import type { HmsState } from '../types/hms';

// Versioned storage key to ensure clean transition to the 9-room inventory
const STORAGE_KEY = 'sunshine_homestay_malvan_hms_v2';

export function loadHmsState(): HmsState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createInitialHmsState();
    }
    const parsed = JSON.parse(raw) as Partial<HmsState>;
    const fallback = createInitialHmsState();

    // Verify rooms integrity (must be the 9 rooms)
    const validRooms = Array.isArray(parsed.rooms) &&
      parsed.rooms.length === 9 &&
      parsed.rooms.some((r) => r.roomNumber === 'S1') &&
      parsed.rooms.some((r) => r.roomNumber === 'B1');

    // Verify food menu integrity (must be the 22 actual items)
    const validFood = Array.isArray(parsed.foodMenu) && parsed.foodMenu.length === 22;

    const sanitizedBookings = Array.isArray(parsed.bookings)
      ? parsed.bookings.filter((b) => b && b.guest && b.guest.fullName && b.guest.fullName.trim().length >= 2)
      : [];

    const sanitizedBills = Array.isArray(parsed.bills)
      ? parsed.bills.filter((bl) => bl && bl.guestName && bl.guestName.trim().length >= 2)
      : [];

    return {
      rooms: validRooms ? parsed.rooms! : fallback.rooms,
      bookings: sanitizedBookings,
      bills: sanitizedBills,
      foodMenu: validFood ? parsed.foodMenu! : fallback.foodMenu,
      settings: parsed.settings ? { ...fallback.settings, ...parsed.settings } : fallback.settings,
      customPhotoOverrides: parsed.customPhotoOverrides ?? {},
    };
  } catch {
    return createInitialHmsState();
  }
}

export function saveHmsState(state: HmsState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function resetHmsState(): HmsState {
  const fresh = createInitialHmsState();
  saveHmsState(fresh);
  return fresh;
}
