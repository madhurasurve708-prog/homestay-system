import React from 'react';
import { ArrowRight, Check, MapPin, MessageCircle, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { useHms } from '../../context/HmsContext';
import { useTranslation } from '../../i18n/LanguageContext';
import { calculateBillTotals } from '../../utils/billingUtils';
import { formatFullDate, formatINR } from '../../utils/dateUtils';

export const BookingConfirmationPage: React.FC = () => {
  const { bookingCode } = useParams<{ bookingCode: string }>();
  const { state } = useHms();
  const { language, t } = useTranslation();

  const booking = state.bookings.find((b) => b.bookingCode === bookingCode);
  const bill = booking ? state.bills.find((bl) => bl.bookingId === booking.id) : undefined;
  const { settings } = state;

  if (!booking) {
    return (
      <div className="mx-auto max-w-xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-[#18362e]">
          {language === 'mr' ? 'बुकिंग सापडली नाही' : 'Reservation Not Found'}
        </h1>
        <p className="mt-3 text-sm text-stone-600">
          {language === 'mr'
            ? `बुकिंग क्रमांक ${bookingCode} डेमो स्टेटमध्ये सापडला नाही.`
            : `We could not locate booking code ${bookingCode} in your browser demo state.`}
        </p>
        <Link
          to="/booking"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#183a31] px-6 py-3 text-xs font-bold uppercase text-white"
        >
          {t('pub.booking.title')} <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  const totals = bill ? calculateBillTotals(bill) : null;
  const whatsappText = encodeURIComponent(
    `Namaste Sun Shine Home Stay! My demo booking reference is ${booking.bookingCode} for Room ${booking.roomNumber} (${booking.checkInDate} to ${booking.checkOutDate}).`
  );
  const waPhone = (settings.whatsappNumber || '919823000000').replace(/\D/g, '');

  return (
    <section className="min-h-screen bg-[#f7f4ed] px-5 py-16 lg:px-8">
      <div
        id="printable-invoice"
        className="mx-auto max-w-3xl rounded-[1.75rem] border border-[#e5ded2] bg-white p-7 shadow-xl sm:p-11"
      >
        <div className="text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#edf4ea] text-[#2e6343]">
            <Check className="h-8 w-8" />
          </span>
          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.28em] text-[#9b763f]">
            {language === 'mr'
              ? `डेमो बुकिंग पुष्टीकरण · ${booking.status}`
              : `Frontend Demo Confirmation · ${booking.status}`}
          </p>
          <h1 className="mt-2 font-display text-4xl text-[#18362e] sm:text-5xl">
            {t('pub.booking.confHeading', { name: booking.guest.fullName })}
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-stone-600">
            {t('pub.booking.confSub')}
          </p>
        </div>

        <div className="mt-8 rounded-2xl border border-[#e8dfd0] bg-[#faf7f0] p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e5dccb] pb-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                {t('pub.booking.bookingRef')}
              </p>
              <p className="mt-1 text-2xl font-black tracking-wider text-[#183a31]">
                {booking.bookingCode}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="inline-block rounded-full bg-[#183a31] px-3.5 py-1 text-xs font-bold text-white">
                {booking.status}
              </span>
              <p className="mt-1 text-xs text-stone-500">
                {language === 'mr' ? 'पेमेंट' : 'Payment'}: {booking.paymentStatus || 'Pending'} (
                {booking.paymentMethod || 'Pay at Property'})
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <p className="text-xs text-stone-500">
                {language === 'mr' ? 'नेमलेली रूम' : 'Assigned Room'}
              </p>
              <p className="font-bold text-[#18362e]">
                {booking.roomNumber} · {booking.roomCategory}
              </p>
            </div>
            <div>
              <p className="text-xs text-stone-500">{t('pub.home.guests')}</p>
              <p className="font-bold text-[#18362e]">{booking.guestsCount}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">
                {t('pub.home.checkIn')} ({settings.checkInTime})
              </p>
              <p className="font-bold text-[#18362e]">{formatFullDate(booking.checkInDate)}</p>
            </div>
            <div>
              <p className="text-xs text-stone-500">
                {t('pub.home.checkOut')} ({settings.checkOutTime})
              </p>
              <p className="font-bold text-[#18362e]">{formatFullDate(booking.checkOutDate)}</p>
            </div>
          </div>

          {totals && (
            <div className="mt-5 space-y-2 border-t border-[#e5dccb] pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-stone-600">
                  {language === 'mr' ? 'रूम भाडे' : 'Room Charges'} ({bill?.nights}{' '}
                  {language === 'mr' ? 'रात्री' : 'nights'})
                </span>
                <span className="font-semibold">{formatINR(totals.roomTotal)}</span>
              </div>
              {totals.serviceTotal > 0 && (
                <div className="flex justify-between">
                  <span className="text-stone-600">
                    {language === 'mr' ? 'अतिरिक्त सेवा शुल्क' : 'Extra Guest / Service Charges'}
                  </span>
                  <span className="font-semibold">{formatINR(totals.serviceTotal)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-stone-600">GST ({bill?.taxPercent}%)</span>
                <span className="font-semibold">{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#e5dccb] pt-2 text-sm font-bold text-[#18362e]">
                <span>{t('pub.booking.estTotal')}</span>
                <span>{formatINR(totals.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>{language === 'mr' ? 'जमा केलेली रक्कम' : 'Advance Paid'}</span>
                <span>{formatINR(bill?.amountPaid || 0)}</span>
              </div>
              <div className="flex justify-between font-bold text-[#9b763f]">
                <span>{language === 'mr' ? 'हॉटेलवर देय शिल्लक' : 'Remaining Balance at Property'}</span>
                <span>{formatINR(totals.balanceDue)}</span>
              </div>
            </div>
          )}
        </div>

        <p className="mt-5 flex items-center justify-center gap-2 text-xs text-stone-500">
          <MapPin className="h-4 w-4 text-[#b58b4c]" />
          {settings.address}, {settings.city}, {settings.state} {settings.pincode}
        </p>

        <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-[#d9d0c1] bg-white px-5 py-3 text-xs font-bold uppercase tracking-wider text-[#18362e] transition hover:bg-[#faf7f1]"
          >
            <Printer className="h-4 w-4" /> {t('pub.booking.printBtn')}
          </button>
          <a
            href={`https://wa.me/${waPhone}?text=${whatsappText}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-emerald-800"
          >
            <MessageCircle className="h-4 w-4" /> {t('pub.contact.waChat')}
          </a>
          <Link
            to="/restaurant"
            className="inline-flex items-center gap-2 rounded-full bg-[#b58b4c] px-5 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#a47b3f]"
          >
            {t('pub.experiences.viewMenuBtn')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};
