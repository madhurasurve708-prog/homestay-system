import React from 'react';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  BookingSource,
  BookingStatus,
  PaymentStatus,
  RoomStatus,
} from '../types/hms';

export const RoomStatusBadge: React.FC<{ status: RoomStatus; compact?: boolean }> = ({
  status,
  compact = false,
}) => {
  const { t } = useTranslation();

  const styles: Record<RoomStatus, string> = {
    Available: 'bg-emerald-50 text-emerald-950 border-emerald-300 font-bold',
    Booked: 'bg-amber-50 text-amber-950 border-amber-300 font-bold',
    Occupied: 'bg-sky-50 text-sky-950 border-sky-300 font-bold',
    Maintenance: 'bg-stone-100 text-stone-900 border-stone-300 font-bold',
  };

  const dots: Record<RoomStatus, string> = {
    Available: 'bg-emerald-600',
    Booked: 'bg-amber-600',
    Occupied: 'bg-sky-700',
    Maintenance: 'bg-stone-500',
  };

  const labelKeys: Record<RoomStatus, string> = {
    Available: 'status.available',
    Booked: 'status.booked',
    Occupied: 'status.occupied',
    Maintenance: 'status.maintenance',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border shadow-2xs ${
        compact ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-xs'
      } ${styles[status]}`}
    >
      <span className={`h-2.5 w-2.5 rounded-full ${dots[status]}`} />
      {compact ? status : t(labelKeys[status])}
    </span>
  );
};

export const BookingStatusBadge: React.FC<{ status: BookingStatus }> = ({ status }) => {
  const { t } = useTranslation();

  const styles: Record<BookingStatus, string> = {
    Pending: 'bg-amber-50 text-amber-950 border-amber-300',
    Accepted: 'bg-emerald-50 text-emerald-950 border-emerald-300',
    Declined: 'bg-rose-50 text-rose-950 border-rose-300',
    Confirmed: 'bg-teal-50 text-teal-950 border-teal-300',
    'Checked-in': 'bg-sky-50 text-sky-950 border-sky-300 font-black',
    'Checked-out': 'bg-stone-100 text-stone-800 border-stone-300',
    Cancelled: 'bg-rose-50 text-rose-950 border-rose-300',
  };

  const labelKeys: Record<BookingStatus, string> = {
    Pending: 'status.pending',
    Accepted: 'status.accepted',
    Declined: 'status.declined',
    Confirmed: 'status.confirmed',
    'Checked-in': 'status.checkedIn',
    'Checked-out': 'status.checkedOut',
    Cancelled: 'status.cancelled',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold ${styles[status]}`}
    >
      {t(labelKeys[status])}
    </span>
  );
};

export const SourceBadge: React.FC<{ source: BookingSource }> = ({ source }) => {
  const { t } = useTranslation();

  const styles: Record<BookingSource, string> = {
    Direct: 'bg-stone-100 text-stone-900 border-stone-300 font-medium',
    'Walk-in': 'bg-orange-50 text-orange-950 border-orange-300 font-bold',
    MakeMyTrip: 'bg-rose-50 text-rose-950 border-rose-300 font-bold',
    Goibibo: 'bg-indigo-50 text-indigo-950 border-indigo-300 font-bold',
    Agoda: 'bg-purple-50 text-purple-950 border-purple-300 font-bold',
    'Booking.com': 'bg-blue-50 text-blue-950 border-blue-300 font-bold',
  };

  const labelKeys: Record<BookingSource, string> = {
    Direct: 'sources.direct',
    'Walk-in': 'sources.walkIn',
    MakeMyTrip: 'sources.makeMyTrip',
    Goibibo: 'sources.goibibo',
    Agoda: 'sources.agoda',
    'Booking.com': 'sources.bookingCom',
  };

  return (
    <span
      className={`inline-flex items-center rounded-lg border px-2.5 py-1 text-xs ${styles[source]}`}
    >
      {t(labelKeys[source])}
    </span>
  );
};

export const PaymentStatusBadge: React.FC<{ status: PaymentStatus }> = ({ status }) => {
  const { t } = useTranslation();

  const styles: Record<PaymentStatus, string> = {
    Paid: 'bg-emerald-50 text-emerald-950 border-emerald-300 font-black',
    'Partially Paid': 'bg-amber-50 text-amber-950 border-amber-300 font-black',
    Pending: 'bg-rose-50 text-rose-950 border-rose-300 font-black',
    Refunded: 'bg-stone-100 text-stone-800 border-stone-300 font-black',
  };

  const labelKeys: Record<PaymentStatus, string> = {
    Paid: 'status.paid',
    'Partially Paid': 'status.partiallyPaid',
    Pending: 'status.paymentDue',
    Refunded: 'status.refunded',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs ${styles[status]}`}
    >
      {status === 'Refunded' ? 'Refunded' : t(labelKeys[status])}
    </span>
  );
};
