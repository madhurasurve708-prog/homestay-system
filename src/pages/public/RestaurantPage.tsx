import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Clock3,
  Fish,
  MapPin,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Utensils,
  X,
} from 'lucide-react';
import { useHms } from '../../context/HmsContext';
import { DISH_DESC_MR } from '../../data/bilingualPublicCopy';
import { useTranslation } from '../../i18n/LanguageContext';
import type { FoodCategory, FoodMenuItem, FoodOrderStatus, PaymentMethod } from '../../types/hms';
import { formatINR } from '../../utils/dateUtils';

type MenuFilter = 'All' | 'Breakfast' | 'Veg' | 'Non-Veg' | 'Fish Thali' | 'Fish Fry';

interface MenuCardItem extends FoodMenuItem {
  description: string;
  photo: string;
}

const imageUrl = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=960&q=80`;

const itemPhotography: Record<string, string> = {
  'f-bf-1': 'photo-1556679343-c7306c1976bc',
  'f-bf-2': 'photo-1509042239860-f550ce710b93',
  'f-bf-3': 'photo-1547592180-85f173990554',
  'f-bf-4': 'photo-1589301760014-d929f3979dbc',
  'f-bf-5': 'photo-1563805042-7684c019e1cb',
  'f-bf-6': 'photo-1606755962773-d324e0a13086',
  'f-bf-7': 'photo-1525351484163-7529414344d8',
  'f-bf-8': 'photo-1604152135912-04a022e23696',
  'f-veg-1': 'photo-1540189549336-e6e99c3679fe',
  'f-veg-2': 'photo-1596797038530-2c107229654b',
  'f-nveg-1': 'photo-1565557623262-b51c2513a641',
  'f-nveg-2': 'photo-1567188040759-fb8a883dc6d8',
  'f-fth-1': 'photo-1565680018434-b513d5e5fd47',
  'f-fth-2': 'photo-1631292784640-2b24be784d5d',
  'f-fth-3': 'photo-1546833999-b9f581a1996d',
  'f-fth-4': 'photo-1574484284002-952d92456975',
  'f-fth-5': 'photo-1567337710282-00832b415979',
  'f-ffr-1': 'photo-1604908176997-125f25cc6f3d',
  'f-ffr-2': 'photo-1555939594-58d7cb561ad1',
  'f-ffr-3': 'photo-1569718212165-3a8278d5f624',
  'f-ffr-4': 'photo-1600891964599-f61ba0e24092',
  'f-ffr-5': 'photo-1559847844-5315695dadae',
};

const filters: MenuFilter[] = ['All', 'Breakfast', 'Veg', 'Non-Veg', 'Fish Thali', 'Fish Fry'];
const ORDER_STEPS: FoodOrderStatus[] = [
  'Pending',
  'Accepted',
  'Preparing',
  'Ready',
  'Served',
  'Completed',
];

function filterMatches(filter: MenuFilter, category: FoodCategory): boolean {
  if (filter === 'All') return true;
  if (filter === 'Veg') return category === 'Vegetarian';
  if (filter === 'Non-Veg') return category === 'Non-Vegetarian';
  return filter === category;
}

export const RestaurantPage: React.FC = () => {
  const { state, placeFoodOrder } = useHms();
  const { foodMenu: menuItems, settings, foodOrders } = state;
  const { language, t } = useTranslation();

  const [activeFilter, setActiveFilter] = useState<MenuFilter>('All');
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cartOpen, setCartOpen] = useState(false);

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [meal, setMeal] = useState<'Breakfast' | 'Lunch' | 'Dinner'>('Lunch');
  const [orderType, setOrderType] = useState<'Room Service' | 'Dine-in' | 'Takeaway'>('Dine-in');
  const [roomNumber, setRoomNumber] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [pickupName, setPickupName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [instructions, setInstructions] = useState('');

  const [shareGpsEnabled, setShareGpsEnabled] = useState(false);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationConfirmed, setLocationConfirmed] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [locationBusy, setLocationBusy] = useState(false);

  const [feedback, setFeedback] = useState('');
  const [activeOrderCode, setActiveOrderCode] = useState<string | null>(null);
  const [trackInput, setTrackInput] = useState('');
  const [trackError, setTrackError] = useState('');

  const activeOrder = useMemo(
    () => foodOrders.find((o) => o.orderCode === activeOrderCode) ?? null,
    [foodOrders, activeOrderCode]
  );

  const filterLabels: Record<MenuFilter, string> = {
    All: t('pub.restaurant.catAll'),
    Breakfast: t('pub.restaurant.catBreakfast'),
    Veg: t('pub.restaurant.catVeg'),
    'Non-Veg': t('pub.restaurant.catNonVeg'),
    'Fish Thali': t('pub.restaurant.catFishThali'),
    'Fish Fry': t('pub.restaurant.catFishFry'),
  };

  const statusLabels: Record<FoodOrderStatus, string> = {
    Pending: t('pub.restaurant.statusPending'),
    Accepted: t('pub.restaurant.statusAccepted'),
    Preparing: t('pub.restaurant.statusPreparing'),
    Ready: t('pub.restaurant.statusReady'),
    Served: t('pub.restaurant.statusServed'),
    Completed: t('pub.restaurant.statusCompleted'),
    Cancelled: language === 'mr' ? 'रद्द' : 'Cancelled',
  };

  const items = useMemo<MenuCardItem[]>(
    () =>
      menuItems.map((item) => ({
        ...item,
        description:
          language === 'mr'
            ? DISH_DESC_MR[item.id] || item.description || 'ताज्या चवीसह घरगुती पद्धतीने तयार.'
            : item.description || 'Freshly prepared with care.',
        photo: itemPhotography[item.id] ? imageUrl(itemPhotography[item.id]) : '',
      })),
    [menuItems, language]
  );

  const visibleItems = items.filter((item) => filterMatches(activeFilter, item.category));
  const cartItems = items.filter((item) => (quantities[item.id] ?? 0) > 0);
  const cartCount = cartItems.reduce((sum, item) => sum + quantities[item.id], 0);
  const subtotal = cartItems.reduce((sum, item) => sum + item.samplePrice * quantities[item.id], 0);
  const taxPercent = settings.restaurantTaxPercent ?? 5;
  const taxAmount = Math.round((subtotal * taxPercent) / 100);
  const cartTotal = subtotal + taxAmount;

  const changeQuantity = (id: string, delta: number) => {
    setQuantities((current) => {
      const next = Math.max(0, (current[id] ?? 0) + delta);
      if (next === 0) {
        const { [id]: _removed, ...rest } = current;
        return rest;
      }
      return { ...current, [id]: next };
    });
  };

  const requestGpsLocation = () => {
    setLocationError('');
    setLocationConfirmed(false);
    if (!navigator.geolocation) {
      setLocationError(
        language === 'mr'
          ? 'या ब्राउझरमध्ये GPS लोकेशन शेअर करण्याची सुविधा नाही.'
          : 'Location sharing is not supported by this browser.'
      );
      return;
    }
    setLocationBusy(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setLocationBusy(false);
      },
      (error) => {
        setLocationError(
          error.code === error.PERMISSION_DENIED
            ? language === 'mr'
              ? 'लोकेशन परवानगी नाकारली आहे. तुम्ही GPS शिवाय ऑर्डर देऊ शकता.'
              : 'Location permission was declined. You can continue without sharing GPS coordinates.'
            : language === 'mr'
              ? 'सध्याचे GPS लोकेशन मिळू शकले नाही.'
              : 'Your current GPS coordinates could not be obtained.'
        );
        setLocationBusy(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const handleOrder = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFeedback('');

    if (customerName.trim().length < 2) {
      setFeedback(t('validation.nameRequired'));
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setFeedback(t('validation.phoneInvalid'));
      return;
    }

    const order = placeFoodOrder({
      customerName: customerName.trim(),
      phone: phone.trim(),
      meal,
      orderType,
      roomNumber: orderType === 'Room Service' ? roomNumber.trim() : '',
      tableNumber: orderType === 'Dine-in' ? tableNumber.trim() : '',
      pickupName: orderType === 'Takeaway' ? pickupName.trim() : '',
      paymentMethod,
      gpsLocation: shareGpsEnabled && location && locationConfirmed ? location : null,
      specialInstructions: instructions.trim(),
      items: cartItems.map((item) => ({
        menuItemId: item.id,
        name: item.name,
        quantity: quantities[item.id],
        unitPrice: item.samplePrice,
      })),
    });

    setActiveOrderCode(order.orderCode);
    setFeedback(t('pub.restaurant.orderPlacedNotice', { code: order.orderCode }));
    setQuantities({});
  };

  const trackExistingOrder = (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError('');
    const code = trackInput.trim().toUpperCase();
    if (!code) return;
    const found = foodOrders.find((o) => o.orderCode.toUpperCase() === code);
    if (!found) {
      setTrackError(
        language === 'mr'
          ? `"${code}" क्रमांकाची ऑर्डर सापडली नाही (उदा. ORD-4101).`
          : `No demo order found matching "${code}". Try e.g. ORD-4101.`
      );
      return;
    }
    setActiveOrderCode(found.orderCode);
    setCartOpen(true);
  };

  const categoryBadgeLabel = (cat: FoodCategory) => {
    if (cat === 'Vegetarian') return t('pub.restaurant.catVeg');
    if (cat === 'Non-Vegetarian') return t('pub.restaurant.catNonVeg');
    if (cat === 'Breakfast') return t('pub.restaurant.catBreakfast');
    if (cat === 'Fish Thali') return t('pub.restaurant.catFishThali');
    return t('pub.restaurant.catFishFry');
  };

  return (
    <section className="bg-[#f7f4ed] pb-28">
      <div className="relative overflow-hidden bg-[#102820] px-5 pb-12 pt-16 text-white sm:pb-16 lg:px-8">
        <div className="absolute inset-0 opacity-25">
          <img
            src={imageUrl('photo-1504674900247-0877df9cc836')}
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d251f]/95 via-[#0d251f]/85 to-[#0d251f]/50" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#dfc58e]">
              {t('pub.restaurant.eyebrow')}
            </p>
            <h1 className="mt-4 max-w-2xl font-display text-5xl leading-tight sm:text-6xl">
              {t('pub.restaurant.title1')}
              <br />
              {t('pub.restaurant.title2')}
            </h1>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/80">
              {t('pub.restaurant.subtitle')}
            </p>
          </div>

          <form onSubmit={trackExistingOrder} className="flex w-full max-w-sm gap-2">
            <input
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              placeholder={t('pub.restaurant.trackPlaceholder')}
              className="h-11 flex-1 rounded-full border border-white/25 bg-white/10 px-4 text-xs text-white placeholder:text-white/60 outline-none focus:border-[#dfc58e]"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#c79a55] px-4 text-xs font-bold text-white hover:bg-[#b58b4c]"
            >
              <Search className="h-3.5 w-3.5" /> {t('pub.restaurant.trackBtn')}
            </button>
          </form>
        </div>
        {trackError && (
          <p className="relative mx-auto mt-3 max-w-7xl text-right text-xs text-amber-200">
            {trackError}
          </p>
        )}
      </div>

      <div className="mx-auto max-w-7xl px-5 pt-8 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            [Clock3, t('pub.restaurant.lunchRule', { time: settings.lunchOrderCutoff })],
            [Clock3, t('pub.restaurant.dinnerRule', { time: settings.dinnerOrderCutoff })],
            [Utensils, t('pub.restaurant.freshRule')],
            [Fish, t('pub.restaurant.fishRule')],
          ].map(([Icon, text]) => (
            <div
              key={text as string}
              className="flex items-center gap-3 rounded-xl border border-[#e7e0d4] bg-white px-4 py-4 shadow-sm"
            >
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#edf1e9] text-[#486a4f]">
                <Icon className="h-4 w-4" />
              </span>
              <p className="text-xs font-semibold leading-5 text-[#34483c]">{text as string}</p>
            </div>
          ))}
        </div>

        <div className="mt-9 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Food categories">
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
                transition={{ duration: 0.22 }}
                className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-[#e9e1d5] bg-white shadow-[0_6px_24px_rgba(27,46,36,0.05)] transition hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(27,46,36,0.12)]"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#ece7dc]">
                    {item.photo ? (
                      <img
                        src={item.photo}
                        alt={`${item.name} — Sun Shine Malvan kitchen`}
                        loading="lazy"
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                      />
                    ) : (
                      <div className="grid h-full place-items-center bg-[#e9e3d7] px-6 text-center text-xs font-semibold text-stone-500">
                        {item.name}
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-[#fffdf8]/95 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#355140] shadow-sm">
                      {categoryBadgeLabel(item.category)}
                    </span>
                    <span
                      className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        item.isAvailable
                          ? 'bg-emerald-900/85 text-emerald-100'
                          : 'bg-rose-900/90 text-rose-100'
                      }`}
                    >
                      {item.isAvailable
                        ? t('pub.restaurant.available')
                        : t('pub.restaurant.soldOut')}
                    </span>
                  </div>

                  <div className="p-5 pb-3">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h2 className="font-display text-xl text-[#1d3730]">{item.name}</h2>
                        {item.nameMr && (
                          <p className="text-[11px] font-medium text-stone-500">{item.nameMr}</p>
                        )}
                      </div>
                      <strong className="whitespace-nowrap text-base font-bold text-[#9b733b]">
                        {formatINR(item.samplePrice)}
                      </strong>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-stone-500">{item.description}</p>
                  </div>
                </div>

                <div className="border-t border-[#eee9e0] p-5 pt-4">
                  {(quantities[item.id] ?? 0) === 0 ? (
                    <button
                      type="button"
                      disabled={!item.isAvailable}
                      onClick={() => changeQuantity(item.id, 1)}
                      className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#c6ad7c] py-2.5 text-xs font-bold text-[#264b3c] transition hover:bg-[#173a32] hover:text-white disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      <Plus className="h-4 w-4" /> {t('pub.restaurant.addToCart')}
                    </button>
                  ) : (
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-[#647367]">
                        {t('pub.restaurant.inCart')}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, -1)}
                          aria-label={`Remove one ${item.name}`}
                          className="grid h-8 w-8 place-items-center rounded-full border border-[#d9d3c8] text-[#25483a] hover:bg-[#f4f1e9]"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-4 text-center text-sm font-bold">
                          {quantities[item.id]}
                        </span>
                        <button
                          type="button"
                          onClick={() => changeQuantity(item.id, 1)}
                          aria-label={`Add one ${item.name}`}
                          className="grid h-8 w-8 place-items-center rounded-full bg-[#173a32] text-white hover:bg-[#245247]"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>

      {(cartCount > 0 || activeOrder) && (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 items-center gap-3 rounded-full bg-[#173a32] px-6 py-4 text-sm font-bold text-white shadow-[0_14px_40px_rgba(16,43,35,0.35)] transition hover:bg-[#245247]"
        >
          <ShoppingBag className="h-4 w-4 text-[#dfc58e]" />
          {cartCount > 0
            ? `${cartCount} · ${formatINR(cartTotal)}`
            : `${activeOrder?.orderCode} (${
                activeOrder ? statusLabels[activeOrder.status] : ''
              })`}
          <ArrowRight className="h-4 w-4" />
        </button>
      )}

      <AnimatePresence>
        {cartOpen && (
          <motion.div
            className="fixed inset-0 z-[70] flex justify-end"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <button
              type="button"
              aria-label="Close cart"
              onClick={() => setCartOpen(false)}
              className="absolute inset-0 bg-[#0b201b]/55 backdrop-blur-[2px]"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 280 }}
              className="relative flex h-full w-full max-w-[520px] flex-col bg-[#fbfaf7] shadow-2xl"
              aria-label="Your food cart"
            >
              <div className="flex items-center justify-between border-b border-[#e7e0d4] px-6 py-5">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#a17d47]">
                    {t('pub.restaurant.eyebrow')}
                  </p>
                  <h2 className="mt-1 font-display text-2xl text-[#18312e]">
                    {t('pub.restaurant.yourOrder')}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCartOpen(false)}
                  aria-label="Close cart"
                  className="grid h-10 w-10 place-items-center rounded-full border border-[#e3dccf] text-[#45574c] hover:bg-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                {activeOrder && (
                  <div className="mb-6 rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-700">
                          {t('pub.restaurant.orderTracker')}
                        </p>
                        <p className="mt-0.5 text-lg font-black text-[#18312e]">
                          {activeOrder.orderCode}
                        </p>
                      </div>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-900">
                        {statusLabels[activeOrder.status]}
                      </span>
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2 text-[10px] font-bold uppercase">
                      {ORDER_STEPS.map((st, idx) => {
                        const currentIdx = ORDER_STEPS.indexOf(activeOrder.status);
                        const done = currentIdx >= idx;
                        return (
                          <div
                            key={st}
                            className={`rounded-lg border px-2 py-1.5 text-center ${
                              done
                                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                                : 'border-stone-200 bg-stone-50 text-stone-400'
                            }`}
                          >
                            {idx + 1}. {statusLabels[st]}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {cartItems.length === 0 ? (
                  <div className="py-10 text-center">
                    <ShoppingBag className="mx-auto h-8 w-8 text-[#a2a796]" />
                    <p className="mt-3 text-sm text-stone-500">{t('pub.restaurant.emptyCart')}</p>
                  </div>
                ) : (
                  <>
                    <div className="space-y-3">
                      {cartItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-3 rounded-xl border border-[#e8e1d5] bg-white p-3"
                        >
                          {item.photo && (
                            <img src={item.photo} alt="" className="h-14 w-16 rounded-lg object-cover" />
                          )}
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-bold text-[#253c32]">{item.name}</p>
                            <p className="mt-0.5 text-xs text-stone-500">
                              {formatINR(item.samplePrice)}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              aria-label={`Remove one ${item.name}`}
                              onClick={() => changeQuantity(item.id, -1)}
                              className="grid h-7 w-7 place-items-center rounded-full border border-[#e3dccf]"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-4 text-center text-xs font-bold">
                              {quantities[item.id]}
                            </span>
                            <button
                              type="button"
                              aria-label={`Add one ${item.name}`}
                              onClick={() => changeQuantity(item.id, 1)}
                              className="grid h-7 w-7 place-items-center rounded-full bg-[#173a32] text-white"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <form id="food-order-form" onSubmit={handleOrder} className="mt-6 space-y-4">
                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.customerName')}
                          <input
                            required
                            value={customerName}
                            onChange={(e) => setCustomerName(e.target.value)}
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          />
                        </label>
                        <label className="text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.phone')}
                          <input
                            required
                            type="tel"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          />
                        </label>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <label className="text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.mealSession')}
                          <select
                            value={meal}
                            onChange={(e) => setMeal(e.target.value as 'Breakfast' | 'Lunch' | 'Dinner')}
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          >
                            <option value="Breakfast">{t('pub.restaurant.catBreakfast')}</option>
                            <option value="Lunch">
                              {language === 'mr'
                                ? `दुपारचे जेवण (${settings.lunchOrderCutoff} पर्यंत)`
                                : `Lunch (by ${settings.lunchOrderCutoff})`}
                            </option>
                            <option value="Dinner">
                              {language === 'mr'
                                ? `रात्रीचे जेवण (${settings.dinnerOrderCutoff} पर्यंत)`
                                : `Dinner (by ${settings.dinnerOrderCutoff})`}
                            </option>
                          </select>
                        </label>
                        <label className="text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.orderType')}
                          <select
                            value={orderType}
                            onChange={(e) =>
                              setOrderType(e.target.value as 'Room Service' | 'Dine-in' | 'Takeaway')
                            }
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          >
                            <option value="Room Service">{t('pub.restaurant.roomService')}</option>
                            <option value="Dine-in">{t('pub.restaurant.dineIn')}</option>
                            <option value="Takeaway">{t('pub.restaurant.takeaway')}</option>
                          </select>
                        </label>
                      </div>

                      {orderType === 'Room Service' && (
                        <label className="block text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.roomNumber')}
                          <input
                            required
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            placeholder="S1, S2, B1"
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          />
                        </label>
                      )}

                      {orderType === 'Dine-in' && (
                        <label className="block text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.tableNote')}
                          <input
                            value={tableNumber}
                            onChange={(e) => setTableNumber(e.target.value)}
                            placeholder={language === 'mr' ? 'गार्डन टेबल २' : 'e.g. Garden Table 2'}
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          />
                        </label>
                      )}

                      {orderType === 'Takeaway' && (
                        <label className="block text-xs font-semibold text-[#46574d]">
                          {t('pub.restaurant.pickupName')}
                          <input
                            required
                            value={pickupName}
                            onChange={(e) => setPickupName(e.target.value)}
                            className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                          />
                        </label>
                      )}

                      <div className="rounded-xl border border-[#e5ded2] bg-white p-4">
                        <label className="flex items-center gap-2.5 text-xs font-semibold text-[#2d4a3d]">
                          <input
                            type="checkbox"
                            checked={shareGpsEnabled}
                            onChange={(e) => {
                              setShareGpsEnabled(e.target.checked);
                              if (!e.target.checked) {
                                setLocation(null);
                                setLocationConfirmed(false);
                              }
                            }}
                            className="h-4 w-4 accent-[#183a31]"
                          />
                          {t('pub.restaurant.gpsToggle')}
                        </label>

                        {shareGpsEnabled && (
                          <div className="mt-3 space-y-3">
                            <button
                              type="button"
                              onClick={requestGpsLocation}
                              disabled={locationBusy}
                              className="flex w-full items-center justify-center gap-2 rounded-lg border border-[#cbb98f] px-4 py-2.5 text-xs font-bold text-[#355140] hover:bg-[#faf7f0] disabled:opacity-50"
                            >
                              <MapPin className="h-4 w-4" />
                              {locationBusy
                                ? '...'
                                : location
                                  ? t('pub.restaurant.gpsRefresh')
                                  : t('pub.restaurant.gpsFetch')}
                            </button>
                            {locationError && <p className="text-xs text-rose-700">{locationError}</p>}
                            {location && (
                              <div className="space-y-2">
                                <iframe
                                  title="Selected GPS Location Map"
                                  className="h-36 w-full rounded-lg border border-[#e1dacd]"
                                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${location.longitude - 0.005}%2C${location.latitude - 0.005}%2C${location.longitude + 0.005}%2C${location.latitude + 0.005}&layer=mapnik&marker=${location.latitude}%2C${location.longitude}`}
                                />
                                <p className="text-[11px] text-stone-600">
                                  GPS: {location.latitude.toFixed(5)}, {location.longitude.toFixed(5)}
                                </p>
                                <button
                                  type="button"
                                  onClick={() => setLocationConfirmed(true)}
                                  className={`flex w-full items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold ${
                                    locationConfirmed
                                      ? 'bg-emerald-700 text-white'
                                      : 'border border-emerald-700 text-emerald-800 hover:bg-emerald-50'
                                  }`}
                                >
                                  <Check className="h-3.5 w-3.5" />
                                  {locationConfirmed
                                    ? t('pub.restaurant.gpsConfirmed')
                                    : t('pub.restaurant.gpsConfirm')}
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <label className="block text-xs font-semibold text-[#46574d]">
                        {t('pub.restaurant.paymentMethod')}
                        <select
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                          className="mt-1.5 h-11 w-full rounded-lg border border-[#e1dacd] bg-white px-3 text-sm outline-none focus:border-[#ae8748]"
                        >
                          <option value="Cash">Cash</option>
                          <option value="UPI">UPI</option>
                          <option value="Pay at Property">
                            {language === 'mr'
                              ? 'रूम बिलामध्ये जोडा / हॉटेलवर द्या'
                              : 'Pay at Property / Add to Room Bill'}
                          </option>
                        </select>
                      </label>

                      <label className="block text-xs font-semibold text-[#46574d]">
                        {t('pub.restaurant.instructions')}
                        <textarea
                          value={instructions}
                          onChange={(e) => setInstructions(e.target.value)}
                          rows={2}
                          className="mt-1.5 w-full rounded-lg border border-[#e1dacd] bg-white px-3 py-2 text-sm outline-none focus:border-[#ae8748]"
                          placeholder={
                            language === 'mr'
                              ? 'तिखट प्रमाण किंवा जेवणाची वेळ…'
                              : 'Spice level, allergies, or meal timing…'
                          }
                        />
                      </label>

                      {feedback && (
                        <p
                          role="status"
                          className={`rounded-lg px-3 py-2 text-xs leading-5 ${
                            activeOrder ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'
                          }`}
                        >
                          {feedback}
                        </p>
                      )}
                    </form>
                  </>
                )}
              </div>

              <div className="border-t border-[#e7e0d4] bg-white px-6 py-5">
                <div className="space-y-1 text-xs text-stone-500">
                  <div className="flex justify-between">
                    <span>{t('pub.restaurant.subtotal')}</span>
                    <span>{formatINR(subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>
                      {t('pub.restaurant.gst')} ({taxPercent}%)
                    </span>
                    <span>{formatINR(taxAmount)}</span>
                  </div>
                </div>
                <div className="mt-2 mb-4 flex justify-between border-t border-[#eee8dd] pt-2 text-sm">
                  <span className="font-bold text-[#18312e]">{t('pub.restaurant.finalTotal')}</span>
                  <strong className="text-lg text-[#9b763f]">{formatINR(cartTotal)}</strong>
                </div>
                <button
                  form="food-order-form"
                  disabled={!cartCount}
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#b58b4c] px-5 py-4 text-sm font-bold text-white transition hover:bg-[#a47b3f] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {t('pub.restaurant.placeOrder')} <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
