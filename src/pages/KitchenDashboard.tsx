import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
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
import { NotificationBell } from '../components/NotificationBell';
import { useAuth } from '../context/AuthContext';
import { useHms } from '../context/HmsContext';
import { useDashboardHistory } from '../hooks/useDashboardHistory';
import type { AuthUser } from '../services/authService';
import type { FoodMenuItem, FoodOrder, FoodOrderStatus } from '../types/hms';

interface KitchenDashboardProps {
  user: AuthUser;
}

type KitchenNav =
  | 'overview'
  | 'incoming'
  | 'preparing'
  | 'ready'
  | 'completed'
  | 'notifications'
  | 'profile';

const VALID_KITCHEN_SECTIONS: readonly KitchenNav[] = [
  'overview',
  'incoming',
  'preparing',
  'ready',
  'completed',
  'notifications',
  'profile',
];

const NEXT_STATUS: Partial<
  Record<FoodOrderStatus, { next: FoodOrderStatus; label: string; style: string }>
> = {
  Pending: {
    next: 'Accepted',
    label: 'Accept Order',
    style: 'bg-[#183a31] text-white hover:bg-[#245247]',
  },
  Accepted: {
    next: 'Preparing',
    label: 'Start Preparing',
    style: 'bg-amber-600 text-white hover:bg-amber-700',
  },
  Preparing: {
    next: 'Ready',
    label: 'Mark Ready',
    style: 'bg-emerald-700 text-white hover:bg-emerald-800',
  },
  Ready: {
    next: 'Served',
    label: 'Mark Served',
    style: 'bg-sky-700 text-white hover:bg-sky-800',
  },
  Served: {
    next: 'Completed',
    label: 'Complete Order',
    style: 'bg-stone-800 text-white hover:bg-stone-900',
  },
};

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
  const [orderStatusFilter, setOrderStatusFilter] = useState<'All' | 'New' | 'Accepted' | 'Preparing' | 'Ready' | 'Served'>('All');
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
  const kitchenNotifications = useMemo(
    () => state.notifications.filter((n) => n.targetRole === 'kitchen' || n.targetRole === 'all'),
    [state.notifications]
  );

  const incomingOrders = useMemo(() => orders.filter((o) => o.status === 'Pending'), [orders]);
  const preparingOrders = useMemo(
    () => orders.filter((o) => o.status === 'Accepted' || o.status === 'Preparing'),
    [orders]
  );
  const readyOrders = useMemo(
    () => orders.filter((o) => o.status === 'Ready' || o.status === 'Served'),
    [orders]
  );
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'Completed' || o.status === 'Cancelled'),
    [orders]
  );

  const navItems: { id: KitchenNav; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'overview', label: 'Kitchen Overview', icon: LayoutDashboard },
    { id: 'incoming', label: 'Orders Queue', icon: ShoppingBag },
    { id: 'completed', label: 'Order History', icon: PackageCheck },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'profile', label: 'Profile', icon: UserCircle2 },
  ];

  const handleStatusChange = (orderId: string, status: FoodOrderStatus) => {
    updateFoodOrderStatus(orderId, status);
    setToast(`Order updated to "${status}". Refreshed in Admin monitoring dashboard.`);
  };

  const handleToggleAvailability = (item: FoodMenuItem) => {
    toggleFoodAvailability(item.id);
    setToast(`${item.name} marked ${item.isAvailable ? 'Unavailable' : 'Available'}.`);
  };

  const sendOrderWhatsApp = (order: FoodOrder, kind: 'accepted' | 'ready') => {
    setWaFallbackLink('');
    const body =
      kind === 'accepted'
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
      setToast(`Prepared WhatsApp message for ${order.customerName}.`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to prepare WhatsApp link.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const displayedOrders =
    nav === 'incoming'
      ? orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status))
      : nav === 'preparing'
        ? preparingOrders
        : nav === 'ready'
          ? readyOrders
          : nav === 'completed'
            ? completedOrders
            : orders.filter((o) => !['Completed', 'Cancelled'].includes(o.status));

  return (
    <div className="flex min-h-screen bg-[#f7f4ed] text-[#182c25]">
      {/* Kitchen Sidebar (Icon + Label ONLY) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#d5ad67]/15 bg-[#102820] text-white lg:flex">
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#c79a55] text-[#102820]">
            <ChefHat className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-base font-bold tracking-wider">SUN SHINE</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2c283]">
              Kitchen Portal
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
                <span>{item.label}</span>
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
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileOpen(false)} />
          <div className="relative flex w-72 flex-col bg-[#102820] p-4 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="font-display font-bold">Kitchen Menu</span>
              <button type="button" onClick={() => setMobileOpen(false)}>
                <X className="h-5 w-5" />
              </button>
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
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-xs font-semibold ${
                      nav === item.id ? 'bg-[#c79a55] text-[#102820]' : 'text-white/85'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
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
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex items-center justify-between border-b border-[#e5ded2] bg-white px-5 py-4 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-xl border border-stone-200 p-2 lg:hidden"
              aria-label="Open kitchen menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-xl font-bold text-[#102820]">
                {navItems.find((i) => i.id === nav)?.label}
              </h1>
              <p className="text-xs text-stone-500">
                Signed in as {user.name} ({user.username})
              </p>
            </div>
          </div>

          <NotificationBell role="kitchen" />
        </header>

        <main className="mx-auto w-full max-w-7xl space-y-6 p-5 lg:p-8">
          {toast && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-950">
              <span>{toast}</span>
              {waFallbackLink && (
                <a
                  href={waFallbackLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-emerald-700 px-3 py-1 text-white"
                >
                  Open WhatsApp UI <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          )}

          {nav === 'overview' && (
            <>
              <div className="grid gap-4 sm:grid-cols-4">
                {[
                  { label: 'Incoming Orders', value: incomingOrders.length, accent: 'text-rose-700' },
                  { label: 'Preparing / Accepted', value: preparingOrders.length, accent: 'text-amber-700' },
                  { label: 'Ready / Served', value: readyOrders.length, accent: 'text-emerald-700' },
                  { label: 'Completed Orders', value: completedOrders.length, accent: 'text-[#102820]' },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs"
                  >
                    <p className="text-xs font-semibold text-stone-500">{stat.label}</p>
                    <p className={`mt-2 font-display text-3xl font-bold ${stat.accent}`}>
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* Daily Catch / Kitchen Stock Toggle */}
              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                <h2 className="font-display text-xl font-bold text-[#102820]">
                  Daily Catch &amp; Dish Availability
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between rounded-xl border border-stone-200 p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#102820]">{item.name}</p>
                        <p className="text-stone-500">{item.category}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleToggleAvailability(item)}
                        className="inline-flex items-center gap-1 rounded-full border border-stone-200 px-2.5 py-1 font-bold"
                      >
                        {item.isAvailable ? (
                          <>
                            <ToggleRight className="h-4 w-4 text-emerald-600" /> Available
                          </>
                        ) : (
                          <>
                            <ToggleLeft className="h-4 w-4 text-rose-600" /> Off
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            </>
          )}

          {nav === 'notifications' ? (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                Kitchen Notifications ({kitchenNotifications.length})
              </h2>
              <div className="mt-4 divide-y divide-stone-100 text-xs">
                {kitchenNotifications.map((n) => (
                  <div key={n.id} className="flex items-center justify-between py-3">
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
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
          ) : nav === 'profile' ? (
            <section className="grid max-w-4xl gap-5 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs md:grid-cols-[220px_1fr]">
              <div className="text-center">
                <div className="mx-auto h-40 w-40 overflow-hidden rounded-2xl border border-[#d5ad67]/40 bg-[#f4efe4]">
                  {kitchenProfile.photo
                    ? <img src={kitchenProfile.photo} alt={user.name} className="h-full w-full object-cover" />
                    : <div className="grid h-full place-items-center text-4xl font-bold text-[#183a31]">{user.name.charAt(0)}</div>}
                </div>
                <label className="mt-3 inline-block cursor-pointer rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold">
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setKitchenProfile((p: typeof kitchenProfile) => ({ ...p, photo: String(reader.result) }));
                    reader.readAsDataURL(file);
                  }} />
                </label>
                {kitchenProfile.photo && <button type="button" onClick={() => setKitchenProfile((p: typeof kitchenProfile) => ({ ...p, photo: '' }))} className="ml-2 text-xs font-bold text-rose-700">Remove</button>}
              </div>
              <div>
                <div className="flex items-center justify-between border-b border-[#eee6d8] pb-3">
                  <h2 className="font-display text-2xl font-bold text-[#102820]">Kitchen Staff Profile</h2>
                  <button type="button" onClick={() => setProfileEditing((v) => !v)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold">
                    {profileEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
                {profileEditing ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      ['fullName', user.name],
                      ['staffId', kitchenProfile.staffId || 'KIT-001'],
                      ['designation', kitchenProfile.designation || 'Kitchen Staff'],
                      ['department', kitchenProfile.department || 'Kitchen'],
                      ['phone', kitchenProfile.phone || user.username],
                      ['dateJoined', kitchenProfile.dateJoined || '2024-01-01'],
                    ].map(([key, value]) => (
                      <label key={key} className="text-[11px] font-semibold text-stone-500 capitalize">
                        {key.replace(/([A-Z])/g, ' $1')}
                        <input value={kitchenProfile[key] ?? value} onChange={(e) => setKitchenProfile((p: typeof kitchenProfile) => ({ ...p, [key]: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-[#102820]" />
                      </label>
                    ))}
                  </div>
                ) : (
                  <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                    {[
                      ['Full Name', kitchenProfile.fullName || user.name], ['Staff ID', kitchenProfile.staffId || 'KIT-001'],
                      ['Designation', kitchenProfile.designation || 'Kitchen Staff'], ['Department', kitchenProfile.department || 'Kitchen'],
                      ['Login ID', user.username], ['Phone', kitchenProfile.phone || 'Not provided'],
                      ['Account Status', 'Active'], ['Date Joined', kitchenProfile.dateJoined || '2024-01-01'],
                    ].map(([label, value]) => <div key={label} className="rounded-xl bg-[#faf8f3] p-3"><dt className="text-[10px] uppercase text-stone-400">{label}</dt><dd className="mt-1 font-bold text-[#18362e]">{value}</dd></div>)}
                  </dl>
                )}
                {profileEditing && <button type="button" onClick={() => {
                  localStorage.setItem(`kitchen_profile_${user.username}`, JSON.stringify(kitchenProfile));
                  setProfileEditing(false);
                  setToast('Kitchen profile saved.');
                }} className="mt-4 rounded-lg bg-[#183a31] px-4 py-2 text-xs font-bold text-white">Save Profile</button>}
              </div>
            </section>
          ) : (
            <div className="space-y-4">
              {nav === 'incoming' && (
                <div className="flex flex-wrap gap-2 rounded-xl border border-[#e6dfd2] bg-white p-2">
                  {(['All', 'New', 'Accepted', 'Preparing', 'Ready', 'Served'] as const).map((tab) => (
                    <button key={tab} type="button" onClick={() => setOrderStatusFilter(tab)}
                      className={`rounded-lg px-3 py-2 text-xs font-bold ${orderStatusFilter === tab ? 'bg-[#183a31] text-white' : 'text-stone-600 hover:bg-[#f4efe4]'}`}>
                      {tab}
                    </button>
                  ))}
                </div>
              )}
              <div className="grid gap-5 md:grid-cols-2">
              {displayedOrders
                .filter((order) => nav !== 'incoming' || orderStatusFilter === 'All'
                  || (orderStatusFilter === 'New' ? order.status === 'Pending' : order.status === orderStatusFilter))
                .map((order) => {
                const nextAction = NEXT_STATUS[order.status];
                return (
                  <article
                    key={order.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#e5ded2] bg-white p-6 shadow-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#f0eae0] pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-[#183a31] px-2.5 py-1 text-xs font-black text-white">
                              {order.orderCode}
                            </span>
                            <span className="rounded-full bg-[#f4efe4] px-2.5 py-1 text-[10px] font-bold text-[#9b763f]">
                              {order.orderType} · {order.meal}
                            </span>
                          </div>
                          <h2 className="mt-2 font-display text-2xl text-[#18362e]">
                            {order.customerName}
                          </h2>
                          <p className="text-xs text-stone-500">
                            {order.roomNumber
                              ? `Room #${order.roomNumber}`
                              : order.tableNumber
                                ? `Table: ${order.tableNumber}`
                                : order.orderType}{' '}
                            · <Clock3 className="inline h-3.5 w-3.5" />{' '}
                            {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                        </div>
                        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                          {order.status}
                        </span>
                      </div>

                      <ul className="mt-4 space-y-2">
                        {order.items.map((it, idx) => (
                          <li
                            key={`${it.menuItemId}-${idx}`}
                            className="flex items-center justify-between rounded-xl bg-[#faf7f1] px-3.5 py-2 text-sm"
                          >
                            <span className="font-semibold text-[#18362e]">
                              <UtensilsCrossed className="mr-2 inline h-3.5 w-3.5 text-[#b58b4c]" />
                              {it.name}
                            </span>
                            <span className="rounded-lg bg-white px-2.5 py-0.5 text-xs font-black text-[#183a31]">
                              × {it.quantity}
                            </span>
                          </li>
                        ))}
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
                          <MapPin className="h-3.5 w-3.5" /> Customer GPS Location
                        </a>
                      )}
                    </div>

                    {order.status !== 'Completed' && order.status !== 'Cancelled' && (
                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#f0eae0] pt-4">
                        {nextAction && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order.id, nextAction.next)}
                            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition ${nextAction.style}`}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                            {nextAction.label}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() =>
                            sendOrderWhatsApp(
                              order,
                              order.status === 'Ready' || order.status === 'Served'
                                ? 'ready'
                                : 'accepted'
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900"
                        >
                          <MessageCircle className="h-4 w-4" /> WhatsApp UI
                        </button>
                      </div>
                    )}
                  </article>
                );
              })}

              {displayedOrders.filter((order) => nav !== 'incoming' || orderStatusFilter === 'All'
                || (orderStatusFilter === 'New' ? order.status === 'Pending' : order.status === orderStatusFilter)).length === 0 && (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center text-sm text-stone-500 md:col-span-2">
                  No orders in this queue.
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
