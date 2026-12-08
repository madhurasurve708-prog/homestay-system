import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Check,
  Clock3,
  MapPin,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AMENITY_MR, ROOM_DESC_MR } from '../../data/bilingualPublicCopy';
import { PHOTO_ASSETS, resolveRoomPhotoUrl } from '../../data/photoAssets';
import { usePublicBootstrap } from '../../hooks/usePublicBootstrap';
import { tRoomCategory, tRoomName } from '../../i18n/labelHelpers';
import { useTranslation } from '../../i18n/LanguageContext';
import { formatINR } from '../../utils/dateUtils';

export const RoomDetailsPage: React.FC = () => {
  const { roomNumber } = useParams<{ roomNumber: string }>();
  const { rooms, settings, customPhotoOverrides } = usePublicBootstrap();
  const { language, t } = useTranslation();

  const room = useMemo(
    () =>
      rooms.find((r) => r.roomNumber.toLowerCase() === (roomNumber || '').toLowerCase()) ??
      rooms[0],
    [rooms, roomNumber]
  );

  const galleryPhotos = useMemo(() => {
    if (!room) return [];
    const primaryUrl = resolveRoomPhotoUrl(room, customPhotoOverrides);
    const list: { id: string; url: string; label: string; caption: string }[] = [];
    if (primaryUrl) {
      list.push({
        id: `room-${room.roomNumber}`,
        url: primaryUrl,
        label: room.name,
        caption: room.description || room.name,
      });
    }
    const ids = room.photoIds?.length ? room.photoIds : [room.photoId || 'standard-cottage'];
    for (const id of ids) {
      const asset = PHOTO_ASSETS[id];
      if (asset?.url && asset.url !== primaryUrl) {
        list.push({
          id: asset.id,
          url: asset.url,
          label: asset.label,
          caption: asset.caption,
        });
      }
    }
    return list;
  }, [room, customPhotoOverrides]);

  const [activePhotoIndex, setActivePhotoIndex] = useState(0);

  if (!room) {
    return (
      <div className="mx-auto max-w-4xl px-5 py-24 text-center">
        <h1 className="font-display text-4xl text-[#18362e]">Room not found</h1>
        <Link
          to="/rooms"
          className="mt-6 inline-flex rounded-full bg-[#183a31] px-6 py-3 text-xs font-bold uppercase text-white"
        >
          {t('pub.rooms.backToAll')}
        </Link>
      </div>
    );
  }

  const isDeluxe =
    (room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Deluxe';

  return (
    <section className="bg-[#fbfaf7] pb-24">
      <div className="bg-[#102820] px-5 pb-12 pt-10 text-white lg:px-8">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/rooms"
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ddb975] hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" /> {t('pub.rooms.backToAll')}
          </Link>
          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-block rounded-full border border-[#ddb975]/50 bg-[#183a31] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#efdbad]">
                {room.roomNumber} ·{' '}
                {isDeluxe ? t('pub.booking.deluxeRoom') : t('pub.booking.standardRoom')}
              </span>
              <h1 className="mt-3 font-display text-4xl sm:text-6xl">
                {tRoomName(room, language)}
              </h1>
              <p className="mt-2 flex items-center gap-2 text-xs text-white/75">
                <MapPin className="h-4 w-4 text-[#ddb975]" /> {t('pub.home.locationLine')}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/60">
                {t('pub.rooms.nightlyTariff')}
              </p>
              <p className="font-display text-4xl text-[#efdbad]">
                {formatINR(room.sampleRatePerNight)}
                <span className="ml-1 font-sans text-xs font-normal text-white/70">
                  {t('pub.home.perNight')}
                </span>
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-10 lg:grid-cols-[1.2fr_.8fr] lg:px-8">
        <div className="space-y-8">
          <div className="space-y-3">
            <div className="overflow-hidden rounded-[1.5rem] border border-[#e6dfd2] bg-white shadow-sm">
              <img
                src={galleryPhotos[activePhotoIndex]?.url ?? PHOTO_ASSETS['exterior-main']?.url ?? `${import.meta.env.BASE_URL}images/verified/photo-1.jpg`}
                alt={galleryPhotos[activePhotoIndex]?.caption ?? room.name}
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
            {galleryPhotos.length > 1 && (
              <div className="flex flex-wrap gap-3">
                {galleryPhotos.map((photo, idx) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setActivePhotoIndex(idx)}
                    className={`overflow-hidden rounded-xl border-2 transition ${
                      idx === activePhotoIndex
                        ? 'border-[#b58b4c] shadow-md'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={photo.url ?? ''} alt={photo.label} className="h-20 w-28 object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-[#e7e0d4] bg-white p-6 sm:p-8">
            <h2 className="font-display text-3xl text-[#18362e]">{t('pub.rooms.aboutRoom')}</h2>
            <p className="mt-3 text-sm leading-7 text-stone-600">
              {language === 'mr'
                ? ROOM_DESC_MR[isDeluxe ? 'Deluxe' : 'Standard']
                : room.description || room.notes}
            </p>

            <div className="mt-6 grid gap-4 border-y border-[#eee8dd] py-5 sm:grid-cols-3">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-[#a88045]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    {t('pub.rooms.occupancyLabel')}
                  </p>
                  <p className="text-sm font-bold text-[#18362e]">
                    {t('pub.rooms.upToGuests', { n: room.maxCapacity })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <BedDouble className="h-5 w-5 text-[#a88045]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    {t('pub.rooms.categoryLabel')}
                  </p>
                  <p className="text-sm font-bold text-[#18362e]">
                    {tRoomCategory(room.roomType, language)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Sparkles className="h-5 w-5 text-[#a88045]" />
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                    {t('pub.rooms.statusLabel')}
                  </p>
                  <p className="text-sm font-bold text-[#18362e]">
                    {room.status === 'Maintenance'
                      ? t('pub.rooms.maintenance')
                      : t('pub.rooms.bookable')}
                  </p>
                </div>
              </div>
            </div>

            <h3 className="mt-6 font-display text-2xl text-[#18362e]">
              {t('pub.rooms.amenitiesTitle')}
            </h3>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {(room.amenities || ['Double Bed', 'Attached Bathroom', 'Wi-Fi', 'Fresh Linen']).map(
                (amenity) => (
                  <div
                    key={amenity}
                    className="flex items-center gap-2 rounded-xl border border-[#ebe4d7] bg-[#faf8f3] px-3.5 py-2.5 text-xs font-semibold text-[#2d4a3d]"
                  >
                    <Check className="h-4 w-4 shrink-0 text-[#b58b4c]" />
                    <span>{language === 'mr' ? AMENITY_MR[amenity] || amenity : amenity}</span>
                  </div>
                )
              )}
            </div>
            {room.extraGuestAllowed && (
              <p className="mt-5 rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                {language === 'mr'
                  ? `रूम ${room.roomNumber} मध्ये १ अतिरिक्त पाहुणा (${formatINR(room.extraGuestRate || 500)} प्रति रात्र) चालेल.`
                  : `Room ${room.roomNumber} permits 1 additional guest at ${formatINR(room.extraGuestRate || 500)} per night.`}
              </p>
            )}
          </div>
        </div>

        {/* Informational Homestay & Concierge Panel (No Public Room Booking) */}
        <aside className="h-fit rounded-2xl border border-[#e5ded2] bg-white p-6 shadow-md sm:p-7 lg:sticky lg:top-24">
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9c7842]">
            {room.roomNumber} · {settings.propertyName}
          </p>
          <h2 className="mt-2 font-display text-3xl text-[#18362e]">
            {language === 'mr' ? 'रूम माहिती व संपर्क' : 'Room Tariff & Information'}
          </h2>

          <div className="mt-5 space-y-3 rounded-xl border border-[#eee8dd] bg-[#faf7f0] p-4 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-stone-600">{t('pub.rooms.nightlyTariff')}</span>
              <strong className="text-lg text-[#9b763f]">
                {formatINR(room.sampleRatePerNight)} {t('pub.home.perNight')}
              </strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-600">{t('pub.home.checkIn')}</span>
              <strong>{settings.checkInTime}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-600">{t('pub.home.checkOut')}</span>
              <strong>{settings.checkOutTime}</strong>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-stone-600">GST</span>
              <strong>{settings.defaultTaxPercent}%</strong>
            </div>
          </div>

          <div className="mt-5 space-y-2.5 rounded-xl border border-[#eee8dd] p-4 text-xs text-stone-600">
            <p className="flex items-center gap-2 font-semibold text-[#18362e]">
              <Clock3 className="h-4 w-4 text-[#a88045]" />
              {t('pub.restaurant.lunchRule', { time: settings.lunchOrderCutoff })}
            </p>
            <p className="flex items-center gap-2 font-semibold text-[#18362e]">
              <Phone className="h-4 w-4 text-[#a88045]" />
              {settings.contactPhone}
            </p>
          </div>

          <div className="mt-6 space-y-3">
            <Link
              to="/contact"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#183a31] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#245247]"
            >
              {t('pub.home.contactDeskBtn')} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/restaurant"
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#b58b4c] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#9b763f] transition hover:bg-[#faf7f0]"
            >
              {t('pub.experiences.viewMenuBtn')}
            </Link>
          </div>
        </aside>
      </div>
    </section>
  );
};
