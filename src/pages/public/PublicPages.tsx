import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BedDouble,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { useHms } from '../../context/HmsContext';
import { AMENITY_MR, ROOM_DESC_MR } from '../../data/bilingualPublicCopy';
import { PHOTO_ASSETS, resolveRoomPhotoUrl, VERIFIED_PROPERTY_GALLERY } from '../../data/photoAssets';
import { usePublicBootstrap } from '../../hooks/usePublicBootstrap';
import { tRoomName } from '../../i18n/labelHelpers';
import { useTranslation } from '../../i18n/LanguageContext';
import { formatINR } from '../../utils/dateUtils';
import { RestaurantPage } from './RestaurantPage';

export const PublicRoomsPage: React.FC = () => {
  const { rooms, customPhotoOverrides } = usePublicBootstrap();
  const { language, t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');
  const [filter, setFilter] = useState<'All' | 'Standard' | 'Deluxe'>(
    initialCategory === 'Standard' || initialCategory === 'Deluxe' ? initialCategory : 'All'
  );

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat === 'Standard' || paramCat === 'Deluxe') {
      setFilter(paramCat);
    } else if (!paramCat) {
      setFilter('All');
    }
  }, [searchParams]);

  const handleFilterChange = (next: 'All' | 'Standard' | 'Deluxe') => {
    setFilter(next);
    if (next === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ category: next });
    }
  };

  const filteredRooms = useMemo(() => {
    return rooms.filter((room) => {
      const group = room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
      if (filter === 'Standard') return group === 'Standard';
      if (filter === 'Deluxe') return group === 'Deluxe';
      return true;
    });
  }, [rooms, filter]);

  const standardCount = rooms.filter(
    (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Standard'
  ).length;
  const deluxeCount = rooms.length - standardCount;

  return (
    <section className="bg-[#f7f4ed] pb-24">
      <div className="bg-[#102820] px-5 pb-14 pt-14 text-white sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
            {t('pub.rooms.eyebrow')}
          </p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl">{t('pub.rooms.title')}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">
            {t('pub.rooms.subtitle')}
          </p>

          <div className="mt-8 flex flex-wrap gap-2.5">
            {[
              { id: 'All' as const, label: `${t('pub.rooms.allTab')} (${rooms.length})` },
              { id: 'Standard' as const, label: `${t('pub.rooms.stdTab')} (${standardCount})` },
              { id: 'Deluxe' as const, label: `${t('pub.rooms.dlxTab')} (${deluxeCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleFilterChange(tab.id)}
                className={`rounded-full px-5 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
                  filter === tab.id
                    ? 'bg-[#c79a55] text-white shadow-md'
                    : 'border border-white/25 bg-white/5 text-white/85 hover:bg-white/10'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-10 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredRooms.map((room) => {
            const isDeluxe =
              (room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) ===
              'Deluxe';
            const roomPhotoUrl = resolveRoomPhotoUrl(room, customPhotoOverrides);
            const displayRoomName = tRoomName(room, language);
            const descriptionText =
              language === 'mr'
                ? ROOM_DESC_MR[isDeluxe ? 'Deluxe' : 'Standard']
                : room.description || room.notes;

            return (
              <motion.article
                key={room.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-[#e6dfd2] bg-white shadow-[0_8px_30px_rgba(24,42,33,0.06)] transition hover:-translate-y-1 hover:shadow-[0_16px_42px_rgba(24,42,33,0.12)]"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-[#eae4d8]">
                  {roomPhotoUrl ? (
                    <img
                      src={roomPhotoUrl}
                      alt={`${displayRoomName} (${room.category})`}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center bg-[#ede7dc] px-4 text-center text-xs font-semibold text-stone-500">
                      <BedDouble className="mb-1.5 h-6 w-6 text-[#9b763f]" />
                      <span>{displayRoomName}</span>
                    </div>
                  )}
                  <div className="absolute left-4 top-4 flex items-center gap-2">
                    <span className="rounded-full bg-[#102820]/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                      {room.roomNumber}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                        isDeluxe ? 'bg-[#c79a55] text-white' : 'bg-[#fffdf8]/95 text-[#183a31]'
                      }`}
                    >
                      {isDeluxe ? t('pub.booking.deluxeRoom') : t('pub.booking.standardRoom')}
                    </span>
                  </div>
                  <span
                    className={`absolute right-4 top-4 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                      room.status === 'Maintenance'
                        ? 'bg-stone-800/90 text-white'
                        : 'bg-emerald-900/85 text-emerald-100'
                    }`}
                  >
                    {room.status === 'Maintenance'
                      ? t('pub.rooms.maintenance')
                      : t('pub.rooms.bookable')}
                  </span>
                </div>

                <div className="flex flex-1 flex-col justify-between p-6">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-2xl text-[#18362e]">{displayRoomName}</h2>
                        <p className="mt-1 flex items-center gap-1.5 text-xs text-stone-500">
                          <Users className="h-3.5 w-3.5 text-[#a88045]" />
                          {t('pub.rooms.upToGuests', { n: room.maxCapacity })}
                          {room.extraGuestAllowed && ` ${t('pub.rooms.extraAllowed')}`}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#9b763f]">
                          {formatINR(room.sampleRatePerNight)}
                        </p>
                        <p className="text-[10px] text-stone-400">{t('pub.home.perNight')}</p>
                      </div>
                    </div>

                    <p className="mt-3 text-xs leading-6 text-stone-600">{descriptionText}</p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {(room.amenities || ['Double Bed', 'Attached Bath', 'Wi-Fi'])
                        .slice(0, 4)
                        .map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 rounded-full border border-[#ebe4d7] bg-[#faf7f1] px-2.5 py-1 text-[10px] font-semibold text-[#3f584c]"
                          >
                            <Check className="h-3 w-3 text-[#b58b4c]" />
                            {language === 'mr' ? AMENITY_MR[item] || item : item}
                          </span>
                        ))}
                    </div>
                  </div>

                  <div className="mt-6 flex items-center gap-2.5 border-t border-[#eee8dd] pt-4">
                    <Link
                      to={`/rooms/${room.roomNumber}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#183a31] py-3 text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-[#245247]"
                    >
                      {t('pub.rooms.viewDetails')} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const PublicRestaurantPage = RestaurantPage;

export const PublicGalleryPage: React.FC = () => {
  const { language, t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState<number | null>(null);
  const [tagFilter, setTagFilter] = useState<'all' | 'property' | 'standard' | 'deluxe' | 'coast'>('all');

  const galleryItems = useMemo(
    () => [
      ...VERIFIED_PROPERTY_GALLERY.map((asset) => ({
        src: asset.url ?? '',
        alt: asset.caption,
        caption: asset.label,
        tagKey:
          asset.category === 'exterior'
            ? ('property' as const)
            : asset.category === 'deluxe'
              ? ('deluxe' as const)
              : ('standard' as const),
      })),
      {
        src: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85',
        alt: 'Warm coastal horizon near Malvan',
        caption: language === 'mr' ? 'कोकण किनारपट्टी (मालवण परिसर)' : 'Konkan Coastline (Malvan Surroundings)',
        tagKey: 'coast' as const,
      },
      {
        src: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21?auto=format&fit=crop&w=1400&q=85',
        alt: 'Arabian Sea waves near Sindhudurg',
        caption: language === 'mr' ? 'अरबी समुद्राच्या लाटा (सिंधुदुर्ग परिसर)' : 'Arabian Sea Breeze (Malvan Surroundings)',
        tagKey: 'coast' as const,
      },
    ],
    [language]
  );

  const visibleGallery = useMemo(
    () =>
      tagFilter === 'all' ? galleryItems : galleryItems.filter((g) => g.tagKey === tagFilter),
    [galleryItems, tagFilter]
  );

  useEffect(() => {
    if (selectedImage === null) return undefined;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedImage(null);
      if (event.key === 'ArrowLeft')
        setSelectedImage((c) =>
          c === null ? c : (c - 1 + visibleGallery.length) % visibleGallery.length
        );
      if (event.key === 'ArrowRight')
        setSelectedImage((c) => (c === null ? c : (c + 1) % visibleGallery.length));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedImage, visibleGallery.length]);

  const changeImage = (direction: number) => {
    setSelectedImage((current) => {
      if (current === null) return current;
      return (current + direction + visibleGallery.length) % visibleGallery.length;
    });
  };

  const tagLabels: Record<'all' | 'property' | 'standard' | 'deluxe' | 'coast', string> = {
    all: t('pub.gallery.all'),
    property: t('pub.gallery.property'),
    standard: t('pub.gallery.standard'),
    deluxe: t('pub.gallery.deluxe'),
    coast: t('pub.gallery.coast'),
  };

  return (
    <section className="bg-[#f7f4ed] pb-24">
      <div className="bg-[#102820] px-5 pb-14 pt-14 text-white sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
            {t('pub.gallery.eyebrow')}
          </p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl">{t('pub.gallery.title')}</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-white/75">
            {t('pub.gallery.subtitle')}
          </p>
          <div className="mt-7 flex flex-wrap gap-2">
            {(['all', 'property', 'standard', 'deluxe', 'coast'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setTagFilter(key);
                  setSelectedImage(null);
                }}
                className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                  tagFilter === key
                    ? 'bg-[#c79a55] text-white'
                    : 'border border-white/25 bg-white/5 text-white/85 hover:bg-white/10'
                }`}
              >
                {tagLabels[key]}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-10 lg:px-8">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleGallery.map((image, index) => (
            <motion.button
              key={image.src + image.caption}
              type="button"
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              onClick={() => setSelectedImage(index)}
              className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#e5dccb] bg-white text-left shadow-sm"
              aria-label={`Open image: ${image.caption}`}
            >
              <img
                src={image.src}
                alt={image.alt}
                loading="lazy"
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <span className="absolute left-3.5 top-3.5 rounded-full bg-[#102820]/85 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#efdbad]">
                {tagLabels[image.tagKey]}
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b201a]/85 via-[#0b201a]/35 to-transparent px-5 pb-4 pt-12 text-xs font-semibold text-white">
                {image.caption}
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {selectedImage !== null && visibleGallery[selectedImage] && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Gallery image viewer"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] grid place-items-center bg-[#07140f]/95 p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              type="button"
              aria-label="Close image viewer"
              className="absolute right-5 top-5 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/25 text-white hover:bg-white/10"
              onClick={() => setSelectedImage(null)}
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:left-7"
              onClick={(event) => {
                event.stopPropagation();
                changeImage(-1);
              }}
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <motion.figure
              key={selectedImage}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-h-[88vh] max-w-5xl text-center"
              onClick={(event) => event.stopPropagation()}
            >
              <img
                src={visibleGallery[selectedImage].src}
                alt={visibleGallery[selectedImage].alt}
                className="mx-auto max-h-[76vh] max-w-full rounded-xl object-contain"
              />
              <figcaption className="mt-4 text-sm font-medium text-white/85">
                {visibleGallery[selectedImage].caption}
              </figcaption>
            </motion.figure>
            <button
              type="button"
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full bg-white/10 text-white hover:bg-white/20 sm:right-7"
              onClick={(event) => {
                event.stopPropagation();
                changeImage(1);
              }}
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export const PublicAboutPage: React.FC = () => {
  const { settings } = usePublicBootstrap();
  const { language, t } = useTranslation();

  const highlights =
    language === 'mr'
      ? [
          {
            icon: BedDouble,
            title: '९ आरामदायी रूम्स',
            desc: '५ तळमजल्यावरील स्टँडर्ड रूम्स व कॉटेज आणि ४ बाल्कनीसह एसी डीलक्स रूम्स.',
          },
          {
            icon: Sparkles,
            title: 'ताजे घरगुती जेवण',
            desc: 'अस्सल मालवणी थाळी, ताजे फिश फ्राय आणि कोकणी नाश्ता ऑर्डरनुसार ताजा बनवला जातो.',
          },
          {
            icon: Compass,
            title: 'किनारपट्टीजवळचे ठिकाण',
            desc: 'रॉक गार्डन २ मिनिटांवर, सिंधुदुर्ग जेटी ५ मिनिटांवर आणि चिवला व तारकर्ली जवळ.',
          },
        ]
      : [
          {
            icon: BedDouble,
            title: '9 Thoughtful Rooms',
            desc: 'Choose from 5 Standard ground-floor cottages & rooms or 4 air-conditioned Deluxe rooms with balcony access.',
          },
          {
            icon: Sparkles,
            title: 'Freshly Cooked Meals',
            desc: 'Authentic Malvani thalis, coastal fish fry, and homestyle breakfast cooked fresh on order.',
          },
          {
            icon: Compass,
            title: 'Prime Coastal Location',
            desc: '2 minutes to Rock Garden, 5 minutes to Sindhudurg Jetty, and easy drives to Chivla & Tarkarli.',
          },
        ];

  return (
    <section className="bg-[#f7f4ed] pb-24">
      <div className="bg-[#102820] px-5 pb-16 pt-14 text-white sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
            {t('pub.about.eyebrow')}
          </p>
          <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight sm:text-6xl">
            {t('pub.about.title1')}
            <br />
            {t('pub.about.title2')}
          </h1>
        </div>
      </div>

      <div className="mx-auto max-w-7xl space-y-16 px-5 pt-12 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <img
            src={PHOTO_ASSETS['exterior-main']?.url ?? `${import.meta.env.BASE_URL}images/verified/photo-1.jpg`}
            alt="Sun Shine Home Stay in Medha Rajkot, Malvan"
            className="h-[340px] w-full rounded-[1.5rem] object-cover shadow-lg sm:h-[480px]"
          />
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-[#9c7842]">
              {settings.propertyName}
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-[#18362e] sm:text-5xl">
              {t('pub.about.welcomeTitle1')}
              <br />
              {t('pub.about.welcomeTitle2')}
            </h2>
            <p className="mt-5 text-sm leading-8 text-stone-600">{t('pub.about.p1')}</p>
            <p className="mt-4 text-sm leading-8 text-stone-600">{t('pub.about.p2')}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/rooms"
                className="inline-flex items-center gap-2 rounded-full bg-[#173a32] px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#285548]"
              >
                {t('pub.home.exploreAll9')} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-[#9d875a]/60 bg-white px-6 py-3.5 text-xs font-bold uppercase tracking-wider text-[#284b3c] hover:border-[#173a32]"
              >
                {t('pub.footer.visitContact')} <MapPin className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {highlights.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-[#e6dfd2] bg-white p-7 shadow-sm"
            >
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#f3efe6] text-[#9b763f]">
                <card.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-2xl text-[#18362e]">{card.title}</h3>
              <p className="mt-2 text-sm leading-6 text-stone-600">{card.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export const PublicContactPage: React.FC = () => {
  const { settings } = usePublicBootstrap();
  const { submitContactEnquiry } = useHms();
  const { language, t } = useTranslation();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [success, setSuccess] = useState(false);

  const sendEnquiry = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setFeedback('');
    setSuccess(false);
    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = String(formData.get('name') || '');
    const phone = String(formData.get('phone') || '');
    const email = String(formData.get('email') || '');
    const message = String(formData.get('message') || '');

    submitContactEnquiry({ name, phone, email, message });
    form.reset();
    setFeedback(t('pub.contact.sentToast'));
    setSuccess(true);
    setBusy(false);
  };

  const waNumber = (settings.whatsappNumber || '919823000000').replace(/\D/g, '');

  return (
    <section className="bg-[#f7f4ed] pb-24">
      <div className="bg-[#102820] px-5 pb-14 pt-14 text-white sm:pb-20 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
            {t('pub.contact.eyebrow')}
          </p>
          <h1 className="mt-4 font-display text-5xl sm:text-6xl">{t('pub.contact.title')}</h1>
        </div>
      </div>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 pt-10 lg:grid-cols-[.9fr_1.1fr] lg:px-8">
        <div className="space-y-6">
          <div className="rounded-2xl bg-[#183a31] p-7 text-white sm:p-9">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#e2c283]">
              {t('pub.contact.visitUs')}
            </p>
            <h2 className="mt-3 font-display text-3xl">{settings.propertyName}</h2>
            <div className="mt-5 space-y-3 text-sm leading-7 text-white/80">
              <p className="flex gap-3">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#e2c283]" />
                <span>
                  {settings.address}, {settings.city}, {settings.state} {settings.pincode}
                </span>
              </p>
              <p className="flex items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#e2c283]" />
                <span>{settings.contactPhone}</span>
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href="https://maps.google.com/?q=Medha+Rajkot+Malvan+Maharashtra+416606"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-white/10"
              >
                {t('pub.contact.openMaps')} <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                  'Hello Sun Shine Home Stay, Malvan! I would like to enquire about rooms.'
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-5 py-3 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-700"
              >
                <MessageCircle className="h-4 w-4" /> {t('pub.contact.waChat')}
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#e5ded2] bg-white shadow-sm">
            <iframe
              title="Sun Shine Home Stay Malvan Map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=73.4530%2C16.0560%2C73.4700%2C16.0690&layer=mapnik&marker=16.0625%2C73.4615"
              className="h-64 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>

        <form
          onSubmit={sendEnquiry}
          className="h-fit rounded-2xl border border-[#e7e0d4] bg-white p-6 shadow-[0_8px_35px_rgba(35,47,37,0.06)] sm:p-9"
        >
          <h2 className="font-display text-3xl text-[#18362e]">{t('pub.contact.sendEnquiry')}</h2>
          <p className="mt-2 text-sm text-stone-500">{t('pub.contact.enqSub')}</p>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <label className="text-xs font-semibold text-[#526258]">
              {t('pub.contact.yourName')}
              <input
                required
                name="name"
                autoComplete="name"
                className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
              />
            </label>
            <label className="text-xs font-semibold text-[#526258]">
              {t('pub.contact.phoneNum')}
              <input
                required
                name="phone"
                type="tel"
                autoComplete="tel"
                className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
              />
            </label>
          </div>
          <label className="mt-4 block text-xs font-semibold text-[#526258]">
            {t('pub.contact.emailAddr')}
            <input
              name="email"
              type="email"
              autoComplete="email"
              className="mt-2 h-12 w-full rounded-lg border border-[#e1dacd] px-4 text-sm outline-none focus:border-[#ae8748]"
            />
          </label>
          <label className="mt-4 block text-xs font-semibold text-[#526258]">
            {t('pub.contact.yourMsg')}
            <textarea
              required
              name="message"
              rows={4}
              className="mt-2 w-full rounded-lg border border-[#e1dacd] px-4 py-3 text-sm outline-none focus:border-[#ae8748]"
              placeholder={
                language === 'mr'
                  ? 'मुक्कामाच्या तारखा, पाहुण्यांची संख्या किंवा मालवणी जेवणाची विनंती…'
                  : 'Dates, number of guests, or anything else we can help with…'
              }
            />
          </label>
          {feedback && (
            <p
              role="status"
              className={`mt-4 rounded-lg px-4 py-3 text-sm ${
                success ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
              }`}
            >
              {feedback}
            </p>
          )}
          <button
            type="submit"
            disabled={busy}
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#b58b4c] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#a47b3f] disabled:cursor-wait disabled:opacity-60"
          >
            {busy ? '...' : t('pub.contact.sendBtn')} <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </section>
  );
};
