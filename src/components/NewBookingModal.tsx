import React, { useEffect, useMemo, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import type { NewBookingInput } from '../hooks/useHmsState';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Booking,
  BookingSource,
  BookingStatus,
  Room,
} from '../types/hms';
import {
  findOverlappingBooking,
  validateNewBooking,
} from '../utils/bookingValidation';
import { addDaysISO, diffNights, formatINR, getTodayISO } from '../utils/dateUtils';

interface NewBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  rooms: Room[];
  bookings: Booking[];
  onCreateBooking: (input: NewBookingInput) => void;
  initialRoomNumber?: string;
  initialCheckInDate?: string;
}

export const NewBookingModal: React.FC<NewBookingModalProps> = ({
  isOpen,
  onClose,
  rooms,
  bookings,
  onCreateBooking,
  initialRoomNumber,
  initialCheckInDate,
}) => {
  const { t } = useTranslation();
  const today = getTodayISO();

  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [guestCity, setGuestCity] = useState('');
  const [checkInDate, setCheckInDate] = useState(initialCheckInDate ?? today);
  const [checkOutDate, setCheckOutDate] = useState(
    addDaysISO(initialCheckInDate ?? today, 1)
  );
  const [roomNumber, setRoomNumber] = useState(initialRoomNumber ?? 'S1');
  const [guestsCount, setGuestsCount] = useState(2);
  const [source, setSource] = useState<BookingSource>('Direct');
  const [status, setStatus] = useState<BookingStatus>('Confirmed');
  const [specialRequests, setSpecialRequests] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const baseCheckIn = initialCheckInDate ?? today;
    setCheckInDate(baseCheckIn);
    setCheckOutDate(addDaysISO(baseCheckIn, 1));
    setError(null);
    setGuestName('');
    setGuestPhone('');
    setGuestCity('');
    setSpecialRequests('');
    setGuestsCount(2);
    setSource('Direct');
    setStatus('Confirmed');

    if (initialRoomNumber && rooms.some((r) => r.roomNumber === initialRoomNumber)) {
      setRoomNumber(initialRoomNumber);
      return;
    }

    const firstAvailable = rooms.find(
      (r) =>
        r.status !== 'Maintenance' &&
        !findOverlappingBooking(
          bookings,
          r.roomNumber,
          baseCheckIn,
          addDaysISO(baseCheckIn, 1)
        )
    );
    setRoomNumber(firstAvailable?.roomNumber ?? rooms[0]?.roomNumber ?? 'S1');
  }, [isOpen, initialRoomNumber, initialCheckInDate, rooms, bookings, today]);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.roomNumber === roomNumber) ?? rooms[0],
    [rooms, roomNumber]
  );

  const nights = useMemo(
    () => Math.max(1, diffNights(checkInDate, checkOutDate)),
    [checkInDate, checkOutDate]
  );

  const maxCapacity = selectedRoom?.maxCapacity ?? selectedRoom?.capacity ?? 4;
  const isS1 = selectedRoom?.roomNumber === 'S1';
  const extraGuestsCount = isS1 && guestsCount > 4 ? guestsCount - 4 : 0;
  const stayEstimate = (selectedRoom?.sampleRatePerNight ?? 3000) * nights + extraGuestsCount * 500 * nights;

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateNewBooking({
      guestName,
      guestPhone,
      roomNumber,
      checkInDate,
      checkOutDate,
      guestsCount,
      rooms,
      bookings,
    });

    if (!validation.valid) {
      if (validation.errorKey) {
        setError(t(validation.errorKey, validation.errorParams));
      } else {
        setError(validation.error ?? 'Invalid booking details.');
      }
      return;
    }

    onCreateBooking({
      roomNumber,
      roomCategory: selectedRoom?.category ?? 'Standard Cottage',
      guest: {
        fullName: guestName.trim(),
        phone: guestPhone.trim(),
        city: guestCity.trim() || undefined,
        specialRequests: specialRequests.trim() || undefined,
      },
      checkInDate,
      checkOutDate,
      guestsCount,
      extraGuestsCount,
      source,
      status,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px]">
      <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-3xl border-2 border-stone-200 bg-white p-6 shadow-2xl sm:p-7">
        <div className="flex items-center justify-between border-b border-stone-200 pb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-stone-900">
              {t('newBookingModal.modalTitle')}
            </h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Sun Shine Home Stay, Malvan • 9 Rooms
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-semibold text-rose-900">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4 text-sm">
          {/* Room Selection */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.roomNumberLabel')} *
              </label>
              <select
                value={roomNumber}
                onChange={(e) => {
                  setRoomNumber(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-900 focus:border-teal-700 focus:outline-none"
              >
                <optgroup label="Standard Cottages & Rooms">
                  {rooms
                    .filter((r) => r.roomNumber.startsWith('S'))
                    .map((r) => (
                      <option key={r.roomNumber} value={r.roomNumber}>
                        {r.roomNumber} — {r.name} (₹{r.sampleRatePerNight})
                      </option>
                    ))}
                </optgroup>
                <optgroup label="Deluxe Sea-Facing Rooms">
                  {rooms
                    .filter((r) => r.roomNumber.startsWith('B'))
                    .map((r) => (
                      <option key={r.roomNumber} value={r.roomNumber}>
                        {r.roomNumber} — {r.name} (₹{r.sampleRatePerNight})
                      </option>
                    ))}
                </optgroup>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.roomCategoryLabel')}
              </label>
              <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs font-bold text-stone-700">
                {selectedRoom?.category} • {formatINR(selectedRoom?.sampleRatePerNight ?? 3000)} / night
              </div>
            </div>
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.checkInDateLabel')} *
              </label>
              <input
                type="date"
                required
                value={checkInDate}
                onChange={(e) => {
                  setCheckInDate(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.checkOutDateLabel')} *
              </label>
              <input
                type="date"
                required
                value={checkOutDate}
                onChange={(e) => {
                  setCheckOutDate(e.target.value);
                  setError(null);
                }}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900"
              />
            </div>
          </div>

          {/* Guest Name & Phone */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.guestNameLabel')}
              </label>
              <input
                type="text"
                required
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="e.g. Ramesh Patil"
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.guestPhoneLabel')}
              </label>
              <input
                type="tel"
                required
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                placeholder="10-digit mobile number"
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900 focus:outline-none"
              />
            </div>
          </div>

          {/* City & Guest Count */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.guestCityLabel')}
              </label>
              <input
                type="text"
                value={guestCity}
                onChange={(e) => setGuestCity(e.target.value)}
                placeholder="e.g. Pune, Mumbai"
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-stone-900"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.guestsCountLabel')} (Max: {maxCapacity})
              </label>
              <input
                type="number"
                min={1}
                max={maxCapacity}
                value={guestsCount}
                onChange={(e) => setGuestsCount(Number(e.target.value))}
                className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900 text-center"
              />
            </div>

            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-stone-700 mb-1">
                {t('newBookingModal.bookingSourceLabel')}
              </label>
              <select
                value={source}
                onChange={(e) => setSource(e.target.value as BookingSource)}
                className="w-full rounded-xl border border-stone-300 bg-white px-2 py-2 text-xs font-bold text-stone-800"
              >
                <option value="Direct">{t('sources.direct')}</option>
                <option value="Walk-in">{t('sources.walkIn')}</option>
                <option value="MakeMyTrip">{t('sources.makeMyTrip')}</option>
                <option value="Goibibo">{t('sources.goibibo')}</option>
                <option value="Agoda">{t('sources.agoda')}</option>
                <option value="Booking.com">{t('sources.bookingCom')}</option>
              </select>
            </div>
          </div>

          {/* Capacity Notes Alert */}
          <div className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 text-xs text-stone-600">
            {isS1 ? (
              <span className="font-semibold text-emerald-800">
                ✓ S1 Cottage: Capacity 4 guests + allows 1 extra guest at ₹500/night.
                {extraGuestsCount > 0 && ` (1 extra guest selected)`}
              </span>
            ) : selectedRoom?.roomNumber.startsWith('B') ? (
              <span className="font-semibold text-stone-700">
                • Deluxe Sea-Facing {selectedRoom?.roomNumber}: Maximum 3 guests. No additional guests allowed.
              </span>
            ) : (
              <span className="font-semibold text-stone-700">
                • {selectedRoom?.name}: Maximum {selectedRoom?.capacity} guests.
              </span>
            )}
          </div>

          {/* Stay Estimate Preview */}
          <div className="flex items-center justify-between rounded-2xl border-2 border-teal-200 bg-teal-50/60 p-3.5 text-xs sm:text-sm">
            <span className="font-bold text-stone-800">
              {t('newBookingModal.estStayCharges')} ({nights} {nights === 1 ? t('common.night') : t('common.nights')})
            </span>
            <span className="text-base sm:text-lg font-black text-[#0f292e]">
              {formatINR(stayEstimate)}
            </span>
          </div>

          {/* Buttons */}
          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-stone-200">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              {t('newBookingModal.cancelBtn')}
            </button>
            <button
              type="submit"
              className="rounded-xl bg-[#0f292e] px-5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-[#173a41] shadow-xs cursor-pointer"
            >
              {t('newBookingModal.createBtn')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
