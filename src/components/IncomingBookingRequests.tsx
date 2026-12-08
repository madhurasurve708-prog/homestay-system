import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  ExternalLink,
  Eye,
  Mail,
  MessageCircle,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useHms } from '../context/HmsContext';
import {
  tBookingStatus,
  tRoomCategory,
  tSource,
} from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { Booking, PropertySettings } from '../types/hms';
import { formatINR, formatShortDate } from '../utils/dateUtils';

interface IncomingBookingRequestsProps {
  bookings: Booking[];
  settings: PropertySettings;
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
  compact = false,
}) => {
  const { updateBookingStatus } = useHms();
  const { language, t } = useTranslation();

  const [expanded, setExpanded] = useState(false);
  const [statusTab, setStatusTab] = useState<'All' | 'Pending' | 'Accepted' | 'Declined'>('All');
  const [selected, setSelected] = useState<Booking | null>(null);
  const [declineTarget, setDeclineTarget] = useState<Booking | null>(null);
  const [declineReason, setDeclineReason] = useState('');
  const [acceptTarget, setAcceptTarget] = useState<Booking | null>(null);
  const [messageTarget, setMessageTarget] = useState<{
    booking: Booking;
    kind: 'accepted' | 'declined' | 'general';
  } | null>(null);
  const [messageBody, setMessageBody] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedModalToast, setCopiedModalToast] = useState(false);
  const [actionNotice, setActionNotice] = useState('');

  const buildMessage = (
    booking: Booking,
    kind: 'accepted' | 'declined' | 'general',
    reason = ''
  ) => {
    const checkIn = formatShortDate(booking.checkInDate, language);
    const checkOut = formatShortDate(booking.checkOutDate, language);
    const amount = formatINR(booking.totalAmount || booking.nightlyRateSnapshot);
    const roomCat = tRoomCategory(booking.roomCategory, language);

    if (language === 'mr') {
      if (kind === 'accepted') {
        return `नमस्कार ${booking.guest.fullName},\n\n${settings.propertyName}, मालवण कडून हार्दिक शुभेच्छा!\n\nआपली बुकिंग विनंती स्वीकारण्यात आली आहे.\n\nबुकिंग तपशील:\n📋 बुकिंग आयडी: ${booking.bookingCode}${booking.externalReference ? ` / संदर्भ: ${booking.externalReference}` : ''}\n🏠 रूम प्रकार: ${roomCat} (#${booking.roomNumber})\n📅 चेक-इन: ${checkIn}\n📅 चेक-आऊट: ${checkOut}\n👥 पाहुणे: ${booking.guestsCount}\n💰 रक्कम: ${amount}\n\nमालवणमधील सन शाईन होम स्टे मध्ये आपले स्वागत करण्यासाठी आम्ही उत्सुक आहोत!\n\nसंपर्कासाठी:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nआपला नम्र,\n${settings.propertyName}\nमालवण, महाराष्ट्र`;
      }
      if (kind === 'declined') {
        return `नमस्कार ${booking.guest.fullName},\n\n${settings.propertyName}, मालवण विचार केल्याबद्दल धन्यवाद.\n\nदिलगिरीपूर्वक कळवतो की निवडलेल्या तारखांसाठी आपली बुकिंग विनंती (${booking.bookingCode}) निश्चित करणे शक्य नाही.${reason ? `\n\nकारण: ${reason}` : ''}\n\nपर्यायी तारखांसाठी कृपया आमच्याशी संपर्क साधावा:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nआपला नम्र,\n${settings.propertyName}\nमालवण, महाराष्ट्र`;
      }
      return `नमस्कार ${booking.guest.fullName},\n\n${settings.propertyName}, मालवण कडून शुभेच्छा!\n\nआपल्या बुकिंग (${booking.bookingCode}) बाबत माहिती:\n🏠 रूम: ${roomCat} (#${booking.roomNumber})\n📅 चेक-इन: ${checkIn}\n📅 चेक-आऊट: ${checkOut}\n👥 पाहुणे: ${booking.guestsCount}\n📊 स्थिती: ${tBookingStatus(booking.status, 'mr')}\n\nमदतीसाठी संपर्क:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nआपला नम्र,\n${settings.propertyName}\nमालवण, महाराष्ट्र`;
    }

    if (kind === 'accepted') {
      return `Hello ${booking.guest.fullName},\n\nGreetings from ${settings.propertyName}, Malvan!\n\nWe are delighted to confirm that your booking request has been accepted.\n\nBooking Details:\n📋 Booking ID: ${booking.bookingCode}${booking.externalReference ? ` / Ref: ${booking.externalReference}` : ''}\n🏠 Room Category: ${booking.roomCategory} (#${booking.roomNumber})\n📅 Check-in: ${checkIn}\n📅 Check-out: ${checkOut}\n👥 Guests: ${booking.guestsCount}\n💰 Amount: ${amount}\n\nWe look forward to welcoming you at Sun Shine Home Stay, Malvan!\n\nFor any assistance, please contact us:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
    }
    if (kind === 'declined') {
      return `Hello ${booking.guest.fullName},\n\nThank you for considering ${settings.propertyName}, Malvan.\n\nWe regret that we are unable to confirm your booking request (${booking.bookingCode}) for the requested dates.${reason ? `\n\nReason: ${reason}` : ''}\n\nWe apologize for the inconvenience. Please contact us for alternative dates or arrangements.\n\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWe hope to host you in the near future.\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
    }
    return `Hello ${booking.guest.fullName},\n\nGreetings from ${settings.propertyName}, Malvan!\n\nThis is a message regarding your booking ${booking.bookingCode}.\n\nBooking Details:\n🏠 Room: ${booking.roomCategory} (#${booking.roomNumber})\n📅 Check-in: ${checkIn}\n📅 Check-out: ${checkOut}\n👥 Guests: ${booking.guestsCount}\n📊 Status: ${booking.status}\n\nFor assistance, please contact us:\n📞 ${settings.contactPhone}\n🌐 ${window.location.origin}\n\nWarm Regards,\n${settings.propertyName}\nMalvan, Maharashtra`;
  };

  const getMessageKindForBooking = (b: Booking): 'accepted' | 'declined' | 'general' =>
    b.status === 'Accepted' ? 'accepted' : b.status === 'Declined' ? 'declined' : 'general';

  const getWhatsAppUrl = (booking: Booking, bodyText: string) => {
    const digits = booking.guest.phone.replace(/\D/g, '');
    const waNum = digits.length === 10 ? `91${digits}` : digits;
    return {
      valid: digits.length >= 10,
      url: `https://wa.me/${waNum}?text=${encodeURIComponent(bodyText)}`,
    };
  };

  const getGmailUrl = (
    booking: Booking,
    kind: 'accepted' | 'declined' | 'general',
    bodyText: string
  ) => {
    const subject =
      kind === 'accepted'
        ? `Booking Confirmed - ${booking.bookingCode}`
        : kind === 'declined'
          ? `Booking Update - ${booking.bookingCode}`
          : `Booking Information - ${booking.bookingCode}`;
    return `https://mail.google.com/mail/?view=cm&fs=1&su=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(bodyText)}${
      booking.guest.email ? `&to=${encodeURIComponent(booking.guest.email)}` : ''
    }`;
  };

  const handleAccept = (booking: Booking) => {
    if (bookings.find((item) => item.id === booking.id)?.status !== 'Pending') {
      setActionNotice(t('requests.alreadyProcessed'));
      setAcceptTarget(null);
      return;
    }
    updateBookingStatus(booking.id, 'Accepted');
    setActionNotice(t('requests.acceptedToast', { code: booking.bookingCode }));
    const updatedBooking = { ...booking, status: 'Accepted' as const };
    const body = buildMessage(updatedBooking, 'accepted');
    setMessageBody(body);
    setMessageTarget({ booking: updatedBooking, kind: 'accepted' });
    setAcceptTarget(null);
  };

  const handleDecline = () => {
    if (!declineTarget) return;
    if (bookings.find((item) => item.id === declineTarget.id)?.status !== 'Pending') {
      setActionNotice(t('requests.alreadyProcessed'));
      setDeclineTarget(null);
      return;
    }
    updateBookingStatus(declineTarget.id, 'Declined');
    setActionNotice(t('requests.declinedToast', { code: declineTarget.bookingCode }));
    const updatedBooking = { ...declineTarget, status: 'Declined' as const };
    const body = buildMessage(updatedBooking, 'declined', declineReason);
    setMessageBody(body);
    setMessageTarget({ booking: updatedBooking, kind: 'declined' });
    setDeclineTarget(null);
    setDeclineReason('');
  };

  const handleSendMessage = (booking: Booking) => {
    const kind = getMessageKindForBooking(booking);
    setMessageBody(buildMessage(booking, kind));
    setMessageTarget({ booking, kind });
  };

  const handleCopyCardMessage = async (booking: Booking) => {
    const kind = getMessageKindForBooking(booking);
    const text = buildMessage(booking, kind);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(booking.id);
      setActionNotice(t('requests.copiedToast'));
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setActionNotice(t('requests.copyFailedToast'));
    }
  };

  const copyModalMessage = async () => {
    try {
      await navigator.clipboard.writeText(messageBody);
      setCopiedModalToast(true);
      setActionNotice(t('requests.copiedToast'));
      window.setTimeout(() => setCopiedModalToast(false), 2000);
    } catch {
      setActionNotice(t('requests.copyFailedToast'));
    }
  };

  const modalWa = messageTarget ? getWhatsAppUrl(messageTarget.booking, messageBody) : { valid: false, url: '' };
  const modalGmailUrl = messageTarget
    ? getGmailUrl(messageTarget.booking, messageTarget.kind, messageBody)
    : '';

  const requests = useMemo(
    () =>
      bookings
        .filter(
          (b) => OTA_SOURCES.includes(b.source) || b.status === 'Pending' || b.source === 'Walk-in'
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [bookings]
  );

  const prioritizedRequests = useMemo(() => {
    const list = [
      ...requests.filter((b) => b.status === 'Pending'),
      ...requests.filter((b) => b.status !== 'Pending'),
    ];
    if (expanded && statusTab !== 'All') {
      return list.filter((b) => b.status === statusTab);
    }
    return list;
  }, [requests, expanded, statusTab]);

  const pendingCount = requests.filter((b) => b.status === 'Pending').length;
  const visible = compact && !expanded ? prioritizedRequests.slice(0, 4) : prioritizedRequests;

  return (
    <>
      <section className="rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
        {actionNotice && (
          <div
            role="status"
            className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900 sm:px-5"
          >
            <span>{actionNotice}</span>
            <button type="button" onClick={() => setActionNotice('')} className="underline">
              {t('requests.dismiss')}
            </button>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0eae0] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#102820]">
              <Sparkles className="h-4 w-4 text-[#e2c283]" />
            </div>
            <div>
              <h3 className="font-display text-xl font-bold text-[#102820]">
                {t('requests.title')}
              </h3>
              <p className="text-[11px] text-stone-500">{t('requests.subtitle')}</p>
            </div>
            {pendingCount > 0 && (
              <span className="rounded-full bg-amber-500 px-2.5 py-0.5 text-[10px] font-black text-white">
                {t('requests.pendingBadge', { count: pendingCount })}
              </span>
            )}
          </div>

          {compact && requests.length > 0 && (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] transition hover:bg-[#1a3d2b]"
            >
              {expanded ? (
                <>
                  {t('requests.showLess')} <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  {t('requests.viewAll')} ({requests.length}) <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          )}
        </div>

        {/* Inline Status Filter Strip when expanded inside Overview */}
        {expanded && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] bg-[#fbfaf7] px-4 py-2.5 sm:px-5">
            <div className="flex flex-wrap gap-1.5">
              {(['All', 'Pending', 'Accepted', 'Declined'] as const).map((tab) => {
                const label =
                  tab === 'All'
                    ? t('common.all')
                    : tBookingStatus(tab, language);
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusTab(tab)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      statusTab === tab
                        ? 'bg-[#102820] text-[#e2c283]'
                        : 'border border-stone-200 bg-white text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
            <span className="text-[11px] text-stone-500">
              {t('requests.showingCount', { shown: visible.length, total: requests.length })}
            </span>
          </div>
        )}

        {/* Compact Request Cards */}
        <div className="divide-y divide-stone-100">
          {visible.map((b) => {
            const cardKind = getMessageKindForBooking(b);
            const cardMsg = buildMessage(b, cardKind);
            const cardWa = getWhatsAppUrl(b, cardMsg);
            const cardGmail = getGmailUrl(b, cardKind, cardMsg);

            return (
              <div
                key={b.id}
                className="px-4 py-3.5 transition-colors hover:bg-[#fbfaf7] sm:px-5"
              >
                {/* Row 1: Guest Name + Source + Booking ID + Status */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-bold text-[#102820]">{b.guest.fullName}</span>
                  <span
                    className={`rounded-full border px-2 py-0.5 text-[10px] font-bold ${sourceBadge(
                      b.source
                    )}`}
                  >
                    {tSource(b.source, language)}
                  </span>
                  <span className="font-mono text-[11px] text-stone-500">{b.bookingCode}</span>
                  {b.externalReference && (
                    <span className="text-[10px] text-stone-400">/ {b.externalReference}</span>
                  )}
                  <span
                    className={`ml-auto rounded-full px-2.5 py-0.5 text-[10px] font-bold ${statusChip(
                      b.status
                    )}`}
                  >
                    {tBookingStatus(b.status, language)}
                  </span>
                </div>

                {/* Row 2: Compact Details Grid */}
                <div className="mt-1.5 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-stone-600 sm:grid-cols-4">
                  <span className="truncate">
                    <strong className="text-stone-500">{t('requests.room')}:</strong>{' '}
                    {tRoomCategory(b.roomCategory, language)} (#{b.roomNumber})
                  </span>
                  <span>
                    <strong className="text-stone-500">{t('requests.checkIn')}:</strong>{' '}
                    {formatShortDate(b.checkInDate, language)}
                  </span>
                  <span>
                    <strong className="text-stone-500">{t('requests.checkOut')}:</strong>{' '}
                    {formatShortDate(b.checkOutDate, language)}
                  </span>
                  <span>
                    <strong className="text-stone-500">{t('requests.guests')}:</strong>{' '}
                    {b.guestsCount} ·{' '}
                    <strong className="text-stone-500">{t('requests.amount')}:</strong>{' '}
                    <strong className="text-[#183a31]">
                      {formatINR(b.totalAmount || b.nightlyRateSnapshot)}
                    </strong>
                  </span>
                </div>

                {/* Row 3: Direct Action Buttons (View Details, Accept, Decline, Send Message, WhatsApp, Gmail, Copy) */}
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSelected(b)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-bold text-stone-700 transition-colors hover:bg-stone-50"
                  >
                    <Eye className="h-3 w-3" /> {t('requests.viewDetails')}
                  </button>

                  {b.status === 'Pending' && (
                    <>
                      <button
                        type="button"
                        onClick={() => setAcceptTarget(b)}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-emerald-700 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3 w-3" /> {t('requests.accept')}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDeclineTarget(b);
                          setDeclineReason('');
                        }}
                        className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-rose-300 px-2.5 py-1 text-[11px] font-bold text-rose-700 transition-colors hover:bg-rose-50"
                      >
                        <XCircle className="h-3 w-3" /> {t('requests.decline')}
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => handleSendMessage(b)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-[#c9a85c]/50 bg-[#faf4e8] px-2.5 py-1 text-[11px] font-bold text-[#8a652e] transition-colors hover:bg-[#f0e4c0]"
                  >
                    <MessageCircle className="h-3 w-3" /> {t('requests.sendMessage')}
                  </button>

                  {cardWa.valid ? (
                    <a
                      href={cardWa.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-emerald-700"
                    >
                      <MessageCircle className="h-3 w-3" /> {t('requests.whatsapp')}
                      <ExternalLink className="h-2.5 w-2.5 opacity-80" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[30px] cursor-not-allowed items-center gap-1 rounded-lg bg-stone-200 px-2.5 py-1 text-[11px] font-bold text-stone-500"
                    >
                      <MessageCircle className="h-3 w-3" /> {t('requests.whatsapp')}
                    </button>
                  )}

                  <a
                    href={cardGmail}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg bg-[#183a31] px-2.5 py-1 text-[11px] font-bold text-white transition-colors hover:bg-[#102820]"
                  >
                    <Mail className="h-3 w-3" /> {t('requests.gmail')}
                    <ExternalLink className="h-2.5 w-2.5 opacity-80" />
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyCardMessage(b)}
                    className="inline-flex min-h-[30px] items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-bold text-stone-700 transition-colors hover:bg-stone-50"
                  >
                    <Copy className="h-3 w-3" />
                    {copiedId === b.id ? t('requests.copied') : t('requests.copyMessage')}
                  </button>
                </div>
              </div>
            );
          })}

          {visible.length === 0 && (
            <div className="px-5 py-10 text-center text-xs text-stone-400">
              {t('requests.empty')}
            </div>
          )}
        </div>

        {compact && requests.length > 4 && (
          <div className="border-t border-[#f0eae0] px-5 py-3 text-center">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              className="text-xs font-bold text-[#9b763f] hover:underline"
            >
              {expanded
                ? t('requests.showLess')
                : `${t('requests.viewAll')} (${requests.length}) →`}
            </button>
          </div>
        )}
      </section>

      {/* Accept Confirm Modal */}
      {acceptTarget && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100">
                <CheckCircle2 className="h-5 w-5 text-emerald-700" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#102820]">
                  {t('requests.acceptModalTitle')}
                </h3>
                <p className="text-xs text-stone-500">
                  {acceptTarget.guest.fullName} · {acceptTarget.bookingCode}
                </p>
              </div>
            </div>
            <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
              {t('requests.acceptModalNote')}
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAcceptTarget(null)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={() => handleAccept(acceptTarget)}
                className="rounded-lg bg-emerald-700 px-4 py-2 text-xs font-bold text-white"
              >
                {t('requests.acceptConfirmBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Decline Modal */}
      {declineTarget && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100">
                <XCircle className="h-5 w-5 text-rose-700" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#102820]">
                  {t('requests.declineModalTitle')}
                </h3>
                <p className="text-xs text-stone-500">
                  {declineTarget.guest.fullName} · {declineTarget.bookingCode}
                </p>
              </div>
            </div>
            <textarea
              value={declineReason}
              onChange={(e) => setDeclineReason(e.target.value)}
              placeholder={t('requests.declinePlaceholder')}
              className="mt-4 h-20 w-full rounded-xl border border-stone-300 p-3 text-xs outline-none focus:border-rose-400"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setDeclineTarget(null);
                  setDeclineReason('');
                }}
                className="rounded-lg border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={handleDecline}
                className="rounded-lg bg-rose-700 px-4 py-2 text-xs font-bold text-white"
              >
                {t('requests.declineConfirmBtn')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/55 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl text-[#102820]">
                  {t('requests.detailsModalTitle')}
                </h3>
                <p className="text-xs text-stone-500">{selected.bookingCode}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 hover:bg-stone-100"
                aria-label={t('common.close')}
              >
                <XCircle className="h-5 w-5 text-stone-400" />
              </button>
            </div>
            <dl className="mt-5 grid gap-2.5 text-xs sm:grid-cols-2">
              {[
                [t('common.name'), selected.guest.fullName],
                [t('common.phone'), selected.guest.phone],
                ['Email', selected.guest.email || t('common.none')],
                [t('newBookingModal.bookingSourceLabel'), tSource(selected.source, language)],
                ['Booking ID', selected.bookingCode],
                ['Ref', selected.externalReference || '—'],
                [t('roomMgmt.roomCategory'), tRoomCategory(selected.roomCategory, language)],
                [t('roomMgmt.roomNumber'), selected.roomNumber],
                [t('pub.home.checkIn'), formatShortDate(selected.checkInDate, language)],
                [t('pub.home.checkOut'), formatShortDate(selected.checkOutDate, language)],
                [t('requests.guests'), String(selected.guestsCount)],
                [
                  t('requests.amount'),
                  formatINR(selected.totalAmount || selected.nightlyRateSnapshot),
                ],
                [t('requests.status'), tBookingStatus(selected.status, language)],
                [t('common.date'), formatShortDate(selected.createdAt, language)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[#faf8f3] p-3">
                  <dt className="text-[10px] font-bold uppercase tracking-wide text-stone-400">
                    {label}
                  </dt>
                  <dd className="mt-0.5 font-bold text-[#18362e]">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              {selected.status === 'Pending' && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(null);
                      setAcceptTarget(selected);
                    }}
                    className="rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white"
                  >
                    {t('requests.accept')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelected(null);
                      setDeclineTarget(selected);
                      setDeclineReason('');
                    }}
                    className="rounded-lg border border-rose-300 px-3 py-2 text-xs font-bold text-rose-700"
                  >
                    {t('requests.decline')}
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  handleSendMessage(selected);
                }}
                className="rounded-lg border border-[#c9a85c]/40 bg-[#faf4e8] px-3 py-2 text-xs font-bold text-[#8a652e]"
              >
                {t('requests.sendMessage')}
              </button>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="ml-auto rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message Compose Modal */}
      {messageTarget && (
        <div
          className="fixed inset-0 z-[110] grid place-items-center bg-[#102820]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-100 px-5 py-4 sm:px-6">
              <div>
                <h3 className="font-display text-lg text-[#102820]">
                  {t('requests.guestMessageTitle')}
                </h3>
                <p className="text-xs text-stone-500">
                  {messageTarget.kind === 'accepted'
                    ? `✅ ${t('requests.acceptedTag')}`
                    : messageTarget.kind === 'declined'
                      ? `❌ ${t('requests.declinedTag')}`
                      : `📩 ${t('requests.generalTag')}`}{' '}
                  · {messageTarget.booking.guest.fullName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMessageTarget(null)}
                className="rounded-lg p-1 hover:bg-stone-100"
                aria-label={t('common.close')}
              >
                <XCircle className="h-5 w-5 text-stone-400" />
              </button>
            </div>
            <div className="p-5 sm:p-6">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-stone-400">
                {t('requests.reviewPrompt')}
              </p>
              <textarea
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="h-60 w-full rounded-xl border border-stone-300 p-3 text-xs leading-5 outline-none focus:border-[#b58b4c] focus:ring-1 focus:ring-[#b58b4c]/20"
              />
              {actionNotice && (
                <p role="status" className="mt-2 text-[11px] font-semibold text-emerald-800">
                  {actionNotice}
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={copyModalMessage}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold hover:bg-stone-50"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {copiedModalToast ? t('requests.copied') : t('requests.copyMessage')}
                </button>
                {modalWa.valid ? (
                  <a
                    href={modalWa.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-800"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> {t('requests.whatsapp')}
                    <ExternalLink className="h-3 w-3 opacity-70" />
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg bg-stone-200 px-3 py-2 text-xs font-bold text-stone-500"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> {t('requests.whatsapp')}
                  </button>
                )}
                <a
                  href={modalGmailUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#183a31] px-3 py-2 text-xs font-bold text-white hover:bg-[#102820]"
                >
                  <Mail className="h-3.5 w-3.5" /> {t('requests.gmail')}
                  <ExternalLink className="h-3 w-3 opacity-70" />
                </a>
                <button
                  type="button"
                  onClick={() => setMessageTarget(null)}
                  className="ml-auto rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold text-stone-700"
                >
                  {t('common.close')}
                </button>
              </div>
              {!messageTarget.booking.guest.email && (
                <p className="mt-2 text-[10px] text-amber-800">{t('requests.noEmailNote')}</p>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
