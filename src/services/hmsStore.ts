import { createInitialHmsState } from '../data/mockData';
import type { HmsState } from '../types/hms';

export const HMS_STORAGE_KEY = 'sunshine_homestay_malvan_frontend_v3';

export function loadHmsState(): HmsState {
  try {
    const raw = localStorage.getItem(HMS_STORAGE_KEY);
    if (!raw) {
      return createInitialHmsState();
    }
    const parsed = JSON.parse(raw) as Partial<HmsState>;
    const fallback = createInitialHmsState();

    const validRooms =
      Array.isArray(parsed.rooms) &&
      parsed.rooms.length === 9 &&
      parsed.rooms.some((r) => r.roomNumber === 'S1') &&
      parsed.rooms.some((r) => r.roomNumber === 'B1');

    const validFood = Array.isArray(parsed.foodMenu) && parsed.foodMenu.length >= 22;

    return {
      rooms: validRooms ? parsed.rooms! : fallback.rooms,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : fallback.bookings,
      bills: Array.isArray(parsed.bills) ? parsed.bills : fallback.bills,
      payments: Array.isArray(parsed.payments) ? parsed.payments : fallback.payments,
      checkoutHistory: Array.isArray(parsed.checkoutHistory)
        ? parsed.checkoutHistory
        : fallback.checkoutHistory,
      foodMenu: validFood ? parsed.foodMenu! : fallback.foodMenu,
      foodOrders: Array.isArray(parsed.foodOrders) ? parsed.foodOrders : fallback.foodOrders,
      otaIntegrations: Array.isArray(parsed.otaIntegrations)
        ? parsed.otaIntegrations
        : fallback.otaIntegrations,
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : fallback.notifications,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : fallback.auditLogs,
      whatsappMessages: Array.isArray(parsed.whatsappMessages)
        ? parsed.whatsappMessages
        : fallback.whatsappMessages,
      staffAccounts: Array.isArray(parsed.staffAccounts)
        ? parsed.staffAccounts
        : fallback.staffAccounts,
      enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : fallback.enquiries,
      settings: parsed.settings
        ? { ...fallback.settings, ...parsed.settings }
        : fallback.settings,
      customPhotoOverrides: parsed.customPhotoOverrides ?? {},
    };
  } catch {
    return createInitialHmsState();
  }
}

export function saveHmsState(state: HmsState): void {
  try {
    localStorage.setItem(HMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in demo mode
  }
}

export function resetHmsState(): HmsState {
  const fresh = createInitialHmsState();
  saveHmsState(fresh);
  return fresh;
}
