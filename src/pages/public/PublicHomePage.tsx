import React from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  BedDouble,
  Car,
  ChevronRight,
  Clock3,
  Compass,
  Fish,
  MapPin,
  Quote,
  ShieldCheck,
  Sparkles,
  Star,
  UtensilsCrossed,
  Waves,
  Wifi,
  Wind,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { VERIFIED_PROPERTY_GALLERY } from '../../data/photoAssets';
import { usePublicBootstrap } from '../../hooks/usePublicBootstrap';
import { useTranslation } from '../../i18n/LanguageContext';
import { formatINR } from '../../utils/dateUtils';

const reveal = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

export const PublicHomePage: React.FC = () => {
  const { rooms, menuItems, settings } = usePublicBootstrap();
  const { language, t } = useTranslation();

  const standardRooms = rooms.filter((r) =>
    r.categoryGroup ? r.categoryGroup === 'Standard' : r.roomNumber.startsWith('S')
  );
  const deluxeRooms = rooms.filter((r) =>
    r.categoryGroup ? r.categoryGroup === 'Deluxe' : r.roomNumber.startsWith('B')
  );

  const standardRate = standardRooms.length
    ? Math.min(...standardRooms.map((r) => r.sampleRatePerNight))
    : 3000;
  const deluxeRate = deluxeRooms.length
    ? Math.min(...deluxeRooms.map((r) => r.sampleRatePerNight))
    : 4500;

  const foodHighlights = menuItems.filter((item) =>
    [
      'Pohe',
      'Ghavna Chutney',
      'Chicken Thali',
      'Surmai (King Fish) Thali',
      'Pomfret Fry',
      'Veg Thali',
    ].includes(item.name)
  );

  const malvanLandmarks =
    language === 'mr'
      ? [
          {
            name: 'मालवण रॉक गार्डन',
            distance: '२ मिनिटे पायी',
            detail: 'आमच्या गल्लीशेजारीच सूर्यास्त पाहण्यासाठी सुप्रसिद्ध खडकाळ किनारा व बगीचा.',
          },
          {
            name: 'सिंधुदुर्ग जलदुर्ग',
            distance: 'जेटी ५ मिनिटांवर',
            detail: 'मालवण जेटीवरून सकाळच्या फेरी बोटीने १७व्या शतकातील ऐतिहासिक सागरी किल्ल्याची सफर.',
          },
          {
            name: 'चिवला व तारकर्ली किनारे',
            distance: '५–१५ मिनिटे',
            detail: 'स्वच्छ निळे पाणी, डॉल्फिन सफारी आणि स्कूबा डायव्हिंगसाठी प्रसिद्ध किनारे.',
          },
        ]
      : [
          {
            name: 'Malvan Rock Garden',
            distance: '2 min walk',
            detail: 'Iconic sunset promenade and dramatic coastal boulders right beside our lane.',
          },
          {
            name: 'Sindhudurg Sea Fort',
            distance: '5 min to jetty',
            detail: '17th-century Maratha sea fortress accessible via morning ferries from Malvan Jetty.',
          },
          {
            name: 'Chivla & Tarkarli Beaches',
            distance: '5–15 min drive',
            detail: 'Calm crescent bays famous for crystal water, dolphin spotting, and scuba diving.',
          },
        ];

  const testimonials =
    language === 'mr'
      ? [
          {
            guest: 'स्नेहा आणि रोहन देशमुख',
            city: 'पुणे',
            quote:
              'रॉक गार्डनपासून अगदी जवळ अत्यंत स्वच्छ रूम्स, आणि येथील सुरमई थाळीची चव तर अविस्मरणीय होती. कोकणातील घरच्यासारखा पाहुणचार मिळाला.',
          },
          {
            guest: 'अमिताभ कुलकर्णी',
            city: 'मुंबई',
            quote:
              'आई-वडील आणि मुलांसाठी डीलक्स एसी रूममध्ये राहण्याचा अनुभव उत्तम होता. शांत नारळाची बाग, सुरक्षित पार्किंग आणि सकाळची घावणे-चटणी अप्रतिम होती.',
          },
          {
            guest: 'प्रशांत सावंत',
            city: 'कोल्हापूर',
            quote:
              'स्वच्छ कॉटेजेस आणि आपुलकीची सेवा. सिंधुदुर्ग किल्ला व तारकर्ली फिरण्यासाठी सर्वोत्तम ठिकाण.',
          },
        ]
      : [
          {
            guest: 'Sneha & Rohan Deshmukh',
            city: 'Pune',
            quote:
              'Spotless rooms steps from Rock Garden, and the Surmai Thali was unforgettable. Felt like staying with warm family in Konkan.',
          },
          {
            guest: 'Amitabh Kulkarni',
            city: 'Mumbai',
            quote:
              'Stayed in a Deluxe AC room with our parents and kids. Peaceful coconut grove, courtyard parking, and delicious morning ghavna chutney.',
          },
          {
            guest: 'Prashant Sawant',
            city: 'Kolhapur',
            quote:
              'Clean cottages, honest hospitality, and a serene coastal lane. Perfect base to explore Sindhudurg Fort and Tarkarli.',
          },
        ];

  return (
    <>
      {/* Cinematic Hero (Informational Showcase — No Public Room Booking) */}
      <section className="relative min-h-[760px] overflow-hidden bg-[#10241f] text-white sm:min-h-[840px]">
        <img
          src="/images/verified/photo-1.jpg"
          alt="Sun Shine Home Stay nestled among coconut palms in Malvan"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[62%_50%]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,24,20,0.90)_0%,rgba(8,24,20,0.62)_50%,rgba(8,24,20,0.18)_100%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#081812]/80 via-transparent to-[#081812]/25" />

        <div className="relative mx-auto flex min-h-[760px] max-w-[1440px] items-center px-5 pb-36 pt-32 sm:min-h-[840px] lg:px-12">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.14 } } }}
            className="max-w-3xl"
          >
            <motion.p
              variants={reveal}
              className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.32em] text-[#e2c283] sm:text-xs"
            >
              <span className="h-px w-9 bg-[#e2c283]" /> {t('pub.home.eyebrow')}
            </motion.p>
            <motion.h1
              variants={reveal}
              className="mt-5 font-display text-5xl leading-[1.05] sm:text-6xl md:text-7xl lg:text-[82px]"
            >
              {t('pub.home.heroTitle1')}
              <br />
              <span className="italic text-[#efdbad]">{t('pub.home.heroTitle2')}</span>
            </motion.h1>
            <motion.p
              variants={reveal}
              className="mt-6 max-w-xl text-sm leading-7 text-white/85 sm:text-base sm:leading-8"
            >
              {t('pub.home.heroDesc')}
            </motion.p>
            <motion.div variants={reveal} className="mt-8 flex flex-wrap gap-3.5">
              <Link
                to="/rooms"
                className="inline-flex items-center gap-3 rounded-full bg-[#c39a5a] px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-[#102820] shadow-xl transition hover:bg-[#d8b775]"
              >
                {t('pub.home.bookStayBtn')} <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/restaurant"
                className="inline-flex items-center gap-3 rounded-full border border-white/50 bg-white/10 px-7 py-4 text-xs font-bold uppercase tracking-[0.14em] text-white backdrop-blur-sm transition hover:border-white hover:bg-white/15"
              >
                {t('pub.home.exploreRoomsBtn')}
              </Link>
            </motion.div>
            <motion.div
              variants={reveal}
              className="mt-10 flex flex-wrap items-center gap-5 text-xs text-white/80"
            >
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#e2c283]" /> {t('pub.home.locationLine')}
              </span>
              <span className="inline-flex items-center gap-2">
                <BedDouble className="h-4 w-4 text-[#e2c283]" /> {t('pub.home.roomsLine')}
              </span>
            </motion.div>
          </motion.div>

          <a
            href="#welcome"
            className="absolute bottom-32 right-7 hidden items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-white/75 [writing-mode:vertical-rl] lg:flex"
          >
            {t('pub.home.discoverMore')} <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        {/* Floating Coastal Highlights Strip (Informational Only) */}
        <div className="absolute inset-x-0 bottom-5 z-10 px-4 sm:px-6 lg:px-12">
          <div className="mx-auto grid max-w-6xl gap-3 rounded-2xl border border-[#e6dcc8] bg-[#fffdf8]/98 p-4 text-[#20372e] shadow-[0_24px_70px_rgba(3,14,10,0.4)] backdrop-blur-md sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:items-center lg:rounded-full lg:px-7 lg:py-4">
            <div className="flex items-center gap-3 lg:border-r lg:border-[#e7dfd1] lg:pr-5">
              <BedDouble className="h-5 w-5 shrink-0 text-[#a88045]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {t('pub.nav.rooms')}
                </p>
                <p className="text-xs font-bold text-[#102820]">{t('pub.home.roomsLine')}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 lg:border-r lg:border-[#e7dfd1] lg:pr-5">
              <UtensilsCrossed className="h-5 w-5 shrink-0 text-[#a88045]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  {t('pub.nav.restaurant')}
                </p>
                <p className="text-xs font-bold text-[#102820]">
                  {language === 'mr' ? '२२ अस्सल मालवणी पदार्थ' : '22 Malvani Coastal Dishes'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 shrink-0 text-[#a88045]" />
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                  Malvan, 416606
                </p>
                <p className="text-xs font-bold text-[#102820]">{t('pub.home.facBeach')}</p>
              </div>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#102820] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#e5c27b] transition hover:bg-[#183a31]"
            >
              {t('pub.home.fullGallery')} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Welcome Section */}
      <section
        id="welcome"
        className="mx-auto grid max-w-7xl gap-12 px-5 py-20 sm:py-28 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8"
      >
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={reveal}
          className="relative mx-auto w-full max-w-[620px]"
        >
          <img
            src="/images/verified/photo-2.jpg"
            alt="Warm wooden-bed guest room at Sun Shine Home Stay"
            loading="lazy"
            className="h-[390px] w-[84%] rounded-[2rem] object-cover shadow-lg sm:h-[490px]"
          />
          <div className="absolute bottom-0 right-0 w-[52%] rounded-2xl border-[8px] border-[#fbfaf7] bg-[#19392f] p-5 text-white shadow-xl sm:p-7">
            <Sparkles className="h-5 w-5 text-[#e0c58f]" />
            <p className="mt-3 font-display text-xl sm:text-2xl">{t('pub.home.quoteTitle')}</p>
            <p className="mt-2 text-[11px] leading-5 text-white/75 sm:text-xs">
              {t('pub.home.quoteSub')}
            </p>
          </div>
          <span className="absolute -left-2 top-7 -z-10 h-40 w-40 rounded-full border border-[#c7a86f]/55 sm:-left-5 sm:top-10 sm:h-56 sm:w-56" />
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={reveal}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9c7842]">
            {t('pub.home.welcomeEyebrow')}
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight text-[#18362e] sm:text-5xl">
            {t('pub.home.welcomeTitle1')}
            <br />
            {t('pub.home.welcomeTitle2')}
          </h2>
          <p className="mt-6 text-sm leading-8 text-[#5d685c] sm:text-base">
            {t('pub.home.welcomeDesc')}
          </p>
          <div className="mt-8 grid grid-cols-2 gap-4 border-y border-[#e7e0d4] py-6 sm:grid-cols-3">
            {[
              [Wifi, t('pub.home.facWifi')],
              [Wind, t('pub.home.facAc')],
              [UtensilsCrossed, t('pub.home.facKitchen')],
              [Car, t('pub.home.facParking')],
              [Waves, t('pub.home.facBeach')],
              [ShieldCheck, t('pub.home.facFamily')],
            ].map(([Icon, text]) => (
              <div
                key={text as string}
                className="flex items-center gap-2.5 text-xs font-semibold text-[#3f574b]"
              >
                <Icon className="h-4 w-4 shrink-0 text-[#a88045]" /> {text as string}
              </div>
            ))}
          </div>
          <Link
            to="/about"
            className="mt-7 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#183a31] transition hover:text-[#a88045]"
          >
            {t('pub.home.discoverStory')} <ChevronRight className="h-4 w-4" />
          </Link>
        </motion.div>
      </section>

      {/* Room Highlights: Standard & Deluxe with ACTUAL hotel photos */}
      <section className="bg-[#f0ede4] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={reveal}
            className="flex flex-wrap items-end justify-between gap-5"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9c7842]">
                {t('pub.home.roomsEyebrow')}
              </p>
              <h2 className="mt-3 font-display text-4xl text-[#18362e] sm:text-5xl">
                {t('pub.home.roomsTitle')}
              </h2>
            </div>
            <NavLink
              to="/rooms"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#264b3c] hover:text-[#9c7842]"
            >
              {t('pub.home.exploreAll9')} <ArrowRight className="h-4 w-4" />
            </NavLink>
          </motion.div>

          <div className="mt-10 grid gap-7 lg:grid-cols-2">
            {[
              {
                name: t('pub.home.stdTitle'),
                slug: 'Standard' as const,
                description: t('pub.home.stdDesc'),
                rate: standardRate,
                image: '/images/verified/photo-2.jpg',
                tag:
                  language === 'mr'
                    ? `${standardRooms.length} स्टँडर्ड रूम्स · कमाल ५ पाहुणे (S1)`
                    : `${standardRooms.length} Standard Rooms · Up to 5 Guests (S1)`,
                highlights:
                  language === 'mr'
                    ? ['लाकडी डबल बेड', 'संलग्न बाथरूम', 'वाय-फाय', 'आवार पार्किंग']
                    : ['Wooden Double Bed', 'Attached Bath', 'Wi-Fi', 'Courtyard Access'],
                actionLabel: t('pub.home.bookStandard'),
              },
              {
                name: t('pub.home.dlxTitle'),
                slug: 'Deluxe' as const,
                description: t('pub.home.dlxDesc'),
                rate: deluxeRate,
                image: '/images/verified/photo-3.jpeg',
                tag:
                  language === 'mr'
                    ? `${deluxeRooms.length} डीलक्स रूम्स · स्प्लिट एसी व बाल्कनी`
                    : `${deluxeRooms.length} Deluxe Rooms · Split AC & Balcony`,
                highlights:
                  language === 'mr'
                    ? ['स्प्लिट एसी', 'एलईडी टीव्ही', 'कोव्ह लाइटिंग', 'बाल्कनी सुविधा']
                    : ['Split AC', 'LED TV', 'Cove Lighting', 'Balcony Access'],
                actionLabel: t('pub.home.bookDeluxe'),
              },
            ].map((cat) => (
              <motion.article
                key={cat.slug}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.15 }}
                variants={reveal}
                className="group overflow-hidden rounded-[1.75rem] border border-[#e5dccb] bg-white shadow-[0_10px_40px_rgba(24,42,33,0.08)]"
              >
                <div className="relative h-[280px] overflow-hidden sm:h-[360px]">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <span className="absolute left-5 top-5 rounded-full bg-[#fffdf8]/95 px-4 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#284438] shadow-sm">
                    {cat.tag}
                  </span>
                </div>
                <div className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-3xl text-[#18362e]">{cat.name}</h3>
                      <p className="mt-2 max-w-lg text-sm leading-6 text-stone-600">
                        {cat.description}
                      </p>
                    </div>
                    <div className="text-left sm:text-right">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                        {t('pub.home.startingFrom')}
                      </p>
                      <p className="text-2xl font-bold text-[#9b763f]">
                        {formatINR(cat.rate)}
                        <span className="ml-1 text-xs font-normal text-stone-500">
                          {t('pub.home.perNight')}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {cat.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full border border-[#e8dfd0] bg-[#faf7f1] px-3 py-1 text-[11px] font-semibold text-[#3f594c]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#eee8dd] pt-5">
                    <Link
                      to={`/rooms?category=${cat.slug}`}
                      className="text-xs font-bold uppercase tracking-wider text-[#264b3c] hover:text-[#9b763f]"
                    >
                      {t('pub.home.viewRooms')}
                    </Link>
                    <Link
                      to={`/rooms?category=${cat.slug}`}
                      className="inline-flex items-center gap-2 rounded-full bg-[#183a31] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#245247]"
                    >
                      {cat.actionLabel} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Restaurant & Food Highlights */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:py-24 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.15fr] lg:items-center">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9c7842]">
              {t('pub.home.kitchenEyebrow')}
            </p>
            <h2 className="mt-3 font-display text-4xl leading-tight text-[#18362e] sm:text-5xl">
              {t('pub.home.kitchenTitle1')}
              <br />
              {t('pub.home.kitchenTitle2')}
            </h2>
            <p className="mt-5 text-sm leading-7 text-stone-600 sm:text-base">
              {t('pub.home.kitchenDesc')}
            </p>
            <div className="mt-6 space-y-2.5 rounded-2xl border border-[#e7dfd1] bg-[#f8f5ee] p-5 text-xs text-[#314b3f]">
              <p className="flex items-center gap-2 font-semibold">
                <Clock3 className="h-4 w-4 text-[#a88045]" />
                {t('pub.restaurant.lunchRule', { time: settings.lunchOrderCutoff })} ·{' '}
                {t('pub.restaurant.dinnerRule', { time: settings.dinnerOrderCutoff })}
              </p>
              <p className="flex items-center gap-2 font-semibold">
                <Fish className="h-4 w-4 text-[#a88045]" />
                {language === 'mr' ? t('pub.restaurant.fishRule') : settings.fishNotice}
              </p>
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                to="/restaurant"
                className="inline-flex items-center gap-2 rounded-full bg-[#183a31] px-6 py-4 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#285548]"
              >
                {t('pub.home.exploreMenuBtn')} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-2">
            {foodHighlights.map((dish) => (
              <Link
                key={dish.id}
                to="/restaurant"
                className="group flex items-center justify-between gap-3 rounded-2xl border border-[#e7e0d4] bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-[#c3a36d] hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#f3efe6] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#7f6339]">
                    {dish.category}
                  </span>
                  <h3 className="mt-2 font-display text-xl text-[#18362e] group-hover:text-[#9c7842]">
                    {dish.name}
                  </h3>
                  {dish.nameMr && <p className="text-xs text-stone-500">{dish.nameMr}</p>}
                </div>
                <span className="shrink-0 text-base font-bold text-[#9b763f]">
                  {formatINR(dish.samplePrice)}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Malvan Tourism & Location */}
      <section className="relative overflow-hidden bg-[#142e27] py-20 text-white sm:py-24">
        <img
          src="/images/verified/photo-1.jpg"
          alt="Sun Shine Home Stay coastal surroundings"
          loading="lazy"
          className="absolute inset-0 h-full w-full object-cover opacity-20"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#102820]/95 via-[#102820]/88 to-[#102820]/70" />
        <div className="relative mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#e1c48b]">
                {t('pub.home.malvanEyebrow')}
              </p>
              <h2 className="mt-3 font-display text-4xl leading-tight sm:text-5xl">
                {t('pub.home.malvanTitle1')}
                <br />
                {t('pub.home.malvanTitle2')}
              </h2>
            </div>
            <Link
              to="/experiences"
              className="inline-flex items-center gap-2 rounded-full border border-white/35 px-6 py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/10"
            >
              <Compass className="h-4 w-4 text-[#e1c48b]" /> {t('pub.home.viewMapBtn')}
            </Link>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {malvanLandmarks.map((spot) => (
              <div
                key={spot.name}
                className="rounded-2xl border border-white/15 bg-white/5 p-6 backdrop-blur-sm"
              >
                <span className="inline-block rounded-full bg-[#c39a5a]/20 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#efdbad]">
                  {spot.distance}
                </span>
                <h3 className="mt-4 font-display text-2xl text-white">{spot.name}</h3>
                <p className="mt-2 text-sm leading-6 text-white/75">{spot.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Property Gallery Preview using ALL 6 verified photos */}
      <section className="bg-[#f0ede4] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9c7842]">
                {t('pub.home.galleryEyebrow')}
              </p>
              <h2 className="mt-3 font-display text-4xl text-[#18362e] sm:text-5xl">
                {t('pub.home.galleryTitle')}
              </h2>
            </div>
            <NavLink
              to="/gallery"
              className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#264b3c] hover:text-[#9c7842]"
            >
              {t('pub.home.fullGallery')} <ArrowRight className="h-4 w-4" />
            </NavLink>
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 lg:grid-cols-3">
            {VERIFIED_PROPERTY_GALLERY.map((asset) => (
              <Link
                to="/gallery"
                key={asset.id}
                className="group relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#e3dac9] bg-white shadow-sm"
              >
                <img
                  src={asset.url ?? ''}
                  alt={asset.caption}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b201a]/85 via-[#0b201a]/40 to-transparent p-4 text-white">
                  <p className="text-xs font-bold tracking-wide">{asset.label}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Guest Testimonials */}
      <section className="bg-[#fbfaf7] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-[#9c7842]">
              {t('pub.home.testimonialsEyebrow')}
            </p>
            <h2 className="mt-3 font-display text-4xl text-[#18362e] sm:text-5xl">
              {t('pub.home.testimonialsTitle')}
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {testimonials.map((item) => (
              <article
                key={item.guest}
                className="flex flex-col justify-between rounded-2xl border border-[#e8dfd0] bg-white p-7 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <Quote className="h-6 w-6 text-[#c79a55]" />
                    <div className="flex gap-0.5 text-[#c79a55]">
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-7 text-stone-600">“{item.quote}”</p>
                </div>
                <div className="mt-6 border-t border-[#f0eae0] pt-4">
                  <p className="font-display text-xl text-[#18362e]">{item.guest}</p>
                  <p className="text-xs text-stone-400">{item.city}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA (No Public Booking) */}
      <section className="relative overflow-hidden border-t border-[#e8dfd0] bg-[#f4efe4] px-5 py-20 sm:py-24">
        <div className="relative mx-auto max-w-4xl text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#9c7842]">
            {t('pub.home.ctaEyebrow')}
          </p>
          <h2 className="mt-4 font-display text-4xl leading-tight text-[#18362e] sm:text-6xl">
            {t('pub.home.ctaTitle1')}
            <br />
            <span className="italic">{t('pub.home.ctaTitle2')}</span>
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-stone-600">
            {t('pub.home.ctaDesc')}
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              to="/rooms"
              className="inline-flex items-center gap-3 rounded-full bg-[#b58b4c] px-8 py-4 text-xs font-bold uppercase tracking-wider text-white shadow-lg transition hover:bg-[#a47b3f]"
            >
              {t('pub.home.planStayBtn')} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/contact"
              className="inline-flex items-center gap-3 rounded-full border border-[#183a31]/30 bg-white px-8 py-4 text-xs font-bold uppercase tracking-wider text-[#183a31] transition hover:border-[#183a31]"
            >
              {t('pub.home.contactDeskBtn')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
