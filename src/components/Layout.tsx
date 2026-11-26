import React, { useState } from 'react';
import {
  BarChart3,
  BedDouble,
  CalendarDays,
  CalendarPlus,
  ClipboardCheck,
  Globe,
  LayoutDashboard,
  MapPin,
  Menu,
  ReceiptIndianRupee,
  RotateCcw,
  Settings,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import type { NavSection, PropertySettings } from '../types/hms';
import { formatFullDate, getTodayISO } from '../utils/dateUtils';

interface LayoutProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  onOpenNewBooking: () => void;
  onResetDemo: () => void;
  settings: PropertySettings;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  activeSection,
  onNavigate,
  onOpenNewBooking,
  onResetDemo,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, setLanguage, t } = useTranslation();
  const today = getTodayISO();

  const NAV_ITEMS: {
    id: NavSection;
    labelKey: string;
    sublabelKey: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'dashboard', labelKey: 'nav.dashboard', sublabelKey: 'nav.dashboardSub', icon: LayoutDashboard },
    { id: 'rooms', labelKey: 'nav.rooms', sublabelKey: 'nav.roomsSub', icon: BedDouble },
    { id: 'checkin', labelKey: 'nav.checkin', sublabelKey: 'nav.checkinSub', icon: UserCheck },
    { id: 'bookings', labelKey: 'nav.bookings', sublabelKey: 'nav.bookingsSub', icon: ClipboardCheck },
    { id: 'calendar', labelKey: 'nav.calendar', sublabelKey: 'nav.calendarSub', icon: CalendarDays },
    { id: 'billing', labelKey: 'nav.billing', sublabelKey: 'nav.billingSub', icon: ReceiptIndianRupee },
    { id: 'reports', labelKey: 'nav.reports', sublabelKey: 'nav.reportsSub', icon: BarChart3 },
    { id: 'settings', labelKey: 'nav.settings', sublabelKey: 'nav.settingsSub', icon: Settings },
  ];

  const currentNav = NAV_ITEMS.find((item) => item.id === activeSection);

  const handleSelect = (id: NavSection) => {
    onNavigate(id);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen bg-[#faf8f5] text-stone-900 font-sans">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-72 lg:shrink-0 lg:flex-col lg:border-r lg:border-stone-200/80 lg:bg-[#0f292e] lg:text-stone-100">
        <div className="border-b border-white/10 px-5 py-5 space-y-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-300 ring-2 ring-amber-400/30">
              <Sun className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-lg font-bold tracking-tight text-white">
                {t('common.hotelName')}
              </h1>
              <p className="flex items-center gap-1 text-xs text-amber-200 font-medium">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                {t('common.location')}
              </p>
            </div>
          </div>

          {/* Bilingual Language Switcher */}
          <div className="flex items-center justify-between rounded-xl bg-white/10 p-1 text-xs">
            <span className="flex items-center gap-1.5 px-2 font-bold text-amber-300">
              <Globe className="h-3.5 w-3.5" />
              Language:
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  language === 'en'
                    ? 'bg-amber-400 text-stone-950 shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                  language === 'mr'
                    ? 'bg-amber-400 text-stone-950 shadow-xs'
                    : 'text-stone-300 hover:text-white'
                }`}
              >
                मराठी
              </button>
            </div>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-3.5 py-4">
          <p className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wider text-teal-200/70">
            {t('nav.mainPages')}
          </p>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeSection === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`flex w-full items-center gap-3.5 rounded-xl px-3.5 py-3 text-left transition-all cursor-pointer ${
                  active
                    ? 'bg-white text-[#0f292e] shadow-md font-bold'
                    : 'text-stone-200 hover:bg-white/10 hover:text-white'
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                    active ? 'bg-[#c27d38] text-white' : 'bg-white/10 text-teal-200'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold leading-tight">{t(item.labelKey)}</p>
                  <p
                    className={`truncate text-xs ${
                      active ? 'text-stone-600 font-medium' : 'text-stone-400'
                    }`}
                  >
                    {t(item.sublabelKey)}
                  </p>
                </div>
              </button>
            );
          })}
        </nav>

        {/* Bottom Actions */}
        <div className="border-t border-white/10 p-4 space-y-2.5">
          <button
            type="button"
            onClick={onOpenNewBooking}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#c27d38] px-4 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#b06d2c] active:scale-[0.98] cursor-pointer"
          >
            <CalendarPlus className="h-5 w-5" />
            {t('common.bookRoomNow')}
          </button>
          <button
            type="button"
            onClick={onResetDemo}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 py-2 text-xs font-medium text-stone-300 transition hover:bg-white/10 hover:text-white cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {t('common.resetData')}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-stone-950/60 backdrop-blur-[2px]"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-1 flex-col bg-[#0f292e] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <div className="flex items-center gap-2.5">
                <Sun className="h-6 w-6 text-amber-400" />
                <span className="font-display text-base font-bold text-white truncate">
                  {t('common.hotelName')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-stone-300 hover:bg-white/10"
              >
                <X className="h-6 w-6" />
              </button>
            </div>

            {/* Mobile Language Switcher */}
            <div className="p-3 border-b border-white/10">
              <div className="flex items-center justify-between rounded-xl bg-white/10 p-1 text-xs">
                <span className="px-2 font-bold text-amber-300">भाषा / Language:</span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => setLanguage('en')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      language === 'en' ? 'bg-amber-400 text-stone-950' : 'text-stone-300'
                    }`}
                  >
                    English
                  </button>
                  <button
                    type="button"
                    onClick={() => setLanguage('mr')}
                    className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                      language === 'mr' ? 'bg-amber-400 text-stone-950' : 'text-stone-300'
                    }`}
                  >
                    मराठी
                  </button>
                </div>
              </div>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto p-3">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-bold ${
                      active ? 'bg-white text-[#0f292e]' : 'text-stone-200 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{t(item.labelKey)}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenNewBooking();
                }}
                className="w-full rounded-xl bg-[#c27d38] py-2.5 text-sm font-bold text-white shadow-md"
              >
                {t('common.bookRoomNow')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden min-w-0">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-200/80 bg-white/95 px-4 sm:px-8 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-stone-200 p-2 text-stone-700 hover:bg-stone-100 lg:hidden cursor-pointer"
              aria-label="Open navigation menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h2 className="truncate font-display text-lg sm:text-xl font-bold text-stone-900">
                {currentNav ? t(currentNav.labelKey) : t('common.hotelName')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4">
            {/* Top Language Pill Toggle */}
            <div className="flex items-center rounded-xl border border-stone-200 bg-stone-50 p-1 text-xs">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#0f292e] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                English
              </button>
              <span className="text-stone-300">|</span>
              <button
                type="button"
                onClick={() => setLanguage('mr')}
                className={`rounded-lg px-2.5 py-1 font-bold transition cursor-pointer ${
                  language === 'mr'
                    ? 'bg-[#0f292e] text-white shadow-2xs'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
              >
                मराठी
              </button>
            </div>

            <div className="hidden sm:flex items-center text-xs font-semibold text-stone-600">
              {formatFullDate(today)}
            </div>

            <button
              type="button"
              onClick={onOpenNewBooking}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#c27d38] px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-xs transition hover:bg-[#b06d2c] cursor-pointer"
            >
              <CalendarPlus className="h-4 w-4" />
              <span className="hidden sm:inline">{t('common.bookRoomNow')}</span>
              <span className="sm:hidden">+ Book</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
