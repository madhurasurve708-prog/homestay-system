import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  ExternalLink,
  Filter,
  Mail,
  MessageCircle,
  Search,
  XCircle,
} from 'lucide-react';
import { useHms } from '../context/HmsContext';
import { tBookingStatus, tRoomCategory, tSource } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { Booking, PropertySettings } from '../types/hms';
import { formatINR, formatShortDate } from '../utils/dateUtils';

const OTA_SOURCES = ['MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda', 'Direct'];
const STATUSES = ['All', 'Pending', 'Accepted', 'Declined', 'Confirmed', 'Checked-in', 'Checked-out', 'Cancelled'];

interface BookingRequestsPageProps {
  bookings: Booking[];
  settings: PropertySettings;
  onBack?: () => void;
}

const sourceBadge = (source: string) => {
  const styles: Record<string, string> = {
    MakeMyTrip: 'bg-red-50 text-red-700 border-red-200',
    Goibibo: 'bg-orange-50 text-orange-700 border-orange-200',
    'Booking.com': 'bg-blue-50 text-blue-700 border-blue-200',
    Agoda: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Direct: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Walk-in': 'bg-teal-50 text-teal-700 border-teal-200',
  };
  return styles[source] || 'bg-stone-100 text-stone-700 border-stone-200';
};

const statusChip = (status: string) => {
  const map: Record<string, string> = {
    Pending: 'bg-amber-100 text-amber-900 border-amber-200',
    Accepted: 'bg-emerald-100 text-emerald-900 border-emerald-200',
    Declined: 'bg-rose-100 text-rose-900 border-rose-200',
    Confirmed: 'bg-sky-100 text-sky-900 border-sky-200',
    'Checked-in': 'bg-teal-100 text-teal-900 border-teal-200',
    'Checked-out': 'bg-stone-100 text-stone-700 border-stone-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
  };
  return map[status] || 'bg-stone-100 text-stone-700 border-stone-200';
};

