import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  BedDouble,
  Bell,
  CalendarPlus,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Crown,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  ReceiptIndianRupee,
  Search,
  Settings,
  ShoppingBag,
  TrendingUp,
  UserCheck,
  Users,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { tBookingStatus, tOrderStatus, tPaymentStatus, tRoomStatus, tSource } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Bill,
  Booking,
  FoodOrder,
  NavSection,
  NotificationItem,
  PropertySettings,
  Room,
} from '../types/hms';
import { formatFullDate, getTodayISO } from '../utils/dateUtils';
import { LanguageTogglePill } from './LanguageTogglePill';
import { NotificationBell } from './NotificationBell';

export interface GlobalSearchMatch {
  type: 'booking' | 'room' | 'order' | 'bill';
  id: string;
  title: string;
  subtitle: string;
  section: NavSection;
}

interface LayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenNewBooking: () => void;
  onLogout: () => void;
  settings: PropertySettings;
  notifications?: NotificationItem[];
  onRefreshNotifications?: () => void;
  adminName?: string;
  bookings?: Booking[];
  rooms?: Room[];
  foodOrders?: FoodOrder[];
  bills?: Bill[];
  onSelectSearchMatch?: (match: GlobalSearchMatch) => void;
  children: React.ReactNode;
}

interface NavGroup {
  heading: string;
  items: {
    id: NavSection;
    label: string;
    icon: React.FC<{ className?: string }>;
    badgeCount?: number;
  }[];
}

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onNavigate,
  onOpenNewBooking,
  onLogout,
  notifications = [],
  onRefreshNotifications = () => {},
  adminName = 'Administrator',
  bookings = [],
  rooms = [],
  foodOrders = [],
  bills = [],
  onSelectSearchMatch,
  children,
}) => {
  const { language, t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const today = getTodayISO();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const navGroups: NavGroup[] = useMemo(
    () => [
      {
        heading: t('admin.groups.main'),
        items: [
          { id: 'dashboard', label: t('admin.nav.dashboard'), icon: LayoutDashboard },
          { id: 'analytics', label: t('admin.nav.analytics'), icon: TrendingUp },
        ],
      },
      {
        heading: t('admin.groups.hotel'),
        items: [
          { id: 'bookings', label: t('admin.nav.bookings'), icon: ClipboardList },
          { id: 'bookingRequests', label: t('admin.nav.bookingRequests'), icon: Inbox },
          { id: 'rooms', label: t('admin.nav.rooms'), icon: BedDouble },
          { id: 'checkin', label: t('admin.nav.checkin'), icon: UserCheck },
        ],
      },
      {
        heading: t('admin.groups.restaurant'),
        items: [
          { id: 'restaurant', label: t('admin.nav.restaurant'), icon: UtensilsCrossed },
          { id: 'restaurantOrders', label: t('admin.nav.restaurantOrders'), icon: ShoppingBag },
        ],
      },
      {
        heading: t('admin.groups.finance'),
        items: [
          { id: 'billing', label: t('admin.nav.billing'), icon: ReceiptIndianRupee },
          { id: 'reports', label: t('admin.nav.reports'), icon: BarChart3 },
        ],
      },
      {
        heading: t('admin.groups.management'),
        items: [
          { id: 'staff', label: t('admin.nav.staff'), icon: Users },
          {
            id: 'notifications',
            label: t('admin.nav.notifications'),
            icon: Bell,
            badgeCount: unreadCount,
          },
          { id: 'settings', label: t('admin.nav.settings'), icon: Settings },
        ],
      },
    ],
    [unreadCount, t]
  );

  const flatNav = useMemo(() => navGroups.flatMap((g) => g.items), [navGroups]);
  const currentNav = flatNav.find((i) => i.id === activeSection);

  const searchMatches = useMemo<GlobalSearchMatch[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (q.length < 2) return [];
    const results: GlobalSearchMatch[] = [];

    for (const b of bookings) {
      if (
        b.bookingCode.toLowerCase().includes(q) ||
        b.guest.fullName.toLowerCase().includes(q) ||
        b.guest.phone.includes(q) ||
        b.roomNumber.toLowerCase().includes(q)
      ) {
        results.push({
          type: 'booking',
          id: b.id,
          title: `${b.guest.fullName} · ${b.bookingCode}`,
          subtitle: `${t('common.room')} #${b.roomNumber} · ${tBookingStatus(
            b.status,
            language
          )} · ${tSource(b.source, language)}`,
          section: 'bookings',
        });
      }
    }
    for (const r of rooms) {
      if (r.roomNumber.toLowerCase().includes(q) || r.name.toLowerCase().includes(q)) {
        results.push({
          type: 'room',
          id: r.id,
          title: `${r.name} (#${r.roomNumber})`,
          subtitle: `${r.roomType} · ${tRoomStatus(r.status, language)}`,
          section: 'rooms',
        });
      }
    }
    for (const o of foodOrders) {
      if (o.orderCode.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q)) {
        results.push({
          type: 'order',
          id: o.id,
          title: `${o.orderCode} · ${o.customerName}`,
          subtitle: `${o.orderType} · ${tOrderStatus(o.status, language)}`,
          section: 'restaurantOrders',
        });
      }
    }
    for (const bl of bills) {
      if (bl.invoiceNumber.toLowerCase().includes(q) || bl.guestName.toLowerCase().includes(q)) {
        results.push({
          type: 'bill',
          id: bl.id,
          title: `${bl.invoiceNumber} · ${bl.guestName}`,
          subtitle: `#${bl.roomNumber} · ${tPaymentStatus(bl.paymentStatus, language)}`,
          section: 'billing',
        });
      }
    }
    return results.slice(0, 8);
  }, [searchQuery, bookings, rooms, foodOrders, bills, language, t]);

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen overflow-x-hidden bg-[#f7f5ef] font-sans text-stone-900">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-[#d5ad67]/15 bg-[#102820] text-stone-100 transition-all duration-300 lg:flex ${
          sidebarCollapsed ? 'w-20' : 'w-68'
        }`}
      >
        <div className="flex h-[74px] items-center justify-between border-b border-white/10 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d5ad67]/50 bg-[#183a31] text-[#e2c283]">
              <Crown className="h-5 w-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <h1 className="truncate font-display text-base font-bold tracking-[0.14em] text-white">
                  SUN SHINE
                </h1>
                <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b775]">
                  {t('admin.portalTitle')}
                </p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Admin navigation">
          {navGroups.map((group) => (
            <div key={group.heading}>
              {!sidebarCollapsed && (
                <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d8b775]/75">
                  {group.heading}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeSection === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelect(item.id)}
                      title={sidebarCollapsed ? item.label : undefined}
                      className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                        sidebarCollapsed ? 'justify-center px-0' : ''
                      } ${
                        active
                          ? 'bg-gradient-to-r from-[#d8b775] to-[#c79a55] font-bold text-[#102820] shadow-md'
                          : 'text-white/85 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          active
                            ? 'text-[#102820]'
                            : 'text-[#d8b775]/80 group-hover:text-[#e5c27b]'
                        }`}
                      />
                      {!sidebarCollapsed && (
                        <span className="min-w-0 flex-1 truncate">{item.label}</span>
                      )}
                      {!sidebarCollapsed && item.badgeCount ? (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                            active
                              ? 'bg-[#102820] text-[#e5c27b]'
                              : 'bg-[#c79a55] text-[#102820]'
                          }`}
                        >
                          {item.badgeCount}
                        </span>
                      ) : null}
                      {sidebarCollapsed && (
                        <span className="pointer-events-none absolute left-full z-50 ml-3 hidden whitespace-nowrap rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e5c27b] shadow-xl ring-1 ring-[#d8b775]/35 group-hover:block">
                          {item.label}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={onOpenNewBooking}
            title={sidebarCollapsed ? t('admin.newInternalBooking') : undefined}
            className={`flex w-full items-center justify-center gap-2 rounded-xl bg-[#183a31] py-2.5 text-xs font-bold text-[#e5c27b] ring-1 ring-[#d8b775]/35 transition hover:bg-[#214f43] ${
              sidebarCollapsed ? 'px-0' : 'px-3'
            }`}
          >
            <CalendarPlus className="h-4 w-4 shrink-0" />
            {!sidebarCollapsed && <span>{t('admin.newInternalBooking')}</span>}
          </button>
          <button
            type="button"
            onClick={onLogout}
            title={sidebarCollapsed ? t('admin.logout') : undefined}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs font-medium text-white/75 transition hover:bg-white/10 hover:text-white ${
              sidebarCollapsed ? 'px-0' : 'px-3'
            }`}
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            {!sidebarCollapsed && <span>{t('admin.logout')}</span>}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#071510]/65 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-1 flex-col bg-[#102820] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div className="flex items-center gap-2.5">
                <Crown className="h-5 w-5 text-[#d8b775]" />
                <span className="font-display text-base font-bold tracking-wider">SUN SHINE</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-white/70 hover:bg-white/10"
                aria-label={t('common.close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 pt-3">
              <LanguageTogglePill variant="dark" />
            </div>
            <nav className="flex-1 space-y-5 overflow-y-auto p-3">
              {navGroups.map((group) => (
                <div key={group.heading}>
                  <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d8b775]/75">
                    {group.heading}
                  </p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = activeSection === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold ${
                            active
                              ? 'bg-[#d8b775] font-bold text-[#102820]'
                              : 'text-white/85 hover:bg-white/10'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="flex-1 truncate">{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="space-y-2 border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenNewBooking();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#183a31] py-2.5 text-xs font-bold text-[#e5c27b]"
              >
                <CalendarPlus className="h-4 w-4" /> {t('admin.newInternalBooking')}
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-2.5 text-xs font-bold"
              >
                <LogOut className="h-4 w-4" /> {t('admin.logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col overflow-x-hidden">
        <header className="sticky top-0 z-30 border-b border-[#e6dfd2] bg-white/95 px-4 py-3 backdrop-blur-md sm:px-8">
          <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                className="rounded-xl border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-400">
                  <span>{t('admin.roleLabel')}</span>
                  <ChevronRight className="h-3 w-3" />
                  <span className="truncate text-[#9b763f]">
                    {currentNav?.label ?? t('admin.nav.dashboard')}
                  </span>
                </div>
                <p className="truncate font-display text-lg font-bold text-[#102820] sm:text-xl">
                  {t('admin.welcomeBack', { name: adminName })}
                </p>
              </div>
            </div>

            {/* Global Search */}
            <div className="relative order-3 w-full md:order-2 md:w-72 lg:w-96">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('admin.searchPlaceholder')}
                className="h-10 w-full rounded-xl border border-[#e3dac9] bg-[#fbfaf7] pl-10 pr-4 text-xs text-[#102820] outline-none transition focus:border-[#b58b4c] focus:bg-white"
              />
              {searchFocused && searchQuery.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-2xl border border-[#e3dac9] bg-white shadow-2xl">
                  {searchMatches.length > 0 ? (
                    <div className="max-h-72 divide-y divide-stone-100 overflow-y-auto">
                      {searchMatches.map((m) => (
                        <button
                          key={`${m.type}-${m.id}`}
                          type="button"
                          onMouseDown={() => {
                            if (onSelectSearchMatch) {
                              onSelectSearchMatch(m);
                            } else {
                              handleSelect(m.section);
                            }
                            setSearchQuery('');
                          }}
                          className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs hover:bg-[#faf7f0]"
                        >
                          <div>
                            <p className="font-bold text-[#102820]">{m.title}</p>
                            <p className="text-[11px] text-stone-500">{m.subtitle}</p>
                          </div>
                          <span className="rounded-md bg-[#102820] px-2 py-0.5 text-[10px] font-bold uppercase text-[#e5c27b]">
                            {m.type}
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="p-4 text-center text-xs text-stone-500">
                      {t('admin.noSearchMatches')}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Right Topbar Meta, Language Pill, Bell & Profile Dropdown */}
            <div className="order-2 flex items-center gap-2.5 md:order-3">
              <div className="hidden sm:block">
                <LanguageTogglePill />
              </div>

              <span className="hidden rounded-xl border border-[#e6dfd2] bg-[#fbfaf7] px-3 py-1.5 text-xs font-semibold text-[#183a31] xl:inline-block">
                {formatFullDate(today, language)}
              </span>

              <NotificationBell
                notifications={notifications}
                role="admin"
                onRefresh={onRefreshNotifications}
              />

              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-xl border border-[#e6dfd2] bg-[#fbfaf7] px-2.5 py-1.5 text-left transition hover:border-[#b58b4c]"
                >
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#102820] text-xs font-bold text-[#e5c27b]">
                    {adminName.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="hidden sm:block">
                    <p className="text-xs font-bold leading-none text-[#102820]">{adminName}</p>
                    <p className="mt-0.5 text-[10px] font-medium text-[#9b763f]">
                      {t('admin.roleLabel')}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-stone-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 top-12 z-50 w-52 overflow-hidden rounded-2xl border border-[#e3dac9] bg-white p-1.5 shadow-xl">
                    <div className="border-b border-stone-100 px-3 py-2">
                      <p className="text-xs font-bold text-[#102820]">{adminName}</p>
                      <p className="text-[11px] text-stone-500">{t('common.hotelName')}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleSelect('notifications');
                      }}
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-[#faf7f0]"
                    >
                      <Bell className="h-3.5 w-3.5 text-[#9b763f]" />{' '}
                      {t('admin.nav.notifications')} ({unreadCount})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        handleSelect('settings');
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-semibold text-stone-700 hover:bg-[#faf7f0]"
                    >
                      <Settings className="h-3.5 w-3.5 text-[#9b763f]" /> {t('admin.hotelSettings')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        onLogout();
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-rose-700 hover:bg-rose-50"
                    >
                      <LogOut className="h-3.5 w-3.5" /> {t('admin.logout')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
};
