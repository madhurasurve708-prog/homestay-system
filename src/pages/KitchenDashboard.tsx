import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  BookOpenCheck,
  CheckCircle2,
  ChefHat,
  Clock3,
  ExternalLink,
  Flame,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageCircle,
  PackageCheck,
  ShoppingBag,
  ToggleLeft,
  ToggleRight,
  UserCircle2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ExitConfirmationModal } from '../components/ExitConfirmationModal';
import { LanguageTogglePill } from '../components/LanguageTogglePill';
import { MenuManagementSection } from '../components/MenuManagementSection';
import { NotificationBell } from '../components/NotificationBell';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHms } from '../context/HmsContext';
import { useDashboardHistory } from '../hooks/useDashboardHistory';
import { resolveFoodPhotoUrl } from '../data/photoAssets';
import {
  tDishName,
  tFoodCategory,
  tMeal,
  tOrderStatus,
  tOrderType,
} from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { AuthUser } from '../services/authService';
import type { FoodMenuItem, FoodOrder, FoodOrderStatus } from '../types/hms';
import { formatINR } from '../utils/dateUtils';

interface KitchenDashboardProps {
  user: AuthUser;
}

type KitchenNav =
  | 'overview'
  | 'incoming'
  | 'menu'
  | 'completed'
  | 'notifications'
  | 'profile';

const VALID_KITCHEN_SECTIONS: readonly KitchenNav[] = [
  'overview',
  'incoming',
  'menu',
  'completed',
  'notifications',
  'profile',
];

