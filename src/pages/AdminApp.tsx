import React, { useEffect, useMemo, useState } from 'react';
import { Bell, CheckCheck, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ExitConfirmationModal } from '../components/ExitConfirmationModal';
import { Layout, type GlobalSearchMatch } from '../components/Layout';
import { NewBookingModal } from '../components/NewBookingModal';
import { useAuth } from '../context/AuthContext';
import { useHms } from '../context/HmsContext';
import { useDashboardHistory } from '../hooks/useDashboardHistory';
import type { NewBookingInput } from '../hooks/useHmsState';
import type { AuthUser } from '../services/authService';
import type { NavSection } from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { getTodayISO } from '../utils/dateUtils';
import { AdminAnalyticsSection } from './AdminAnalyticsSection';
import { AdminBillingMonitoringPage } from './AdminBillingMonitoringPage';
import { AdminOtaSection } from './AdminOtaSection';
import {
  AdminOverviewSection,
  type AdminChartsData,
  type AdminKpis,
} from './AdminOverviewSection';
import {
  AdminMenuManagementPage,
  AdminRestaurantOrdersMonitor,
} from './AdminRestaurantPages';
import { AdminStaffSection } from './AdminStaffSection';
import { BookingRequestsPage } from './BookingRequestsPage';
import { BookingsPage } from './BookingsPage';
import { CheckInOutPage } from './CheckInOutPage';
import { ReportsPage } from './ReportsPage';
import { RoomsPage } from './RoomsPage';
import { SettingsPage } from './SettingsPage';

const VALID_ADMIN_SECTIONS: readonly NavSection[] = [
  'dashboard',
  'analytics',
  'rooms',
  'bookings',
  'bookingRequests',
  'ota',
  'calendar',
  'checkin',
  'checkoutOversight',
  'restaurant',
  'restaurantOrders',
  'billing',
  'staff',
  'notifications',
  'whatsapp',
  'reports',
  'settings',
];

interface AdminAppProps {
  user?: AuthUser;
}

