import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  LogIn,
  LogOut,
  ReceiptIndianRupee,
  UserPlus,
} from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { BookingStatusBadge } from '../components/StatusBadge';
import type { NewBookingInput } from '../hooks/useHmsState';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Bill,
  Booking,
  BookingStatus,
  GuestDetails,
  Room,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { validateNewBooking } from '../utils/bookingValidation';
import {
  addDaysISO,
  formatFullDate,
  formatINR,
  formatShortDate,
  getTodayISO,
} from '../utils/dateUtils';

interface CheckInOutPageProps {
  rooms: Room[];
  bookings: Booking[];
  bills: Bill[];
  onCheckInExisting: (
    bookingId: string,
    status: BookingStatus,
    guestPatch?: Partial<GuestDetails>
  ) => void;
  onWalkInCheckIn: (input: NewBookingInput) => void;
  onCheckOut: (bookingId: string, status: BookingStatus) => void;
  onOpenBillingForBooking: (bookingId: string) => void;
}

export const CheckInOutPage: React.FC<CheckInOutPageProps> = ({
  rooms,
  bookings,
  bills,
  onCheckInExisting,
  onWalkInCheckIn,
  onCheckOut,
  onOpenBillingForBooking,
}) => {
  const { t } = useTranslation();
  const today = getTodayISO();

  // Pending arrivals
  const pendingArrivals = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Confirmed' || b.status === 'Pending'
      ),
    [bookings]
  );

  // Active staying guests
  const activeStays = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in'),
    [bookings]
  );

  const [selectedArrivalId, setSelectedArrivalId] = useState<string>(
    pendingArrivals[0]?.id ?? ''
  );
  const selectedArrival = pendingArrivals.find((b) => b.id === selectedArrivalId);

  const [arrivalIdType, setArrivalIdType] =
    useState<GuestDetails['idType']>('Aadhaar');
  const [arrivalIdLastFour, setArrivalIdLastFour] = useState('');
  const [arrivalCity, setArrivalCity] = useState('');
  const [arrivalVehicle, setArrivalVehicle] = useState('');

  // Walk-in form
  const availableRooms = useMemo(
    () => rooms.filter((r) => r.status === 'Available'),
    [rooms]
  );

  const [walkInName, setWalkInName] = useState('');
  const [walkInPhone, setWalkInPhone] = useState('');
  const [walkInCity, setWalkInCity] = useState('');
  const [walkInIdLastFour, setWalkInIdLastFour] = useState('');
  const [walkInVehicle, setWalkInVehicle] = useState('');
  const [walkInRoom, setWalkInRoom] = useState(
    availableRooms[0]?.roomNumber ?? 'S1'
  );
  const [walkInNights, setWalkInNights] = useState(1);
  const [walkInGuests, setWalkInGuests] = useState(2);
  const [walkInError, setWalkInError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const handleExistingCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedArrival) return;
    onCheckInExisting(selectedArrival.id, 'Checked-in', {
      idType: arrivalIdType,
      idLastFour: arrivalIdLastFour.trim() || selectedArrival.guest.idLastFour,
      city: arrivalCity.trim() || selectedArrival.guest.city,
      vehicleNumber: arrivalVehicle.trim() || selectedArrival.guest.vehicleNumber,
    });
    showToast(
      `✓ Done! ${selectedArrival.guest.fullName} is now checked into Room #${selectedArrival.roomNumber}.`
    );
    setArrivalIdLastFour('');
    setArrivalCity('');
    setArrivalVehicle('');
  };

  const handleWalkInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setWalkInError(null);
    const checkOutDate = addDaysISO(today, Math.max(1, walkInNights));
    const roomObj = rooms.find((r) => r.roomNumber === walkInRoom);

    const validation = validateNewBooking({
      guestName: walkInName,
      guestPhone: walkInPhone,
      roomNumber: walkInRoom,
      checkInDate: today,
      checkOutDate,
      guestsCount: walkInGuests,
      rooms,
      bookings,
    });

    if (!validation.valid) {
      if (validation.errorKey) {
        setWalkInError(t(validation.errorKey, validation.errorParams));
      } else {
        setWalkInError(validation.error ?? 'Could not check in guest.');
      }
      return;
    }

    const isS1 = walkInRoom === 'S1';
    const extraGuestsCount = isS1 && walkInGuests > 4 ? walkInGuests - 4 : 0;

    onWalkInCheckIn({
      roomNumber: walkInRoom,
      roomCategory: roomObj?.category ?? 'Standard Cottage',
      guest: {
        fullName: walkInName.trim(),
        phone: walkInPhone.trim(),
        city: walkInCity.trim() || undefined,
        idType: 'Aadhaar',
        idLastFour: walkInIdLastFour.trim() || undefined,
        vehicleNumber: walkInVehicle.trim() || undefined,
      },
      checkInDate: today,
      checkOutDate,
      guestsCount: walkInGuests,
      extraGuestsCount,
      source: 'Walk-in',
      status: 'Checked-in',
    });

    showToast(
      `✓ Done! Walk-in guest ${walkInName.trim()} checked into Room #${walkInRoom}. Room marked Occupied.`
    );
    setWalkInName('');
    setWalkInPhone('');
    setWalkInCity('');
    setWalkInIdLastFour('');
    setWalkInVehicle('');
    setWalkInNights(1);
    setWalkInGuests(2);
  };

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title={t('checkin.bannerTitle')}
        message={t('checkin.bannerMsg')}
      />

      {toast && (
        <div className="flex items-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-950 shadow-md">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Grid: Arrivals + Walk-in */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Box 1: Expected Arrivals */}
        <section className="flex flex-col justify-between rounded-3xl border-2 border-stone-200 bg-white p-6 shadow-xs space-y-5">
          <div>
            <div className="flex items-center gap-2.5 border-b border-stone-200 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-[#0f292e]">
                <LogIn className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-stone-900">
                  {t('checkin.expectedArrivals')}
                </h3>
                <p className="text-xs text-stone-500">
                  {pendingArrivals.length} scheduled reservations
                </p>
              </div>
            </div>

            {pendingArrivals.length === 0 ? (
              <div className="mt-5 rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-500">
                <p className="text-sm font-bold">{t('checkin.noArrivals')}</p>
                <p className="text-xs text-stone-400 mt-1">
                  New advance reservations will appear here automatically.
                </p>
              </div>
            ) : (
              <form onSubmit={handleExistingCheckIn} className="mt-4 space-y-4 text-xs sm:text-sm">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    Select Guest Arrival:
                  </label>
                  <select
                    value={selectedArrivalId}
                    onChange={(e) => setSelectedArrivalId(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-900"
                  >
                    {pendingArrivals.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.guest.fullName} — Room #{b.roomNumber} ({b.roomCategory}) [{b.bookingCode}]
                      </option>
                    ))}
                  </select>
                </div>

                {selectedArrival && (
                  <div className="rounded-2xl border border-stone-200 bg-stone-50 p-3.5 space-y-1.5 text-xs text-stone-700">
                    <div className="flex justify-between">
                      <span className="font-bold">Phone:</span>
                      <span>{selectedArrival.guest.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold">Dates:</span>
                      <span>
                        {formatFullDate(selectedArrival.checkInDate)} to {formatFullDate(selectedArrival.checkOutDate)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-bold">Source:</span>
                      <span>{selectedArrival.source}</span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      {t('checkin.idTypeLabel')}
                    </label>
                    <select
                      value={arrivalIdType}
                      onChange={(e) => setArrivalIdType(e.target.value as any)}
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    >
                      <option value="Aadhaar">Aadhaar Card</option>
                      <option value="Driving License">Driving License</option>
                      <option value="Passport">Passport</option>
                      <option value="Voter ID">Voter ID</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      {t('checkin.idLastFourLabel')}
                    </label>
                    <input
                      type="text"
                      maxLength={8}
                      value={arrivalIdLastFour}
                      onChange={(e) => setArrivalIdLastFour(e.target.value)}
                      placeholder="e.g. 5432"
                      className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!selectedArrival}
                  className="w-full rounded-xl bg-[#0f292e] py-3 text-sm font-bold text-white shadow-md hover:bg-[#173a41] transition cursor-pointer"
                >
                  {t('checkin.completeCheckInBtn')}
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Box 2: Instant Walk-In Check-In */}
        <section className="flex flex-col justify-between rounded-3xl border-2 border-stone-200 bg-white p-6 shadow-xs space-y-4">
          <div>
            <div className="flex items-center gap-2.5 border-b border-stone-200 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-50 text-[#c27d38]">
                <UserPlus className="h-5 w-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-stone-900">
                  {t('checkin.walkInCheckIn')}
                </h3>
                <p className="text-xs text-stone-500">
                  Allocate an empty room immediately for a walk-in guest
                </p>
              </div>
            </div>

            {walkInError && (
              <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-semibold text-rose-900">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{walkInError}</span>
              </div>
            )}

            <form onSubmit={handleWalkInSubmit} className="mt-3 space-y-3 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.guestNameLabel')}
                  </label>
                  <input
                    type="text"
                    required
                    value={walkInName}
                    onChange={(e) => setWalkInName(e.target.value)}
                    placeholder="Guest name"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.phoneLabel')}
                  </label>
                  <input
                    type="tel"
                    required
                    value={walkInPhone}
                    onChange={(e) => setWalkInPhone(e.target.value)}
                    placeholder="10-digit mobile number"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.selectRoomLabel')}
                  </label>
                  <select
                    value={walkInRoom}
                    onChange={(e) => setWalkInRoom(e.target.value)}
                    className="w-full rounded-xl border-2 border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-900"
                  >
                    {availableRooms.map((r) => (
                      <option key={r.roomNumber} value={r.roomNumber}>
                        {r.roomNumber} — {r.name} (₹{r.sampleRatePerNight})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.nightsLabel')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={walkInNights}
                    onChange={(e) => setWalkInNights(Math.max(1, Number(e.target.value)))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-center font-bold"
                  />
                </div>

                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.guestsCountLabel')}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={walkInRoom === 'S1' ? 5 : 4}
                    value={walkInGuests}
                    onChange={(e) => setWalkInGuests(Number(e.target.value))}
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs text-center font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.cityLabel')}
                  </label>
                  <input
                    type="text"
                    value={walkInCity}
                    onChange={(e) => setWalkInCity(e.target.value)}
                    placeholder="e.g. Kolhapur"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-stone-700 mb-1">
                    {t('checkin.idLastFourLabel')}
                  </label>
                  <input
                    type="text"
                    maxLength={4}
                    value={walkInIdLastFour}
                    onChange={(e) => setWalkInIdLastFour(e.target.value)}
                    placeholder="e.g. 9812"
                    className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={availableRooms.length === 0}
                className="w-full rounded-xl bg-[#c27d38] py-3 text-sm font-bold text-white shadow-md hover:bg-[#b06d2c] transition cursor-pointer"
              >
                {t('checkin.completeCheckInBtn')}
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Box 3: Current Stays & Check-Out */}
      <section className="rounded-3xl border-2 border-stone-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between border-b border-stone-200 pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <LogOut className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-lg font-bold text-stone-900">
                {t('checkin.stayingGuests')}
              </h3>
              <p className="text-xs text-stone-500">
                {activeStays.length} occupied rooms in hotel
              </p>
            </div>
          </div>
        </div>

        {activeStays.length === 0 ? (
          <div className="rounded-2xl border-2 border-dashed border-stone-300 p-8 text-center text-stone-500">
            <p className="text-sm font-bold">{t('checkin.noStays')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {activeStays.map((b) => {
              const bill = bills.find((bl) => bl.bookingId === b.id);
              const bt = bill ? calculateBillTotals(bill) : null;
              const hasDue = (bt?.balanceDue ?? 0) > 0;

              return (
                <div
                  key={b.id}
                  className="flex flex-col justify-between rounded-2xl border-2 border-stone-200 bg-stone-50/60 p-4 shadow-2xs hover:border-[#0f292e] transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-black text-stone-900">
                        Room #{b.roomNumber}
                      </span>
                      <BookingStatusBadge status={b.status} />
                    </div>

                    <div>
                      <p className="text-sm font-black text-stone-900">
                        {b.guest.fullName}
                      </p>
                      <p className="text-xs text-stone-600 font-semibold">{b.guest.phone}</p>
                    </div>

                    <div className="text-xs text-stone-600 space-y-0.5 border-t border-stone-200 pt-2">
                      <p>
                        Stay: <strong>{formatShortDate(b.checkInDate)} to {formatShortDate(b.checkOutDate)}</strong>
                      </p>
                      <p>{b.guestsCount} guests ({b.roomCategory})</p>
                    </div>

                    {bt && (
                      <div className="rounded-xl border border-stone-200 bg-white p-2.5 text-xs">
                        <div className="flex justify-between">
                          <span>Total Bill:</span>
                          <strong>{formatINR(bt.grandTotal)}</strong>
                        </div>
                        <div className="flex justify-between mt-1">
                          <span>Balance Due:</span>
                          <strong className={hasDue ? 'text-amber-800' : 'text-emerald-800'}>
                            {formatINR(bt.balanceDue)}
                          </strong>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 flex items-center gap-2 border-t border-stone-200 pt-3">
                    <button
                      type="button"
                      onClick={() => onOpenBillingForBooking(b.id)}
                      className="flex-1 rounded-xl border border-stone-300 bg-white py-2 text-xs font-bold text-stone-800 hover:bg-stone-100 transition cursor-pointer text-center"
                    >
                      <ReceiptIndianRupee className="h-3.5 w-3.5 inline mr-1 text-[#c27d38]" />
                      Folio
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (hasDue) {
                          if (
                            !window.confirm(
                              `Notice: Room #${b.roomNumber} has ₹${bt?.balanceDue} balance due. Settle payment and check out?`
                            )
                          ) {
                            return;
                          }
                        }
                        onCheckOut(b.id, 'Checked-out');
                        showToast(`✓ Room #${b.roomNumber} checked out. Room marked Available.`);
                      }}
                      className="flex-1 rounded-xl bg-[#0f292e] py-2 text-xs font-bold text-white hover:bg-[#173a41] transition cursor-pointer text-center"
                    >
                      {t('checkin.checkOutBtn')}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