export const KitchenDashboard: React.FC<KitchenDashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    state,
    updateFoodOrderStatus,
    toggleFoodAvailability,
    sendDemoWhatsApp,
    markNotificationRead,
  } = useHms();
  const { language, t } = useTranslation();

  const {
    activeSection: nav,
    handleNavigate: setNav,
    showExitModal,
    handleCancelExit,
    handleConfirmExit,
  } = useDashboardHistory<KitchenNav>({
    defaultSection: 'overview',
    validSections: VALID_KITCHEN_SECTIONS,
    basePath: '/kitchen',
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [toast, setToast] = useState('');
  const [waFallbackLink, setWaFallbackLink] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    'All' | 'New' | 'Accepted' | 'Preparing' | 'Ready' | 'Served'
  >('All');
  const [profileEditing, setProfileEditing] = useState(false);
  const [kitchenProfile, setKitchenProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`kitchen_profile_${user.username}`) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(`kitchen_profile_${user.username}`, JSON.stringify(kitchenProfile));
  }, [kitchenProfile, user.username]);

  const orders = state.foodOrders;
  const menuItems = state.foodMenu;
  const customPhotoOverrides = state.customPhotoOverrides;

  const kitchenNotifications = useMemo(
    () => state.notifications.filter((n) => n.targetRole === 'kitchen' || n.targetRole === 'all'),
    [state.notifications]
  );

  const newOrders = useMemo(() => orders.filter((o) => o.status === 'Pending'), [orders]);
  const preparingOrders = useMemo(
    () => orders.filter((o) => o.status === 'Accepted' || o.status === 'Preparing'),
    [orders]
  );
  const readyOrders = useMemo(() => orders.filter((o) => o.status === 'Ready'), [orders]);
  const servedOrders = useMemo(() => orders.filter((o) => o.status === 'Served'), [orders]);
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Completed' || o.status === 'Cancelled'),
    [orders]
  );

  const activeOrders = useMemo(
    () => orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status)),
    [orders]
  );

  const nextStatusMap: Partial<
    Record<FoodOrderStatus, { next: FoodOrderStatus; label: string; style: string }>
  > = {
    Pending: {
      next: 'Accepted',
      label: t('kitchen.actions.accept'),
      style: 'bg-[#183a31] text-white hover:bg-[#245247]',
    },
    Accepted: {
      next: 'Preparing',
      label: t('kitchen.actions.startPreparing'),
      style: 'bg-amber-600 text-white hover:bg-amber-700',
    },
    Preparing: {
      next: 'Ready',
      label: t('kitchen.actions.markReady'),
      style: 'bg-emerald-700 text-white hover:bg-emerald-800',
    },
    Ready: {
      next: 'Served',
      label: t('kitchen.actions.markServed'),
      style: 'bg-sky-700 text-white hover:bg-sky-800',
    },
    Served: {
      next: 'Completed',
      label: t('kitchen.actions.completeOrder'),
      style: 'bg-stone-800 text-white hover:bg-stone-900',
    },
  };

  const navItems: { id: KitchenNav; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: t('kitchen.nav.overview'), icon: LayoutDashboard },
    { id: 'incoming', label: t('kitchen.nav.incoming'), icon: ShoppingBag },
    { id: 'menu', label: t('kitchen.nav.menu'), icon: BookOpenCheck },
    { id: 'completed', label: t('kitchen.nav.completed'), icon: PackageCheck },
    { id: 'notifications', label: t('kitchen.nav.notifications'), icon: Bell },
    { id: 'profile', label: t('kitchen.nav.profile'), icon: UserCircle2 },
  ];

  const handleStatusChange = (orderId: string, status: FoodOrderStatus) => {
    updateFoodOrderStatus(orderId, status);
    setToast(t('kitchen.statusUpdatedToast', { status: tOrderStatus(status, language) }));
  };

  const handleToggleAvailability = (item: FoodMenuItem) => {
    toggleFoodAvailability(item.id);
    const nextLabel = item.isAvailable ? t('common.unavailable') : t('common.available');
    setToast(
      t('kitchen.availabilityToast', {
        name: tDishName(item, language),
        status: nextLabel,
      })
    );
  };

  const sendOrderWhatsApp = (order: FoodOrder, kind: 'accepted' | 'ready') => {
    setWaFallbackLink('');
    const body =
      language === 'mr'
        ? kind === 'accepted'
          ? `नमस्कार ${order.customerName}, आपली ऑर्डर (${order.orderCode}) स्वीकारली असून आमच्या मालवणी किचनमध्ये ताजी तयार होत आहे.`
          : `नमस्कार ${order.customerName}, आपली ऑर्डर (${order.orderCode}) तयार आहे! सन शाईन होम स्टे, मालवण कडून धन्यवाद.`
        : kind === 'accepted'
          ? `Hello ${order.customerName}, your order (${order.orderCode}) has been accepted and is being prepared fresh in our Malvani kitchen.`
          : `Hello ${order.customerName}, your order (${order.orderCode}) is ready! Thank you for ordering from Sun Shine Home Stay, Malvan.`;

    try {
      const rec = sendDemoWhatsApp({
        recipientPhone: order.phone,
        recipientName: order.customerName,
        templateName: kind === 'accepted' ? 'order_accepted' : 'order_ready',
        messageBody: body,
        category: 'order',
        consentVerified: true,
      });
      if (rec.clickToChatUrl) setWaFallbackLink(rec.clickToChatUrl);
      setToast(`${t('kitchen.waBtn')}: ${order.customerName}`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to prepare WhatsApp link.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const renderOrderCard = (order: FoodOrder) => {
    const nextAction = nextStatusMap[order.status];
    return (
      <article
        key={order.id}
        className="flex flex-col justify-between rounded-2xl border border-[#e5ded2] bg-white p-4 shadow-xs sm:p-5"
      >
        <div>
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#f0eae0] pb-3">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-lg bg-[#183a31] px-2.5 py-1 font-mono text-xs font-black text-white">
                  {order.orderCode}
                </span>
                <span className="rounded-full bg-[#f4efe4] px-2.5 py-1 text-[10px] font-bold text-[#9b763f]">
                  {tOrderType(order.orderType, language)} · {tMeal(order.meal, language)}
                </span>
              </div>
              <h2 className="mt-2 font-display text-xl font-bold text-[#18362e]">
                {order.customerName}
              </h2>
              <p className="text-xs text-stone-500">
                {order.roomNumber
                  ? `${t('common.room')} #${order.roomNumber}`
                  : order.tableNumber
                    ? order.tableNumber
                    : tOrderType(order.orderType, language)}{' '}
                · <Clock3 className="inline h-3.5 w-3.5" />{' '}
                {new Date(order.createdAt).toLocaleTimeString(language === 'mr' ? 'mr-IN' : 'en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>

            <div className="flex flex-col items-end gap-1.5 text-right">
              <span className="rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                {tOrderStatus(order.status, language)}
              </span>
              <span className="text-sm font-black text-[#102820]">
                {formatINR(order.totalAmount)}
              </span>
            </div>
          </div>

          {/* Read-only Payment Information Strip */}
          <div
            className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 py-2 text-xs"
            title={t('kitchen.readOnlyPaymentNote')}
          >
            <span className="font-semibold text-stone-600">{t('kitchen.paymentStatus')}:</span>
            <PaymentStatusBadge status={order.paymentStatus} />
          </div>

          {/* Ordered Items with Dish Photographs & Quantities */}
          <ul className="mt-3 space-y-2">
            {order.items.map((it, idx) => {
              const menuItem = menuItems.find((m) => m.id === it.menuItemId);
              const dishPhoto = menuItem
                ? resolveFoodPhotoUrl(menuItem, customPhotoOverrides)
                : resolveFoodPhotoUrl({ id: it.menuItemId }, customPhotoOverrides);
              const displayName = menuItem ? tDishName(menuItem, language) : it.name;

              return (
                <li
                  key={`${it.menuItemId}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#faf7f1] px-3 py-2 text-xs sm:text-sm"
                >
                  <span className="flex min-w-0 items-center gap-2.5 font-semibold text-[#18362e]">
                    {dishPhoto ? (
                      <img
                        src={dishPhoto}
                        alt={displayName}
                        className="h-9 w-9 shrink-0 rounded-lg object-cover"
                      />
                    ) : (
                      <UtensilsCrossed className="h-4 w-4 shrink-0 text-[#b58b4c]" />
                    )}
                    <span className="truncate">{displayName}</span>
                  </span>
                  <span className="shrink-0 rounded-lg bg-white px-2.5 py-0.5 text-xs font-black text-[#183a31]">
                    × {it.quantity}
                  </span>
                </li>
              );
            })}
          </ul>

          {order.specialInstructions && (
            <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-950">
              <Flame className="mr-1 inline h-3.5 w-3.5 text-amber-700" />
              {order.specialInstructions}
            </p>
          )}

          {order.gpsLocation && (
            <a
              href={`https://www.openstreetmap.org/?mlat=${order.gpsLocation.latitude}&mlon=${order.gpsLocation.longitude}#map=16/${order.gpsLocation.latitude}/${order.gpsLocation.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-900"
            >
              <MapPin className="h-3.5 w-3.5" /> {t('kitchen.gpsBtn')}
            </a>
          )}
        </div>

        {order.status !== 'Completed' && order.status !== 'Cancelled' && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f0eae0] pt-3.5">
            {nextAction && (
              <button
                type="button"
                onClick={() => handleStatusChange(order.id, nextAction.next)}
                className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${nextAction.style}`}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>{nextAction.label}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() =>
                sendOrderWhatsApp(
                  order,
                  order.status === 'Ready' || order.status === 'Served' ? 'ready' : 'accepted'
                )
              }
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900"
            >
              <MessageCircle className="h-4 w-4 shrink-0" />
              <span>{t('kitchen.waBtn')}</span>
            </button>
          </div>
        )}
      </article>
    );
  };

  const filteredQueueOrders = useMemo(() => {
    const base = nav === 'completed' ? completedOrders : activeOrders;
    if (nav !== 'incoming' || orderStatusFilter === 'All') return base;
    if (orderStatusFilter === 'New') return base.filter((o) => o.status === 'Pending');
    return base.filter((o) => o.status === orderStatusFilter);
  }, [nav, completedOrders, activeOrders, orderStatusFilter]);

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#f7f4ed] text-[#182c25]">
      {/* Kitchen Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#d5ad67]/15 bg-[#102820] text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#c79a55] text-[#102820]">
            <ChefHat className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold tracking-wider">SUN SHINE</p>
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2c283]">
              {t('kitchen.portalTitle')}
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3" aria-label="Kitchen navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = nav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setNav(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${
                  active
                    ? 'bg-[#c79a55] font-bold text-[#102820]'
                    : 'text-white/85 hover:bg-white/10'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-semibold text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>{t('admin.logout')}</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-72 max-w-[85vw] flex-col bg-[#102820] p-4 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-display font-bold">{t('kitchen.menuHeading')}</span>
              <button type="button" onClick={() => setMobileOpen(false)} aria-label={t('common.close')}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-3">
              <LanguageTogglePill variant="dark" />
            </div>
            <div className="mt-4 flex-1 space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setNav(item.id);
                      setMobileOpen(false);
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold ${
                      nav === item.id ? 'bg-[#c79a55] text-[#102820]' : 'text-white/85'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="mt-4 flex items-center gap-2 rounded-xl border border-white/20 px-3 py-2.5 text-xs font-bold"
            >
              <LogOut className="h-4 w-4" /> {t('admin.logout')}
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[#e5ded2] bg-white px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-stone-200 p-2 lg:hidden"
              aria-label="Open kitchen menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-[#102820] sm:text-xl">
                {navItems.find((i) => i.id === nav)?.label}
              </h1>
              <p className="truncate text-xs text-stone-500">
                {t('kitchen.signedInAs', { name: user.name, username: user.username })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <LanguageTogglePill />
            </div>
            <NotificationBell role="kitchen" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6 lg:p-8">
          {toast && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-950">
              <span>{toast}</span>
              <div className="flex items-center gap-2">
                {waFallbackLink && (
                  <a
                    href={waFallbackLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-white"
                  >
                    {t('requests.whatsapp')} <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button type="button" onClick={() => setToast('')} className="underline">
                  {t('requests.dismiss')}
                </button>
              </div>
            </div>
          )}

          {/* 1. KITCHEN OVERVIEW (NO GRAPHS — Operational Counts + Recent Orders + Availability) */}
          {nav === 'overview' && (
            <>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  {
                    label: t('kitchen.stats.newOrders'),
                    value: newOrders.length,
                    accent: 'text-rose-700',
                  },
                  {
                    label: t('kitchen.stats.preparingOrders'),
                    value: preparingOrders.length,
                    accent: 'text-amber-700',
                  },
                  {
                    label: t('kitchen.stats.readyOrders'),
                    value: readyOrders.length,
                    accent: 'text-emerald-700',
                  },
                  {
                    label: t('kitchen.stats.servedOrders'),
                    value: servedOrders.length,
                    accent: 'text-sky-800',
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs sm:p-5"
                  >
                    <p className="text-xs font-semibold text-stone-500">{stat.label}</p>
                    <p className={`mt-2 font-display text-3xl font-bold ${stat.accent}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Recent Orders Operational Feed */}
              <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#102820]">
                    {t('kitchen.recentOrders')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setNav('incoming')}
                    className="text-xs font-bold text-[#9b763f] hover:underline"
                  >
                    {t('kitchen.viewAllOrders')}
                  </button>
                </div>

                {activeOrders.length > 0 ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    {activeOrders.slice(0, 4).map(renderOrderCard)}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-xs text-stone-500">
                    {t('kitchen.noOrders')}
                  </div>
                )}
              </section>

              {/* Daily Catch / Quick Dish Availability */}
              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="font-display text-xl font-bold text-[#102820]">
                    {t('kitchen.availabilityTitle')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setNav('menu')}
                    className="text-xs font-bold text-[#9b763f] hover:underline"
                  >
                    {t('kitchen.manageMenuBtn')}
                  </button>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {menuItems.map((item) => {
                    const photoUrl = resolveFoodPhotoUrl(item, customPhotoOverrides);
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 p-3 text-xs"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          {photoUrl ? (
                            <img
                              src={photoUrl}
                              alt={tDishName(item, language)}
                              className="h-10 w-10 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[#f4efe4] text-[#9b763f]">
                              <UtensilsCrossed className="h-4 w-4" />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#102820]">
                              {tDishName(item, language)}
                            </p>
                            <p className="text-stone-500">
                              {tFoodCategory(item.category, language)} · {formatINR(item.samplePrice)}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleToggleAvailability(item)}
                          className="inline-flex shrink-0 items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 font-bold"
                        >
                          {item.isAvailable ? (
                            <>
                              <ToggleRight className="h-4 w-4 text-emerald-600" />{' '}
                              {t('common.available')}
                            </>
                          ) : (
                            <>
                              <ToggleLeft className="h-4 w-4 text-rose-600" />{' '}
                              {t('common.unavailable')}
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            </>
          )}

          {/* 2. MENU MANAGEMENT TAB */}
          {nav === 'menu' && (
            <MenuManagementSection allowDelete onStatusToast={(msg) => setToast(msg)} />
          )}

          {/* 3. NOTIFICATIONS TAB */}
          {nav === 'notifications' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                {t('kitchen.nav.notifications')} ({kitchenNotifications.length})
              </h2>
              <div className="mt-4 divide-y divide-stone-100 text-xs">
                {kitchenNotifications.map((n) => (
                  <div key={n.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <div>
                      <p className="font-bold text-[#102820]">{n.title}</p>
                      <p className="text-stone-600">{n.message}</p>
                    </div>
                    {!n.isRead && (
                      <button
                        type="button"
                        onClick={() => markNotificationRead(n.id)}
                        className="rounded-lg border border-stone-200 px-2.5 py-1 font-bold"
                      >
                        {t('notifications.markRead')}
                      </button>
                    )}
                  </div>
                ))}
                {kitchenNotifications.length === 0 && (
                  <p className="py-6 text-center text-stone-500">{t('notifications.empty')}</p>
                )}
              </div>
            </section>
          )}

          {/* 4. PROFILE TAB */}
          {nav === 'profile' && (
            <section className="grid max-w-4xl gap-5 rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6 md:grid-cols-[220px_1fr]">
              <div className="text-center">
                <div className="mx-auto h-40 w-40 overflow-hidden rounded-2xl border border-[#d5ad67]/40 bg-[#f4efe4]">
                  {kitchenProfile.photo ? (
                    <img
                      src={kitchenProfile.photo}
                      alt={user.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-4xl font-bold text-[#183a31]">
                      {user.name.charAt(0)}
                    </div>
                  )}
                </div>
                <label className="mt-3 inline-block cursor-pointer rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold">
                  {t('kitchen.uploadPhoto')}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = () =>
                        setKitchenProfile((p: typeof kitchenProfile) => ({
                          ...p,
                          photo: String(reader.result),
                        }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {kitchenProfile.photo && (
                  <button
                    type="button"
                    onClick={() =>
                      setKitchenProfile((p: typeof kitchenProfile) => ({ ...p, photo: '' }))
                    }
                    className="ml-2 text-xs font-bold text-rose-700"
                  >
                    {t('kitchen.remove')}
                  </button>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#eee6d8] pb-3">
                  <h2 className="font-display text-2xl font-bold text-[#102820]">
                    {t('kitchen.profileTitle')}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setProfileEditing((v) => !v)}
                    className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold"
                  >
                    {profileEditing ? t('common.cancel') : t('kitchen.editProfile')}
                  </button>
                </div>

                {profileEditing ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      ['fullName', t('common.name'), user.name],
                      ['staffId', 'Staff ID', kitchenProfile.staffId || 'KIT-001'],
                      ['designation', 'Designation', kitchenProfile.designation || t('kitchen.portalTitle')],
                      ['department', 'Department', kitchenProfile.department || 'Kitchen'],
                      ['phone', t('common.phone'), kitchenProfile.phone || user.username],
                      ['dateJoined', t('common.date'), kitchenProfile.dateJoined || '2024-01-01'],
                    ].map(([key, label, value]) => (
                      <label key={key} className="text-[11px] font-semibold text-stone-500">
                        {label}
                        <input
                          value={kitchenProfile[key] ?? value}
                          onChange={(e) =>
                            setKitchenProfile((p: typeof kitchenProfile) => ({
                              ...p,
                              [key]: e.target.value,
                            }))
                          }
                          className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-[#102820]"
                        />
                      </label>
                    ))}
                  </div>
                ) : (
                  <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                    {[
                      [t('common.name'), kitchenProfile.fullName || user.name],
                      ['Staff ID', kitchenProfile.staffId || 'KIT-001'],
                      ['Role', kitchenProfile.designation || t('kitchen.portalTitle')],
                      ['Department', kitchenProfile.department || 'Kitchen'],
                      ['Login ID', user.username],
                      [t('common.phone'), kitchenProfile.phone || t('common.none')],
                      [t('common.status'), t('common.active')],
                      ['Joined', kitchenProfile.dateJoined || '2024-01-01'],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-xl bg-[#faf8f3] p-3">
                        <dt className="text-[10px] uppercase text-stone-400">{label}</dt>
                        <dd className="mt-1 font-bold text-[#18362e]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {profileEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.setItem(
                        `kitchen_profile_${user.username}`,
                        JSON.stringify(kitchenProfile)
                      );
                      setProfileEditing(false);
                      setToast(t('kitchen.profileSaved'));
                    }}
                    className="mt-4 rounded-lg bg-[#183a31] px-4 py-2 text-xs font-bold text-white"
                  >
                    {t('kitchen.saveProfile')}
                  </button>
                )}
              </div>
            </section>
          )}

          {/* 5. ORDERS QUEUE & ORDER HISTORY */}
          {(nav === 'incoming' || nav === 'completed') && (
            <div className="space-y-4">
              {nav === 'incoming' && (
                <div className="flex flex-wrap gap-2 rounded-xl border border-[#e6dfd2] bg-white p-2">
                  {(
                    [
                      { id: 'All', label: t('common.all') },
                      { id: 'New', label: tOrderStatus('Pending', language) },
                      { id: 'Accepted', label: tOrderStatus('Accepted', language) },
                      { id: 'Preparing', label: tOrderStatus('Preparing', language) },
                      { id: 'Ready', label: tOrderStatus('Ready', language) },
                      { id: 'Served', label: tOrderStatus('Served', language) },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setOrderStatusFilter(tab.id)}
                      className={`rounded-lg px-3 py-2 text-xs font-bold ${
                        orderStatusFilter === tab.id
                          ? 'bg-[#183a31] text-white'
                          : 'text-stone-600 hover:bg-[#f4efe4]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}

              <div className="grid gap-5 md:grid-cols-2">
                {filteredQueueOrders.map(renderOrderCard)}

                {filteredQueueOrders.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500 md:col-span-2">
                    {t('kitchen.noOrders')}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      <ExitConfirmationModal
        isOpen={showExitModal}
        onCancel={handleCancelExit}
        onConfirmExit={handleConfirmExit}
        onLogout={handleLogout}
      />
    </div>
  );
};
