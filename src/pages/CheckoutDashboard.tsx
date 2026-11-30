import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarPlus,
  Check,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  Crown,
  Edit3,
  Eye,
  FileSpreadsheet,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  Plus,
  ReceiptIndianRupee,
  Search,
  Sparkles,
  UserCircle2,
  Users,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CreateBillModal, type BillTypeOption } from '../components/CreateBillModal';
import { InvoiceModal } from '../components/InvoiceModal';
import { NewBookingModal } from '../components/NewBookingModal';
import { NotificationBell } from '../components/NotificationBell';
import { ExitConfirmationModal } from '../components/ExitConfirmationModal';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHms } from '../context/HmsContext';
import { useDashboardHistory } from '../hooks/useDashboardHistory';
import type { NewBookingInput } from '../hooks/useHmsState';
import type { AuthUser } from '../services/authService';
import type {
  Bill,
  Booking,
  CheckoutRecord,
  FoodOrder,
  GuestDetails,
  PaymentMethod,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR, getTodayISO } from '../utils/dateUtils';
import { CheckoutHistorySection } from './CheckoutHistorySection';
import { IncomingBookingRequests } from '../components/IncomingBookingRequests';
import { BookingRequestsPage } from './BookingRequestsPage';

interface CheckoutDashboardProps {
  user: AuthUser;
}

type CheckoutNav =
  | 'overview'
  | 'todaysCheckouts'
  | 'guestSearch'
  | 'checkin'
  | 'checkout'
  | 'guestRecords'
  | 'billing'
  | 'roomBills'
  | 'restaurantBills'
  | 'combinedBills'
  | 'billingHistory'
  | 'payments'
  | 'bookingRequests'
  | 'notifications'
  | 'profile';

const VALID_CHECKOUT_SECTIONS: readonly CheckoutNav[] = [
  'overview',
  'todaysCheckouts',
  'guestSearch',
  'checkin',
  'checkout',
  'guestRecords',
  'billing',
  'roomBills',
  'restaurantBills',
  'combinedBills',
  'billingHistory',
  'payments',
  'bookingRequests',
  'notifications',
  'profile',
];

const CHECKOUT_STEPS = [
  { num: 1, label: 'Find Guest' },
  { num: 2, label: 'Stay Details' },
  { num: 3, label: 'Charges & Food' },
  { num: 4, label: 'Combined Bill' },
  { num: 5, label: 'Record Payment' },
  { num: 6, label: 'Complete Checkout' },
];

const DEFAULT_CHECKLIST = [
  { id: 'keys', label: 'Room & courtyard keys collected from guest' },
  { id: 'appliances', label: 'AC, LED TV, geyser & lights switched off' },
  { id: 'inspection', label: 'Room linens & bathroom inspected' },
  { id: 'foodSettled', label: 'All restaurant orders verified & linked' },
  { id: 'billReviewed', label: 'Combined folio totals & GST reviewed' },
  { id: 'paymentLogged', label: 'Payment recorded or balance confirmation signed' },
  { id: 'feedbackAsked', label: 'Guest departure verified cleanly' },
];

const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'UPI',
  'Online Payment Demo',
  'Card / Bank',
];

