import { createInitialHmsState } from '../data/mockData';
import type { HmsState } from '../types/hms';

export const HMS_STORAGE_KEY = 'sunshine_homestay_malvan_frontend_v3';
export const HMS_BACKUP_KEY = 'sunshine_homestay_malvan_backup_v3';

const DEMO_NOTIFICATION_IDS = new Set(['ntf-1', 'ntf-2', 'ntf-3']);
const DEMO_AUDIT_IDS = new Set(['aud-1', 'aud-2']);

function isDemoId(id: string | undefined): boolean {
  return Boolean(id && id.includes('-demo-'));
}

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

    const rawBookings = Array.isArray(parsed.bookings) ? parsed.bookings : fallback.bookings;
    const rawBills = Array.isArray(parsed.bills) ? parsed.bills : fallback.bills;
    const rawPayments = Array.isArray(parsed.payments) ? parsed.payments : fallback.payments;
    const rawCheckoutHistory = Array.isArray(parsed.checkoutHistory)
      ? parsed.checkoutHistory
      : fallback.checkoutHistory;
    const rawFoodOrders = Array.isArray(parsed.foodOrders) ? parsed.foodOrders : fallback.foodOrders;
    const rawNotifications = Array.isArray(parsed.notifications)
      ? parsed.notifications
      : fallback.notifications;
    const rawAuditLogs = Array.isArray(parsed.auditLogs) ? parsed.auditLogs : fallback.auditLogs;
    const rawWhatsapp = Array.isArray(parsed.whatsappMessages)
      ? parsed.whatsappMessages
      : fallback.whatsappMessages;
    const rawEnquiries = Array.isArray(parsed.enquiries) ? parsed.enquiries : fallback.enquiries;

    const hasDemoRecords =
      rawBookings.some((b) => isDemoId(b.id)) ||
      rawBills.some((b) => isDemoId(b.id)) ||
      rawPayments.some((p) => isDemoId(p.id)) ||
      rawCheckoutHistory.some((c) => isDemoId(c.id)) ||
      rawFoodOrders.some((o) => isDemoId(o.id)) ||
      rawWhatsapp.some((w) => isDemoId(w.id)) ||
      rawEnquiries.some((e) => isDemoId(e.id)) ||
      rawNotifications.some((n) => DEMO_NOTIFICATION_IDS.has(n.id)) ||
      rawAuditLogs.some((a) => DEMO_AUDIT_IDS.has(a.id));

    if (hasDemoRecords && !localStorage.getItem(HMS_BACKUP_KEY)) {
      localStorage.setItem(HMS_BACKUP_KEY, raw);
    }

    const bookings = rawBookings.filter((b) => !isDemoId(b.id));
    const bills = rawBills.filter((b) => !isDemoId(b.id));
    const payments = rawPayments.filter((p) => !isDemoId(p.id));
    const checkoutHistory = rawCheckoutHistory.filter((c) => !isDemoId(c.id));
    const foodOrders = rawFoodOrders.filter((o) => !isDemoId(o.id));
    const notifications = rawNotifications.filter(
      (n) => !DEMO_NOTIFICATION_IDS.has(n.id) && !isDemoId(n.relatedId)
    );
    const auditLogs = rawAuditLogs.filter(
      (a) => !DEMO_AUDIT_IDS.has(a.id) && !isDemoId(a.entityId)
    );
    const whatsappMessages = rawWhatsapp.filter((w) => !isDemoId(w.id));
    const enquiries = rawEnquiries.filter((e) => !isDemoId(e.id));

    const baseRooms = validRooms ? parsed.rooms! : fallback.rooms;
    const rooms = hasDemoRecords
      ? baseRooms.map((r) => {
          const hasActiveRealBooking = bookings.some(
            (b) =>
              b.roomNumber === r.roomNumber &&
              ['Checked-in', 'Confirmed', 'Pending', 'Accepted'].includes(b.status)
          );
          if (!hasActiveRealBooking && (r.status === 'Occupied' || r.status === 'Booked')) {
            return { ...r, status: 'Available' as const };
          }
          return r;
        })
      : baseRooms;

    const nextState: HmsState = {
      rooms,
      bookings,
      bills,
      payments,
      checkoutHistory,
      foodMenu: validFood ? parsed.foodMenu! : fallback.foodMenu,
      foodOrders,
      otaIntegrations: Array.isArray(parsed.otaIntegrations)
        ? parsed.otaIntegrations
        : fallback.otaIntegrations,
      notifications,
      auditLogs,
      whatsappMessages,
      staffAccounts: Array.isArray(parsed.staffAccounts)
        ? parsed.staffAccounts
        : fallback.staffAccounts,
      enquiries,
      settings: parsed.settings
        ? { ...fallback.settings, ...parsed.settings }
        : fallback.settings,
      customPhotoOverrides: parsed.customPhotoOverrides ?? {},
    };

    if (hasDemoRecords) {
      saveHmsState(nextState);
    }

    return nextState;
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
