import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CalendarPlus,
  Check,
  CreditCard,
  Edit3,
  Eye,
  FileText,
  Hotel,
  ReceiptIndianRupee,
  Search,
  Trash2,
  User,
  UtensilsCrossed,
  X,
  XCircle,
} from 'lucide-react';
import { BookingStatusBadge, PaymentStatusBadge, SourceBadge } from '../components/StatusBadge';
import { tBookingStatus, tPaymentStatus, tRoomCategory, tSource } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Bill,
  Booking,
  BookingSource,
  BookingStatus,
  FoodOrder,
  GuestDetails,
  NavSection,
  PaymentStatus,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { diffNights, formatFullDate, formatINR } from '../utils/dateUtils';

interface BookingsPageProps {
  bookings: Booking[];
  bills: Bill[];
  foodOrders: FoodOrder[];
  selectedBookingIdFromSearch?: string | null;
  onClearSearchBooking?: () => void;
  onOpenNewBooking: () => void;
  onUpdateBookingStatus: (id: string, status: BookingStatus) => void;
  onUpdateBookingDetails?: (
    bookingId: string,
    patch: {
      guestsCount?: number;
      externalReference?: string;
      checkInDate?: string;
      checkOutDate?: string;
      guest?: Partial<GuestDetails>;
    }
  ) => void;
  onOpenBillingForBooking: (bookingId: string) => void;
  onNavigate?: (section: NavSection) => void;
  onDeleteBooking?: (id: string) => void;
}

const orNotProvided = (val?: string | null) =>
  val && val.trim().length > 0 ? val : 'Not Provided';

