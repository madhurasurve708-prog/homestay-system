import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, MapPin, ShieldCheck, Users } from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useHms } from '../../context/HmsContext';
import { PHOTO_ASSETS } from '../../data/photoAssets';
import { useTranslation } from '../../i18n/LanguageContext';
import type { PaymentMethod } from '../../types/hms';
import { addDaysISO, diffNights, formatFullDate, formatINR, getTodayISO } from '../../utils/dateUtils';

type RoomChoice = 'Standard' | 'Deluxe';

function isValidISODate(value: string | null): value is string {
  return value !== null && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export const PublicBookingPage: React.FC = () => {
  const { state, createBooking } = useHms();
  const { settings } = state;
  const { language, t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();

  const today = getTodayISO();
  const requestedCheckIn = params.get('checkIn');
  const requestedCheckOut = params.get('checkOut');
  const requestedRoom = params.get('room') || '';

  const [checkIn, setCheckIn] = useState(
    isValidISODate(requestedCheckIn) && requestedCheckIn >= today ? requestedCheckIn : today
  );
  const [checkOut, setCheckOut] = useState(
    isValidISODate(requestedCheckOut) && requestedCheckOut > today
      ? requestedCheckOut
      : addDaysISO(today, 1)
  );
  const [guests, setGuests] = useState(Math.max(1, Math.min(5, Number(params.get('guests')) || 2)));
  const [roomChoice, setRoomChoice] = useState<RoomChoice>(
    params.get('category') === 'Deluxe' || requestedRoom.startsWith('B') ? 'Deluxe' : 'Standard'
  );
  const [selectedRoomNumber, setSelectedRoomNumber] = useState(requestedRoom);
  const [step, setStep] = useState<'search' | 'details'>('search');

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [requests, setRequests] = useState('');
  const [whatsappOptIn, setWhatsappOptIn] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Pay at Property');
  const [transactionRef, setTransactionRef] = useState('');
  const [error, setError] = useState('');

  const availableRooms = useMemo(() => {
    if (!checkIn || !checkOut || checkOut <= checkIn) return [];
    return state.rooms.filter((room) => {
      const group = room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
      if (group !== roomChoice || room.status === 'Maintenance' || guests > room.maxCapacity) {
        return false;
      }
      return !state.bookings.some(
        (b) =>
          b.roomNumber === room.roomNumber &&
          b.status !== 'Cancelled' &&
          b.status !== 'Checked-out' &&
          checkIn < b.checkOutDate &&
          checkOut > b.checkInDate
      );
    });
  }, [checkIn, checkOut, guests, roomChoice, state.rooms, state.bookings]);

  const selectedRoom = useMemo(
    () => availableRooms.find((r) => r.roomNumber === selectedRoomNumber) ?? availableRooms[0],
    [availableRooms, selectedRoomNumber]
  );

  const nights = Math.max(1, diffNights(checkIn, checkOut));
  const extraGuests =
    selectedRoom && selectedRoom.extraGuestAllowed && guests > selectedRoom.capacity
      ? guests - selectedRoom.capacity
      : 0;
  const roomSubtotal = selectedRoom
    ? selectedRoom.sampleRatePerNight * nights +
      extraGuests * (selectedRoom.extraGuestRate || 500) * nights
    : 0;
  const taxPercent = settings.defaultTaxPercent ?? 12;
  const taxAmount = Math.round((roomSubtotal * taxPercent) / 100);
  const grandTotal = roomSubtotal + taxAmount;
  const suggestedAdvance = Math.round((grandTotal * (settings.advancePercent ?? 30)) / 100);

  const selectedPhoto = useMemo(() => {
    const fallbackId = roomChoice === 'Deluxe' ? 'deluxe-ac-suite' : 'standard-cottage';
    const asset = PHOTO_ASSETS[selectedRoom?.photoId || fallbackId] ?? PHOTO_ASSETS[fallbackId];
    return asset?.url || PHOTO_ASSETS['standard-cottage']?.url || `${import.meta.env.BASE_URL}images/verified/photo-2.jpg`;
  }, [roomChoice, selectedRoom]);

  const continueToDetails = () => {
    if (!selectedRoom || checkOut <= checkIn) {
      setError(
        checkOut <= checkIn
          ? t('validation.checkOutAfterCheckIn')
          : language === 'mr'
            ? 'या तारखा आणि पाहुण्यांसाठी रूम उपलब्ध नाही. कृपया इतर तारीख किंवा प्रकार निवडा.'
            : 'No rooms match those dates and guest count. Try different dates or category.'
      );
      return;
    }
    setError('');
    setStep('details');
  };

  const submitBooking = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedRoom) return;
    setError('');

    if (paymentMethod === 'UPI' && !transactionRef.trim()) {
      setError(
        language === 'mr'
          ? 'कृपया डेमो UPI व्यवहार / UTR क्रमांक प्रविष्ट करा.'
          : 'Please enter your demo UPI Transaction / UTR reference to verify advance payment.'
      );
      return;
    }

    try {
      const { booking } = createBooking({
        roomNumber: selectedRoom.roomNumber,
        checkInDate: checkIn,
        checkOutDate: checkOut,
        guestsCount: guests,
        guest: {
          fullName: name.trim(),
          phone: phone.trim(),
          email: email.trim(),
          city: city.trim(),
          specialRequests: requests.trim(),
          whatsappOptIn,
        },
        source: 'Direct',
        paymentMethod,
        advancePaid: paymentMethod === 'UPI' ? suggestedAdvance : 0,
        transactionRef: paymentMethod === 'UPI' ? transactionRef.trim() : '',
      });

      navigate(`/booking-confirmation/${encodeURIComponent(booking.bookingCode)}`, {
        replace: true,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save booking.');
    }
  };

  return (
    <section className="min-h-screen bg-[#f7f4ed] pb-20">
      <div className="bg-[#102820] px-5 pb-12 pt-14 text-white sm:pb-16 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
            {t('pub.booking.eyebrow')}
          </p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl">{t('pub.booking.title')}</h1>
          <p className="mt-3 text-sm text-white/75">{t('pub.booking.subtitle')}</p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="grid gap-7 lg:grid-cols-[1fr_390px]"
          >
            <div className="space-y-5">
              {step === 'search' ? (
                <>
                  <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-sm sm:p-7">
                    <h2 className="font-display text-2xl text-[#18362e]">
                      {t('pub.booking.step1Title')}
                    </h2>
                    <div className="mt-5 grid gap-4 sm:grid-cols-3">
                      <label className="text-xs font-semibold text-[#566258]">
                        {t('pub.home.checkIn')}
                        <input
                          required
                          type="date"
                          min={today}
                          value={checkIn}
                          onChange={(e) => {
                            setCheckIn(e.target.value);
                            setSelectedRoomNumber('');
                            setError('');
                            if (checkOut <= e.target.value) {
                              setCheckOut(addDaysISO(e.target.value, 1));
                            }
                          }}
                          className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm text-[#20372e] outline-none focus:border-[#ae8748]"
                        />
                      </label>
                      <label className="text-xs font-semibold text-[#566258]">
                        {t('pub.home.checkOut')}
                        <input
                          required
                          type="date"
                          min={addDaysISO(checkIn, 1)}
                          value={checkOut}
                          onChange={(e) => {
                            setCheckOut(e.target.value);
                            setSelectedRoomNumber('');
                            setError('');
                          }}
                          className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm text-[#20372e] outline-none focus:border-[#ae8748]"
                        />
                      </label>
                      <label className="text-xs font-semibold text-[#566258]">
                        {t('pub.home.guests')}
                        <select
                          value={guests}
                          onChange={(e) => {
                            setGuests(Number(e.target.value));
                            setSelectedRoomNumber('');
                            setError('');
                          }}
                          className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm text-[#20372e] outline-none focus:border-[#ae8748]"
                        >
                          {[1, 2, 3, 4, 5].map((count) => (
                            <option key={count} value={count}>
                              {count}{' '}
                              {count === 1
                                ? t('pub.home.guestSingular')
                                : t('pub.home.guestPlural')}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {(['Standard', 'Deluxe'] as const).map((category) => (
                      <button
                        key={category}
                        type="button"
                        onClick={() => {
                          setRoomChoice(category);
                          setSelectedRoomNumber('');
                          setError('');
                        }}
                        aria-pressed={roomChoice === category}
                        className={`rounded-xl border px-5 py-4 text-left transition ${
                          roomChoice === category
                            ? 'border-[#a98045] bg-[#183a31] text-white shadow-md'
                            : 'border-[#e5ded2] bg-white text-[#294337] hover:border-[#af8b52]'
                        }`}
                      >
                        <span className="block text-[9px] font-bold uppercase tracking-[0.18em] opacity-75">
                          {t('pub.rooms.categoryLabel')}
                        </span>
                        <span className="mt-1 block font-display text-2xl">
                          {category === 'Standard'
                            ? t('pub.booking.standardRoom')
                            : t('pub.booking.deluxeRoom')}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-sm sm:p-7">
                    <div className="flex items-end justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl text-[#18362e]">
                          {t('pub.booking.step2Title')}
                        </h2>
                        <p className="mt-1 text-xs text-stone-500">
                          {language === 'mr'
                            ? `${nights} रात्रींसाठी ${availableRooms.length} रूम उपलब्ध आहेत`
                            : `${availableRooms.length} ${roomChoice} room${availableRooms.length === 1 ? '' : 's'} free for ${nights} night${nights === 1 ? '' : 's'}`}
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 grid gap-3 sm:grid-cols-2">
                      {availableRooms.map((room) => (
                        <button
                          key={room.id}
                          type="button"
                          onClick={() => setSelectedRoomNumber(room.roomNumber)}
                          aria-pressed={(selectedRoom?.id ?? '') === room.id}
                          className={`rounded-xl border p-4 text-left transition ${
                            selectedRoom?.id === room.id
                              ? 'border-[#a98045] bg-[#fbf8f0] ring-2 ring-[#b58b4c]/20'
                              : 'border-[#e8e1d6] hover:border-[#b8a67e]'
                          }`}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span>
                              <span className="block text-sm font-bold text-[#183a31]">
                                {room.name}
                              </span>
                              <span className="mt-1 block text-[11px] text-stone-500">
                                {t('pub.rooms.upToGuests', { n: room.maxCapacity })} · Malvan
                              </span>
                            </span>
                            <span className="text-right text-sm font-bold text-[#9b763f]">
                              {formatINR(room.sampleRatePerNight)}
                              <span className="block text-[9px] font-normal text-stone-400">
                                {t('pub.home.perNight')}
                              </span>
                            </span>
                          </span>
                        </button>
                      ))}

                      {availableRooms.length === 0 && (
                        <p className="rounded-xl bg-[#f6f3ed] p-5 text-sm leading-6 text-stone-600 sm:col-span-2">
                          {language === 'mr'
                            ? 'निवडलेल्या तारखांसाठी या प्रकारातील रूम उपलब्ध नाही. कृपया दुसरा रूम प्रकार किंवा तारीख निवडा.'
                            : `No ${roomChoice} rooms are available for these dates and guest count. Try switching to ${roomChoice === 'Standard' ? 'Deluxe' : 'Standard'} or adjusting your dates.`}
                        </p>
                      )}
                    </div>
                  </div>

                  {error && (
                    <p role="alert" className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800">
                      {error}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={continueToDetails}
                    disabled={!selectedRoom}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#b58b4c] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#a47b3f] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {t('pub.booking.continueBtn', {
                      room: selectedRoom?.name ?? '',
                    })}{' '}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </>
              ) : (
                <form
                  onSubmit={submitBooking}
                  className="rounded-2xl border border-[#e6dfd3] bg-white p-5 shadow-sm sm:p-8"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setStep('search');
                      setError('');
                    }}
                    className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#476250] hover:text-[#18362e]"
                  >
                    <ArrowLeft className="h-4 w-4" /> {t('pub.booking.backBtn')}
                  </button>

                  <h2 className="mt-2 font-display text-3xl text-[#18362e]">
                    {t('pub.booking.guestDetailsTitle')}
                  </h2>

                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-[#566258]">
                      {t('pub.booking.fullName')}
                      <input
                        required
                        autoComplete="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
                      />
                    </label>
                    <label className="text-xs font-semibold text-[#566258]">
                      {t('pub.booking.mobile')}
                      <input
                        required
                        type="tel"
                        autoComplete="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="9823012345"
                        className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
                      />
                    </label>
                    <label className="text-xs font-semibold text-[#566258]">
                      {t('pub.booking.emailOpt')}
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
                      />
                    </label>
                    <label className="text-xs font-semibold text-[#566258]">
                      {t('pub.booking.city')}
                      <input
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder={language === 'mr' ? 'पुणे, मुंबई' : 'Pune, Mumbai'}
                        className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
                      />
                    </label>
                  </div>

                  <label className="mt-4 block text-xs font-semibold text-[#566258]">
                    {t('pub.booking.specialReq')}
                    <textarea
                      rows={3}
                      value={requests}
                      onChange={(e) => setRequests(e.target.value)}
                      className="mt-2 w-full rounded-lg border border-[#e1dacd] p-4 text-sm outline-none focus:border-[#ae8748]"
                      placeholder={
                        language === 'mr'
                          ? 'लवकर आगमन, तळमजला रूम पसंती किंवा जेवणाची विनंती…'
                          : 'Early arrival, ground floor preference, Malvani meal requests…'
                      }
                    />
                  </label>

                  <label className="mt-4 flex items-center gap-2.5 text-xs text-stone-600">
                    <input
                      type="checkbox"
                      checked={whatsappOptIn}
                      onChange={(e) => setWhatsappOptIn(e.target.checked)}
                      className="h-4 w-4 accent-[#183a31]"
                    />
                    {t('pub.booking.waOptIn')}
                  </label>

                  <div className="mt-7 border-t border-[#eee8dd] pt-6">
                    <h3 className="font-display text-2xl text-[#18362e]">
                      {t('pub.booking.paymentPref')}
                    </h3>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      {settings.payAtPropertyEnabled !== false && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('Pay at Property')}
                          className={`rounded-xl border p-4 text-left transition ${
                            paymentMethod === 'Pay at Property'
                              ? 'border-[#b58b4c] bg-[#fbf8f0] ring-2 ring-[#b58b4c]/20'
                              : 'border-[#e2dad0]'
                          }`}
                        >
                          <p className="text-sm font-bold text-[#18362e]">
                            {t('pub.booking.payAtProp')}
                          </p>
                          <p className="mt-1 text-xs text-stone-500">
                            {t('pub.booking.payAtPropDesc')}
                          </p>
                        </button>
                      )}
                      {settings.upiEnabled !== false && (
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('UPI')}
                          className={`rounded-xl border p-4 text-left transition ${
                            paymentMethod === 'UPI'
                              ? 'border-[#b58b4c] bg-[#fbf8f0] ring-2 ring-[#b58b4c]/20'
                              : 'border-[#e2dad0]'
                          }`}
                        >
                          <p className="text-sm font-bold text-[#18362e]">
                            {t('pub.booking.upiDemo')} ({formatINR(suggestedAdvance)})
                          </p>
                          <p className="mt-1 text-xs text-stone-500">
                            {language === 'mr'
                              ? `${settings.advancePercent ?? 30}% आगाऊ UPI डेमो पर्याय.`
                              : `Integration-ready UI for ${settings.advancePercent ?? 30}% UPI deposit.`}
                          </p>
                        </button>
                      )}
                    </div>

                    {paymentMethod === 'UPI' && (
                      <div className="mt-4 rounded-xl border border-[#dfd5c3] bg-[#faf7f0] p-4 text-xs">
                        <p className="font-bold text-[#18362e]">
                          Demo UPI ID:{' '}
                          <span className="font-mono text-[#9b763f]">
                            {settings.upiId || 'sunshinehomestay@upi'}
                          </span>
                        </p>
                        <label className="mt-3 block font-semibold text-[#485d52]">
                          Demo UPI Transaction / UTR Reference *
                          <input
                            required
                            value={transactionRef}
                            onChange={(e) => setTransactionRef(e.target.value)}
                            placeholder="UTR4491029384 (demo)"
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#d9cfc0] bg-white px-3 text-sm outline-none focus:border-[#b58b4c]"
                          />
                        </label>
                      </div>
                    )}
                  </div>

                  {error && (
                    <p
                      role="alert"
                      className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"
                    >
                      {error}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-[#183a31] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#245247]"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    {t('pub.booking.confirmBtn')}
                  </button>
                </form>
              )}
            </div>

            <aside className="h-fit overflow-hidden rounded-2xl border border-[#e5ded2] bg-white shadow-sm lg:sticky lg:top-24">
              <img
                src={selectedPhoto}
                alt={selectedRoom ? selectedRoom.name : `${roomChoice} room at Sun Shine Home Stay`}
                className="h-52 w-full object-cover"
              />
              <div className="p-6">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-[#9c7842]">
                  {t('pub.booking.staySummary')}
                </p>
                <h3 className="mt-2 font-display text-2xl text-[#18362e]">
                  {selectedRoom?.name ??
                    (roomChoice === 'Standard'
                      ? t('pub.booking.standardRoom')
                      : t('pub.booking.deluxeRoom'))}
                </h3>
                <p className="mt-2 flex items-center gap-2 text-xs text-stone-500">
                  <MapPin className="h-4 w-4 text-[#a88045]" /> {t('pub.home.locationLine')}
                </p>
                <div className="mt-5 space-y-2.5 border-t border-[#eee8dd] pt-5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">{t('pub.home.checkIn')}</span>
                    <strong>{formatFullDate(checkIn)}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-stone-500">{t('pub.home.checkOut')}</span>
                    <strong>{formatFullDate(checkOut)}</strong>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="flex items-center gap-1 text-stone-500">
                      <Users className="h-3.5 w-3.5" /> {t('pub.home.guests')}
                    </span>
                    <strong>{guests}</strong>
                  </div>
                  {selectedRoom && (
                    <>
                      <div className="flex justify-between gap-2">
                        <span className="text-stone-500">
                          {formatINR(selectedRoom.sampleRatePerNight)} × {nights}
                        </span>
                        <strong>{formatINR(selectedRoom.sampleRatePerNight * nights)}</strong>
                      </div>
                      {extraGuests > 0 && (
                        <div className="flex justify-between gap-2 text-emerald-800">
                          <span>
                            {language === 'mr' ? 'अतिरिक्त पाहुणे' : 'Extra guest'} ({extraGuests} ×{' '}
                            {nights})
                          </span>
                          <strong>
                            {formatINR(extraGuests * (selectedRoom.extraGuestRate || 500) * nights)}
                          </strong>
                        </div>
                      )}
                      <div className="flex justify-between gap-2">
                        <span className="text-stone-500">GST ({taxPercent}%)</span>
                        <strong>{formatINR(taxAmount)}</strong>
                      </div>
                    </>
                  )}
                  <div className="flex justify-between border-t border-[#eee8dd] pt-4 text-sm">
                    <span className="font-bold text-[#18362e]">{t('pub.booking.estTotal')}</span>
                    <strong className="text-lg text-[#9b763f]">{formatINR(grandTotal)}</strong>
                  </div>
                </div>
                <p className="mt-4 flex items-center gap-1.5 text-[11px] text-stone-500">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#2f6647]" />
                  {language === 'mr'
                    ? 'डेमो प्रणाली: दुहेरी बुकिंग तपासणी ब्राउझर स्टेटवरून केली जाते.'
                    : 'Frontend demo: double-booking check runs against local reservation state.'}
                </p>
              </div>
            </aside>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
