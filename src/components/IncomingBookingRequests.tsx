import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Copy,
  ExternalLink,
  Eye,
  Mail,
  MessageCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useHms } from '../context/HmsContext';
import type { Booking, PropertySettings } from '../types/hms';
import { formatINR, formatShortDate } from '../utils/dateUtils';

interface IncomingBookingRequestsProps {
  bookings: Booking[];
  settings: PropertySettings;
  onViewAll?: () => void;
  compact?: boolean;
}

const OTA_SOURCES = ['MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda', 'Direct'];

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
    Pending: 'bg-amber-100 text-amber-800',
    Accepted: 'bg-emerald-100 text-emerald-800',
    Declined: 'bg-rose-100 text-rose-800',
    Confirmed: 'bg-sky-100 text-sky-800',
    'Checked-in': 'bg-teal-100 text-teal-800',
    'Checked-out': 'bg-stone-100 text-stone-700',
    Cancelled: 'bg-red-50 text-red-700',
  };
  return map[status] || 'bg-stone-100 text-stone-700';
};

export const IncomingBookingRequests: React.FC<IncomingBookingRequestsProps> = ({
  bookings,
  settings,
  onViewAll,
  compact = false,
}) => {
  const { updateBookingStatus } = useHms();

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

  const requests = useMemo(
    () =>
      bookings
        .filter((b) => OTA_SOURCES.includes(b.source) || b.status === 'Pending' || b.source === 'Walk-in')
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [bookings]
  );

  const pendingCount = requests.filter((b) => b.status === 'Pending').length;
  // In compact mode show 4 cards max (prioritizing Pending first)
  const visible = compact
    ? [...requests.filter((b) => b.status === 'Pending'), ...requests.filter((b) => b.status !== 'Pending')].slice(0, 4)
    : requests;

  return (
    <>
      <section className="rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
        {actionNotice && (
          <div role="status" className="border-b border-emerald-200 bg-emerald-50 px-5 py-2.5 text-xs font-semibold text-emerald-900">
            {actionNotice}
            <button type="button" onClick={() => setActionNotice('')} className="ml-3 underline">Dismiss</button>
          </div>
        )}
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0eae0] px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#102820]">
              <Sparkles className="h-4 w-4 text-[#e2c283]" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#102820]">Incoming Booking Requests</h3>
              <p className="text-[11px] text-stone-500">OTA platforms, direct enquiries and walk-ins</p>
            </div>
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-white">
                {pendingCount} pending
              </span>
            )}
          </div>
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] transition hover:bg-[#1a3d2b]"
            >
              View All →
            </button>
          )}
        </div>

        {/* Cards */}
        <div className="divide-y divide-stone-100">
          {visible.map((b) => (
            <div key={b.id} className="px-5 py-3.5 hover:bg-[#fbfaf7] transition-colors">
              {/* Row 1: Name + source + booking ID + status */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-sm text-[#102820]">{b.guest.fullName}</span>
                <span className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${sourceBadge(b.source)}`}>
                  {b.source === 'Direct' ? 'Direct Website' : b.source}
                </span>
                <span className="font-mono text-[11px] text-stone-400">{b.bookingCode}</span>
                {b.externalReference && (
                  <span className="text-[10px] text-stone-400">/ {b.externalReference}</span>
                )}
                <span className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusChip(b.status)}`}>
                  {b.status}
                </span>
              </div>

              {/* Row 2: Details grid */}
              <div className="mt-1.5 grid grid-cols-2 gap-x-4 gap-y-0.5 text-xs text-stone-600 sm:grid-cols-4">
                <span><strong className="text-stone-500">Room:</strong> {b.roomCategory}</span>
                <span><strong className="text-stone-500">In:</strong> {formatShortDate(b.checkInDate)}</span>
                <span><strong className="text-stone-500">Out:</strong> {formatShortDate(b.checkOutDate)}</span>
                <span><strong className="text-stone-500">Guests:</strong> {b.guestsCount} · <strong className="text-stone-500">Amount:</strong> <strong className="text-[#183a31]">{formatINR(b.totalAmount || b.nightlyRateSnapshot)}</strong></span>
              </div>

              {/* Row 3: Action buttons */}
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelected(b)}
                  className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-bold text-stone-700 hover:bg-stone-50 transition-colors"
                >
                  <Eye className="h-3 w-3" /> View Details
                </button>
                {b.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => setAcceptTarget(b)}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-800 transition-colors"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => { setDeclineTarget(b); setDeclineReason(''); }}
                      className="inline-flex items-center gap-1 rounded-lg border border-rose-300 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <XCircle className="h-3 w-3" /> Decline
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => handleSendMessage(b)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#c9a85c]/40 bg-[#faf4e8] px-2.5 py-1 text-[11px] font-bold text-[#8a652e] hover:bg-[#f0e4c0] transition-colors"
                >
                  <MessageCircle className="h-3 w-3" /> Send Message
                </button>
              </div>
            </div>
          ))}

          {requests.length === 0 && (
            <div className="px-5 py-10 text-center text-xs text-stone-400">
              No incoming booking requests at this time.
            </div>
          )}
        </div>

        {compact && requests.length > 4 && onViewAll && (
          <div className="border-t border-[#f0eae0] px-5 py-3 text-center">
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              View all {requests.length} booking requests →
            </button>
          </div>
        )}
      </section>

      {/* Accept Confirm Modal */}
      {acceptTarget && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#102820]">Accept this booking?</h3>
                <p className="text-xs text-stone-500">{acceptTarget.guest.fullName} · {acceptTarget.bookingCode}</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
              The status will be updated to <strong>Accepted</strong> and a confirmation message will be prepared for the guest.
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button type="button" onClick={() => setAcceptTarget(null)} className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700">
                Cancel
              </button>
              <button type="button" onClick={() => handleAccept(acceptTarget)} className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white">
                Accept Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal */}
      {declineTarget && (
        <div className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100">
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
              <button type="button" onClick={() => { setDeclineTarget(null); setDeclineReason(''); }} className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700">
                Cancel
              </button>
              <button type="button" onClick={handleDecline} className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white">
                Decline Request
              </button>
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
                  <button
                    type="button"
                    onClick={() => { setSelected(null); setAcceptTarget(selected); }}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => { setSelected(null); setDeclineTarget(selected); setDeclineReason(''); }}
                    className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700"
                  >
                    Decline
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => { setSelected(null); handleSendMessage(selected); }}
                className="rounded-lg border border-[#c9a85c]/40 bg-[#faf4e8] px-3 py-2 text-xs font-bold text-[#8a652e]"
              >
                Send Message
              </button>
              <button type="button" onClick={() => setSelected(null)} className="ml-auto rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Compose Modal */}
      {messageTarget && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-[#102820]/60 p-4" role="dialog" aria-modal="true">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-6 py-4">
              <div>
                <h3 className="font-display text-lg text-[#102820]">Guest Message</h3>
                <p className="text-xs text-stone-500">
                  {messageTarget.kind === 'accepted' ? '✅ Acceptance message' : messageTarget.kind === 'declined' ? '❌ Decline notification' : '📩 General message'} · {messageTarget.booking.guest.fullName}
                </p>
              </div>
              <button type="button" onClick={() => setMessageTarget(null)} className="rounded-lg p-1 hover:bg-stone-100">
                <XCircle className="h-5 w-5 text-stone-400" />
              </button>
            </div>
            <div className="p-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-stone-400">Review and edit before sending:</p>
              <textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="h-64 w-full rounded-xl border border-stone-300 p-3 text-xs leading-5 outline-none focus:border-[#b58b4c] focus:ring-1 focus:ring-[#b58b4c]/20"
              />
              {actionNotice && (
                <p role="status" className="mt-2 text-[11px] font-semibold text-emerald-800">{actionNotice}</p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold hover:bg-stone-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedToast ? '✅ Copied!' : 'Copy Message'}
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
    </>
  );
};