export const BookingsPage: React.FC<BookingsPageProps> = ({
  bookings,
  bills,
  foodOrders,
  selectedBookingIdFromSearch,
  onClearSearchBooking,
  onOpenNewBooking,
  onUpdateBookingStatus,
  onUpdateBookingDetails,
  onOpenBillingForBooking,
  onDeleteBooking,
}) => {
  const { language, t } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | BookingSource>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentStatus>('All');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [detailBookingId, setDetailBookingId] = useState<string | null>(
    selectedBookingIdFromSearch ?? null
  );

  // Authorized Edit Booking Modal State
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCity, setEditCity] = useState('');
  const [editGuests, setEditGuests] = useState(1);
  const [editExtRef, setEditExtRef] = useState('');
  const [editCheckIn, setEditCheckIn] = useState('');
  const [editCheckOut, setEditCheckOut] = useState('');
  const [editRequests, setEditRequests] = useState('');

  useEffect(() => {
    if (selectedBookingIdFromSearch) {
      setDetailBookingId(selectedBookingIdFromSearch);
    }
  }, [selectedBookingIdFromSearch]);

  const enrichedBookings = useMemo(() => {
    return bookings.map((b) => {
      const bill = bills.find((bl) => bl.bookingId === b.id);
      const totals = bill ? calculateBillTotals(bill) : null;
      const nights = Math.max(1, diffNights(b.checkInDate, b.checkOutDate));
      const roomEst =
        nights * b.nightlyRateSnapshot + (b.extraGuestsCount ?? 0) * 500 * nights;
      const totalAmount = totals ? totals.grandTotal : b.totalAmount ?? roomEst;
      const amountPaid = bill ? bill.amountPaid : b.advancePaid ?? 0;
      const pendingAmount = totals
        ? totals.balanceDue
        : Math.max(0, totalAmount - amountPaid);
      const paymentStatus: PaymentStatus = totals
        ? totals.derivedStatus
        : b.paymentStatus || 'Pending';
      return {
        booking: b,
        bill,
        totals,
        nights,
        totalAmount,
        amountPaid,
        pendingAmount,
        paymentStatus,
      };
    });
  }, [bookings, bills]);

  const filteredBookings = useMemo(() => {
    const q = search.trim().toLowerCase();
    return enrichedBookings.filter((entry) => {
      const { booking, paymentStatus } = entry;
      if (statusFilter !== 'All' && booking.status !== statusFilter) return false;
      if (sourceFilter !== 'All' && booking.source !== sourceFilter) return false;
      if (paymentFilter !== 'All' && paymentStatus !== paymentFilter) return false;
      if (dateFrom && booking.checkInDate < dateFrom) return false;
      if (dateTo && booking.checkInDate > dateTo) return false;
      if (!q) return true;
      return (
        booking.bookingCode.toLowerCase().includes(q) ||
        (booking.externalReference || '').toLowerCase().includes(q) ||
        booking.guest.fullName.toLowerCase().includes(q) ||
        booking.guest.phone.includes(q) ||
        booking.roomNumber.toLowerCase().includes(q)
      );
    });
  }, [enrichedBookings, search, statusFilter, sourceFilter, paymentFilter, dateFrom, dateTo]);

  const detailEntry = useMemo(
    () => enrichedBookings.find((e) => e.booking.id === detailBookingId) ?? null,
    [enrichedBookings, detailBookingId]
  );

  const openEditForDetail = () => {
    if (!detailEntry) return;
    const b = detailEntry.booking;
    setEditName(b.guest.fullName);
    setEditPhone(b.guest.phone);
    setEditEmail(b.guest.email || '');
    setEditCity(b.guest.city || '');
    setEditGuests(b.guestsCount);
    setEditExtRef(b.externalReference || '');
    setEditCheckIn(b.checkInDate);
    setEditCheckOut(b.checkOutDate);
    setEditRequests(b.guest.specialRequests || '');
    setEditing(true);
  };

  const saveDetailEdits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!detailEntry || !onUpdateBookingDetails) return;
    onUpdateBookingDetails(detailEntry.booking.id, {
      guestsCount: Math.max(1, editGuests),
      externalReference: editExtRef.trim(),
      checkInDate: editCheckIn,
      checkOutDate: editCheckOut,
      guest: {
        fullName: editName.trim() || detailEntry.booking.guest.fullName,
        phone: editPhone.trim() || detailEntry.booking.guest.phone,
        email: editEmail.trim(),
        city: editCity.trim(),
        specialRequests: editRequests.trim(),
      },
    });
    setEditing(false);
  };

  // DEDICATED VIEW DETAILS FULL-PANEL VIEW
  if (detailEntry) {
    const { booking, bill, totals, nights, totalAmount, amountPaid, pendingAmount, paymentStatus } =
      detailEntry;
    const linkedOrders = foodOrders.filter(
      (o) =>
        o.bookingId === booking.id ||
        (bill && o.billId === bill.id) ||
        (o.roomNumber?.toLowerCase() === booking.roomNumber.toLowerCase() &&
          o.customerName.toLowerCase() === booking.guest.fullName.toLowerCase())
    );

    return (
      <div className="space-y-6">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6dfd2] bg-white px-6 py-4 shadow-xs">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setDetailBookingId(null);
                setEditing(false);
                if (onClearSearchBooking) onClearSearchBooking();
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#fbfaf7] px-4 py-2 text-xs font-bold text-[#102820] hover:bg-stone-100"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Register
            </button>
            <div>
              <p className="font-mono text-xs font-bold text-[#9b763f]">{booking.bookingCode}</p>
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                {booking.guest.fullName}
              </h2>
            </div>
            <BookingStatusBadge status={booking.status} />
            <SourceBadge source={booking.source} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onUpdateBookingDetails && booking.status !== 'Cancelled' && (
              <button
                type="button"
                onClick={openEditForDetail}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#b58b4c] bg-[#fbf8f1] px-4 py-2 text-xs font-bold text-[#8a652e] hover:bg-[#f2e8d7]"
              >
                <Edit3 className="h-3.5 w-3.5" /> Edit Booking
              </button>
            )}
            <button
              type="button"
              onClick={() => onOpenBillingForBooking(booking.id)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]"
            >
              <ReceiptIndianRupee className="h-3.5 w-3.5" /> View Bill
            </button>
            {(booking.status === 'Pending' || booking.status === 'Confirmed') && (
              <button
                type="button"
                onClick={() => {
                  if (
                    window.confirm(
                      `Cancel reservation ${booking.bookingCode} for ${booking.guest.fullName}?`
                    )
                  ) {
                    onUpdateBookingStatus(booking.id, 'Cancelled');
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-bold text-rose-800 hover:bg-rose-100"
              >
                <XCircle className="h-3.5 w-3.5" /> Cancel Booking
              </button>
            )}
          </div>
        </div>

        {/* Inline Authorized Edit Panel */}
        {editing && (
          <form
            onSubmit={saveDetailEdits}
            className="rounded-2xl border-2 border-[#c79a55] bg-white p-6 shadow-md"
          >
            <div className="flex items-center justify-between border-b border-stone-100 pb-3">
              <h3 className="font-display text-xl font-bold text-[#102820]">
                Edit Booking Information
              </h3>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-3 text-xs">
              <label className="font-semibold text-stone-600">
                Full Name
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Phone Number
                <input
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Email
                <input
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Address / City
                <input
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Guests Count
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={editGuests}
                  onChange={(e) => setEditGuests(Number(e.target.value))}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                External Booking Reference
                <input
                  value={editExtRef}
                  onChange={(e) => setEditExtRef(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Check-in Date
                <input
                  type="date"
                  value={editCheckIn}
                  onChange={(e) => setEditCheckIn(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Check-out Date
                <input
                  type="date"
                  value={editCheckOut}
                  onChange={(e) => setEditCheckOut(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
              <label className="font-semibold text-stone-600">
                Special Requests
                <input
                  value={editRequests}
                  onChange={(e) => setEditRequests(e.target.value)}
                  className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                />
              </label>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="rounded-xl border border-stone-200 px-4 py-2 text-xs font-bold text-stone-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-xl bg-[#102820] px-5 py-2 text-xs font-bold text-[#e2c283]"
              >
                <Check className="h-3.5 w-3.5" /> Save Changes
              </button>
            </div>
          </form>
        )}

        {/* 4 Structured Guest & Folio Sections */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* 1. Guest Information */}
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 border-b border-stone-100 pb-3 font-display text-xl font-bold text-[#102820]">
              <User className="h-5 w-5 text-[#9b763f]" /> Guest Information
            </h3>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-stone-400">Full Name</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">{booking.guest.fullName}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Phone Number</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">
                  {orNotProvided(booking.guest.phone)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Email</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">
                  {orNotProvided(booking.guest.email)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Address / City</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">
                  {orNotProvided(booking.guest.city)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Number of Guests</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">{booking.guestsCount}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Photo ID / Vehicle</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">
                  {booking.guest.idType
                    ? `${booking.guest.idType} (*${booking.guest.idLastFour || '—'})`
                    : 'Not Provided'}
                  {booking.guest.vehicleNumber ? ` · ${booking.guest.vehicleNumber}` : ''}
                </dd>
              </div>
            </dl>
          </section>

          {/* 2. Booking Information */}
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 border-b border-stone-100 pb-3 font-display text-xl font-bold text-[#102820]">
              <Hotel className="h-5 w-5 text-[#9b763f]" /> Booking Information
            </h3>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-stone-400">Booking ID</dt>
                <dd className="mt-0.5 font-mono font-bold text-[#102820]">
                  {booking.bookingCode}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">External Booking Reference</dt>
                <dd className="mt-0.5 font-mono font-semibold text-stone-800">
                  {orNotProvided(booking.externalReference)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Booking Source</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">{booking.source}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Booking Date</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">
                  {formatFullDate(booking.createdAt)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Room Category</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">{booking.roomCategory}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Assigned Room</dt>
                <dd className="mt-0.5 font-bold text-[#183a31]">Room #{booking.roomNumber}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Check-in</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">
                  {formatFullDate(booking.checkInDate)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Check-out</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">
                  {formatFullDate(booking.checkOutDate)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Number of Nights</dt>
                <dd className="mt-0.5 font-bold text-[#102820]">
                  {nights} {nights === 1 ? 'Night' : 'Nights'}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Booking Status</dt>
                <dd className="mt-1">
                  <BookingStatusBadge status={booking.status} />
                </dd>
              </div>
            </dl>
          </section>

          {/* 3. Payment Information */}
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 border-b border-stone-100 pb-3 font-display text-xl font-bold text-[#102820]">
              <CreditCard className="h-5 w-5 text-[#9b763f]" /> Payment Information
            </h3>
            <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-stone-400">Total Booking Amount</dt>
                <dd className="mt-0.5 text-base font-black text-[#102820]">
                  {formatINR(totalAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Advance Payment</dt>
                <dd className="mt-0.5 font-bold text-stone-800">
                  {formatINR(booking.advancePaid ?? bill?.advancePaid ?? 0)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Amount Paid</dt>
                <dd className="mt-0.5 font-bold text-emerald-800">{formatINR(amountPaid)}</dd>
              </div>
              <div>
                <dt className="text-stone-400">Pending Amount</dt>
                <dd
                  className={`mt-0.5 font-black ${
                    pendingAmount > 0 ? 'text-rose-700' : 'text-stone-500'
                  }`}
                >
                  {formatINR(pendingAmount)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Payment Method</dt>
                <dd className="mt-0.5 font-semibold text-stone-800">
                  {orNotProvided(bill?.paymentMethod || booking.paymentMethod)}
                </dd>
              </div>
              <div>
                <dt className="text-stone-400">Payment Status</dt>
                <dd className="mt-1">
                  <PaymentStatusBadge status={paymentStatus} />
                </dd>
              </div>
            </dl>
          </section>

          {/* 4. Additional Information & Linked Food Orders */}
          <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <h3 className="flex items-center gap-2 border-b border-stone-100 pb-3 font-display text-xl font-bold text-[#102820]">
              <FileText className="h-5 w-5 text-[#9b763f]" /> Additional Information &amp; Folio
            </h3>
            <div className="mt-4 space-y-3 text-xs">
              <div>
                <p className="text-stone-400">Special Requests</p>
                <p className="mt-0.5 font-medium text-stone-800">
                  {orNotProvided(booking.guest.specialRequests)}
                </p>
              </div>
              <div>
                <p className="text-stone-400">Booking / Billing Notes</p>
                <p className="mt-0.5 font-medium text-stone-800">
                  {orNotProvided(bill?.notes || booking.otaSyncMessage)}
                </p>
              </div>
              <div>
                <p className="flex items-center gap-1 text-stone-400">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-[#9b763f]" /> Linked Restaurant Orders
                </p>
                {linkedOrders.length > 0 ? (
                  <ul className="mt-1.5 space-y-1.5">
                    {linkedOrders.map((ord) => (
                      <li
                        key={ord.id}
                        className="flex items-center justify-between rounded-lg bg-[#fbfaf7] px-3 py-2"
                      >
                        <span>
                          <strong>{ord.orderCode}</strong> ({ord.status}) ·{' '}
                          {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                        </span>
                        <strong className="text-[#8a652e]">{formatINR(ord.totalAmount)}</strong>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-0.5 font-medium text-stone-500">Not Provided / No Food Orders</p>
                )}
              </div>
              <div>
                <p className="text-stone-400">Billing Summary</p>
                {bill && totals ? (
                  <p className="mt-0.5 font-semibold text-[#102820]">
                    {bill.invoiceNumber}: Room {formatINR(totals.roomTotal)} + Food{' '}
                    {formatINR(totals.foodTotal)} + Services {formatINR(totals.serviceTotal)} +
                    GST {formatINR(totals.taxAmount)} = {formatINR(totals.grandTotal)}
                  </p>
                ) : (
                  <p className="mt-0.5 text-stone-500">Not Provided</p>
                )}
              </div>
            </div>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b763f]">
              {t('bookings.bannerMsg')}
            </p>
            <h2 className="mt-1 font-display text-2xl font-bold text-[#102820]">
              {t('bookings.bannerTitle')} ({filteredBookings.length})
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenNewBooking}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#c79a55] px-4 py-2.5 text-xs font-bold text-[#102820] shadow-xs transition hover:bg-[#d8b775]"
          >
            <CalendarPlus className="h-4 w-4" /> {t('admin.newInternalBooking')}
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('bookings.searchPlaceholder')}
              className="h-10 w-full rounded-xl border border-stone-200 bg-[#fbfaf7] pl-9 pr-3 text-xs outline-none focus:border-[#b58b4c]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | BookingStatus)}
            aria-label="Filter by booking status"
            className="h-10 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
          >
            <option value="All">{t('common.all')}</option>
            {(['Pending', 'Accepted', 'Declined', 'Confirmed', 'Checked-in', 'Checked-out', 'Cancelled'] as const).map(
              (st) => (
                <option key={st} value={st}>
                  {tBookingStatus(st, language)}
                </option>
              )
            )}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as 'All' | BookingSource)}
            aria-label="Filter by booking source"
            className="h-10 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
          >
            <option value="All">{t('bookings.allSources')}</option>
            {(['Direct', 'Walk-in', 'MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda'] as const).map(
              (src) => (
                <option key={src} value={src}>
                  {tSource(src, language)}
                </option>
              )
            )}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as 'All' | PaymentStatus)}
            aria-label="Filter by payment status"
            className="h-10 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
          >
            <option value="All">{t('common.all')}</option>
            {(['Paid', 'Partially Paid', 'Pending', 'Refunded'] as const).map((pst) => (
              <option key={pst} value={pst}>
                {tPaymentStatus(pst, language)}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#fbfaf7] px-2.5 text-[11px] text-stone-600">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-[#9b763f]" />
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              title="Check-in From"
              className="w-full bg-transparent text-[11px] outline-none"
            />
            <span>–</span>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              title="Check-in To"
              className="w-full bg-transparent text-[11px] outline-none"
            />
          </div>
        </div>
      </div>

      {/* Professional Booking Register Table */}
      <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase tracking-wider text-stone-500">
                <th className="p-3">ID</th>
                <th className="p-3">{t('common.guest')}</th>
                <th className="p-3">{t('common.phone')}</th>
                <th className="p-3">{t('newBookingModal.bookingSourceLabel')}</th>
                <th className="p-3">{t('common.room')}</th>
                <th className="p-3">{t('pub.home.checkIn')}</th>
                <th className="p-3">{t('pub.home.checkOut')}</th>
                <th className="p-3 text-center">{t('common.guests')}</th>
                <th className="p-3 text-right">{t('common.total')}</th>
                <th className="p-3">{t('kitchen.paymentStatus')}</th>
                <th className="p-3">{t('common.status')}</th>
                <th className="p-3 text-right">{t('common.actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filteredBookings.map(({ booking: b, totalAmount, paymentStatus }) => (
                <tr key={b.id} className="hover:bg-[#fbfaf7]">
                  <td className="p-3 font-mono font-bold text-[#102820]">{b.bookingCode}</td>
                  <td className="p-3 font-bold text-[#102820]">{b.guest.fullName}</td>
                  <td className="p-3 text-stone-600">{orNotProvided(b.guest.phone)}</td>
                  <td className="p-3">
                    <SourceBadge source={b.source} />
                  </td>
                  <td className="p-3">
                    <span className="font-bold text-[#183a31]">#{b.roomNumber}</span> ·{' '}
                    <span className="text-stone-600">{tRoomCategory(b.roomCategory, language)}</span>
                  </td>
                  <td className="p-3 whitespace-nowrap text-stone-700">{b.checkInDate}</td>
                  <td className="p-3 whitespace-nowrap text-stone-700">{b.checkOutDate}</td>
                  <td className="p-3 text-center font-semibold">{b.guestsCount}</td>
                  <td className="p-3 text-right font-bold text-[#102820]">
                    {formatINR(totalAmount)}
                  </td>
                  <td className="p-3">
                    <PaymentStatusBadge status={paymentStatus} />
                  </td>
                  <td className="p-3">
                    <BookingStatusBadge status={b.status} />
                  </td>
                  <td className="p-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setDetailBookingId(b.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283] hover:bg-[#183a31]"
                      >
                        <Eye className="h-3.5 w-3.5" /> {t('requests.viewDetails')}
                      </button>
                      {onDeleteBooking && (
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm(`Delete booking ${b.bookingCode}?`)) {
                              onDeleteBooking(b.id);
                            }
                          }}
                          aria-label={`Delete ${b.bookingCode}`}
                          className="rounded-lg border border-stone-200 p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {filteredBookings.length === 0 && (
                <tr>
                  <td colSpan={12} className="p-10 text-center text-stone-500">
                    No reservations match your active filters.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
