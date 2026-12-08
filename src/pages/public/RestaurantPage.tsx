import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Clock3, Fish, Search, Utensils, UtensilsCrossed } from 'lucide-react';
import { useHms } from '../../context/HmsContext';
import { DISH_DESC_MR } from '../../data/bilingualPublicCopy';
import { resolveFoodPhotoUrl } from '../../data/photoAssets';
import { tDishName, tFoodCategory } from '../../i18n/labelHelpers';
import { useTranslation } from '../../i18n/LanguageContext';
import type { FoodCategory } from '../../types/hms';
import { formatINR } from '../../utils/dateUtils';

type MenuFilter = 'All' | 'Breakfast' | 'Veg' | 'Non-Veg' | 'Fish Thali' | 'Fish Fry';

const filters: MenuFilter[] = ['All', 'Breakfast', 'Veg', 'Non-Veg', 'Fish Thali', 'Fish Fry'];

function filterMatches(filter: MenuFilter, category: FoodCategory): boolean {
  if (filter === 'All') return true;
  if (filter === 'Veg') return category === 'Vegetarian';
  if (filter === 'Non-Veg') return category === 'Non-Vegetarian';
  return filter === category;
}

export const RestaurantPage: React.FC = () => {
  const { state } = useHms();
  const { foodMenu: menuItems, settings, customPhotoOverrides } = state;
  const { language, t } = useTranslation();

  const [activeFilter, setActiveFilter] = useState<MenuFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filterLabels: Record<MenuFilter, string> = {
    All: t('pub.restaurant.catAll'),
    Breakfast: t('pub.restaurant.catBreakfast'),
    Veg: t('pub.restaurant.catVeg'),
    'Non-Veg': t('pub.restaurant.catNonVeg'),
    'Fish Thali': t('pub.restaurant.catFishThali'),
    'Fish Fry': t('pub.restaurant.catFishFry'),
  };

  const items = useMemo(
    () =>
      menuItems.map((item) => ({
        ...item,
        displayName: tDishName(item, language),
        displayDescription:
          language === 'mr'
            ? item.descriptionMr ||
              DISH_DESC_MR[item.id] ||
              item.description ||
              'ताज्या कोकणी मसाल्यात घरगुती पद्धतीने तयार.'
            : item.description || 'Freshly prepared with care in our Malvani kitchen.',
        photo: resolveFoodPhotoUrl(item, customPhotoOverrides),
      })),
    [menuItems, customPhotoOverrides, language]
  );

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (!filterMatches(activeFilter, item.category)) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameMr || '').toLowerCase().includes(q) ||
        item.displayDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [items, activeFilter, searchQuery]);

  const categoryBadgeLabel = (cat: FoodCategory) => tFoodCategory(cat, language);

  return (
    <section className="bg-[#f7f4ed] pb-20">
      {/* Restaurant Hero Banner */}
      <div className="relative overflow-hidden bg-[#102820] px-4 pb-12 pt-14 text-white sm:px-6 sm:pb-16 lg:px-8">
        <div className="absolute inset-0 opacity-20">
          <img
            src="/images/food/f-fth-1.jpg"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d251f]/95 via-[#0d251f]/88 to-[#0d251f]/60" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#dfc58e]">
              {t('pub.restaurant.eyebrow')}
            </p>
            <h1 className="mt-3 max-w-2xl font-display text-4xl leading-tight sm:text-5xl lg:text-6xl">
              {t('pub.restaurant.title1')}
              <br />
              {t('pub.restaurant.title2')}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80">
              {t('pub.restaurant.subtitle')}
            </p>
          </div>

          <div className="relative w-full max-w-sm">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/60" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'mr'
                  ? 'मेनूमधील पदार्थ शोधा (उदा. सुरमई, पोहे)…'
                  : 'Search dishes (e.g. Surmai, Misal, Pohe)…'
              }
              aria-label={language === 'mr' ? 'मेनूमधील पदार्थ शोधा' : 'Search menu dishes'}
              className="h-11 w-full rounded-full border border-white/25 bg-white/10 pl-10 pr-4 text-xs text-white placeholder:text-white/65 outline-none focus:border-[#dfc58e]"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        {/* Dining Rules & Timings Strip */}
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Clock3, t('pub.restaurant.lunchRule', { time: settings.lunchOrderCutoff })],
            [Clock3, t('pub.restaurant.dinnerRule', { time: settings.dinnerOrderCutoff })],
            [Utensils, t('pub.restaurant.freshRule')],
            [Fish, t('pub.restaurant.fishRule')],
          ].map(([Icon, text]) => (
            <div
              key={text as string}
              className="flex items-center gap-3 rounded-xl border border-[#e7e0d4] bg-white px-4 py-3.5 shadow-sm"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#edf1e9] text-[#486a4f]">
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-xs font-semibold leading-5 text-[#34483c]">{text as string}</p>
            </div>
          ))}
        </div>

        {/* Category Filter Tabs */}
        <div
          className="mt-8 flex gap-2 overflow-x-auto pb-2"
          role="tablist"
          aria-label={language === 'mr' ? 'पदार्थ प्रकार' : 'Food categories'}
        >
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              role="tab"
              aria-selected={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
              className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${
                activeFilter === filter
                  ? 'bg-[#173a32] text-white shadow-md'
                  : 'border border-[#ded7ca] bg-white text-[#52645a] hover:border-[#af8b52] hover:text-[#173a32]'
              }`}
            >
              {filterLabels[filter]}
            </button>
          ))}
        </div>

        {/* Menu Showcase Grid (Informational Only — No Cart / No Public Ordering) */}
        <motion.div
          layout
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item) => (
              <motion.article
                key={item.id}
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e9e1d5] bg-white shadow-[0_6px_24px_rgba(27,46,36,0.05)] transition hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(27,46,36,0.12)]"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#ece7dc]">
                    {item.photo ? (
                      <img
                        src={item.photo}
                        alt={`${item.displayName} — ${settings.propertyName}`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center bg-[#e9e3d7] px-6 text-center text-xs font-semibold text-stone-500">
                        <UtensilsCrossed className="mb-1.5 h-6 w-6 text-[#9b763f]" />
                        <span>{item.displayName}</span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#fffdf8]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#355140] shadow-sm">
                      {categoryBadgeLabel(item.category)}
                    </span>
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        item.isAvailable
                          ? 'bg-emerald-900/90 text-emerald-100'
                          : 'bg-rose-900/90 text-rose-100'
                      }`}
                    >
                      {item.isAvailable
                        ? t('pub.restaurant.available')
                        : t('pub.restaurant.soldOut')}
                    </span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h2 className="font-display text-xl font-bold text-[#1d3730]">
                          {item.displayName}
                        </h2>
                        {language === 'en' && item.nameMr && (
                          <p className="text-[11px] font-medium text-stone-500">{item.nameMr}</p>
                        )}
                      </div>
                      <strong className="shrink-0 whitespace-nowrap rounded-lg bg-[#faf5ea] px-2.5 py-1 text-base font-bold text-[#9b733b]">
                        {formatINR(item.samplePrice)}
                      </strong>
                    </div>
                    <p className="mt-2.5 text-xs leading-5 text-stone-600">
                      {item.displayDescription}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-[#eee9e0] bg-[#fbfaf7] px-5 py-3 text-[11px] font-semibold text-[#3f584c]">
                  <span>{categoryBadgeLabel(item.category)}</span>
                  <span
                    className={
                      item.isAvailable ? 'text-emerald-800 font-bold' : 'text-rose-700 font-bold'
                    }
                  >
                    {item.isAvailable
                      ? t('pub.restaurant.available')
                      : t('pub.restaurant.soldOut')}
                  </span>
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>

        {visibleItems.length === 0 && (
          <div className="mt-8 rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500">
            {language === 'mr'
              ? 'निवडलेल्या प्रकारात किंवा शोधात कोणताही पदार्थ आढळला नाही.'
              : 'No dishes match your search or category filter.'}
          </div>
        )}
      </div>
    </section>
  );
};