export const BookingRequestsPage: React.FC<BookingRequestsPageProps> = ({
  bookings,
  settings,
  onBack,
}) => {
  const { updateBookingStatus } = useHms();
  const { language, t } = useTranslation();

  const [search, setSearch] = useState('');
  const [sourceFilter, setSourceFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('');

  const [selected, setSelected] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [messageTarget, setMessageTarget] = useState<{ booking: Booking; kind: 'accepted' | 'declined' | 'general' } | null>(null);
  const [messageBody, setMessageBody] = useState('');
  const [copiedToast, setCopiedToast] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const buildMessage = (booking: Booking, kind: 'accepted' | 'declined' | 'general', reason = '') => {
    if (kind === 'accepted') {
      return `Hello ${booking.guest.fullName},\n\nGreetings from ${settings.propertyName}, Malvan!\n\nWe are delighted to confirm that your booking request has been accepted.\n\nBooking Details:\n📋 Booking ID: ${booking.bookingCode}${booking.externalReference ? ` / Ref: ${booking.externalReference}` : ''}\n🏠 Room Category: ${booking.roomCategory}\n📅 Check-in: ${formatShortDate(booking.checkInDate)}\n📅 Check-out: ${formatShortDate(booking.checkOutDate)}\n👥 Guests: ${booking.guestsCount}\n💰 Amount: ${formatINR(booking.totalAmount || booking.nightlyRateSnapshot)}\n\nWe look forward to welcoming you at Sun Shine Home Stay, Malvan!\n\nFor any assistance, please contact us:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
    }
    if (kind === 'declined') {
      return `Hello ${booking.guest.fullName},\n\nThank you for considering ${settings.propertyName}, Malvan.\n\nWe regret that we are unable to confirm your booking request (${booking.bookingCode}) for the requested dates.${reason ? `\n\nReason: ${reason}` : ''}\n\nWe apologize for the inconvenience. Please contact us for alternative dates or arrangements.\n\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWe hope to host you in the near future.\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
    }
    return `Hello ${booking.guest.fullName},\n\nGreetings from ${settings.propertyName}, Malvan!\n\nThis is a message regarding your booking ${booking.bookingCode}.\n\nBooking Details:\n🏠 Room: ${booking.roomCategory}\n📅 Check-in: ${formatShortDate(booking.checkInDate)}\n📅 Check-out: ${formatShortDate(booking.checkOutDate)}\n👥 Guests: ${booking.guestsCount}\n📊 Status: ${booking.status}\n\nFor assistance, please contact us:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
  };

  const handleAccept = (booking: Booking) => {
    if (bookings.find((item) => item.id === booking.id)?.status !== 'Pending') {
      setActionNotice('This request has already been processed.');
      setAcceptTarget(null);
      return;
    }
    updateBookingStatus(booking.id, 'Accepted');
    setActionNotice(`${booking.bookingCode} accepted. A confirmation message is ready to review.`);
    const body = buildMessage(booking, 'accepted');
    setMessageBody(body);
    setMessageTarget({ booking, kind: 'accepted' });
    setAcceptTarget(null);
  };

  const handleDecline = () => {
    if (!declineTarget) return;
    if (bookings.find((item) => item.id === declineTarget.id)?.status !== 'Pending') {
      setActionNotice('This request has already been processed.');
      setDeclineTarget(null);
      return;
    }
    updateBookingStatus(declineTarget.id, 'Declined');
    setActionNotice(`${declineTarget.bookingCode} declined. A guest message is ready to review.`);
    const body = buildMessage(declineTarget, 'declined', declineReason);
    setMessageBody(body);
    setMessageTarget({ booking: declineTarget, kind: 'declined' });
    setDeclineTarget(null);
    setDeclineReason('');
  };

  const handleSendMessage = (booking: Booking) => {
    const kind = booking.status === 'Accepted' ? 'accepted' : booking.status === 'Declined' ? 'declined' : 'general';
    setMessageBody(buildMessage(booking, kind));
    setMessageTarget({ booking, kind });
  };

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageBody);
      setCopiedToast(true);
      setActionNotice('Message copied to clipboard.');
      window.setTimeout(() => setCopiedToast(false), 2000);
    } catch {
      setActionNotice('Could not access the clipboard. Select and copy the message manually.');
    }
  };

  const phoneDigits = messageTarget?.booking.guest.phone.replace(/\D/g, '') || '';
  const whatsappNumber = phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits;
  const whatsappUrl = messageTarget
    ? `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(messageBody)}`
    : '';
  const gmailUrl = messageTarget
    ? `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
        `${messageTarget.kind === 'accepted' ? 'Booking Confirmed' : messageTarget.kind === 'declined' ? 'Booking Update' : 'Booking Information'} - ${messageTarget.booking.bookingCode}`
      )}&body=${encodeURIComponent(messageBody)}${messageTarget.booking.guest.email ? `&to=${encodeURIComponent(messageTarget.booking.guest.email)}` : ''}`
    : '';

  const allRequests = useMemo(
    () =>
      bookings
        .filter((b) => OTA_SOURCES.includes(b.source) || b.status === 'Pending' || b.source === 'Walk-in' || b.source === 'Direct')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [bookings]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allRequests.filter((b) => {
      if (sourceFilter !== 'All' && b.source !== sourceFilter) return false;
      if (statusFilter !== 'All' && b.status !== statusFilter) return false;
      if (dateFilter && b.checkInDate !== dateFilter && b.checkOutDate !== dateFilter) return false;
      if (q && !`${b.guest.fullName} ${b.bookingCode} ${b.externalReference || ''} ${b.guest.phone}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [allRequests, search, sourceFilter, statusFilter, dateFilter]);

  const counts = useMemo(() => ({
    all: allRequests.length,
    pending: allRequests.filter((b) => b.status === 'Pending').length,
    accepted: allRequests.filter((b) => b.status === 'Accepted').length,
    declined: allRequests.filter((b) => b.status === 'Declined').length,
  }), [allRequests]);

  return (
    <div className="space-y-5">
      {actionNotice && (
        <div role="status" className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">
          {actionNotice}
          <button type="button" onClick={() => setActionNotice('')} className="ml-3 underline">Dismiss</button>
        </div>
      )}
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="flex items-center gap-1.5 rounded-xl border border-stone-200 px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Back
            </button>
          )}
          <div>
            <h2 className="font-display text-2xl font-bold text-[#102820]">
              {t('requests.allTitle')}
            </h2>
            <p className="text-xs text-stone-500">{t('requests.subtitle')}</p>
          </div>
        </div>
        {/* Status count chips */}
        <div className="flex flex-wrap gap-2">
          {[
            { label: 'All', count: counts.all, color: 'bg-stone-100 text-stone-700' },
            { label: 'Pending', count: counts.pending, color: 'bg-amber-100 text-amber-900' },
            { label: 'Accepted', count: counts.accepted, color: 'bg-emerald-100 text-emerald-900' },
            { label: 'Declined', count: counts.declined, color: 'bg-rose-100 text-rose-900' },
          ].map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={() => setStatusFilter(chip.label === 'All' ? 'All' : chip.label)}
              className={`rounded-full px-3 py-1 text-xs font-bold ${chip.color} ${statusFilter === (chip.label === 'All' ? 'All' : chip.label) ? 'ring-2 ring-offset-1 ring-[#9b763f]' : ''}`}
            >
              {chip.label} ({chip.count})
            </button>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guest name or booking ID…"
            className="h-9 rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-xs text-stone-800 outline-none focus:border-[#b58b4c] focus:ring-1 focus:ring-[#b58b4c]/30"
            style={{ minWidth: '220px' }}
          />
        </div>
        <select
          value={sourceFilter}
          onChange={(e) => setSourceFilter(e.target.value)}
          className="h-9 rounded-xl border border-stone-300 bg-white px-3 text-xs text-stone-800 outline-none focus:border-[#b58b4c]"
        >
          <option value="All">All Sources</option>
          {OTA_SOURCES.map((s) => <option key={s} value={s}>{s}</option>)}
          <option value="Walk-in">Walk-in</option>
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="h-9 rounded-xl border border-stone-300 bg-white px-3 text-xs text-stone-800 outline-none focus:border-[#b58b4c]"
        >
          {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <div className="relative flex items-center">
          <Filter className="absolute left-3 h-3.5 w-3.5 text-stone-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="h-9 rounded-xl border border-stone-300 bg-white pl-9 pr-3 text-xs text-stone-800 outline-none focus:border-[#b58b4c]"
            title="Filter by check-in or check-out date"
          />
        </div>
        {(search || sourceFilter !== 'All' || statusFilter !== 'All' || dateFilter) && (
          <button
            type="button"
            onClick={() => { setSearch(''); setSourceFilter('All'); setStatusFilter('All'); setDateFilter(''); }}
            className="h-9 rounded-xl border border-stone-300 bg-white px-3 text-xs font-bold text-rose-700 hover:bg-rose-50"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-[#f0eae0] bg-[#faf8f3]">
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Guest</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Source</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Booking ID</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Room</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Check-in</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Check-out</th>
                <th className="px-4 py-3 text-right font-bold text-stone-500 uppercase tracking-wide text-[10px]">Amount</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Status</th>
                <th className="px-4 py-3 text-left font-bold text-stone-500 uppercase tracking-wide text-[10px]">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-[#fbfaf7] transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-bold text-[#102820]">{b.guest.fullName}</p>
                    <p className="text-[10px] text-stone-400">{b.guest.phone}</p>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${sourceBadge(b.source)}`}>
                      {tSource(b.source, language)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-mono font-bold text-[#102820]">{b.bookingCode}</p>
                    {b.externalReference && (
                      <p className="text-[10px] text-stone-400">{b.externalReference}</p>
                    )}
                  </td>
                  <td className="px-4 py-3 text-stone-700">{tRoomCategory(b.roomCategory, language)}</td>
                  <td className="px-4 py-3 font-semibold text-[#102820]">{formatShortDate(b.checkInDate, language)}</td>
                  <td className="px-4 py-3 font-semibold text-[#102820]">{formatShortDate(b.checkOutDate, language)}</td>
                  <td className="px-4 py-3 text-right font-bold text-[#183a31]">
                    {formatINR(b.totalAmount || b.nightlyRateSnapshot)}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${statusChip(b.status)}`}>
                      {tBookingStatus(b.status, language)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setSelected(b)}
                        className="rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[10px] font-bold text-stone-700 hover:bg-stone-50"
                      >
                        {t('requests.viewDetails')}
                      </button>
                      {b.status === 'Pending' && (
                        <>
                          <button
                            type="button"
                            onClick={() => setAcceptTarget(b)}
                            className="rounded-lg bg-emerald-700 px-2.5 py-1 text-[10px] font-bold text-white hover:bg-emerald-800"
                          >
                            {t('requests.accept')}
                          </button>
                          <button
                            type="button"
                            onClick={() => { setDeclineTarget(b); setDeclineReason(''); }}
                            className="rounded-lg border border-rose-300 px-2.5 py-1 text-[10px] font-bold text-rose-700 hover:bg-rose-50"
                          >
                            {t('requests.decline')}
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleSendMessage(b)}
                        className="rounded-lg border border-[#c9a85c]/40 bg-[#faf4e8] px-2.5 py-1 text-[10px] font-bold text-[#8a652e] hover:bg-[#f0e4c0]"
                      >
                        {t('requests.sendMessage')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div className="py-12 text-center text-xs text-stone-400">
              No booking requests match the current filters.
            </div>
          )}
        </div>
        <div className="border-t border-[#f0eae0] px-4 py-2.5 text-[11px] text-stone-400">
          Showing {filtered.length} of {allRequests.length} requests
        </div>
      </div>

      {/* Accept Confirm Modal */}
      {acceptTarget && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#102820]">Accept this booking?</h3>
                <p className="text-xs text-stone-500">{acceptTarget.guest.fullName} · {acceptTarget.bookingCode}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
              The booking status will be updated to <strong>Accepted</strong> and a confirmation message will be prepared for the guest.
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setAcceptTarget(null)} className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold">Cancel</button>
              <button type="button" onClick={() => handleAccept(acceptTarget)} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white">Accept Booking</button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal */}
      {declineTarget && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-rose-100">
                <XCircle className="h-5 w-5 text-rose-700" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#102820]">Decline this request?</h3>
                <p className="text-xs text-stone-500">{declineTarget.guest.fullName} · {declineTarget.bookingCode}</p>
              </div>
            </div>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder="Optional: Enter reason for declining…"
              className="mt-4 h-20 w-full rounded-xl border border-stone-300 p-3 text-xs outline-none focus:border-rose-400"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => { setDeclineTarget(null); setDeclineReason(''); }} className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold">Cancel</button>
              <button type="button" onClick={handleDecline} className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white">Decline Request</button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl text-[#102820]">Booking Details</h3>
                <p className="text-xs text-stone-500">{selected.bookingCode}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="rounded-lg p-1 hover:bg-stone-100">
                <XCircle className="h-5 w-5 text-stone-400" />
              </button>
            </div>
            <dl className="mt-5 grid gap-2.5 text-xs sm:grid-cols-2">
              {[
                ['Guest Name', selected.guest.fullName],
                ['Phone', selected.guest.phone],
                ['Email', selected.guest.email || 'Not provided'],
                ['Source', selected.source],
                ['Booking ID', selected.bookingCode],
                ['External Ref', selected.externalReference || 'N/A'],
                ['Room Category', selected.roomCategory],
                ['Room Number', selected.roomNumber],
                ['Check-in', formatShortDate(selected.checkInDate)],
                ['Check-out', formatShortDate(selected.checkOutDate)],
                ['Guests', String(selected.guestsCount)],
                ['Amount', formatINR(selected.totalAmount || selected.nightlyRateSnapshot)],
                ['Status', selected.status],
                ['Booked On', formatShortDate(selected.createdAt)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#faf8f3] p-3">
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-stone-400">{label}</dt>
                  <dd className="mt-0.5 font-bold text-[#18362e]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {selected.status === 'Pending' && (
                <>
                  <button type="button" onClick={() => { setSelected(null); setAcceptTarget(selected); }} className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white">Accept</button>
                  <button type="button" onClick={() => { setSelected(null); setDeclineTarget(selected); setDeclineReason(''); }} className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700">Decline</button>
                </>
              )}
              <button type="button" onClick={() => { setSelected(null); handleSendMessage(selected); }} className="rounded-lg border border-[#c9a85c]/40 bg-[#faf4e8] px-3 py-2 text-xs font-bold text-[#8a652e]">Send Message</button>
              <button type="button" onClick={() => setSelected(null)} className="ml-auto rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Message Modal */}
      {messageTarget && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-[#102820]/60 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <div>
                <h3 className="font-display text-lg text-[#102820]">Guest Message</h3>
                <p className="text-xs text-stone-500">
                  {messageTarget.kind === 'accepted' ? '✅ Acceptance message' : messageTarget.kind === 'declined' ? '❌ Decline message' : '📩 General message'} for {messageTarget.booking.guest.fullName}
                </p>
              </div>
              <button type="button" onClick={() => setMessageTarget(null)} className="rounded-lg p-1 hover:bg-stone-100">
                <XCircle className="h-5 w-5 text-stone-400" />
              </button>
            </div>
            <div className="p-6">
              <p className="mb-2 text-[11px] font-bold uppercase text-stone-400">Review and edit before sending:</p>
              <textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="h-64 w-full rounded-xl border border-stone-300 p-3 text-xs leading-5 outline-none focus:border-[#b58b4c] focus:ring-1 focus:ring-[#b58b4c]/20"
              />
              {actionNotice && <p role="status" className="mt-2 text-[11px] font-semibold text-emerald-800">{actionNotice}</p>}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold hover:bg-stone-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedToast ? 'Copied!' : 'Copy Message'}
                </button>
                {whatsappNumber.length >= 10 ? (
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                ) : (
                  <button type="button" disabled title="Add a valid guest phone number to enable WhatsApp"
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-stone-200 px-3 py-2 text-xs font-bold text-stone-500">
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp unavailable
                  </button>
                )}
                <a
                  href={gmailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#183a31] px-3 py-2 text-xs font-bold text-white hover:bg-[#102820]"
                >
                  <Mail className="h-3.5 w-3.5" /> Gmail
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
                <button
                  type="button"
                  onClick={() => setMessageTarget(null)}
                  className="ml-auto rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700"
                >
                  Close
                </button>
              </div>
              {!messageTarget.booking.guest.email && (
                <p className="mt-2 text-[10px] text-amber-800">No guest email is on file; add the recipient in the Gmail compose window.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