export const CheckoutDashboard: React.FC<CheckoutDashboardProps> = ({ user }) => {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const {
    state,
    createBooking,
    updateBookingStatus,
    combineOrderIntoRoomBill,
    generateRestaurantBill,
    upsertBill,
    recordPayment,
    completeCheckout,
    markNotificationRead,
  } = useHms();

  const today = getTodayISO();
  const { bookings, bills, foodMenu, foodOrders, payments, checkoutHistory, rooms, settings, notifications } =
    state;

  const {
    activeSection: nav,
    handleNavigate: setNav,
    showExitModal,
    handleCancelExit,
    handleConfirmExit,
  } = useDashboardHistory<CheckoutNav>({
    defaultSection: 'overview',
    validSections: VALID_CHECKOUT_SECTIONS,
    basePath: '/checkout',
  });
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newBookingOpen, setNewBookingOpen] = useState(false);
  const [createBillOpen, setCreateBillOpen] = useState(false);
  const [createBillType, setCreateBillType] = useState<BillTypeOption>('restaurant');
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<{
    bill: Bill;
    booking?: Booking | null;
  } | null>(null);

  const openCreateBill = (type: BillTypeOption, draft?: Bill | null) => {
    setCreateBillType(type);
    setEditingBill(draft ?? null);
    setCreateBillOpen(true);
  };

  // Staff Check-in ID Verification Form State
  const [checkInBookingId, setCheckInBookingId] = useState('');
  const [idType, setIdType] = useState<GuestDetails['idType']>('Aadhaar');
  const [idLastFour, setIdLastFour] = useState('');
  const [vehicleNum, setVehicleNum] = useState('');
  const [guestCity, setGuestCity] = useState('');

  // Guest Search Query
  const [globalQuery, setGlobalQuery] = useState('');

  // 6-Step Guided Checkout State
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5 | 6>(1);
  const [guestSearch, setGuestSearch] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [extraServiceDesc, setExtraServiceDesc] = useState('');
  const [extraServiceAmt, setExtraServiceAmt] = useState('');
  const [discountInput, setDiscountInput] = useState('');
  const [payAmount, setPayAmount] = useState('');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('Cash');
  const [payRef, setPayRef] = useState('');
  const [payNotes, setPayNotes] = useState('');
  const [checklist, setChecklist] = useState<Record<string, boolean>>({});
  const [roomNextStatus, setRoomNextStatus] = useState<'Available' | 'Maintenance'>('Available');
  const [ackPendingBalance, setAckPendingBalance] = useState(false);
  const [completedRecord, setCompletedRecord] = useState<CheckoutRecord | null>(null);
  const [profileEditing, setProfileEditing] = useState(false);
  const [checkoutProfile, setCheckoutProfile] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(`checkout_profile_${user.username}`) || '{}');
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem(`checkout_profile_${user.username}`, JSON.stringify(checkoutProfile));
  }, [checkoutProfile, user.username]);

  // Standalone Payment Desk State
  const [paymentBillId, setPaymentBillId] = useState('');
  const [standaloneAmt, setStandaloneAmt] = useState('');
  const [standaloneMethod, setStandaloneMethod] = useState<PaymentMethod>('Cash');
  const [standaloneRef, setStandaloneRef] = useState('');

  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const sidebarGroups: {
    heading: string;
    items: { id: CheckoutNav; label: string; icon: React.FC<{ className?: string }> }[];
  }[] = [
    {
      heading: 'MAIN',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
      ],
    },
    {
      heading: 'GUEST MANAGEMENT',
      items: [
        { id: 'guestRecords', label: 'Guest Records', icon: Users },
        { id: 'checkin', label: 'Check-in', icon: LogIn },
        { id: 'checkout', label: 'Check-out', icon: ClipboardCheck },
      ],
    },
    {
      heading: 'BILLING',
      items: [
        { id: 'billing', label: 'Billing & Payments', icon: ReceiptIndianRupee },
      ],
    },
    {
      heading: 'OTHER',
      items: [
        { id: 'notifications', label: 'Notifications', icon: Bell },
        { id: 'profile', label: 'Profile', icon: UserCircle2 },
      ],
    },
  ];

  const flatNav = sidebarGroups.flatMap((g) => g.items);

  // Operational subsets
  const pendingArrivals = useMemo(
    () =>
      bookings.filter(
        (b) => b.status === 'Pending' || b.status === 'Accepted' || b.status === 'Confirmed'
      ),
    [bookings]
  );
  const activeStays = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in'),
    [bookings]
  );
  const todaysExpectedCheckouts = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in' && b.checkOutDate === today),
    [bookings, today]
  );
  const pendingBillsCount = useMemo(
    () => bills.filter((b) => calculateBillTotals(b).balanceDue > 0).length,
    [bills]
  );
  const todayCollection = useMemo(
    () =>
      payments
        .filter((p) => p.status !== 'Refunded' && p.createdAt.slice(0, 10) === today)
        .reduce((sum, p) => sum + p.amount, 0),
    [payments, today]
  );
  const collectionChartData = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of payments) {
      if (p.status === 'Refunded') continue;
      map.set(p.method, (map.get(p.method) || 0) + p.amount);
    }
    return Array.from(map.entries()).map(([method, amount]) => ({ method, amount }));
  }, [payments]);

  const unbilledOrders = useMemo(
    () => foodOrders.filter((o) => !o.addedToRoomBill && !o.billId && o.status !== 'Cancelled'),
    [foodOrders]
  );

  // Active booking inside 6-step Checkout
  const activeBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) ?? null,
    [bookings, selectedBookingId]
  );
  const activeBill = useMemo(
    () => (activeBooking ? bills.find((bl) => bl.bookingId === activeBooking.id) ?? null : null),
    [bills, activeBooking]
  );
  const activeTotals = useMemo(
    () => (activeBill ? calculateBillTotals(activeBill) : null),
    [activeBill]
  );

  const matchingRoomOrders = useMemo(() => {
    if (!activeBooking) return [];
    return foodOrders.filter(
      (o) =>
        o.status !== 'Cancelled' &&
        (o.roomNumber?.toLowerCase() === activeBooking.roomNumber.toLowerCase() ||
          o.customerName.toLowerCase() === activeBooking.guest.fullName.toLowerCase() ||
          o.phone === activeBooking.guest.phone)
    );
  }, [foodOrders, activeBooking]);

  const startCheckoutForBooking = (booking: Booking) => {
    setSelectedBookingId(booking.id);
    setCompletedRecord(null);
    setFeedback(null);
    setAckPendingBalance(false);
    setChecklist({});
    const existingBill = bills.find((b) => b.bookingId === booking.id);
    setDiscountInput(existingBill ? String(existingBill.discountAmount || 0) : '0');
    setStep(2);
    setNav('checkout');
  };

  const handleConfirmArrivalCheckIn = (e: React.FormEvent) => {
    e.preventDefault();
    const target = pendingArrivals.find((b) => b.id === checkInBookingId) ?? pendingArrivals[0];
    if (!target) return;
    updateBookingStatus(target.id, 'Checked-in', {
      idType,
      idLastFour: idLastFour.trim() || target.guest.idLastFour,
      vehicleNumber: vehicleNum.trim() || target.guest.vehicleNumber,
      city: guestCity.trim() || target.guest.city,
    });
    setFeedback({
      type: 'ok',
      text: `Checked in ${target.guest.fullName} into Room #${target.roomNumber} (${idType} verified).`,
    });
    setIdLastFour('');
    setVehicleNum('');
    setGuestCity('');
  };

  const handleLinkFoodOrder = (order: FoodOrder) => {
    if (!activeBooking) return;
    if (order.paymentStatus === 'Paid') {
      setFeedback({
        type: 'err',
        text: `Order ${order.orderCode} is already paid (${order.paymentMethod}) and blocked from duplicate billing.`,
      });
      return;
    }
    try {
      combineOrderIntoRoomBill(order.id, activeBooking.id);
      setFeedback({
        type: 'ok',
        text: `Linked order ${order.orderCode} (${formatINR(order.totalAmount)}) into Room #${activeBooking.roomNumber} bill.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to link order.',
      });
    }
  };

  const handleAddExtraService = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;
    const amt = Number(extraServiceAmt);
    if (!extraServiceDesc.trim() || !Number.isFinite(amt) || amt <= 0) {
      setFeedback({ type: 'err', text: 'Enter service description and positive amount.' });
      return;
    }
    upsertBill({
      ...activeBill,
      items: [
        ...activeBill.items,
        {
          id: `srv-${Date.now()}`,
          description: extraServiceDesc.trim(),
          type: 'service',
          quantity: 1,
          unitPrice: Math.round(amt),
        },
      ],
    });
    setExtraServiceDesc('');
    setExtraServiceAmt('');
    setFeedback({ type: 'ok', text: `Added ${extraServiceDesc.trim()} to combined folio.` });
  };

  const handleApplyDiscount = () => {
    if (!activeBill || !activeTotals) return;
    const raw = Number(discountInput);
    if (!Number.isFinite(raw) || raw < 0 || raw > activeTotals.subtotal) {
      setFeedback({
        type: 'err',
        text: `Discount must be between ₹0 and ${formatINR(activeTotals.subtotal)}.`,
      });
      return;
    }
    upsertBill({ ...activeBill, discountAmount: Math.round(raw) });
    setFeedback({ type: 'ok', text: `Discount updated to ${formatINR(Math.round(raw))}.` });
  };

  const handleRecordStepPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setFeedback({ type: 'err', text: 'Enter a valid amount greater than zero.' });
      return;
    }
    try {
      recordPayment({
        billId: activeBill.id,
        amount: Math.round(amt),
        method: payMethod,
        transactionRef: payRef.trim(),
        notes: payNotes.trim(),
      });
      setPayAmount('');
      setPayRef('');
      setPayNotes('');
      setFeedback({
        type: 'ok',
        text: `Recorded ${payMethod} payment of ${formatINR(Math.round(amt))}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to record payment.',
      });
    }
  };

  const handleStandalonePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const targetBill = bills.find((b) => b.id === paymentBillId) ?? bills[0];
    const amt = Number(standaloneAmt);
    if (!targetBill || !Number.isFinite(amt) || amt <= 0) {
      setFeedback({ type: 'err', text: 'Select a valid bill and positive payment amount.' });
      return;
    }
    try {
      recordPayment({
        billId: targetBill.id,
        amount: Math.round(amt),
        method: standaloneMethod,
        transactionRef: standaloneRef.trim(),
      });
      setStandaloneAmt('');
      setStandaloneRef('');
      setFeedback({
        type: 'ok',
        text: `Recorded ${standaloneMethod} payment of ${formatINR(Math.round(amt))} for ${targetBill.guestName}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not record payment.',
      });
    }
  };

  const handleFinalizeCheckout = () => {
    if (!activeBooking) return;
    if (activeTotals && activeTotals.balanceDue > 0 && !ackPendingBalance) {
      setFeedback({
        type: 'err',
        text: `Outstanding balance ${formatINR(activeTotals.balanceDue)} remains. Record payment or acknowledge pending balance checkbox.`,
      });
      return;
    }
    try {
      const record = completeCheckout({ bookingId: activeBooking.id, roomNextStatus });
      setCompletedRecord(record);
      setFeedback({
        type: 'ok',
        text: `Checkout completed for ${record.guestName}. Room #${record.roomNumber} set to ${roomNextStatus}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not complete checkout.',
      });
    }
  };

  const handleWalkInBooking = (input: NewBookingInput) => {
    try {
      const { booking } = createBooking(input);
      setFeedback({
        type: 'ok',
        text: `Walk-in booking ${booking.bookingCode} created for ${booking.guest.fullName}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not create booking.',
      });
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const candidateBookings = useMemo(() => {
    const q = guestSearch.trim().toLowerCase();
    return bookings
      .filter((b) => ['Checked-in', 'Confirmed', 'Pending'].includes(b.status))
      .filter((b) => {
        if (!q) return true;
        return (
          b.guest.fullName.toLowerCase().includes(q) ||
          b.bookingCode.toLowerCase().includes(q) ||
          b.roomNumber.toLowerCase().includes(q) ||
          b.guest.phone.includes(q)
        );
      });
  }, [bookings, guestSearch]);

  const searchedAllBookings = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    return bookings.filter((b) => {
      if (!q) return true;
      return (
        b.guest.fullName.toLowerCase().includes(q) ||
        b.bookingCode.toLowerCase().includes(q) ||
        b.roomNumber.toLowerCase().includes(q) ||
        b.guest.phone.includes(q)
      );
    });
  }, [bookings, globalQuery]);

  const checkoutNotifications = useMemo(
    () => notifications.filter((n) => n.targetRole === 'checkout' || n.targetRole === 'all'),
    [notifications]
  );

  return (
    <div className="flex min-h-screen bg-[#f7f5ef] text-stone-900">
      {/* CHECKOUT STAFF INDEPENDENT SIDEBAR (Icon + Main Label ONLY — NO subtitles) */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#d5ad67]/15 bg-[#102820] text-white lg:flex">
        <div className="flex h-[74px] items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#d5ad67]/50 bg-[#183a31] text-[#e2c283]">
            <Crown className="h-5 w-5" />
          </span>
          <div>
            <p className="font-display text-base font-bold tracking-[0.14em]">SUN SHINE</p>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b775]">
              Front Desk Staff
            </p>
          </div>
        </div>

        <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-5" aria-label="Checkout navigation">
          {sidebarGroups.map((group) => (
            <div key={group.heading}>
              <p className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-[0.22em] text-[#d8b775]/75">
                {group.heading}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = nav === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setNav(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition ${
                        active
                          ? 'bg-gradient-to-r from-[#d8b775] to-[#c79a55] font-bold text-[#102820] shadow-md'
                          : 'text-white/85 hover:bg-white/10'
                      }`}
                    >
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? 'text-[#102820]' : 'text-[#d8b775]/80'}`}
                      />
                      <span>{item.label}</span>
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
            onClick={() => setNewBookingOpen(true)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#183a31] py-2.5 text-xs font-bold text-[#e5c27b] ring-1 ring-[#d8b775]/35 hover:bg-[#214f43]"
          >
            <CalendarPlus className="h-4 w-4" /> Walk-in Booking
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs font-medium text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" /> Logout
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative flex w-80 max-w-[85vw] flex-col bg-[#102820] text-white">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <span className="font-display text-base font-bold">Front Desk Portal</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="flex-1 space-y-4 overflow-y-auto p-3">
              {sidebarGroups.map((group) => (
                <div key={group.heading}>
                  <p className="mb-1 px-3 text-[10px] font-bold uppercase tracking-widest text-[#d8b775]/75">
                    {group.heading}
                  </p>
                  <div className="space-y-1">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            setNav(item.id);
                            setMobileMenuOpen(false);
                          }}
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold ${
                            nav === item.id ? 'bg-[#d8b775] text-[#102820]' : 'text-white/85'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </nav>
            <div className="border-t border-white/10 p-3">
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-2.5 text-xs font-bold"
              >
                <LogOut className="h-4 w-4" /> Logout
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-[#e6dfd2] bg-white px-4 sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-stone-200 p-2 lg:hidden"
              aria-label="Open checkout sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="font-display text-lg font-bold text-[#102820] sm:text-xl">
                {flatNav.find((i) => i.id === nav)?.label}
              </h1>
              <p className="text-[11px] text-stone-500">
                {formatFullDate(today)} · Staff: {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationBell notifications={checkoutNotifications} onRefresh={() => {}} />
            <button
              type="button"
              onClick={() => setNewBookingOpen(true)}
              className="hidden rounded-xl bg-[#c79a55] px-4 py-2 text-xs font-bold text-[#102820] sm:inline-flex items-center gap-1.5"
            >
              <CalendarPlus className="h-4 w-4" /> Walk-in Check-in
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
          {feedback && (
            <div
              role="status"
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs font-semibold ${
                feedback.type === 'ok'
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                  : 'border-rose-300 bg-rose-50 text-rose-900'
              }`}
            >
              <span>{feedback.text}</span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="font-bold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* 1. OVERVIEW */}
          {nav === 'overview' && (
            <div className="space-y-6">
              <IncomingBookingRequests
                bookings={bookings}
                settings={settings}
                compact
                onViewAll={() => setNav('bookingRequests')}
              />
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
                {[
                  { label: 'Expected Checkouts', value: todaysExpectedCheckouts.length, tone: 'text-[#102820]' },
                  { label: 'Completed Checkouts', value: checkoutHistory.length, tone: 'text-emerald-800' },
                  { label: 'Pending Checkouts', value: activeStays.length, tone: 'text-sky-900' },
                  { label: 'Pending Bills', value: pendingBillsCount, tone: 'text-rose-700' },
                  { label: 'Payments Collected Today', value: formatINR(todayCollection), tone: 'text-[#8a652e]' },
                  { label: 'Guests Currently Staying', value: activeStays.length, tone: 'text-teal-800' },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs"
                  >
                    <p className="text-[11px] font-bold uppercase text-stone-500">{k.label}</p>
                    <p className={`mt-2 font-display text-2xl font-bold ${k.tone}`}>{k.value}</p>
                  </div>
                ))}
              </div>

              <div className="grid gap-6 lg:grid-cols-12">
                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs lg:col-span-7">
                  <div className="flex items-center justify-between">
                    <h2 className="font-display text-2xl font-bold text-[#102820]">
                      Recent Checkout Activity &amp; Staying Guests
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setNav('checkout');
                      }}
                      className="rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283]"
                    >
                      Launch 6-Step Checkout →
                    </button>
                  </div>
                  <div className="mt-4 space-y-2.5">
                    {activeStays.map((b) => {
                      const bl = bills.find((item) => item.bookingId === b.id);
                      const due = bl ? calculateBillTotals(bl).balanceDue : 0;
                      return (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-3.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#102820]">
                              Room #{b.roomNumber} · {b.guest.fullName}
                            </p>
                            <p className="text-stone-500">
                              {b.bookingCode} · Out {formatFullDate(b.checkOutDate)} · Balance{' '}
                              {formatINR(due)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => startCheckoutForBooking(b)}
                            className="rounded-xl bg-[#c79a55] px-3.5 py-2 font-bold text-[#102820]"
                          >
                            Checkout Guest
                          </button>
                        </div>
                      );
                    })}
                    {checkoutHistory.slice(0, 3).map((rec) => (
                      <div
                        key={rec.id}
                        className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#102820]">
                            Checked out: {rec.guestName} (#{rec.roomNumber})
                          </p>
                          <p className="text-stone-500">
                            {rec.invoiceNumber} · Room marked {rec.roomNextStatus}
                          </p>
                        </div>
                        <span className="font-bold text-emerald-800">{formatINR(rec.totalBill)}</span>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs lg:col-span-5">
                  <h2 className="font-display text-2xl font-bold text-[#102820]">
                    Collections by Payment Method
                  </h2>
                  <div className="mt-4 h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={collectionChartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#eee7d8" />
                        <XAxis dataKey="method" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} />
                        <Tooltip formatter={(val) => formatINR(Number(val ?? 0))} />
                        <Bar dataKey="amount" fill="#183a31" radius={[8, 8, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* BOOKING REQUESTS FULL PAGE */}
          {nav === 'bookingRequests' && (
            <BookingRequestsPage
              bookings={bookings}
              settings={settings}
              onBack={() => setNav('overview')}
            />
          )}

          {/* 2. TODAY'S CHECKOUTS */}
          {nav === 'todaysCheckouts' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                Today&apos;s Scheduled Checkouts ({todaysExpectedCheckouts.length})
              </h2>
              <div className="mt-4 space-y-3">
                {todaysExpectedCheckouts.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#102820]">
                        Room #{b.roomNumber} · {b.guest.fullName} ({b.bookingCode})
                      </p>
                      <p className="text-stone-500">
                        {b.guest.phone} · Expected Departure: {formatFullDate(b.checkOutDate)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startCheckoutForBooking(b)}
                      className="rounded-xl bg-[#102820] px-4 py-2 font-bold text-[#e2c283]"
                    >
                      Start Checkout →
                    </button>
                  </div>
                ))}
                {todaysExpectedCheckouts.length === 0 && (
                  <p className="rounded-xl bg-stone-50 p-8 text-center text-xs text-stone-500">
                    No remaining departures scheduled for today ({formatFullDate(today)}).
                  </p>
                )}
              </div>
            </section>
          )}

          {/* 3. GUEST SEARCH */}
          {nav === 'guestSearch' && (
            <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Guest &amp; Reservation Search ({searchedAllBookings.length})
                </h2>
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    placeholder="Search guest name, mobile, room or booking ID…"
                    className="h-10 w-full rounded-xl border border-stone-200 bg-[#fbfaf7] pl-9 pr-3 text-xs"
                  />
                </div>
              </div>
              <div className="divide-y divide-stone-100 text-xs">
                {searchedAllBookings.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div>
                      <p className="font-bold text-[#102820]">
                        {b.guest.fullName} · Room #{b.roomNumber} ({b.bookingCode})
                      </p>
                      <p className="text-stone-500">
                        {b.guest.phone} · {b.checkInDate} → {b.checkOutDate} · {b.source}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <BookingStatusBadge status={b.status} />
                      {(b.status === 'Pending' || b.status === 'Accepted' || b.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => {
                            setCheckInBookingId(b.id);
                            setNav('checkin');
                          }}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white"
                        >
                          Check-In
                        </button>
                      )}
                      {b.status === 'Checked-in' && (
                        <button
                          type="button"
                          onClick={() => startCheckoutForBooking(b)}
                          className="rounded-lg bg-[#102820] px-3 py-1.5 font-bold text-[#e2c283]"
                        >
                          Check-Out
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* 4. OPERATIONAL CHECK-IN */}
          {nav === 'checkin' && (
            <div className="grid gap-6 lg:grid-cols-2">
              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Confirm Arrival &amp; Guest Verification
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Select arriving booking, capture Photo ID verification, and complete check-in.
                </p>

                {pendingArrivals.length > 0 ? (
                  <form onSubmit={handleConfirmArrivalCheckIn} className="mt-5 space-y-4 text-xs">
                    <label className="block font-semibold text-stone-600">
                      Arriving Guest Booking
                      <select
                        value={checkInBookingId || pendingArrivals[0].id}
                        onChange={(e) => setCheckInBookingId(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                      >
                        {pendingArrivals.map((b) => (
                          <option key={b.id} value={b.id}>
                            Room #{b.roomNumber} — {b.guest.fullName} ({b.bookingCode} ·{' '}
                            {b.checkInDate})
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="font-semibold text-stone-600">
                        Photo ID Type
                        <select
                          value={idType}
                          onChange={(e) => setIdType(e.target.value as GuestDetails['idType'])}
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        >
                          <option value="Aadhaar">Aadhaar Card</option>
                          <option value="Driving License">Driving License</option>
                          <option value="Passport">Passport</option>
                          <option value="Voter ID">Voter ID</option>
                        </select>
                      </label>
                      <label className="font-semibold text-stone-600">
                        ID Last 4 Digits
                        <input
                          value={idLastFour}
                          onChange={(e) => setIdLastFour(e.target.value)}
                          maxLength={4}
                          placeholder="e.g. 4821"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                      <label className="font-semibold text-stone-600">
                        City / Native Place
                        <input
                          value={guestCity}
                          onChange={(e) => setGuestCity(e.target.value)}
                          placeholder="e.g. Pune"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                      <label className="font-semibold text-stone-600">
                        Vehicle Number
                        <input
                          value={vehicleNum}
                          onChange={(e) => setVehicleNum(e.target.value)}
                          placeholder="e.g. MH-07-AB-1234"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102820] py-3 text-xs font-bold text-[#e2c283]"
                    >
                      <Check className="h-4 w-4" /> Complete Check-In &amp; Assign Room
                    </button>
                  </form>
                ) : (
                  <p className="mt-6 rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                    No pending arrival bookings right now. Use Walk-in Check-in below for new arrivals.
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Walk-In &amp; Instant Room Allocation
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  Available rooms right now: {rooms.filter((r) => r.status === 'Available').length}{' '}
                  of {rooms.length}
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2.5 text-xs">
                  {rooms.map((r) => (
                    <div
                      key={r.id}
                      className={`rounded-xl border p-3 ${
                        r.status === 'Available'
                          ? 'border-emerald-200 bg-emerald-50'
                          : 'border-stone-200 bg-stone-50'
                      }`}
                    >
                      <p className="font-bold text-[#102820]">Room #{r.roomNumber}</p>
                      <p className="text-[10px] text-stone-500">{r.status}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setNewBookingOpen(true)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c79a55] py-3 text-xs font-bold text-[#102820]"
                >
                  <CalendarPlus className="h-4 w-4" /> Open Walk-In Registration Form
                </button>
              </section>
            </div>
          )}

          {/* 5. 6-STEP GUIDED CHECK-OUT */}
          {nav === 'checkout' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {CHECKOUT_STEPS.map((st) => {
                    const isCurrent = step === st.num && !completedRecord;
                    const isDone = Boolean(completedRecord) || step > st.num;
                    return (
                      <button
                        key={st.num}
                        type="button"
                        disabled={!activeBooking && st.num !== 1}
                        onClick={() => {
                          if (completedRecord && st.num === 1) {
                            setCompletedRecord(null);
                            setStep(1);
                            return;
                          }
                          if (st.num === 1 || activeBooking) {
                            setStep(st.num as 1 | 2 | 3 | 4 | 5 | 6);
                          }
                        }}
                        className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition ${
                          isCurrent
                            ? 'border-[#b58b4c] bg-[#102820] font-bold text-[#e2c283]'
                            : isDone
                              ? 'border-emerald-200 bg-emerald-50 font-semibold text-emerald-900'
                              : 'border-stone-200 bg-[#fbfaf7] text-stone-500 disabled:opacity-50'
                        }`}
                      >
                        <span
                          className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-black ${
                            isCurrent
                              ? 'bg-[#c79a55] text-[#102820]'
                              : isDone
                                ? 'bg-emerald-600 text-white'
                                : 'bg-stone-200 text-stone-600'
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" /> : st.num}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {completedRecord ? (
                <section className="rounded-3xl border border-emerald-300 bg-white p-8 text-center shadow-sm">
                  <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-700" />
                  <p className="mt-3 text-xs font-bold uppercase tracking-widest text-emerald-700">
                    Checkout Completed · Room #{completedRecord.roomNumber} Marked{' '}
                    {completedRecord.roomNextStatus}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-[#102820]">
                    {completedRecord.guestName} Checked Out
                  </h2>
                  <p className="mt-2 text-xs text-stone-600">
                    Invoice {completedRecord.invoiceNumber} · Total{' '}
                    {formatINR(completedRecord.totalBill)} · Paid{' '}
                    {formatINR(completedRecord.amountPaid)} · Balance{' '}
                    {formatINR(completedRecord.outstandingBalance)}
                  </p>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    {bills.find((b) => b.id === completedRecord.billId) && (
                      <button
                        type="button"
                        onClick={() =>
                          setInvoiceTarget({
                            bill: bills.find((b) => b.id === completedRecord.billId)!,
                            booking: bookings.find((bk) => bk.id === completedRecord.bookingId),
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-5 py-3 text-xs font-bold text-[#e2c283]"
                      >
                        <Eye className="h-4 w-4" /> View Guest Invoice
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        setCompletedRecord(null);
                        setSelectedBookingId('');
                        setStep(1);
                      }}
                      className="rounded-xl border border-stone-300 px-5 py-3 text-xs font-bold text-stone-700"
                    >
                      Start Next Checkout
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {step === 1 && (
                    <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="font-display text-2xl font-bold text-[#102820]">
                          Step 1 · Select Guest for Checkout
                        </h2>
                        <input
                          value={guestSearch}
                          onChange={(e) => setGuestSearch(e.target.value)}
                          placeholder="Search name, room, booking code…"
                          className="h-10 w-64 rounded-xl border border-stone-200 px-3 text-xs"
                        />
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        {candidateBookings.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => startCheckoutForBooking(b)}
                            className="rounded-2xl border border-stone-200 bg-[#fbfaf7] p-4 text-left hover:border-[#b58b4c]"
                          >
                            <div className="flex items-center justify-between">
                              <span className="rounded bg-[#102820] px-2 py-0.5 text-xs font-bold text-[#e2c283]">
                                Room #{b.roomNumber}
                              </span>
                              <BookingStatusBadge status={b.status} />
                            </div>
                            <p className="mt-2 font-bold text-[#102820]">{b.guest.fullName}</p>
                            <p className="text-xs text-stone-500">
                              {b.bookingCode} · Out {b.checkOutDate}
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {step === 2 && activeBooking && (
                    <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        Step 2 · Stay Details ({activeBooking.bookingCode})
                      </h2>
                      <div className="mt-4 grid gap-4 rounded-xl bg-[#fbfaf7] p-4 sm:grid-cols-3">
                        <div>
                          <p className="text-stone-400">Guest</p>
                          <p className="font-bold text-[#102820]">{activeBooking.guest.fullName}</p>
                          <p>{activeBooking.guest.phone}</p>
                        </div>
                        <div>
                          <p className="text-stone-400">Room &amp; Category</p>
                          <p className="font-bold text-[#183a31]">
                            Room #{activeBooking.roomNumber} · {activeBooking.roomCategory}
                          </p>
                          <p>Channel: {activeBooking.source}</p>
                        </div>
                        <div>
                          <p className="text-stone-400">Dates</p>
                          <p className="font-bold">
                            {activeBooking.checkInDate} → {activeBooking.checkOutDate}
                          </p>
                          <p>Status: {activeBooking.status}</p>
                        </div>
                      </div>
                      <div className="mt-5 flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          <ArrowLeft className="h-4 w-4" /> Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          Next: Charges &amp; Food <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 3 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        Step 3 · Room, Services &amp; Unpaid Food Orders
                      </h2>
                      <div className="grid gap-5 lg:grid-cols-2">
                        <div className="space-y-3 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold text-[#102820]">
                            Room #{activeBill.roomNumber} ({activeBill.nights} nights ×{' '}
                            {formatINR(activeBill.roomRatePerNight)} ={' '}
                            {formatINR(activeTotals.roomTotal)})
                          </p>
                          <form onSubmit={handleAddExtraService} className="flex flex-wrap gap-2">
                            <input
                              value={extraServiceDesc}
                              onChange={(e) => setExtraServiceDesc(e.target.value)}
                              placeholder="Extra service (Laundry, Mattress…)"
                              className="h-9 flex-1 rounded-lg border border-stone-200 px-2.5"
                            />
                            <input
                              type="number"
                              min={1}
                              value={extraServiceAmt}
                              onChange={(e) => setExtraServiceAmt(e.target.value)}
                              placeholder="₹"
                              className="h-9 w-24 rounded-lg border border-stone-200 px-2.5"
                            />
                            <button
                              type="submit"
                              className="rounded-lg bg-[#c79a55] px-3 font-bold text-[#102820]"
                            >
                              <Plus className="inline h-3.5 w-3.5" /> Add
                            </button>
                          </form>
                        </div>

                        <div className="space-y-2 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold text-[#102820]">Matching Restaurant Orders</p>
                          {matchingRoomOrders.map((ord) => (
                            <div
                              key={ord.id}
                              className="flex items-center justify-between rounded-lg bg-[#fbfaf7] p-2.5"
                            >
                              <div>
                                <p className="font-bold">
                                  {ord.orderCode} · {formatINR(ord.totalAmount)}
                                </p>
                                <p className="text-stone-500">Payment: {ord.paymentStatus}</p>
                              </div>
                              {ord.addedToRoomBill ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                                  Combined
                                </span>
                              ) : ord.paymentStatus === 'Paid' ? (
                                <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold">
                                  Paid
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleLinkFoodOrder(ord)}
                                  className="rounded-lg bg-[#102820] px-2.5 py-1 text-[11px] font-bold text-[#e2c283]"
                                >
                                  + Combine
                                </button>
                              )}
                            </div>
                          ))}
                          {matchingRoomOrders.length === 0 && (
                            <p className="text-stone-500">No matching orders found.</p>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          Next: Combined Bill →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 4 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-display text-2xl font-bold text-[#102820]">
                          Step 4 · Combined Folio Review ({activeBill.invoiceNumber})
                        </h2>
                        <button
                          type="button"
                          onClick={() =>
                            setInvoiceTarget({ bill: activeBill, booking: activeBooking })
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-[#b58b4c] px-3 py-1.5 font-bold text-[#8a652e]"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Guest Invoice
                        </button>
                      </div>
                      <div className="grid gap-5 lg:grid-cols-2">
                        <div className="space-y-1.5 rounded-xl bg-[#fbfaf7] p-4">
                          <div className="flex justify-between">
                            <span>Room Charges</span>
                            <strong>{formatINR(activeTotals.roomTotal)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Restaurant Charges</span>
                            <strong>{formatINR(activeTotals.foodTotal)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>Additional Services</span>
                            <strong>{formatINR(activeTotals.serviceTotal)}</strong>
                          </div>
                          <div className="flex justify-between text-emerald-800">
                            <span>Discount</span>
                            <strong>− {formatINR(activeTotals.discount)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>GST ({activeBill.taxPercent}%)</span>
                            <strong>{formatINR(activeTotals.taxAmount)}</strong>
                          </div>
                          <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-black text-[#102820]">
                            <span>Grand Total</span>
                            <span>{formatINR(activeTotals.grandTotal)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-[#9b763f]">
                            <span>Balance Due</span>
                            <span>{formatINR(activeTotals.balanceDue)}</span>
                          </div>
                        </div>

                        <div className="space-y-3 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold">Apply Discount (₹)</p>
                          <div className="flex gap-2">
                            <input
                              type="number"
                              min={0}
                              value={discountInput}
                              onChange={(e) => setDiscountInput(e.target.value)}
                              className="h-9 flex-1 rounded-lg border border-stone-200 px-3"
                            />
                            <button
                              type="button"
                              onClick={handleApplyDiscount}
                              className="rounded-lg bg-[#102820] px-4 font-bold text-[#e2c283]"
                            >
                              Apply
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (activeTotals.balanceDue > 0)
                              setPayAmount(String(activeTotals.balanceDue));
                            setStep(5);
                          }}
                          className="rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          Next: Record Payment →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 5 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        Step 5 · Record Payment (Due: {formatINR(activeTotals.balanceDue)})
                      </h2>
                      <form
                        onSubmit={handleRecordStepPayment}
                        className="grid gap-3 rounded-xl bg-[#fbfaf7] p-4 sm:grid-cols-4"
                      >
                        <input
                          type="number"
                          min={1}
                          value={payAmount}
                          onChange={(e) => setPayAmount(e.target.value)}
                          placeholder="Amount ₹"
                          className="h-10 rounded-lg border border-stone-200 bg-white px-3"
                        />
                        <select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                          className="h-10 rounded-lg border border-stone-200 bg-white px-3"
                        >
                          {PAYMENT_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {m}
                            </option>
                          ))}
                        </select>
                        <input
                          value={payRef}
                          onChange={(e) => setPayRef(e.target.value)}
                          placeholder="Ref / UTR"
                          className="h-10 rounded-lg border border-stone-200 bg-white px-3"
                        />
                        <button
                          type="submit"
                          disabled={activeTotals.balanceDue === 0}
                          className="h-10 rounded-lg bg-[#102820] font-bold text-[#e2c283] disabled:opacity-50"
                        >
                          <CreditCard className="mr-1 inline h-3.5 w-3.5" /> Record Payment
                        </button>
                      </form>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(6)}
                          className="rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          Next: Complete Checkout →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 6 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        Step 6 · Final Inspection &amp; Checkout Completion
                      </h2>
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-2 rounded-xl bg-[#fbfaf7] p-4">
                          {DEFAULT_CHECKLIST.map((c) => (
                            <label key={c.id} className="flex items-center gap-2">
                              <input
                                type="checkbox"
                                checked={Boolean(checklist[c.id])}
                                onChange={(e) =>
                                  setChecklist((p) => ({ ...p, [c.id]: e.target.checked }))
                                }
                              />
                              <span>{c.label}</span>
                            </label>
                          ))}
                        </div>
                        <div className="space-y-3 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold">Room #{activeBooking.roomNumber} Next Status</p>
                          <div className="grid grid-cols-2 gap-2">
                            {(['Available', 'Maintenance'] as const).map((st) => (
                              <button
                                key={st}
                                type="button"
                                onClick={() => setRoomNextStatus(st)}
                                className={`rounded-xl border py-2.5 font-bold ${
                                  roomNextStatus === st
                                    ? 'border-[#b58b4c] bg-[#102820] text-[#e2c283]'
                                    : 'border-stone-200'
                                }`}
                              >
                                {st}
                              </button>
                            ))}
                          </div>
                          {activeTotals.balanceDue > 0 && (
                            <label className="flex items-start gap-2 rounded-lg border border-amber-300 bg-amber-50 p-3 text-amber-950">
                              <input
                                type="checkbox"
                                checked={ackPendingBalance}
                                onChange={(e) => setAckPendingBalance(e.target.checked)}
                                className="mt-0.5"
                              />
                              <span>
                                <AlertTriangle className="mr-1 inline h-3.5 w-3.5" />
                                Acknowledge remaining balance {formatINR(activeTotals.balanceDue)} on checkout
                              </span>
                            </label>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(5)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          Back
                        </button>
                        <button
                          type="button"
                          onClick={handleFinalizeCheckout}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c79a55] px-6 py-3 font-bold text-[#102820]"
                        >
                          <Sparkles className="h-4 w-4" /> Complete Checkout &amp; Generate Bill
                        </button>
                      </div>
                    </section>
                  )}
                </>
              )}
            </div>
          )}

          {/* 6. GUEST RECORDS */}
          {nav === 'guestRecords' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                All Guest Stay Records ({bookings.length})
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <div className="relative min-w-[260px] flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder="Search guest name, booking ID, phone or room"
                    className="h-10 w-full rounded-xl border border-stone-300 pl-9 pr-3 text-xs"
                  />
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="p-3">Booking ID</th>
                      <th className="p-3">Guest</th>
                      <th className="p-3">Phone / City</th>
                      <th className="p-3">ID Proof</th>
                      <th className="p-3">Room</th>
                      <th className="p-3">Dates</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings.filter((b) => {
                      const q = guestSearch.trim().toLowerCase();
                      return !q || `${b.guest.fullName} ${b.bookingCode} ${b.guest.phone} ${b.roomNumber}`.toLowerCase().includes(q);
                    }).map((b) => (
                      <tr key={b.id}>
                        <td className="p-3 font-mono font-bold">{b.bookingCode}</td>
                        <td className="p-3 font-bold text-[#102820]">{b.guest.fullName}</td>
                        <td className="p-3 text-stone-600">
                          {b.guest.phone} {b.guest.city ? `· ${b.guest.city}` : ''}
                        </td>
                        <td className="p-3 text-stone-600">
                          {b.guest.idType ? `${b.guest.idType} *${b.guest.idLastFour}` : 'Pending'}
                        </td>
                        <td className="p-3 font-bold">#{b.roomNumber}</td>
                        <td className="p-3">
                          {b.checkInDate} → {b.checkOutDate}
                        </td>
                        <td className="p-3">
                          <BookingStatusBadge status={b.status} />
                        </td>
                        <td className="p-3 text-right">
                          <button type="button" onClick={() => { setSelectedBookingId(b.id); setNav('checkout'); }}
                            className="rounded-lg border border-stone-300 px-3 py-1.5 font-bold">View Details</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Unified Billing & Payments */}
          {nav === 'billing' && (
            <section className="space-y-5">
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#102820]">Billing &amp; Payments</h2>
                    <p className="text-xs text-stone-500">Create and review room, food or combined folios.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => openCreateBill('combined')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-5 py-2.5 text-xs font-bold text-[#e2c283] shadow-xs hover:bg-[#183a31] cursor-pointer"
                  >
                    <Plus className="h-4 w-4" /> Create New Bill
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                <h3 className="font-display text-xl text-[#102820]">All Bills ({bills.length})</h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left text-xs">
                    <thead><tr className="border-b bg-[#faf7f1] text-[10px] uppercase text-stone-500">
                      <th className="p-3">Invoice</th><th className="p-3">Guest</th><th className="p-3">Booking / Room</th>
                      <th className="p-3">Bill Type</th><th className="p-3">Status</th><th className="p-3">Total</th>
                      <th className="p-3">Paid</th><th className="p-3">Pending</th><th className="p-3">Payment</th><th className="p-3 text-right">Actions</th>
                    </tr></thead>
                    <tbody className="divide-y divide-stone-100">
                      {bills.map((bill) => {
                        const totals = calculateBillTotals(bill);
                        const booking = bookings.find((b) => b.id === bill.bookingId);
                        return (
                          <tr key={bill.id}>
                            <td className="p-3 font-mono font-bold">{bill.invoiceNumber}</td>
                            <td className="p-3 font-bold">{bill.guestName}</td>
                            <td className="p-3">{booking?.bookingCode || (bill.roomNumber === 'RESTAURANT' ? 'Restaurant' : `#${bill.roomNumber}`)}</td>
                            <td className="p-3 capitalize">{bill.billType === 'restaurant' ? 'Food Bill' : bill.billType === 'room' ? 'Room Bill' : 'Combined'}</td>
                            <td className="p-3">
                              <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${bill.billStatus === 'Draft' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                                {bill.billStatus || 'Generated'}
                              </span>
                            </td>
                            <td className="p-3 font-bold">{formatINR(totals.grandTotal)}</td>
                            <td className="p-3">{formatINR(bill.amountPaid)}</td>
                            <td className="p-3">{formatINR(totals.balanceDue)}</td>
                            <td className="p-3"><PaymentStatusBadge status={totals.derivedStatus} /></td>
                            <td className="p-3 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {bill.billStatus === 'Draft' && (
                                  <button type="button" onClick={() => openCreateBill(bill.billType || 'combined', bill)}
                                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1.5 font-bold cursor-pointer">
                                    <Edit3 className="h-3 w-3" /> Edit
                                  </button>
                                )}
                                <button type="button" onClick={() => setInvoiceTarget({ bill, booking })}
                                  className="rounded-lg border border-stone-300 px-3 py-1.5 font-bold cursor-pointer">View / Print</button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                      {bills.length === 0 && (
                        <tr>
                          <td colSpan={10} className="p-6 text-center text-stone-500">
                            No bills created yet. Click &ldquo;Create New Bill&rdquo; to start.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* 7. ROOM BILLS */}
          {nav === 'roomBills' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Individual Room Bills
                </h2>
                <button
                  type="button"
                  onClick={() => openCreateBill('room')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Create New Bill
                </button>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="p-3">Invoice #</th>
                      <th className="p-3">Guest Name</th>
                      <th className="p-3">Room</th>
                      <th className="p-3 text-right">Room Charges</th>
                      <th className="p-3 text-right">Paid</th>
                      <th className="p-3 text-right">Balance</th>
                      <th className="p-3">Status</th>
                      <th className="p-3 text-right">View</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bills
                      .filter((b) => b.nights > 0 || Boolean(b.bookingId))
                      .map((bill) => {
                        const totals = calculateBillTotals(bill);
                        const bk = bookings.find((b) => b.id === bill.bookingId);
                        return (
                          <tr key={bill.id}>
                            <td className="p-3 font-mono font-bold">{bill.invoiceNumber}</td>
                            <td className="p-3 font-bold">{bill.guestName}</td>
                            <td className="p-3">#{bill.roomNumber}</td>
                            <td className="p-3 text-right font-semibold">
                              {formatINR(totals.roomTotal)}
                            </td>
                            <td className="p-3 text-right text-emerald-800">
                              {formatINR(bill.amountPaid)}
                            </td>
                            <td className="p-3 text-right font-bold text-rose-700">
                              {formatINR(totals.balanceDue)}
                            </td>
                            <td className="p-3">
                              <PaymentStatusBadge status={totals.derivedStatus} />
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => setInvoiceTarget({ bill, booking: bk })}
                                className="rounded-lg bg-[#102820] px-2.5 py-1 text-[11px] font-bold text-[#e2c283]"
                              >
                                View Invoice
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 8. RESTAURANT BILLS */}
          {nav === 'restaurantBills' && (
            <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Restaurant Orders &amp; Standalone Food Bills
                </h2>
                <button
                  type="button"
                  onClick={() => openCreateBill('restaurant')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Create New Bill
                </button>
              </div>
              {bills.filter((b) => b.billType === 'restaurant').length > 0 && (
                <div className="overflow-x-auto rounded-xl border border-stone-200">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                        <th className="p-3">Invoice #</th>
                        <th className="p-3">Guest</th>
                        <th className="p-3">Items</th>
                        <th className="p-3 text-right">Total</th>
                        <th className="p-3">Status</th>
                        <th className="p-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {bills
                        .filter((b) => b.billType === 'restaurant')
                        .map((bill) => {
                          const totals = calculateBillTotals(bill);
                          const bk = bookings.find((b) => b.id === bill.bookingId);
                          return (
                            <tr key={bill.id}>
                              <td className="p-3 font-mono font-bold">{bill.invoiceNumber}</td>
                              <td className="p-3 font-bold">{bill.guestName}</td>
                              <td className="p-3">
                                {bill.items.map((i) => `${i.description} ×${i.quantity}`).join(', ')}
                              </td>
                              <td className="p-3 text-right font-bold">{formatINR(totals.grandTotal)}</td>
                              <td className="p-3">
                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${bill.billStatus === 'Draft' ? 'bg-amber-100 text-amber-900' : 'bg-emerald-100 text-emerald-900'}`}>
                                  {bill.billStatus || 'Generated'}
                                </span>
                              </td>
                              <td className="p-3 text-right">
                                <div className="inline-flex items-center gap-1.5">
                                  {bill.billStatus === 'Draft' && (
                                    <button
                                      type="button"
                                      onClick={() => openCreateBill('restaurant', bill)}
                                      className="rounded-lg border border-stone-300 px-2.5 py-1 text-[11px] font-bold cursor-pointer"
                                    >
                                      Edit Draft
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => setInvoiceTarget({ bill, booking: bk })}
                                    className="rounded-lg bg-[#102820] px-2.5 py-1 text-[11px] font-bold text-[#e2c283] cursor-pointer"
                                  >
                                    View / Print
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>
              )}
              <div className="grid gap-4 md:grid-cols-2">
                {unbilledOrders.map((ord) => (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
                  >
                    <div className="flex justify-between">
                      <p className="font-bold text-[#102820]">
                        {ord.orderCode} · {ord.customerName}
                      </p>
                      <span className="font-bold text-[#9b763f]">{formatINR(ord.totalAmount)}</span>
                    </div>
                    <p className="mt-1 text-stone-600">
                      {ord.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        const created = generateRestaurantBill(ord.id);
                        setInvoiceTarget({ bill: created, booking: null });
                        setFeedback({
                          type: 'ok',
                          text: `Generated restaurant bill ${created.invoiceNumber}.`,
                        });
                      }}
                      className="mt-3 rounded-lg bg-[#102820] px-3 py-1.5 font-bold text-[#e2c283]"
                    >
                      <FileSpreadsheet className="mr-1 inline h-3.5 w-3.5" /> Generate Restaurant Bill
                    </button>
                  </div>
                ))}
              </div>

              <div className="overflow-x-auto pt-2">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="p-3">Order ID</th>
                      <th className="p-3">Customer</th>
                      <th className="p-3">Items</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {foodOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="p-3 font-mono font-bold">{o.orderCode}</td>
                        <td className="p-3 font-bold">{o.customerName}</td>
                        <td className="p-3">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(', ')}</td>
                        <td className="p-3 text-right font-bold">{formatINR(o.totalAmount)}</td>
                        <td className="p-3">
                          <PaymentStatusBadge status={o.paymentStatus} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 9. COMBINED BILLS */}
          {nav === 'combinedBills' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Combined Room &amp; Restaurant Folios
                </h2>
                <button
                  type="button"
                  onClick={() => openCreateBill('combined')}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-4 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31] cursor-pointer"
                >
                  <Plus className="h-4 w-4" /> Create New Bill
                </button>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="p-3">Invoice #</th>
                      <th className="p-3">Guest &amp; Room</th>
                      <th className="p-3 text-right">Room + Services</th>
                      <th className="p-3 text-right">Food</th>
                      <th className="p-3 text-right">Grand Total</th>
                      <th className="p-3 text-right">Balance</th>
                      <th className="p-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bills
                      .filter((b) => Boolean(b.bookingId))
                      .map((bill) => {
                        const t = calculateBillTotals(bill);
                        const bk = bookings.find((b) => b.id === bill.bookingId);
                        return (
                          <tr key={bill.id}>
                            <td className="p-3 font-mono font-bold">{bill.invoiceNumber}</td>
                            <td className="p-3 font-bold">
                              {bill.guestName} (#{bill.roomNumber})
                            </td>
                            <td className="p-3 text-right">
                              {formatINR(t.roomTotal + t.serviceTotal)}
                            </td>
                            <td className="p-3 text-right">{formatINR(t.foodTotal)}</td>
                            <td className="p-3 text-right font-bold">{formatINR(t.grandTotal)}</td>
                            <td className="p-3 text-right font-bold text-rose-700">
                              {formatINR(t.balanceDue)}
                            </td>
                            <td className="p-3 text-right">
                              <button
                                type="button"
                                onClick={() => setInvoiceTarget({ bill, booking: bk })}
                                className="rounded-lg bg-[#102820] px-2.5 py-1 text-[11px] font-bold text-[#e2c283]"
                              >
                                View Combined Bill
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* 10. BILLING HISTORY */}
          {nav === 'billingHistory' && (
            <CheckoutHistorySection
              checkoutHistory={checkoutHistory}
              bills={bills}
              bookings={bookings}
              onViewInvoice={(bill, booking) => setInvoiceTarget({ bill, booking })}
            />
          )}

          {/* 11. PAYMENTS */}
          {nav === 'payments' && (
            <div className="space-y-6">
              <form
                onSubmit={handleStandalonePayment}
                className="grid gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs sm:grid-cols-5"
              >
                <select
                  value={paymentBillId || (bills[0]?.id ?? '')}
                  onChange={(e) => setPaymentBillId(e.target.value)}
                  className="h-10 rounded-xl border border-stone-200 px-3 sm:col-span-2"
                >
                  {bills.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.invoiceNumber} — {b.guestName} (Due:{' '}
                      {formatINR(calculateBillTotals(b).balanceDue)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={standaloneAmt}
                  onChange={(e) => setStandaloneAmt(e.target.value)}
                  placeholder="Amount ₹"
                  className="h-10 rounded-xl border border-stone-200 px-3"
                />
                <select
                  value={standaloneMethod}
                  onChange={(e) => setStandaloneMethod(e.target.value as PaymentMethod)}
                  className="h-10 rounded-xl border border-stone-200 px-3"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-[#102820] font-bold text-[#e2c283]"
                >
                  Record Payment
                </button>
              </form>

              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  Payment Receipts ({payments.length})
                </h2>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                        <th className="p-3">Receipt</th>
                        <th className="p-3">Method</th>
                        <th className="p-3">Amount</th>
                        <th className="p-3">Reference</th>
                        <th className="p-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="p-3 font-mono font-bold">{p.paymentCode}</td>
                          <td className="p-3">{p.method}</td>
                          <td className="p-3 font-bold text-emerald-800">{formatINR(p.amount)}</td>
                          <td className="p-3 font-mono">{p.transactionRef || 'Counter'}</td>
                          <td className="p-3">
                            <PaymentStatusBadge status={p.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}

          {/* 12. NOTIFICATIONS */}
          {nav === 'notifications' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs text-xs">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                Front Desk Notifications ({checkoutNotifications.length})
              </h2>
              <div className="mt-4 divide-y divide-stone-100">
                {checkoutNotifications.map((n) => (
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
          )}

          {/* 13. PROFILE */}
          {nav === 'profile' && (
            <section className="grid max-w-4xl gap-5 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs md:grid-cols-[220px_1fr]">
              <div className="text-center">
                <div className="mx-auto h-40 w-40 overflow-hidden rounded-2xl border border-[#d5ad67]/40 bg-[#f4efe4]">
                  {checkoutProfile.photo
                    ? <img src={checkoutProfile.photo} alt={user.name} className="h-full w-full object-cover" />
                    : <div className="grid h-full place-items-center text-4xl font-bold text-[#183a31]">{user.name.charAt(0)}</div>}
                </div>
                <label className="mt-3 inline-block cursor-pointer rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold">
                  Upload Photo
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setCheckoutProfile((p: typeof checkoutProfile) => ({ ...p, photo: String(reader.result) }));
                    reader.readAsDataURL(file);
                  }} />
                </label>
                {checkoutProfile.photo && <button type="button" onClick={() => setCheckoutProfile((p: typeof checkoutProfile) => ({ ...p, photo: '' }))} className="ml-2 text-xs font-bold text-rose-700">Remove</button>}
              </div>
              <div>
                <div className="flex items-center justify-between border-b border-[#eee6d8] pb-3">
                  <h2 className="font-display text-2xl font-bold text-[#102820]">Checkout Staff Profile</h2>
                  <button type="button" onClick={() => setProfileEditing((v) => !v)} className="rounded-lg border border-stone-300 px-3 py-2 text-xs font-bold">
                    {profileEditing ? 'Cancel' : 'Edit Profile'}
                  </button>
                </div>
                {profileEditing ? (
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      ['fullName', user.name], ['staffId', checkoutProfile.staffId || 'CHK-001'],
                      ['designation', checkoutProfile.designation || 'Checkout Staff'], ['department', checkoutProfile.department || 'Front Office'],
                      ['phone', checkoutProfile.phone || user.username], ['dateJoined', checkoutProfile.dateJoined || '2024-01-01'],
                    ].map(([key, value]) => (
                      <label key={key} className="text-[11px] font-semibold capitalize text-stone-500">
                        {key.replace(/([A-Z])/g, ' $1')}
                        <input value={checkoutProfile[key] ?? value} onChange={(e) => setCheckoutProfile((p: typeof checkoutProfile) => ({ ...p, [key]: e.target.value }))}
                          className="mt-1 h-10 w-full rounded-lg border border-stone-300 px-3 text-xs text-[#102820]" />
                      </label>
                    ))}
                  </div>
                ) : (
                  <dl className="mt-4 grid gap-3 text-xs sm:grid-cols-2">
                    {[
                      ['Full Name', checkoutProfile.fullName || user.name], ['Staff ID', checkoutProfile.staffId || 'CHK-001'],
                      ['Designation', checkoutProfile.designation || 'Checkout Staff'], ['Department', checkoutProfile.department || 'Front Office'],
                      ['Login ID', user.username], ['Phone', checkoutProfile.phone || 'Not provided'],
                      ['Account Status', 'Active'], ['Date Joined', checkoutProfile.dateJoined || '2024-01-01'],
                    ].map(([label, value]) => <div key={label} className="rounded-xl bg-[#faf8f3] p-3"><dt className="text-[10px] uppercase text-stone-400">{label}</dt><dd className="mt-1 font-bold text-[#18362e]">{value}</dd></div>)}
                  </dl>
                )}
                {profileEditing && <button type="button" onClick={() => {
                  localStorage.setItem(`checkout_profile_${user.username}`, JSON.stringify(checkoutProfile));
                  setProfileEditing(false);
                  setFeedback({ type: 'ok', text: 'Checkout profile saved.' });
                }} className="mt-4 rounded-lg bg-[#183a31] px-4 py-2 text-xs font-bold text-white">Save Changes</button>}
              </div>
            </section>
          )}
        </main>
      </div>

      <NewBookingModal
        isOpen={newBookingOpen}
        onClose={() => setNewBookingOpen(false)}
        rooms={rooms}
        bookings={bookings}
        onCreateBooking={handleWalkInBooking}
      />

      <InvoiceModal
        bill={invoiceTarget?.bill ?? null}
        booking={invoiceTarget?.booking ?? null}
        payments={payments}
        settings={settings}
        onClose={() => setInvoiceTarget(null)}
      />

      <CreateBillModal
        isOpen={createBillOpen}
        onClose={() => {
          setCreateBillOpen(false);
          setEditingBill(null);
        }}
        bookings={bookings}
        rooms={rooms}
        foodMenu={foodMenu}
        foodOrders={foodOrders}
        settings={settings}
        initialBillType={createBillType}
        editingBill={editingBill}
        onSaveBill={(bill, openInvoice) => {
          upsertBill(bill);
          setFeedback({
            type: 'ok',
            text: `Saved ${bill.billStatus || 'Generated'} ${bill.billType === 'restaurant' ? 'Food' : bill.billType === 'room' ? 'Room' : 'Combined'} bill ${bill.invoiceNumber}.`,
          });
          if (openInvoice) {
            const bk = bookings.find((b) => b.id === bill.bookingId) ?? null;
            setInvoiceTarget({ bill, booking: bk });
          }
        }}
      />

      <ExitConfirmationModal
        isOpen={showExitModal}
        onCancel={handleCancelExit}
        onConfirmExit={handleConfirmExit}
        onLogout={handleSignOut}
      />
    </div>
  );
};
