import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  Crown,
  Globe,
  LogIn,
  Mail,
  MapPin,
  Menu,
  Phone,
  Sparkles,
  X,
} from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { usePublicBootstrap } from '../../hooks/usePublicBootstrap';
import { useTranslation } from '../../i18n/LanguageContext';

export const PublicLayout: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<'rooms' | 'experiences' | null>(null);
  const { pathname } = useLocation();
  const homePage = pathname === '/';
  const { settings } = usePublicBootstrap();
  const { language, setLanguage, t } = useTranslation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setMenuOpen(false);
    setOpenDropdown(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setOpenDropdown(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const navItems = [
    { id: 'home', label: t('pub.nav.home'), to: '/', end: true },
    {
      id: 'rooms',
      label: t('pub.nav.rooms'),
      to: '/rooms',
      dropdown: [
        { label: t('pub.nav.allRooms'), to: '/rooms' },
        { label: t('pub.nav.standardRooms'), to: '/rooms?category=Standard' },
        { label: t('pub.nav.deluxeRooms'), to: '/rooms?category=Deluxe' },
      ],
    },
    { id: 'restaurant', label: t('pub.nav.restaurant'), to: '/restaurant' },
    {
      id: 'experiences',
      label: t('pub.nav.experiences'),
      to: '/experiences',
      dropdown: [
        { label: t('pub.nav.malvanSights'), to: '/experiences' },
        { label: t('pub.nav.malvaniKitchen'), to: '/restaurant' },
      ],
    },
    { id: 'gallery', label: t('pub.nav.gallery'), to: '/gallery' },
    { id: 'about', label: t('pub.nav.about'), to: '/about' },
    { id: 'contact', label: t('pub.nav.contact'), to: '/contact' },
  ];

  const isTransparentTop = homePage && !scrolled;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#fbfaf7] text-[#182421]">
      <header
        className={`${
          homePage ? 'fixed inset-x-0 top-0' : 'sticky top-0'
        } z-50 border-b transition-all duration-300 ${
          isTransparentTop
            ? 'border-white/15 bg-gradient-to-b from-[#102820]/75 via-[#102820]/40 to-transparent backdrop-blur-[3px]'
            : 'border-[#d5ad67]/20 bg-[#102820]/96 shadow-[0_12px_32px_rgba(10,24,20,0.28)] backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex min-h-[82px] max-w-[1440px] items-center justify-between gap-4 px-5 lg:px-8">
          {/* LEFT: Boutique Brand */}
          <NavLink
            to="/"
            className="group flex shrink-0 items-center gap-3 text-white"
            onClick={() => setMenuOpen(false)}
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d5ad67]/75 bg-[#183a31]/80 shadow-inner transition group-hover:border-[#e6c785]">
              <Crown className="h-5 w-5 text-[#d8b775]" />
            </span>
            <span>
              <strong className="block font-display text-base leading-none tracking-[0.16em] text-white sm:text-lg">
                SUN SHINE
              </strong>
              <small className="mt-1.5 block text-[9px] font-bold uppercase tracking-[0.26em] text-[#d8b775]">
                {t('pub.brandSubtitle')}
              </small>
            </span>
          </NavLink>

          {/* CENTER: Uncrowded Primary Navigation with Dropdowns & Animated Active Underline */}
          <nav
            className="hidden items-center gap-5 lg:flex xl:gap-7"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => {
              const hasDropdown = Boolean(item.dropdown?.length);
              const dropdownKey =
                item.id === 'rooms' || item.id === 'experiences' ? item.id : null;
              const isDropdownOpen = dropdownKey !== null && openDropdown === dropdownKey;

              return (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => dropdownKey && setOpenDropdown(dropdownKey)}
                  onMouseLeave={() => dropdownKey && setOpenDropdown(null)}
                >
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      `group relative inline-flex items-center gap-1 py-2 whitespace-nowrap text-[11.5px] font-bold uppercase tracking-[0.12em] transition ${
                        isActive ? 'text-[#e5c27b]' : 'text-white/90 hover:text-[#e5c27b]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span>{item.label}</span>
                        {hasDropdown && (
                          <ChevronDown
                            className={`h-3.5 w-3.5 transition-transform duration-200 ${
                              isDropdownOpen ? 'rotate-180 text-[#e5c27b]' : 'opacity-75'
                            }`}
                          />
                        )}
                        {isActive && (
                          <motion.span
                            layoutId="public-nav-active-underline"
                            className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#d8b775]"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          />
                        )}
                        {!isActive && (
                          <span className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 rounded-full bg-[#d8b775]/80 transition-transform duration-200 group-hover:scale-x-100" />
                        )}
                      </>
                    )}
                  </NavLink>

                  <AnimatePresence>
                    {hasDropdown && isDropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.16 }}
                        className="absolute left-0 top-full w-60 pt-2"
                      >
                        <div className="overflow-hidden rounded-2xl border border-[#d5ad67]/30 bg-[#102820]/98 p-1.5 shadow-2xl backdrop-blur-xl">
                          {item.dropdown!.map((sub) => (
                            <NavLink
                              key={sub.to}
                              to={sub.to}
                              onClick={() => setOpenDropdown(null)}
                              className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold tracking-wide text-white/90 transition hover:bg-[#183a31] hover:text-[#e5c27b]"
                            >
                              <span>{sub.label}</span>
                              <Sparkles className="h-3 w-3 opacity-60" />
                            </NavLink>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </nav>

          {/* RIGHT: Premium EN | मराठी Segmented Switcher + Login */}
          <div className="flex shrink-0 items-center gap-3">
            <div
              role="group"
              aria-label="Language switcher"
              className="hidden items-center gap-1 rounded-full border border-[#d8b775]/40 bg-[#0d211b]/85 p-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.12),0_8px_20px_rgba(0,0,0,0.22)] backdrop-blur-md sm:inline-flex"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#183a31] text-[#e5c27b]">
                <Globe className="h-3.5 w-3.5" />
              </span>
              {(['en', 'mr'] as const).map((lang) => {
                const active = language === lang;
                return (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => setLanguage(lang)}
                    aria-pressed={active}
                    className={`relative rounded-full px-3.5 py-1.5 text-[11px] font-bold tracking-wider transition-colors duration-200 ${
                      active ? 'text-[#102820]' : 'text-white/80 hover:text-[#f0d89e]'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="public-lang-pill"
                        transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-gradient-to-r from-[#d8b775] via-[#c79a55] to-[#e0c080] shadow-md"
                      />
                    )}
                    <span className="relative z-10">{lang === 'en' ? 'EN' : 'मराठी'}</span>
                  </button>
                );
              })}
            </div>

            <NavLink
              to="/login"
              className="hidden items-center gap-1.5 rounded-full border border-[#d8b775]/55 bg-[#183a31]/80 px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white shadow-sm transition hover:border-[#e5c27b] hover:bg-[#c79a55] hover:text-[#102820] lg:inline-flex"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t('pub.nav.login')}
            </NavLink>

            <button
              type="button"
              className="grid h-10 w-10 place-items-center rounded-full border border-white/30 bg-white/5 text-white transition hover:border-[#d8b775] lg:hidden"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-[#081511]/65 backdrop-blur-sm lg:hidden"
            onClick={() => setMenuOpen(false)}
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="ml-auto flex h-full w-full max-w-sm flex-col justify-between overflow-y-auto border-l border-[#d5ad67]/30 bg-[#102820] p-6 text-white shadow-2xl"
              aria-label="Mobile navigation"
            >
              <div>
                <div className="flex items-center justify-between border-b border-white/10 pb-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d5ad67]/75 bg-[#183a31]">
                      <Crown className="h-5 w-5 text-[#d8b775]" />
                    </span>
                    <div>
                      <p className="font-display text-base tracking-[0.16em]">SUN SHINE</p>
                      <p className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#d8b775]">
                        {t('pub.brandSubtitle')}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="grid h-9 w-9 place-items-center rounded-full border border-white/20 text-white/80 hover:text-white"
                    aria-label="Close drawer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* Language Switcher inside Mobile Drawer */}
                <div className="mt-5 flex items-center justify-between rounded-2xl border border-white/15 bg-[#183a31]/65 px-4 py-3">
                  <span className="inline-flex items-center gap-2 text-xs font-semibold text-white/80">
                    <Globe className="h-4 w-4 text-[#d8b775]" />
                    Language / भाषा
                  </span>
                  <div className="flex rounded-full border border-white/20 bg-[#102820] p-0.5">
                    <button
                      type="button"
                      onClick={() => setLanguage('en')}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        language === 'en' ? 'bg-[#c79a55] text-[#102820]' : 'text-white/75'
                      }`}
                    >
                      EN
                    </button>
                    <button
                      type="button"
                      onClick={() => setLanguage('mr')}
                      className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                        language === 'mr' ? 'bg-[#c79a55] text-[#102820]' : 'text-white/75'
                      }`}
                    >
                      मराठी
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-1">
                  {navItems.map((item) => (
                    <div key={item.id}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={() => setMenuOpen(false)}
                        className={({ isActive }) =>
                          `flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-bold uppercase tracking-wider transition ${
                            isActive
                              ? 'bg-[#183a31] text-[#e5c27b]'
                              : 'text-white/90 hover:bg-white/5'
                          }`
                        }
                      >
                        <span>{item.label}</span>
                      </NavLink>
                      {item.dropdown && (
                        <div className="ml-4 space-y-0.5 border-l border-[#d5ad67]/25 pl-3">
                          {item.dropdown.map((sub) => (
                            <NavLink
                              key={sub.to}
                              to={sub.to}
                              onClick={() => setMenuOpen(false)}
                              className="block rounded-lg px-2.5 py-1.5 text-xs text-white/70 hover:text-[#e5c27b]"
                            >
                              {sub.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 space-y-3 border-t border-white/10 pt-5">
                <NavLink
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-full bg-[#c79a55] px-5 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#102820] shadow-lg"
                >
                  <LogIn className="h-4 w-4" />
                  {t('pub.nav.staffLogin')}
                </NavLink>
              </div>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      <main>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <Outlet />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="bg-[#102820] text-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-12 lg:px-8">
          <div className="md:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#d5ad67]/70 bg-[#183a31]">
                <Crown className="h-5 w-5 text-[#d8b775]" />
              </span>
              <div>
                <p className="font-display text-2xl leading-none tracking-[0.14em]">SUN SHINE</p>
                <p className="mt-1 text-[10px] font-bold tracking-[0.25em] text-[#d8b775]">
                  {t('pub.brandSubtitle')}
                </p>
              </div>
            </div>
            <p className="mt-5 max-w-md text-sm leading-7 text-white/75">{t('pub.footer.desc')}</p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs text-white/80">
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                {t('pub.home.checkIn')}: {settings.checkInTime}
              </span>
              <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                {t('pub.home.checkOut')}: {settings.checkOutTime}
              </span>
            </div>
          </div>

          <div className="md:col-span-3">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#d8b775]">
              {t('pub.footer.explore')}
            </p>
            <div className="space-y-1.5">
              {navItems.map((item) => (
                <NavLink
                  key={item.id}
                  to={item.to}
                  className="block py-1 text-sm text-white/75 transition hover:text-[#ddb975]"
                >
                  {item.label}
                </NavLink>
              ))}
              <NavLink
                to="/rooms"
                className="block py-1 text-sm font-semibold text-[#ddb975] hover:underline"
              >
                {t('pub.footer.reserveRoom')}
              </NavLink>
              <NavLink
                to="/login"
                className="block py-1 text-sm text-white/65 hover:text-white"
              >
                {t('pub.footer.staffPortal')}
              </NavLink>
            </div>
          </div>

          <div className="md:col-span-4">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#d8b775]">
              {t('pub.footer.visitContact')}
            </p>
            <div className="space-y-3 text-sm text-white/75">
              <p className="flex items-start gap-2.5 leading-6">
                <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#d8b775]" />
                <span>
                  {settings.address}, {settings.city}, {settings.state} {settings.pincode}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#d8b775]" />
                <span>{settings.contactPhone}</span>
              </p>
              {settings.email && (
                <p className="flex items-center gap-2.5">
                  <Mail className="h-4 w-4 shrink-0 text-[#d8b775]" />
                  <span>{settings.email}</span>
                </p>
              )}
            </div>
            <a
              href="https://maps.google.com/?q=Medha+Rajkot+Malvan+Maharashtra+416606"
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/25 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:border-[#d8b775] hover:text-[#d8b775]"
            >
              {t('pub.footer.directions')} <span aria-hidden="true">→</span>
            </a>
          </div>
        </div>
        <div className="border-t border-white/10 py-5 text-center text-xs text-white/55">
          © {new Date().getFullYear()} {t('pub.footer.rights')}
        </div>
      </footer>
    </div>
  );
};
