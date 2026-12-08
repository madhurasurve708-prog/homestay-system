import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  HMS_STORAGE_KEY,
  loadHmsState,
  resetHmsState,
  saveHmsState,
} from '../services/hmsStore';
import type {
  Bill,
  Booking,
  BookingSource,
  BookingStatus,
  CheckoutRecord,
  ContactEnquiry,
  FoodMenuItem,
  FoodOrder,
  FoodOrderItem,
  FoodOrderStatus,
  FoodOrderType,
  GuestDetails,
  HmsState,
  PaymentMethod,
  PaymentRecord,
  PropertySettings,
  Room,
  RoomCategory,
  RoomStatus,
  StaffAccount,
  StaffRole,
  WhatsAppMessageRecord,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { validateNewBooking } from '../utils/bookingValidation';
import { diffNights, getTodayISO } from '../utils/dateUtils';
import { useAuth } from './AuthContext';

export interface NewBookingPayload {
  roomNumber: string;
  roomCategory?: RoomCategory;
  guest: GuestDetails;
  checkInDate: string;
  checkOutDate: string;
  guestsCount: number;
  extraGuestsCount?: number;
  source: BookingSource;
  status?: BookingStatus;
  externalReference?: string;
  paymentMethod?: PaymentMethod;
  advancePaid?: number;
  transactionRef?: string;
}

export interface NewFoodOrderPayload {
  customerName: string;
  phone: string;
  meal: 'Breakfast' | 'Lunch' | 'Dinner';
  orderType: FoodOrderType;
  roomNumber?: string;
  tableNumber?: string;
  pickupName?: string;
  paymentMethod: PaymentMethod;
  gpsLocation?: { latitude: number; longitude: number } | null;
  specialInstructions?: string;
  items: FoodOrderItem[];
}

interface HmsContextValue {
  state: HmsState;
  updateRoomStatus: (roomNumber: string, status: RoomStatus) => void;
  updateRoomRate: (roomNumber: string, rate: number) => void;
  updateRoomDetails: (
    roomNumber: string,
    patch: Partial<
      Pick<Room, 'name' | 'category' | 'categoryGroup' | 'roomType' | 'description' | 'sampleRatePerNight' | 'status'>
    >
  ) => void;
  reconfigureRoomCategories: (standardCount: number, deluxeCount: number) => void;
  createBooking: (payload: NewBookingPayload) => { booking: Booking; bill: Bill };
  updateBookingStatus: (
    bookingId: string,
    newStatus: BookingStatus,
    guestPatch?: Partial<GuestDetails>
  ) => void;
  updateBookingDetails: (
    bookingId: string,
    patch: {
      guestsCount?: number;
      externalReference?: string;
      checkInDate?: string;
      checkOutDate?: string;
      guest?: Partial<GuestDetails>;
    }
  ) => void;
  deleteBooking: (bookingId: string) => void;
  simulateOtaImport: (params: {
    platform: 'MakeMyTrip' | 'Goibibo' | 'Booking.com' | 'Agoda';
    externalReference?: string;
    guestName: string;
    guestPhone: string;
    roomCategory: 'Standard' | 'Deluxe';
    checkInDate: string;
    checkOutDate: string;
  }) => Booking;
  simulateOtaSync: (bookingId: string, action: 'confirm' | 'modify' | 'cancel') => string;
  placeFoodOrder: (payload: NewFoodOrderPayload) => FoodOrder;
  updateFoodOrderStatus: (orderId: string, status: FoodOrderStatus) => void;
  toggleFoodAvailability: (itemId: string) => void;
  upsertFoodMenuItem: (item: FoodMenuItem) => void;
  deleteFoodMenuItem: (itemId: string) => void;
  upsertBill: (bill: Bill) => void;
  combineOrderIntoRoomBill: (orderId: string, bookingId: string) => Bill;
  generateRestaurantBill: (orderId: string) => Bill;
  recordPayment: (params: {
    billId: string;
    amount: number;
    method: PaymentMethod;
    transactionRef?: string;
    notes?: string;
  }) => PaymentRecord;
  refundPayment: (paymentId: string) => void;
  completeCheckout: (params: {
    bookingId: string;
    roomNextStatus: 'Available' | 'Maintenance';
  }) => CheckoutRecord;
  sendDemoWhatsApp: (params: {
    recipientPhone: string;
    recipientName?: string;
    templateName?: string;
    messageBody: string;
    category: WhatsAppMessageRecord['category'];
    consentVerified: boolean;
  }) => WhatsAppMessageRecord;
  createDemoStaffAccount: (params: {
    name: string;
    role: 'kitchen' | 'checkout';
    email?: string;
    phone?: string;
  }) => { staff: StaffAccount; temporaryPassword: string };
  resetDemoStaffPassword: (staffId: string) => { username: string; temporaryPassword: string };
  toggleStaffActive: (staffId: string) => void;
  submitContactEnquiry: (params: {
    name: string;
    phone: string;
    email?: string;
    message: string;
  }) => ContactEnquiry;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (role: StaffRole | 'all') => void;
  updateSettings: (patch: Partial<PropertySettings>) => void;
  setPhotoOverride: (photoId: string, dataUrl: string | null) => void;
  resetAllDemoData: () => void;
}

const HmsContext = createContext<HmsContextValue | null>(null);

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(100 + Math.random() * 900)}`;
}

export const HmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HmsState>(() => loadHmsState());
  const { user, registerDemoStaffCredential, updateDemoStaffCredential } = useAuth();

  useEffect(() => {
    saveHmsState(state);
  }, [state]);

  // Keep multiple browser tabs synchronized in real time via storage event
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === HMS_STORAGE_KEY && e.newValue) {
        setState(loadHmsState());
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const actorName = user?.username ?? 'guest';
  const actorRole = user?.role ?? 'public';

  const appendAudit = (
    prev: HmsState,
    action: string,
    entityType: string,
    entityId: string,
    details: string
  ) => [
    {
      id: makeId('aud'),
      actorUsername: actorName,
      actorRole,
      action,
      entityType,
      entityId,
      details,
      createdAt: new Date().toISOString(),
    },
    ...prev.auditLogs.slice(0, 149),
  ];

  const updateRoomStatus = useCallback((roomNumber: string, status: RoomStatus) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) => (r.roomNumber === roomNumber ? { ...r, status } : r)),
    }));
  }, []);

  const updateRoomRate = useCallback((roomNumber: string, rate: number) => {
    setState((prev) => ({
      ...prev,
      rooms: prev.rooms.map((r) =>
        r.roomNumber === roomNumber ? { ...r, sampleRatePerNight: Math.max(0, rate) } : r
      ),
    }));
  }, []);

  const updateRoomDetails = useCallback(
    (
      roomNumber: string,
      patch: Partial<
        Pick<Room, 'name' | 'category' | 'categoryGroup' | 'roomType' | 'description' | 'sampleRatePerNight' | 'status'>
      >
    ) => {
      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => (r.roomNumber === roomNumber ? { ...r, ...patch } : r)),
        auditLogs: appendAudit(
          prev,
          'ROOM_UPDATED',
          'room',
          roomNumber,
          `Updated details for Room #${roomNumber}.`
        ),
      }));
    },
    [actorName, actorRole]
  );

  const reconfigureRoomCategories = useCallback((standardCount: number, deluxeCount: number) => {
    if (standardCount + deluxeCount !== 9 || standardCount < 0 || deluxeCount < 0) {
      throw new Error('Standard and Deluxe room counts must total exactly 9 rooms.');
    }
    setState((prev) => {
      const updatedRooms = prev.rooms.map((room, idx) => {
        const isStandard = idx < standardCount;
        return {
          ...room,
          categoryGroup: (isStandard ? 'Standard' : 'Deluxe') as 'Standard' | 'Deluxe',
          category: (isStandard ? 'Standard Room' : 'Deluxe Room') as RoomCategory,
          roomType: (isStandard
            ? idx < 2
              ? 'Standard Cottage'
              : 'Standard Room'
            : 'Deluxe Sea-Facing') as Room['roomType'],
        };
      });
      return {
        ...prev,
        rooms: updatedRooms,
        settings: {
          ...prev.settings,
          standardRoomCount: standardCount,
          deluxeRoomCount: deluxeCount,
        },
        auditLogs: appendAudit(
          prev,
          'ROOM_ALLOCATION_UPDATED',
          'rooms',
          'all',
          `Configured ${standardCount} Standard and ${deluxeCount} Deluxe rooms.`
        ),
      };
    });
  }, [actorName, actorRole]);

  const createBooking = useCallback(
    (payload: NewBookingPayload) => {
      const check = validateNewBooking({
        guestName: payload.guest.fullName,
        guestPhone: payload.guest.phone,
        roomNumber: payload.roomNumber,
        checkInDate: payload.checkInDate,
        checkOutDate: payload.checkOutDate,
        guestsCount: payload.guestsCount,
        rooms: state.rooms,
        bookings: state.bookings,
      });
      if (!check.valid) {
        throw new Error(check.error || 'Invalid booking details.');
      }

      const room = state.rooms.find((r) => r.roomNumber === payload.roomNumber)!;
      const nights = Math.max(1, diffNights(payload.checkInDate, payload.checkOutDate));
      const extraGuestsCount =
        room.extraGuestAllowed && payload.guestsCount > room.capacity
          ? payload.guestsCount - room.capacity
          : payload.extraGuestsCount ?? 0;
      const rate = room.sampleRatePerNight;
      const subtotal =
        nights * rate + extraGuestsCount * (room.extraGuestRate || 500) * nights;
      const tax = Math.round((subtotal * (state.settings.defaultTaxPercent || 12)) / 100);
      const totalAmount = subtotal + tax;
      const advancePaid = Math.max(0, Number(payload.advancePaid || 0));
      const paymentStatus =
        advancePaid >= totalAmount ? 'Paid' : advancePaid > 0 ? 'Partially Paid' : 'Pending';
      const today = getTodayISO();
      const status: BookingStatus = payload.status || (advancePaid > 0 ? 'Confirmed' : 'Pending');

      const booking: Booking = {
        id: makeId('bkg'),
        bookingCode: `SHS-${Math.floor(2700 + Math.random() * 7200)}`,
        externalReference: payload.externalReference || '',
        roomNumber: room.roomNumber,
        roomCategory: room.category,
        guest: payload.guest,
        checkInDate: payload.checkInDate,
        checkOutDate: payload.checkOutDate,
        guestsCount: payload.guestsCount,
        extraGuestsCount,
        source: payload.source,
        status,
        nightlyRateSnapshot: rate,
        totalAmount,
        advancePaid,
        paymentMethod: payload.paymentMethod || 'Pay at Property',
        paymentStatus,
        otaSyncStatus: ['MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda'].includes(payload.source)
          ? 'not_configured'
          : 'local_only',
        otaSyncMessage: ['MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda'].includes(payload.source)
          ? 'Demo Mode: Partner API credentials required for live two-way sync.'
          : 'Saved in frontend reservation store.',
        createdAt: today,
        checkedInAt: status === 'Checked-in' ? today : null,
      };

      const bill: Bill = {
        id: makeId('bill'),
        invoiceNumber: `INV-${Math.floor(1050 + Math.random() * 8900)}`,
        billType: 'room',
        bookingId: booking.id,
        roomNumber: booking.roomNumber,
        guestName: booking.guest.fullName,
        guestPhone: booking.guest.phone,
        billDate: today,
        nights,
        roomRatePerNight: rate,
        items:
          extraGuestsCount > 0
            ? [
                {
                  id: makeId('li'),
                  description: `Extra Guest Charge (${extraGuestsCount} guest × ${nights} nights)`,
                  type: 'service',
                  quantity: extraGuestsCount * nights,
                  unitPrice: room.extraGuestRate || 500,
                },
              ]
            : [],
        discountAmount: 0,
        taxPercent: state.settings.defaultTaxPercent || 12,
        advancePaid,
        amountPaid: advancePaid,
        paymentStatus,
        paymentMethod: booking.paymentMethod,
        notes: `Reservation ${booking.bookingCode} (${booking.source})`,
      };

      const newPayments: PaymentRecord[] =
        advancePaid > 0
          ? [
              {
                id: makeId('pay'),
                paymentCode: `PAY-${Math.floor(1000 + Math.random() * 8999)}`,
                billId: bill.id,
                bookingId: booking.id,
                amount: advancePaid,
                method: booking.paymentMethod || 'UPI',
                status: paymentStatus,
                transactionRef: payload.transactionRef || 'DEMO-ADVANCE',
                verified: true,
                collectedBy: actorName,
                notes: `Advance for ${booking.bookingCode}`,
                createdAt: new Date().toISOString(),
              },
            ]
          : [];

      setState((prev) => ({
        ...prev,
        rooms: prev.rooms.map((r) => {
          if (r.roomNumber !== booking.roomNumber || r.status === 'Maintenance') return r;
          if (booking.status === 'Checked-in') return { ...r, status: 'Occupied' };
          if (booking.status === 'Confirmed' || booking.status === 'Pending') {
            return r.status === 'Available' ? { ...r, status: 'Booked' } : r;
          }
          return r;
        }),
        bookings: [booking, ...prev.bookings],
        bills: booking.status === 'Cancelled' ? prev.bills : [bill, ...prev.bills],
        payments: [...newPayments, ...prev.payments],
        notifications: [
          {
            id: makeId('ntf'),
            targetRole: 'admin',
            type: 'new_booking',
            title: `New ${booking.source} Booking: ${booking.bookingCode}`,
            message: `${booking.guest.fullName} · Room ${booking.roomNumber} (${booking.checkInDate} → ${booking.checkOutDate})`,
            relatedId: booking.id,
            severity: 'success',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: makeId('ntf'),
            targetRole: 'checkout',
            type: 'new_booking',
            title: `New Reservation: ${booking.bookingCode}`,
            message: `${booking.guest.fullName} assigned to Room ${booking.roomNumber}.`,
            relatedId: booking.id,
            severity: 'info',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev,
          'BOOKING_CREATED',
          'booking',
          booking.id,
          `Created ${booking.source} booking ${booking.bookingCode} for ${booking.guest.fullName}.`
        ),
      }));

      return { booking, bill };
    },
    [state.rooms, state.bookings, state.settings.defaultTaxPercent, actorName, actorRole]
  );

  const updateBookingStatus = useCallback(
    (bookingId: string, newStatus: BookingStatus, guestPatch?: Partial<GuestDetails>) => {
      const today = getTodayISO();
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target) return prev;
        if (
          (newStatus === 'Accepted' || newStatus === 'Declined') &&
          target.status !== 'Pending'
        ) {
          return prev;
        }

        const updatedBookings = prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                status: newStatus,
                guest: guestPatch ? { ...b.guest, ...guestPatch } : b.guest,
                checkedInAt: newStatus === 'Checked-in' ? b.checkedInAt ?? today : b.checkedInAt,
                checkedOutAt: newStatus === 'Checked-out' ? today : b.checkedOutAt,
              }
            : b
        );

        const roomBookings = updatedBookings.filter((b) => b.roomNumber === target.roomNumber);
        const hasCheckedIn = roomBookings.some((b) => b.status === 'Checked-in');
        const hasUpcoming = roomBookings.some(
          (b) =>
            b.status === 'Confirmed' ||
            b.status === 'Accepted' ||
            b.status === 'Pending'
        );

        const updatedRooms = prev.rooms.map((r) => {
          if (r.roomNumber !== target.roomNumber || r.status === 'Maintenance') return r;
          if (hasCheckedIn) return { ...r, status: 'Occupied' as RoomStatus };
          if (hasUpcoming) return { ...r, status: 'Booked' as RoomStatus };
          return { ...r, status: 'Available' as RoomStatus };
        });

        return {
          ...prev,
          rooms: updatedRooms,
          bookings: updatedBookings,
          notifications:
            newStatus === 'Accepted' || newStatus === 'Declined'
              ? [
                  {
                    id: makeId('ntf'),
                    targetRole: 'all',
                    type: `booking_${newStatus.toLowerCase()}`,
                    title: `Booking ${newStatus}: ${target.bookingCode}`,
                    message: `${target.guest.fullName}'s ${target.source} request was ${newStatus.toLowerCase()}.`,
                    relatedId: bookingId,
                    severity: newStatus === 'Accepted' ? 'success' : 'info',
                    isRead: false,
                    createdAt: new Date().toISOString(),
                  },
                  ...prev.notifications,
                ]
              : prev.notifications,
          auditLogs: appendAudit(
            prev,
            `BOOKING_${newStatus.toUpperCase()}`,
            'booking',
            bookingId,
            `Updated ${target.bookingCode} to ${newStatus}.`
          ),
        };
      });
    },
    [actorName, actorRole]
  );

  const updateBookingDetails = useCallback(
    (
      bookingId: string,
      patch: {
        guestsCount?: number;
        externalReference?: string;
        checkInDate?: string;
        checkOutDate?: string;
        guest?: Partial<GuestDetails>;
      }
    ) => {
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target) return prev;
        const nextCheckIn = patch.checkInDate ?? target.checkInDate;
        const nextCheckOut = patch.checkOutDate ?? target.checkOutDate;
        const nights = Math.max(1, diffNights(nextCheckIn, nextCheckOut));
        const updatedBooking: Booking = {
          ...target,
          guestsCount: patch.guestsCount ?? target.guestsCount,
          externalReference:
            patch.externalReference !== undefined
              ? patch.externalReference
              : target.externalReference,
          checkInDate: nextCheckIn,
          checkOutDate: nextCheckOut,
          guest: { ...target.guest, ...(patch.guest ?? {}) },
          totalAmount: nights * target.nightlyRateSnapshot + (target.extraGuestsCount ?? 0) * 500 * nights,
        };
        const updatedBills = prev.bills.map((bill) => {
          if (bill.bookingId !== bookingId) return bill;
          const updatedBill: Bill = {
            ...bill,
            guestName: updatedBooking.guest.fullName,
            guestPhone: updatedBooking.guest.phone,
            nights,
          };
          const totals = calculateBillTotals(updatedBill);
          return { ...updatedBill, paymentStatus: totals.derivedStatus };
        });

        return {
          ...prev,
          bookings: prev.bookings.map((b) => (b.id === bookingId ? updatedBooking : b)),
          bills: updatedBills,
          auditLogs: appendAudit(
            prev,
            'BOOKING_UPDATED',
            'booking',
            bookingId,
            `Updated details for ${updatedBooking.bookingCode} (${updatedBooking.guest.fullName}).`
          ),
        };
      });
    },
    [actorName, actorRole]
  );

  const deleteBooking = useCallback(
    (bookingId: string) => {
      setState((prev) => {
        const target = prev.bookings.find((b) => b.id === bookingId);
        if (!target) return prev;
        const updatedBookings = prev.bookings.filter((b) => b.id !== bookingId);
        const rem = updatedBookings.filter((b) => b.roomNumber === target.roomNumber);
        const hasCheckedIn = rem.some((b) => b.status === 'Checked-in');
        const hasUpcoming = rem.some(
          (b) => b.status === 'Confirmed' || b.status === 'Accepted' || b.status === 'Pending'
        );
        return {
          ...prev,
          bookings: updatedBookings,
          bills: prev.bills.filter((bl) => bl.bookingId !== bookingId),
          rooms: prev.rooms.map((r) => {
            if (r.roomNumber !== target.roomNumber || r.status === 'Maintenance') return r;
            return {
              ...r,
              status: hasCheckedIn ? 'Occupied' : hasUpcoming ? 'Booked' : 'Available',
            };
          }),
          auditLogs: appendAudit(
            prev,
            'BOOKING_DELETED',
            'booking',
            bookingId,
            `Deleted reservation ${target.bookingCode}.`
          ),
        };
      });
    },
    [actorName, actorRole]
  );

  const simulateOtaImport = useCallback(
    (params: {
      platform: 'MakeMyTrip' | 'Goibibo' | 'Booking.com' | 'Agoda';
      externalReference?: string;
      guestName: string;
      guestPhone: string;
      roomCategory: 'Standard' | 'Deluxe';
      checkInDate: string;
      checkOutDate: string;
    }) => {
      const candidate = state.rooms.find((r) => {
        const group = r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
        if (group !== params.roomCategory || r.status === 'Maintenance') return false;
        return !state.bookings.some(
          (b) =>
            b.roomNumber === r.roomNumber &&
            b.status !== 'Cancelled' &&
            b.status !== 'Checked-out' &&
            params.checkInDate < b.checkOutDate &&
            params.checkOutDate > b.checkInDate
        );
      });

      if (!candidate) {
        throw new Error(
          `No available ${params.roomCategory} room for ${params.checkInDate} → ${params.checkOutDate}. Double booking prevented.`
        );
      }

      const { booking } = createBooking({
        roomNumber: candidate.roomNumber,
        guest: { fullName: params.guestName, phone: params.guestPhone },
        checkInDate: params.checkInDate,
        checkOutDate: params.checkOutDate,
        guestsCount: 2,
        source: params.platform,
        status: 'Pending',
        externalReference:
          params.externalReference?.trim() ||
          `${params.platform.slice(0, 3).toUpperCase()}-${Math.floor(100000 + Math.random() * 899999)}`,
        paymentMethod: 'Online Gateway',
        advancePaid: candidate.sampleRatePerNight,
      });
      return booking;
    },
    [state.rooms, state.bookings, createBooking]
  );

  const simulateOtaSync = useCallback(
    (bookingId: string, action: 'confirm' | 'modify' | 'cancel') => {
      const target = state.bookings.find((b) => b.id === bookingId);
      if (!target) return 'Reservation not found.';
      const msg = `Integration-Ready Demo: Outbound ${action} payload prepared for ${target.source} (Ref: ${
        target.externalReference || target.bookingCode
      }). Live partner API credentials are required for external synchronization.`;

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                otaSyncStatus: 'not_configured',
                otaSyncMessage: msg,
                otaLastSyncedAt: new Date().toISOString(),
              }
            : b
        ),
      }));
      return msg;
    },
    [state.bookings]
  );

  const placeFoodOrder = useCallback(
    (payload: NewFoodOrderPayload): FoodOrder => {
      const subtotal = payload.items.reduce(
        (sum, it) => sum + it.quantity * it.unitPrice,
        0
      );
      const taxRate = state.settings.restaurantTaxPercent ?? 5;
      const taxAmount = Math.round((subtotal * taxRate) / 100);
      const totalAmount = subtotal + taxAmount;
      const now = new Date().toISOString();

      const matchingBooking =
        payload.orderType === 'Room Service' && payload.roomNumber
          ? state.bookings.find(
              (b) =>
                b.roomNumber.toUpperCase() === payload.roomNumber!.trim().toUpperCase() &&
                ['Checked-in', 'Confirmed'].includes(b.status)
            )
          : undefined;

      const order: FoodOrder = {
        id: makeId('ord'),
        orderCode: `ORD-${Math.floor(4200 + Math.random() * 5700)}`,
        customerName: payload.customerName.trim(),
        phone: payload.phone.trim(),
        meal: payload.meal,
        orderType: payload.orderType,
        roomNumber: payload.roomNumber?.trim().toUpperCase(),
        bookingId: matchingBooking?.id || '',
        tableNumber: payload.tableNumber?.trim(),
        pickupName: payload.pickupName?.trim(),
        items: payload.items,
        subtotal,
        taxAmount,
        totalAmount,
        specialInstructions: payload.specialInstructions?.trim(),
        status: 'Pending',
        paymentMethod: payload.paymentMethod,
        paymentStatus: 'Pending',
        gpsLocation: payload.gpsLocation
          ? { ...payload.gpsLocation, confirmedAt: now }
          : null,
        addedToRoomBill: false,
        createdAt: now,
        updatedAt: now,
      };

      setState((prev) => ({
        ...prev,
        foodOrders: [order, ...prev.foodOrders],
        notifications: [
          {
            id: makeId('ntf'),
            targetRole: 'kitchen',
            type: 'new_food_order',
            title: `New ${order.orderType} Order: ${order.orderCode}`,
            message: `${order.customerName}${order.roomNumber ? ` (Room ${order.roomNumber})` : ''} ordered ${order.items.length} dish(es).`,
            relatedId: order.id,
            severity: 'info',
            isRead: false,
            createdAt: now,
          },
          {
            id: makeId('ntf'),
            targetRole: 'admin',
            type: 'new_food_order',
            title: `Restaurant Order: ${order.orderCode}`,
            message: `${order.customerName} · ₹${order.totalAmount} (${order.orderType})`,
            relatedId: order.id,
            severity: 'info',
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
      }));

      return order;
    },
    [state.settings.restaurantTaxPercent, state.bookings]
  );

  const updateFoodOrderStatus = useCallback(
    (orderId: string, status: FoodOrderStatus) => {
      setState((prev) => {
        const target = prev.foodOrders.find((o) => o.id === orderId);
        if (!target) return prev;
        const now = new Date().toISOString();
        return {
          ...prev,
          foodOrders: prev.foodOrders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status,
                  assignedKitchenStaff: actorRole === 'kitchen' ? actorName : o.assignedKitchenStaff,
                  updatedAt: now,
                }
              : o
          ),
          notifications:
            status === 'Ready'
              ? [
                  {
                    id: makeId('ntf'),
                    targetRole: 'checkout',
                    type: 'order_ready',
                    title: `Order Ready: ${target.orderCode}`,
                    message: `${target.orderType} order for ${target.customerName} is ready.`,
                    relatedId: target.id,
                    severity: 'success',
                    isRead: false,
                    createdAt: now,
                  },
                  ...prev.notifications,
                ]
              : prev.notifications,
          auditLogs: appendAudit(
            prev,
            'ORDER_STATUS_UPDATED',
            'food_order',
            orderId,
            `Order ${target.orderCode} updated to ${status}.`
          ),
        };
      });
    },
    [actorName, actorRole]
  );

  const toggleFoodAvailability = useCallback((itemId: string) => {
    setState((prev) => ({
      ...prev,
      foodMenu: prev.foodMenu.map((f) =>
        f.id === itemId ? { ...f, isAvailable: !f.isAvailable } : f
      ),
    }));
  }, []);

  const upsertFoodMenuItem = useCallback((item: FoodMenuItem) => {
    setState((prev) => {
      const exists = prev.foodMenu.some((f) => f.id === item.id);
      return {
        ...prev,
        foodMenu: exists
          ? prev.foodMenu.map((f) => (f.id === item.id ? item : f))
          : [...prev.foodMenu, item],
      };
    });
  }, []);

  const deleteFoodMenuItem = useCallback(
    (itemId: string) => {
      setState((prev) => {
        const target = prev.foodMenu.find((f) => f.id === itemId);
        const nextOverrides = { ...prev.customPhotoOverrides };
        delete nextOverrides[`food:${itemId}`];
        return {
          ...prev,
          foodMenu: prev.foodMenu.filter((f) => f.id !== itemId),
          customPhotoOverrides: nextOverrides,
          auditLogs: target
            ? appendAudit(
                prev,
                'MENU_ITEM_DELETED',
                'food_menu',
                itemId,
                `Deleted dish "${target.name}" from kitchen menu.`
              )
            : prev.auditLogs,
        };
      });
    },
    [actorName, actorRole]
  );

  const upsertBill = useCallback((bill: Bill) => {
    const totals = calculateBillTotals(bill);
    const normalized: Bill = { ...bill, paymentStatus: totals.derivedStatus };
    setState((prev) => {
      const exists = prev.bills.some((b) => b.id === normalized.id);
      return {
        ...prev,
        bills: exists
          ? prev.bills.map((b) => (b.id === normalized.id ? normalized : b))
          : [normalized, ...prev.bills],
      };
    });
  }, []);

  const combineOrderIntoRoomBill = useCallback(
    (orderId: string, bookingId: string) => {
      const order = state.foodOrders.find((o) => o.id === orderId);
      const bill = state.bills.find((b) => b.bookingId === bookingId);
      if (!order || !bill) {
        throw new Error('Matching food order or guest room bill not found.');
      }
      if (order.addedToRoomBill) {
        throw new Error('This food order is already added to the room account.');
      }
      if (order.paymentStatus === 'Paid') {
        throw new Error('This food order is already Paid and will not be added to the outstanding balance.');
      }
      const newItems = order.items.map((it) => ({
        id: makeId('li'),
        description: `${it.name} (${order.orderCode})`,
        type: 'food' as const,
        quantity: it.quantity,
        unitPrice: it.unitPrice,
        orderId: order.id,
      }));
      const updatedBill: Bill = {
        ...bill,
        billType: 'combined',
        items: [...bill.items, ...newItems],
      };
      const totals = calculateBillTotals(updatedBill);
      updatedBill.paymentStatus = totals.derivedStatus;

      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => (b.id === updatedBill.id ? updatedBill : b)),
        foodOrders: prev.foodOrders.map((o) =>
          o.id === order.id ? { ...o, addedToRoomBill: true, billId: updatedBill.id } : o
        ),
        auditLogs: appendAudit(
          prev,
          'ORDER_COMBINED_INTO_ROOM_BILL',
          'bill',
          updatedBill.id,
          `Added ${order.orderCode} to Room #${updatedBill.roomNumber} bill ${updatedBill.invoiceNumber}.`
        ),
      }));
      return updatedBill;
    },
    [state.foodOrders, state.bills, actorName, actorRole]
  );

  const generateRestaurantBill = useCallback(
    (orderId: string) => {
      const order = state.foodOrders.find((o) => o.id === orderId);
      if (!order) throw new Error('Food order not found.');

      const bill: Bill = {
        id: makeId('bill'),
        invoiceNumber: `INV-${Math.floor(1050 + Math.random() * 8900)}`,
        billType: 'restaurant',
        bookingId: '',
        orderId: order.id,
        roomNumber: order.roomNumber || order.tableNumber || order.orderType,
        guestName: order.customerName,
        guestPhone: order.phone,
        billDate: getTodayISO(),
        nights: 0,
        roomRatePerNight: 0,
        items: order.items.map((it) => ({
          id: makeId('li'),
          description: it.name,
          type: 'food',
          quantity: it.quantity,
          unitPrice: it.unitPrice,
          orderId: order.id,
        })),
        discountAmount: 0,
        taxPercent: state.settings.restaurantTaxPercent ?? 5,
        advancePaid: 0,
        amountPaid: order.paymentStatus === 'Paid' ? order.totalAmount : 0,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        notes: `Restaurant ${order.orderType} Order ${order.orderCode}`,
      };

      setState((prev) => ({
        ...prev,
        bills: [bill, ...prev.bills],
        foodOrders: prev.foodOrders.map((o) =>
          o.id === order.id ? { ...o, billId: bill.id } : o
        ),
        auditLogs: appendAudit(
          prev,
          'RESTAURANT_BILL_GENERATED',
          'bill',
          bill.id,
          `Generated restaurant bill ${bill.invoiceNumber} for ${order.orderCode}.`
        ),
      }));
      return bill;
    },
    [state.foodOrders, state.settings.restaurantTaxPercent, actorName, actorRole]
  );

  const recordPayment = useCallback(
    (params: {
      billId: string;
      amount: number;
      method: PaymentMethod;
      transactionRef?: string;
      notes?: string;
    }) => {
      const bill = state.bills.find((b) => b.id === params.billId);
      if (!bill) throw new Error('Bill not found.');
      const currentTotals = calculateBillTotals(bill);
      if (currentTotals.balanceDue <= 0) {
        throw new Error('This bill is already fully settled. Duplicate payment prevented.');
      }
      if (params.amount <= 0) throw new Error('Payment amount must be greater than zero.');
      if (params.amount > currentTotals.balanceDue) {
        throw new Error(`Payment cannot exceed remaining balance of ₹${currentTotals.balanceDue}.`);
      }

      const cleanRef = params.transactionRef?.trim() || '';
      if (
        (params.method === 'UPI' ||
          params.method === 'Online Gateway' ||
          params.method === 'Online Payment Demo') &&
        !cleanRef
      ) {
        throw new Error(`Enter a transaction reference for ${params.method}.`);
      }

      if (
        cleanRef &&
        state.payments.some(
          (p) =>
            p.billId === bill.id &&
            p.status !== 'Refunded' &&
            p.transactionRef?.toLowerCase() === cleanRef.toLowerCase()
        )
      ) {
        throw new Error(`Reference "${cleanRef}" has already been recorded for this bill.`);
      }

      const nextPaid = bill.amountPaid + params.amount;
      const updatedBill: Bill = {
        ...bill,
        amountPaid: nextPaid,
        paymentMethod: params.method,
      };
      const totals = calculateBillTotals(updatedBill);
      updatedBill.paymentStatus = totals.derivedStatus;

      const isGatewayDemo =
        params.method === 'Online Payment Demo' || params.method === 'Online Gateway';

      const payment: PaymentRecord = {
        id: makeId('pay'),
        paymentCode: `PAY-${Math.floor(1000 + Math.random() * 8999)}`,
        billId: bill.id,
        bookingId: bill.bookingId,
        orderId: bill.orderId,
        amount: params.amount,
        method: params.method,
        status: updatedBill.paymentStatus,
        transactionRef: cleanRef,
        verified: !isGatewayDemo,
        collectedBy: actorName,
        notes:
          params.notes ||
          (isGatewayDemo
            ? `Demo gateway entry for ${bill.invoiceNumber} (not live verified)`
            : `Payment for ${bill.invoiceNumber}`),
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        bills: prev.bills.map((b) => (b.id === updatedBill.id ? updatedBill : b)),
        bookings: bill.bookingId
          ? prev.bookings.map((bk) =>
              bk.id === bill.bookingId ? { ...bk, paymentStatus: updatedBill.paymentStatus } : bk
            )
          : prev.bookings,
        payments: [payment, ...prev.payments],
        auditLogs: appendAudit(
          prev,
          'PAYMENT_RECORDED',
          'payment',
          payment.id,
          `Recorded ₹${params.amount} (${params.method}) on ${bill.invoiceNumber}.`
        ),
      }));
      return payment;
    },
    [state.bills, state.payments, actorName, actorRole]
  );

  const refundPayment = useCallback(
    (paymentId: string) => {
      setState((prev) => {
        const pay = prev.payments.find((p) => p.id === paymentId);
        if (!pay || pay.status === 'Refunded') return prev;

        const updatedPayments = prev.payments.map((p) =>
          p.id === paymentId ? { ...p, status: 'Refunded' as const } : p
        );

        const updatedBills = prev.bills.map((b) => {
          if (b.id !== pay.billId) return b;
          const nextPaid = Math.max(0, b.amountPaid - pay.amount);
          const nextBill = { ...b, amountPaid: nextPaid };
          const totals = calculateBillTotals(nextBill);
          return {
            ...nextBill,
            paymentStatus: nextPaid === 0 ? ('Refunded' as const) : totals.derivedStatus,
          };
        });

        return {
          ...prev,
          payments: updatedPayments,
          bills: updatedBills,
          auditLogs: appendAudit(
            prev,
            'PAYMENT_REFUNDED',
            'payment',
            paymentId,
            `Marked payment ${pay.paymentCode} (₹${pay.amount}) as Refunded.`
          ),
        };
      });
    },
    [actorName, actorRole]
  );

  const completeCheckout = useCallback(
    (params: { bookingId: string; roomNextStatus: 'Available' | 'Maintenance' }): CheckoutRecord => {
      const booking = state.bookings.find((b) => b.id === params.bookingId);
      if (!booking) throw new Error('Booking not found.');
      const bill = state.bills.find((b) => b.bookingId === booking.id);
      const totals = bill ? calculateBillTotals(bill) : null;
      const today = getTodayISO();
      const now = new Date().toISOString();

      const record: CheckoutRecord = {
        id: makeId('chk'),
        bookingId: booking.id,
        bookingCode: booking.bookingCode,
        guestName: booking.guest.fullName,
        guestPhone: booking.guest.phone,
        roomNumber: booking.roomNumber,
        roomCategory: booking.roomCategory,
        checkoutDate: today,
        invoiceNumber: bill?.invoiceNumber || `INV-${Math.floor(1050 + Math.random() * 8900)}`,
        billId: bill?.id || '',
        totalBill: totals?.grandTotal ?? booking.totalAmount ?? 0,
        amountPaid: bill?.amountPaid ?? booking.advancePaid ?? 0,
        outstandingBalance: totals?.balanceDue ?? 0,
        paymentStatus: totals?.derivedStatus ?? booking.paymentStatus ?? 'Pending',
        roomNextStatus: params.roomNextStatus,
        completedBy: actorName,
        completedAt: now,
      };

      setState((prev) => ({
        ...prev,
        bookings: prev.bookings.map((b) =>
          b.id === booking.id
            ? { ...b, status: 'Checked-out', checkedOutAt: today }
            : b
        ),
        rooms: prev.rooms.map((r) =>
          r.roomNumber === booking.roomNumber
            ? { ...r, status: params.roomNextStatus }
            : r
        ),
        checkoutHistory: [record, ...prev.checkoutHistory],
        notifications: [
          {
            id: makeId('ntf'),
            targetRole: 'admin',
            type: 'checkout_completed',
            title: `Checkout Completed: Room ${booking.roomNumber}`,
            message: `${booking.guest.fullName} checked out (${record.invoiceNumber}). Balance: ₹${record.outstandingBalance}.`,
            relatedId: booking.id,
            severity: record.outstandingBalance > 0 ? 'warning' : 'success',
            isRead: false,
            createdAt: now,
          },
          ...prev.notifications,
        ],
        auditLogs: appendAudit(
          prev,
          'CHECKOUT_COMPLETED',
          'booking',
          booking.id,
          `Completed checkout for ${booking.guest.fullName} (Room ${booking.roomNumber}, ${record.invoiceNumber}). Room set to ${params.roomNextStatus}.`
        ),
      }));

      return record;
    },
    [state.bookings, state.bills, actorName, actorRole]
  );

  const sendDemoWhatsApp = useCallback(
    (params: {
      recipientPhone: string;
      recipientName?: string;
      templateName?: string;
      messageBody: string;
      category: WhatsAppMessageRecord['category'];
      consentVerified: boolean;
    }) => {
      if (params.category === 'promo' && !params.consentVerified) {
        throw new Error('Customer opt-in consent is required for promotional messages.');
      }
      const digits = params.recipientPhone.replace(/\D/g, '');
      if (digits.length < 10) {
        throw new Error('Please enter a valid 10-digit phone number.');
      }
      const normalized = digits.length === 10 ? `91${digits}` : digits;
      const waUrl = `https://wa.me/${normalized}?text=${encodeURIComponent(params.messageBody)}`;

      const record: WhatsAppMessageRecord = {
        id: makeId('wa'),
        recipientPhone: normalized,
        recipientName: params.recipientName,
        templateName: params.templateName || 'custom',
        messageBody: params.messageBody,
        category: params.category,
        sentByRole: actorRole,
        sentByUsername: actorName,
        deliveryStatus: 'click_to_chat_fallback',
        providerResponse:
          'Frontend Demo: Official WhatsApp Business API requires backend webhook/credentials; generated click-to-chat link.',
        clickToChatUrl: waUrl,
        consentVerified: params.consentVerified,
        createdAt: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        whatsappMessages: [record, ...prev.whatsappMessages],
        auditLogs: appendAudit(
          prev,
          'WHATSAPP_PREPARED',
          'whatsapp',
          record.id,
          `Prepared WhatsApp click-to-chat message for ${normalized}.`
        ),
      }));
      return record;
    },
    [actorName, actorRole]
  );

  const createDemoStaffAccount = useCallback(
    (params: { name: string; role: 'kitchen' | 'checkout'; email?: string; phone?: string }) => {
      const slug =
        params.name
          .trim()
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '')
          .slice(0, 8) || params.role;
      const username = `${params.role}_${slug}_${Math.floor(10 + Math.random() * 89)}`;
      const temporaryPassword = `Shs@${Math.floor(1000 + Math.random() * 9000)}!`;
      const staff: StaffAccount = {
        id: makeId('usr'),
        username,
        name: params.name.trim(),
        email: params.email?.trim() || '',
        phone: params.phone?.trim() || '',
        role: params.role,
        mustChangePassword: false,
        isActive: true,
        lastLoginAt: null,
        createdAt: new Date().toISOString(),
      };
      registerDemoStaffCredential({
        id: staff.id,
        username,
        password: temporaryPassword,
        name: staff.name,
        role: staff.role,
        isActive: true,
      });
      setState((prev) => ({
        ...prev,
        staffAccounts: [staff, ...prev.staffAccounts],
        auditLogs: appendAudit(
          prev,
          'STAFF_CREATED',
          'user',
          staff.id,
          `Created demo ${params.role} account ${username}.`
        ),
      }));
      return { staff, temporaryPassword };
    },
    [registerDemoStaffCredential, actorName, actorRole]
  );

  const resetDemoStaffPassword = useCallback(
    (staffId: string) => {
      const target = state.staffAccounts.find((s) => s.id === staffId);
      if (!target) throw new Error('Staff account not found.');
      const temporaryPassword = `Shs@${Math.floor(1000 + Math.random() * 9000)}!`;
      updateDemoStaffCredential(target.username, { password: temporaryPassword });
      return { username: target.username, temporaryPassword };
    },
    [state.staffAccounts, updateDemoStaffCredential]
  );

  const toggleStaffActive = useCallback(
    (staffId: string) => {
      setState((prev) => ({
        ...prev,
        staffAccounts: prev.staffAccounts.map((s) => {
          if (s.id !== staffId || s.role === 'admin') return s;
          const nextActive = !s.isActive;
          updateDemoStaffCredential(s.username, { isActive: nextActive });
          return { ...s, isActive: nextActive };
        }),
      }));
    },
    [updateDemoStaffCredential]
  );

  const submitContactEnquiry = useCallback(
    (params: { name: string; phone: string; email?: string; message: string }) => {
      const enquiry: ContactEnquiry = {
        id: makeId('enq'),
        name: params.name.trim(),
        phone: params.phone.trim(),
        email: params.email?.trim() || '',
        message: params.message.trim(),
        status: 'New',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        enquiries: [enquiry, ...prev.enquiries],
        notifications: [
          {
            id: makeId('ntf'),
            targetRole: 'admin',
            type: 'contact_enquiry',
            title: `New Contact Enquiry: ${enquiry.name}`,
            message: enquiry.message.slice(0, 100),
            relatedId: enquiry.id,
            severity: 'info',
            isRead: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.notifications,
        ],
      }));
      return enquiry;
    },
    []
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback((role: StaffRole | 'all') => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        role === 'admin' || role === 'all' || n.targetRole === role || n.targetRole === 'all'
          ? { ...n, isRead: true }
          : n
      ),
    }));
  }, []);

  const updateSettings = useCallback((patch: Partial<PropertySettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  }, []);

  const setPhotoOverride = useCallback((photoId: string, dataUrl: string | null) => {
    setState((prev) => {
      const next = { ...prev.customPhotoOverrides };
      if (dataUrl) next[photoId] = dataUrl;
      else delete next[photoId];
      return { ...prev, customPhotoOverrides: next };
    });
  }, []);

  const resetAllDemoData = useCallback(() => {
    setState(resetHmsState());
  }, []);

  return (
    <HmsContext.Provider
      value={{
        state,
        updateRoomStatus,
        updateRoomRate,
        updateRoomDetails,
        reconfigureRoomCategories,
        createBooking,
        updateBookingStatus,
        updateBookingDetails,
        deleteBooking,
        simulateOtaImport,
        simulateOtaSync,
        placeFoodOrder,
        updateFoodOrderStatus,
        toggleFoodAvailability,
        upsertFoodMenuItem,
        deleteFoodMenuItem,
        upsertBill,
        combineOrderIntoRoomBill,
        generateRestaurantBill,
        recordPayment,
        refundPayment,
        completeCheckout,
        sendDemoWhatsApp,
        createDemoStaffAccount,
        resetDemoStaffPassword,
        toggleStaffActive,
        submitContactEnquiry,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        setPhotoOverride,
        resetAllDemoData,
      }}
    >
      {children}
    </HmsContext.Provider>
  );
};

export function useHms(): HmsContextValue {
  const ctx = useContext(HmsContext);
  if (!ctx) throw new Error('useHms must be used inside HmsProvider.');
  return ctx;
}