const AdminApp: React.FC<AdminAppProps> = ({ user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    state,
    updateRoomStatus,
    updateRoomRate,
    reconfigureRoomCategories,
    createBooking,
    updateBookingStatus,
    updateBookingDetails,
    deleteBooking,
    toggleFoodAvailability,
    upsertFoodMenuItem,
    upsertBill,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    setPhotoOverride,
    resetAllDemoData,
  } = useHms();

  const {
    activeSection,
    handleNavigate,
    showExitModal,
    handleCancelExit,
    handleConfirmExit,
    searchParams,
  } = useDashboardHistory<NavSection>({
    defaultSection: 'dashboard',
    validSections: VALID_ADMIN_SECTIONS,
    basePath: '/admin',
  });

  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [modalInitialRoom, setModalInitialRoom] = useState<string | undefined>(undefined);
  const [modalInitialDate, setModalInitialDate] = useState<string | undefined>(undefined);
  const [searchSelectedBookingId, setSearchSelectedBookingId] = useState<string | null>(null);
  const [toast, setToast] = useState('');

  const bookingIdFromUrl = searchParams.get('bookingId');
  useEffect(() => {
    if (bookingIdFromUrl) {
      setSearchSelectedBookingId(bookingIdFromUrl);
    }
  }, [bookingIdFromUrl]);

  const today = getTodayISO();
  const {
    rooms,
    bookings,
    bills,
    payments,
    checkoutHistory,
    foodMenu,
    foodOrders,
    otaIntegrations,
    notifications,
    auditLogs,
    staffAccounts,
    settings,
    customPhotoOverrides,
  } = state;

  const kpis = useMemo<AdminKpis>(() => {
    const todaysRevenue = payments
      .filter((p) => p.status !== 'Refunded' && p.createdAt.slice(0, 10) === today)
      .reduce((sum, p) => sum + p.amount, 0);

    return {
      totalRooms: rooms.length,
      availableRooms: rooms.filter((r) => r.status === 'Available').length,
      occupiedRooms: rooms.filter((r) => r.status === 'Occupied').length,
      bookedRooms: rooms.filter((r) => r.status === 'Booked').length,
      maintenanceRooms: rooms.filter((r) => r.status === 'Maintenance').length,
      todaysBookings: bookings.filter((b) => b.status !== 'Cancelled' && b.createdAt === today)
        .length,
      totalBookings: bookings.filter((b) => b.status !== 'Cancelled').length,
      todaysCheckIns: bookings.filter(
        (b) => b.status !== 'Cancelled' && b.checkInDate === today
      ).length,
      todaysCheckOuts: bookings.filter(
        (b) => b.status !== 'Cancelled' && b.checkOutDate === today
      ).length,
      todaysRevenue,
      totalRevenue: payments
        .filter((p) => p.status !== 'Refunded')
        .reduce((sum, p) => sum + p.amount, 0),
      pendingPayments: bills.reduce((sum, b) => sum + calculateBillTotals(b).balanceDue, 0),
      restaurantOrders: foodOrders.length,
      activeFoodOrders: foodOrders.filter((o) => !['Completed', 'Cancelled'].includes(o.status))
        .length,
    };
  }, [rooms, bookings, bills, payments, foodOrders, today]);

  const charts = useMemo<AdminChartsData>(() => {
    const dailyMap = new Map<string, { date: string; roomRevenue: number; foodRevenue: number }>();
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      dailyMap.set(iso, { date: iso.slice(5), roomRevenue: 0, foodRevenue: 0 });
    }
    for (const p of payments) {
      if (p.status === 'Refunded') continue;
      const day = p.createdAt.slice(0, 10);
      if (dailyMap.has(day)) {
        const entry = dailyMap.get(day)!;
        if (p.orderId) entry.foodRevenue += p.amount;
        else entry.roomRevenue += p.amount;
      }
    }

    const sources = ['Direct', 'Walk-in', 'MakeMyTrip', 'Goibibo', 'Booking.com', 'Agoda'] as const;
    const otaSources = sources.map((source) => ({
      source,
      bookings: bookings.filter((b) => b.source === source && b.status !== 'Cancelled').length,
    }));

    const catSales: Record<string, number> = {};
    for (const o of foodOrders) {
      if (o.status === 'Cancelled') continue;
      for (const it of o.items) {
        const menu = foodMenu.find((m) => m.id === it.menuItemId);
        const cat = menu?.category || 'Other';
        catSales[cat] = (catSales[cat] || 0) + it.quantity * it.unitPrice;
      }
    }

    const monthlyMap = new Map<string, { month: string; revenue: number; bookings: number }>();
    for (let m = 4; m >= 0; m -= 1) {
      const d = new Date();
      d.setMonth(d.getMonth() - m);
      const ym = d.toISOString().slice(0, 7);
      monthlyMap.set(ym, { month: ym, revenue: 0, bookings: 0 });
    }
    for (const p of payments) {
      if (p.status === 'Refunded') continue;
      const ym = p.createdAt.slice(0, 7);
      if (monthlyMap.has(ym)) monthlyMap.get(ym)!.revenue += p.amount;
    }

    const paidCount = bills.filter((b) => calculateBillTotals(b).derivedStatus === 'Paid').length;
    const partialCount = bills.filter(
      (b) => calculateBillTotals(b).derivedStatus === 'Partially Paid'
    ).length;
    const pendingCount = bills.filter(
      (b) => calculateBillTotals(b).derivedStatus === 'Pending'
    ).length;

    return {
      dailyRevenue: Array.from(dailyMap.values()),
      monthlyRevenue: Array.from(monthlyMap.values()),
      occupancy: [
        { name: 'Available', value: kpis.availableRooms, fill: '#2e6f56' },
        { name: 'Occupied', value: kpis.occupiedRooms, fill: '#c79a55' },
        { name: 'Booked', value: kpis.bookedRooms, fill: '#d97706' },
        { name: 'Cleaning', value: kpis.maintenanceRooms, fill: '#78716c' },
      ],
      otaSources,
      restaurantSales: Object.entries(catSales).map(([category, sales]) => ({ category, sales })),
      paymentStatuses: [
        { name: 'Paid', value: paidCount, fill: '#2e6f56' },
        { name: 'Partially Paid', value: partialCount, fill: '#c79a55' },
        { name: 'Pending', value: pendingCount, fill: '#be123c' },
      ],
    };
  }, [payments, bookings, bills, foodOrders, foodMenu, kpis]);

  const openNewBookingModal = (roomNumber?: string, dateISO?: string) => {
    setModalInitialRoom(roomNumber);
    setModalInitialDate(dateISO);
    setBookingModalOpen(true);
  };

  const handleGlobalSearchSelect = (match: GlobalSearchMatch) => {
    if (match.type === 'booking') {
      setSearchSelectedBookingId(match.id);
      handleNavigate('bookings', { bookingId: match.id });
    } else {
      handleNavigate(match.section);
    }
  };

  const handleCreateBooking = (input: NewBookingInput) => {
    try {
      const { booking } = createBooking(input);
      setToast(`Created booking ${booking.bookingCode} for ${booking.guest.fullName}.`);
    } catch (err) {
      setToast(err instanceof Error ? err.message : 'Unable to create booking.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <Layout
        activeSection={activeSection}
        onNavigate={(sec) => {
          if (sec !== 'bookings') setSearchSelectedBookingId(null);
          handleNavigate(sec);
        }}
        onOpenNewBooking={() => openNewBookingModal()}
        onLogout={handleLogout}
        settings={settings}
        notifications={notifications}
        adminName={user?.name || 'Admin'}
        bookings={bookings}
        rooms={rooms}
        foodOrders={foodOrders}
        bills={bills}
        onSelectSearchMatch={handleGlobalSearchSelect}
      >
        {toast && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-950">
            <span>{toast}</span>
            <button type="button" onClick={() => setToast('')} className="font-bold underline">
              Dismiss
            </button>
          </div>
        )}

        {activeSection === 'dashboard' && (
          <AdminOverviewSection
            kpis={kpis}
            charts={charts}
            rooms={rooms}
            bookings={bookings}
            foodOrders={foodOrders}
            checkoutHistory={checkoutHistory}
            payments={payments}
            auditLogs={auditLogs}
            settings={settings}
            onNavigateTab={(tab) => handleNavigate(tab as NavSection)}
            onViewAll={() => handleNavigate('bookingRequests')}
            onViewBookingDetails={(bookingId) => {
              setSearchSelectedBookingId(bookingId);
              handleNavigate('bookings', { bookingId });
            }}
          />
        )}

        {activeSection === 'analytics' && <AdminAnalyticsSection kpis={kpis} charts={charts} />}

        {activeSection === 'bookingRequests' && (
          <BookingRequestsPage
            bookings={bookings}
            settings={settings}
            onBack={() => handleNavigate('dashboard')}
          />
        )}

        {activeSection === 'bookings' && (
          <BookingsPage
            bookings={bookings}
            bills={bills}
            foodOrders={foodOrders}
            selectedBookingIdFromSearch={searchSelectedBookingId}
            onClearSearchBooking={() => setSearchSelectedBookingId(null)}
            onOpenNewBooking={() => openNewBookingModal()}
            onUpdateBookingStatus={(id, st) => updateBookingStatus(id, st)}
            onUpdateBookingDetails={(id, patch) => {
              updateBookingDetails(id, patch);
              setToast('Booking details updated cleanly.');
            }}
            onOpenBillingForBooking={() => handleNavigate('billing')}
            onNavigate={handleNavigate}
            onDeleteBooking={deleteBooking}
          />
        )}

        {activeSection === 'rooms' && (
          <RoomsPage
            rooms={rooms}
            bookings={bookings}
            customPhotoOverrides={customPhotoOverrides}
            onUpdateStatus={updateRoomStatus}
            onUpdateRate={updateRoomRate}
            onOpenNewBooking={(roomNum) => openNewBookingModal(roomNum)}
            onConfigureAllocation={async (s, d) => reconfigureRoomCategories(s, d)}
          />
        )}

        {activeSection === 'checkin' && (
          <CheckInOutPage
            rooms={rooms}
            bookings={bookings}
            bills={bills}
            checkoutHistory={checkoutHistory}
            auditLogs={auditLogs}
          />
        )}

        {activeSection === 'ota' && (
          <AdminOtaSection integrations={otaIntegrations} bookings={bookings} />
        )}

        {activeSection === 'restaurant' && (
          <AdminMenuManagementPage
            foodMenu={foodMenu}
            onUpsertMenuItem={(item) => {
              upsertFoodMenuItem(item);
              setToast(`Updated menu item "${item.name}".`);
            }}
            onToggleAvailability={(id) => toggleFoodAvailability(id)}
          />
        )}

        {activeSection === 'restaurantOrders' && (
          <AdminRestaurantOrdersMonitor foodOrders={foodOrders} />
        )}

        {activeSection === 'billing' && (
          <AdminBillingMonitoringPage
            bills={bills}
            bookings={bookings}
            rooms={rooms}
            foodMenu={foodMenu}
            foodOrders={foodOrders}
            payments={payments}
            settings={settings}
            onUpsertBill={(bill) => {
              upsertBill(bill);
              setToast(`Saved ${bill.billStatus || 'Generated'} bill ${bill.invoiceNumber}.`);
            }}
          />
        )}

        {activeSection === 'reports' && (
          <ReportsPage
            rooms={rooms}
            bookings={bookings}
            bills={bills}
            onOpenBillingForBooking={() => handleNavigate('billing')}
          />
        )}

        {activeSection === 'staff' && (
          <AdminStaffSection users={staffAccounts} auditLogs={auditLogs} />
        )}

        {activeSection === 'notifications' && (
          <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
              <div>
                <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#102820]">
                  <Bell className="h-5 w-5 text-[#9b763f]" /> Notification Center (
                  {notifications.length})
                </h2>
                <p className="text-xs text-stone-500">
                  Booking alerts, kitchen readiness &amp; checkout updates across all portals
                </p>
              </div>
              <button
                type="button"
                onClick={() => markAllNotificationsRead('all')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283]"
              >
                <CheckCheck className="h-4 w-4" /> Mark All Read
              </button>
            </div>
            <div className="divide-y divide-stone-100">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`flex flex-wrap items-center justify-between gap-3 py-3 text-xs ${
                    n.isRead ? 'opacity-65' : ''
                  }`}
                >
                  <div>
                    <p className="font-bold text-[#102820]">
                      {n.title}{' '}
                      <span className="ml-1 rounded bg-[#f4efe4] px-2 py-0.5 text-[10px] uppercase text-[#8a652e]">
                        {n.targetRole}
                      </span>
                    </p>
                    <p className="mt-0.5 text-stone-600">{n.message}</p>
                    <p className="mt-0.5 text-[10px] text-stone-400">
                      {new Date(n.createdAt).toLocaleString('en-IN')}
                    </p>
                  </div>
                  {!n.isRead && (
                    <button
                      type="button"
                      onClick={() => markNotificationRead(n.id)}
                      className="rounded-lg border border-stone-200 px-3 py-1 font-bold text-[#183a31]"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              ))}
              {notifications.length === 0 && (
                <p className="py-8 text-center text-xs text-stone-500">No notifications yet.</p>
              )}
            </div>
          </section>
        )}

        {activeSection === 'settings' && (
          <div className="space-y-6">
            <SettingsPage
              settings={settings}
              customPhotoOverrides={customPhotoOverrides}
              onUpdateSettings={(patch) => {
                updateSettings(patch);
                setToast('Property settings saved to local demo storage.');
              }}
              onSetPhotoOverride={setPhotoOverride}
              onResetDemo={resetAllDemoData}
            />

            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-5">
              <div>
                <p className="text-sm font-bold text-amber-950">Reset Demo State</p>
                <p className="text-xs text-amber-800">
                  Restore initial 9 rooms, 22 menu items, and realistic demo bookings/orders.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm('Reset all localStorage demo data to initial sample state?')) {
                    resetAllDemoData();
                    setToast('Demo data restored.');
                  }
                }}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-900"
              >
                <RotateCcw className="h-4 w-4" /> Reset Demo Data
              </button>
            </div>
          </div>
        )}
      </Layout>

      <NewBookingModal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        rooms={rooms}
        bookings={bookings}
        onCreateBooking={handleCreateBooking}
        initialRoomNumber={modalInitialRoom}
        initialCheckInDate={modalInitialDate}
      />

      <ExitConfirmationModal
        isOpen={showExitModal}
        onCancel={handleCancelExit}
        onConfirmExit={handleConfirmExit}
        onLogout={handleLogout}
      />
    </>
  );
};

export default AdminApp;
