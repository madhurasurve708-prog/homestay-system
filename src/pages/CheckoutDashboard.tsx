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
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CreateBillModal, type BillTypeOption } from '../components/CreateBillModal';
import { IncomingBookingRequests } from '../components/IncomingBookingRequests';
import { InvoiceModal } from '../components/InvoiceModal';
import { LanguageTogglePill } from '../components/LanguageTogglePill';
import { NewBookingModal } from '../components/NewBookingModal';
import { NotificationBell } from '../components/NotificationBell';
import { ExitConfirmationModal } from '../components/ExitConfirmationModal';
import { BookingStatusBadge, PaymentStatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useHms } from '../context/HmsContext';
import { useDashboardHistory } from '../hooks/useDashboardHistory';
import { resolveFoodPhotoUrl } from '../data/photoAssets';
import type { NewBookingInput } from '../hooks/useHmsState';
import {
  tBookingStatus,
  tDishName,
  tOrderType,
  tPaymentMethod,
  tRoomCategory,
  tRoomStatus,
  tSource,
} from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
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
import { formatFullDate, formatINR, formatShortDate, getTodayISO } from '../utils/dateUtils';
import { BookingRequestsPage } from './BookingRequestsPage';
import { CheckoutHistorySection } from './CheckoutHistorySection';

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
  const { language, t } = useTranslation();

  const today = getTodayISO();
  const {
    bookings,
    bills,
    foodMenu,
    foodOrders,
    payments,
    checkoutHistory,
    rooms,
    settings,
    notifications,
    customPhotoOverrides,
  } = state;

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

  const checkoutSteps =
    language === 'mr'
      ? [
          { num: 1, label: 'पाहुणे शोधा' },
          { num: 2, label: 'मुक्काम माहिती' },
          { num: 3, label: 'शुल्क व जेवण' },
          { num: 4, label: 'एकत्रित बिल' },
          { num: 5, label: 'पेमेंट नोंदवा' },
          { num: 6, label: 'चेक-आऊट पूर्ण' },
        ]
      : [
          { num: 1, label: 'Find Guest' },
          { num: 2, label: 'Stay Details' },
          { num: 3, label: 'Charges & Food' },
          { num: 4, label: 'Combined Bill' },
          { num: 5, label: 'Record Payment' },
          { num: 6, label: 'Complete Checkout' },
        ];

  const defaultChecklist =
    language === 'mr'
      ? [
          { id: 'keys', label: 'रूम व आवाराची चावी परत घेतली' },
          { id: 'appliances', label: 'एसी, एलईडी टीव्ही, गिझर व दिवे बंद तपासले' },
          { id: 'inspection', label: 'रूम व बाथरूम तपासणी पूर्ण' },
          { id: 'foodSettled', label: 'रेस्टॉरंट ऑर्डर्स तपासून बिलात जोडल्या' },
          { id: 'billReviewed', label: 'एकत्रित बिल व जीएसटी पाहिले' },
          { id: 'paymentLogged', label: 'पेमेंट नोंदवले किंवा बाकी पुष्टी घेतली' },
          { id: 'feedbackAsked', label: 'पाहुण्यांचे निरोप अभिप्राय घेतले' },
        ]
      : [
          { id: 'keys', label: 'Room & courtyard keys collected from guest' },
          { id: 'appliances', label: 'AC, LED TV, geyser & lights switched off' },
          { id: 'inspection', label: 'Room linens & bathroom inspected' },
          { id: 'foodSettled', label: 'All restaurant orders verified & linked' },
          { id: 'billReviewed', label: 'Combined folio totals & GST reviewed' },
          { id: 'paymentLogged', label: 'Payment recorded or balance confirmation signed' },
          { id: 'feedbackAsked', label: 'Guest departure verified cleanly' },
        ];

  const sidebarGroups: {
    heading: string;
    items: { id: CheckoutNav; label: string; icon: React.FC<{ className?: string }> }[];
  }[] = [
    {
      heading: t('checkout.groups.main'),
      items: [{ id: 'overview', label: t('checkout.nav.overview'), icon: LayoutDashboard }],
    },
    {
      heading: t('checkout.groups.guestMgmt'),
      items: [
        { id: 'guestRecords', label: t('checkout.nav.guestRecords'), icon: Users },
        { id: 'checkin', label: t('checkout.nav.checkin'), icon: LogIn },
        { id: 'checkout', label: t('checkout.nav.checkout'), icon: ClipboardCheck },
      ],
    },
    {
      heading: t('checkout.groups.billing'),
      items: [{ id: 'billing', label: t('checkout.nav.billing'), icon: ReceiptIndianRupee }],
    },
    {
      heading: t('checkout.groups.other'),
      items: [
        { id: 'notifications', label: t('checkout.nav.notifications'), icon: Bell },
        { id: 'profile', label: t('checkout.nav.profile'), icon: UserCircle2 },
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
  const todaysCheckIns = useMemo(
    () =>
      bookings.filter(
        (b) =>
          (b.status === 'Pending' || b.status === 'Accepted' || b.status === 'Confirmed') &&
          b.checkInDate <= today
      ),
    [bookings, today]
  );
  const activeStays = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in'),
    [bookings]
  );
  const todaysExpectedCheckouts = useMemo(
    () => bookings.filter((b) => b.status === 'Checked-in' && b.checkOutDate === today),
    [bookings, today]
  );
  const pendingPaymentBills = useMemo(
    () =>
      bills
        .map((bill) => ({ bill, totals: calculateBillTotals(bill) }))
        .filter(({ totals }) => totals.balanceDue > 0),
    [bills]
  );
  const pendingPaymentsAmount = useMemo(
    () => pendingPaymentBills.reduce((sum, x) => sum + x.totals.balanceDue, 0),
    [pendingPaymentBills]
  );
  const todayCollection = useMemo(
    () =>
      payments
        .filter((p) => p.status !== 'Refunded' && p.createdAt.slice(0, 10) === today)
        .reduce((sum, p) => sum + p.amount, 0),
    [payments, today]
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
      text:
        language === 'mr'
          ? `${target.guest.fullName} यांना रूम #${target.roomNumber} मध्ये चेक-इन केले (${idType} पडताळणी).`
          : `Checked in ${target.guest.fullName} into Room #${target.roomNumber} (${idType} verified).`,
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
        text:
          language === 'mr'
            ? `ऑर्डर ${order.orderCode} आधीच पूर्ण जमा आहे.`
            : `Order ${order.orderCode} is already paid (${order.paymentMethod}) and blocked from duplicate billing.`,
      });
      return;
    }
    try {
      combineOrderIntoRoomBill(order.id, activeBooking.id);
      setFeedback({
        type: 'ok',
        text:
          language === 'mr'
            ? `ऑर्डर ${order.orderCode} (${formatINR(order.totalAmount)}) रूम #${activeBooking.roomNumber} बिलात जोडली.`
            : `Linked order ${order.orderCode} (${formatINR(order.totalAmount)}) into Room #${activeBooking.roomNumber} bill.`,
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
      setFeedback({
        type: 'err',
        text:
          language === 'mr'
            ? 'सेवेचे नाव आणि वैध रक्कम प्रविष्ट करा.'
            : 'Enter service description and positive amount.',
      });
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
    const addedDesc = extraServiceDesc.trim();
    setExtraServiceDesc('');
    setExtraServiceAmt('');
    setFeedback({
      type: 'ok',
      text:
        language === 'mr'
          ? `${addedDesc} बिलात जोडले.`
          : `Added ${addedDesc} to combined folio.`,
    });
  };

  const handleApplyDiscount = () => {
    if (!activeBill || !activeTotals) return;
    const raw = Number(discountInput);
    if (!Number.isFinite(raw) || raw < 0 || raw > activeTotals.subtotal) {
      setFeedback({
        type: 'err',
        text:
          language === 'mr'
            ? `सवलत ₹० ते ${formatINR(activeTotals.subtotal)} दरम्यान असावी.`
            : `Discount must be between ₹0 and ${formatINR(activeTotals.subtotal)}.`,
      });
      return;
    }
    upsertBill({ ...activeBill, discountAmount: Math.round(raw) });
    setFeedback({
      type: 'ok',
      text:
        language === 'mr'
          ? `सवलत ${formatINR(Math.round(raw))} अद्ययावत केली.`
          : `Discount updated to ${formatINR(Math.round(raw))}.`,
    });
  };

  const handleRecordStepPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill) return;
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setFeedback({
        type: 'err',
        text:
          language === 'mr'
            ? 'शून्यापेक्षा जास्त वैध रक्कम टाका.'
            : 'Enter a valid amount greater than zero.',
      });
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
        text:
          language === 'mr'
            ? `${tPaymentMethod(payMethod, 'mr')} द्वारे ${formatINR(Math.round(amt))} पेमेंट नोंदवले.`
            : `Recorded ${payMethod} payment of ${formatINR(Math.round(amt))}.`,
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
      setFeedback({
        type: 'err',
        text:
          language === 'mr'
            ? 'योग्य बिल आणि वैध रक्कम निवडा.'
            : 'Select a valid bill and positive payment amount.',
      });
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
        text:
          language === 'mr'
            ? `${targetBill.guestName} साठी ${formatINR(Math.round(amt))} पेमेंट नोंदवले.`
            : `Recorded ${standaloneMethod} payment of ${formatINR(Math.round(amt))} for ${targetBill.guestName}.`,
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
        text:
          language === 'mr'
            ? `${formatINR(activeTotals.balanceDue)} बाकी आहे. पेमेंट नोंदवा किंवा बाकी स्वीकारा.`
            : `Outstanding balance ${formatINR(activeTotals.balanceDue)} remains. Record payment or acknowledge pending balance checkbox.`,
      });
      return;
    }
    try {
      const record = completeCheckout({ bookingId: activeBooking.id, roomNextStatus });
      setCompletedRecord(record);
      setFeedback({
        type: 'ok',
        text:
          language === 'mr'
            ? `${record.guestName} यांचे चेक-आऊट पूर्ण झाले. रूम #${record.roomNumber} स्थिती: ${tRoomStatus(roomNextStatus, 'mr')}.`
            : `Checkout completed for ${record.guestName}. Room #${record.roomNumber} set to ${roomNextStatus}.`,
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
        text:
          language === 'mr'
            ? `${booking.guest.fullName} साठी वॉक-इन बुकिंग ${booking.bookingCode} तयार झाले.`
            : `Walk-in booking ${booking.bookingCode} created for ${booking.guest.fullName}.`,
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
      .filter((b) => ['Checked-in', 'Confirmed', 'Pending', 'Accepted'].includes(b.status))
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
    <div className="flex min-h-screen overflow-x-hidden bg-[#f7f5ef] text-stone-900">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-[#d5ad67]/15 bg-[#102820] text-white lg:flex">
        <div className="flex h-[74px] items-center gap-3 border-b border-white/10 px-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#d5ad67]/50 bg-[#183a31] text-[#e2c283]">
            <Crown className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate font-display text-base font-bold tracking-[0.14em]">SUN SHINE</p>
            <p className="truncate text-[10px] font-bold uppercase tracking-[0.2em] text-[#d8b775]">
              {t('checkout.portalTitle')}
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
                      <span className="truncate">{item.label}</span>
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
            <CalendarPlus className="h-4 w-4" /> {t('checkout.walkInBooking')}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 py-2 text-xs font-medium text-white/80 hover:bg-white/10"
          >
            <LogOut className="h-3.5 w-3.5" /> {t('admin.logout')}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileMenuOpen(false)} />
          <div className="relative flex w-80 max-w-[85vw] flex-col bg-[#102820] text-white">
            <div className="flex items-center justify-between border-b border-white/10 p-4">
              <span className="font-display text-base font-bold">{t('checkout.mobileTitle')}</span>
              <button type="button" onClick={() => setMobileMenuOpen(false)} aria-label={t('common.close')}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="px-4 pt-3">
              <LanguageTogglePill variant="dark" />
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
                          className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                            nav === item.id ? 'bg-[#d8b775] text-[#102820]' : 'text-white/85'
                          }`}
                        >
                          <Icon className="h-4 w-4 shrink-0" />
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
                onClick={() => {
                  setMobileMenuOpen(false);
                  setNewBookingOpen(true);
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#183a31] py-2.5 text-xs font-bold text-[#e5c27b]"
              >
                <CalendarPlus className="h-4 w-4" /> {t('checkout.walkInBooking')}
              </button>
              <button
                type="button"
                onClick={handleSignOut}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 py-2.5 text-xs font-bold"
              >
                <LogOut className="h-4 w-4" /> {t('admin.logout')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex min-h-16 flex-wrap items-center justify-between gap-3 border-b border-[#e6dfd2] bg-white px-4 py-2.5 sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-stone-200 p-2 lg:hidden"
              aria-label="Open checkout sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold text-[#102820] sm:text-xl">
                {flatNav.find((i) => i.id === nav)?.label || t('checkout.nav.overview')}
              </h1>
              <p className="truncate text-[11px] text-stone-500">
                {t('checkout.staffMeta', {
                  date: formatFullDate(today, language),
                  name: user.name,
                })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:block">
              <LanguageTogglePill />
            </div>
            <NotificationBell notifications={checkoutNotifications} role="checkout" onRefresh={() => {}} />
            <button
              type="button"
              onClick={() => setNewBookingOpen(true)}
              className="hidden items-center gap-1.5 rounded-xl bg-[#c79a55] px-4 py-2 text-xs font-bold text-[#102820] sm:inline-flex"
            >
              <CalendarPlus className="h-4 w-4" /> {t('checkout.walkInCheckIn')}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1400px] space-y-6 p-4 sm:p-6 lg:p-8">
          {feedback && (
            <div
              role="status"
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 text-xs font-semibold ${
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
                {t('requests.dismiss')}
              </button>
            </div>
          )}

          {/* 1. OVERVIEW (NO GRAPHS — Operational Panels + Incoming Booking Requests) */}
          {nav === 'overview' && (
            <div className="space-y-6">
              <IncomingBookingRequests bookings={bookings} settings={settings} compact />

              {/* 6 Operational KPIs */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                {[
                  {
                    label: t('checkout.kpis.todaysCheckIns'),
                    value: todaysCheckIns.length,
                    tone: 'text-emerald-800',
                  },
                  {
                    label: t('checkout.kpis.todaysCheckOuts'),
                    value: todaysExpectedCheckouts.length,
                    tone: 'text-[#102820]',
                  },
                  {
                    label: t('checkout.kpis.pendingPayments'),
                    value: formatINR(pendingPaymentsAmount),
                    tone: 'text-rose-700',
                  },
                  {
                    label: t('checkout.kpis.guestsStaying'),
                    value: activeStays.length,
                    tone: 'text-sky-900',
                  },
                  {
                    label: t('checkout.kpis.completedCheckouts'),
                    value: checkoutHistory.length,
                    tone: 'text-teal-800',
                  },
                  {
                    label: t('checkout.kpis.todayCollection'),
                    value: formatINR(todayCollection),
                    tone: 'text-[#8a652e]',
                  },
                ].map((k) => (
                  <div
                    key={k.label}
                    className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs"
                  >
                    <p className="text-[11px] font-bold text-stone-500">{k.label}</p>
                    <p className={`mt-2 font-display text-2xl font-bold ${k.tone}`}>{k.value}</p>
                  </div>
                ))}
              </div>

              {/* Operational Panels Grid (No Charts) */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Panel 1: Today's Check-ins */}
                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
                    <h2 className="font-display text-xl font-bold text-[#102820]">
                      {t('checkout.overviewPanels.todaysCheckInsTitle')} ({todaysCheckIns.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setNav('checkin')}
                      className="text-xs font-bold text-[#9b763f] hover:underline"
                    >
                      {t('checkout.overviewPanels.checkInNow')}
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {todaysCheckIns.slice(0, 4).map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-3 text-xs"
                      >
                        <div>
                          <p className="font-bold text-[#102820]">
                            {b.guest.fullName} · #{b.roomNumber}
                          </p>
                          <p className="text-stone-500">
                            {b.bookingCode} · {tSource(b.source, language)} ·{' '}
                            {formatShortDate(b.checkInDate, language)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setCheckInBookingId(b.id);
                            setNav('checkin');
                          }}
                          className="rounded-xl bg-emerald-700 px-3 py-1.5 font-bold text-white hover:bg-emerald-800"
                        >
                          {t('checkout.overviewPanels.checkInNow')}
                        </button>
                      </div>
                    ))}
                    {todaysCheckIns.length === 0 && (
                      <p className="rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                        {t('checkout.overviewPanels.noCheckIns')}
                      </p>
                    )}
                  </div>
                </section>

                {/* Panel 2: Today's Check-outs & Active Stays */}
                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
                    <h2 className="font-display text-xl font-bold text-[#102820]">
                      {t('checkout.overviewPanels.todaysCheckOutsTitle')} ({activeStays.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setNav('checkout');
                      }}
                      className="rounded-xl bg-[#102820] px-3 py-1.5 text-xs font-bold text-[#e2c283]"
                    >
                      {t('checkout.overviewPanels.launchCheckout')}
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {activeStays.slice(0, 4).map((b) => {
                      const bl = bills.find((item) => item.bookingId === b.id);
                      const due = bl ? calculateBillTotals(bl).balanceDue : 0;
                      return (
                        <div
                          key={b.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#102820]">
                              {t('common.room')} #{b.roomNumber} · {b.guest.fullName}
                            </p>
                            <p className="text-stone-500">
                              {b.bookingCode} · {t('requests.checkOut')}{' '}
                              {formatShortDate(b.checkOutDate, language)} ·{' '}
                              {t('common.balanceDue')}: {formatINR(due)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => startCheckoutForBooking(b)}
                            className="rounded-xl bg-[#c79a55] px-3 py-1.5 font-bold text-[#102820]"
                          >
                            {t('checkout.nav.checkout')}
                          </button>
                        </div>
                      );
                    })}
                    {activeStays.length === 0 && (
                      <p className="rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                        {t('checkout.overviewPanels.noCheckOuts')}
                      </p>
                    )}
                  </div>
                </section>

                {/* Panel 3: Pending Payments */}
                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
                    <h2 className="font-display text-xl font-bold text-[#102820]">
                      {t('checkout.overviewPanels.pendingPaymentsTitle')} ({pendingPaymentBills.length})
                    </h2>
                    <button
                      type="button"
                      onClick={() => setNav('billing')}
                      className="text-xs font-bold text-[#9b763f] hover:underline"
                    >
                      {t('checkout.overviewPanels.viewBill')} →
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5">
                    {pendingPaymentBills.slice(0, 4).map(({ bill, totals }) => {
                      const booking = bookings.find((bk) => bk.id === bill.bookingId);
                      return (
                        <div
                          key={bill.id}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50/40 p-3 text-xs"
                        >
                          <div>
                            <p className="font-bold text-[#102820]">
                              {bill.guestName} · #{bill.roomNumber} ({bill.invoiceNumber})
                            </p>
                            <p className="text-stone-600">
                              {t('common.total')}: {formatINR(totals.grandTotal)} ·{' '}
                              <strong className="text-rose-700">
                                {t('common.balanceDue')}: {formatINR(totals.balanceDue)}
                              </strong>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => setInvoiceTarget({ bill, booking })}
                            className="rounded-xl border border-[#b58b4c] bg-white px-3 py-1.5 font-bold text-[#8a652e]"
                          >
                            {t('checkout.overviewPanels.viewBill')}
                          </button>
                        </div>
                      );
                    })}
                    {pendingPaymentBills.length === 0 && (
                      <p className="rounded-xl bg-emerald-50 p-6 text-center text-xs font-semibold text-emerald-800">
                        {t('checkout.overviewPanels.noPendingPayments')}
                      </p>
                    )}
                  </div>
                </section>

                {/* Panel 4: Recent Guest Records */}
                <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0eae0] pb-3">
                    <h2 className="font-display text-xl font-bold text-[#102820]">
                      {t('checkout.overviewPanels.recentGuestsTitle')}
                    </h2>
                    <button
                      type="button"
                      onClick={() => setNav('guestRecords')}
                      className="text-xs font-bold text-[#9b763f] hover:underline"
                    >
                      {t('checkout.overviewPanels.viewAllRecords')}
                    </button>
                  </div>
                  <div className="mt-3 divide-y divide-stone-100 text-xs">
                    {bookings.slice(0, 5).map((b) => (
                      <div
                        key={b.id}
                        className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                      >
                        <div>
                          <p className="font-bold text-[#102820]">
                            {b.guest.fullName}{' '}
                            <span className="font-mono text-[11px] text-stone-400">
                              ({b.bookingCode})
                            </span>
                          </p>
                          <p className="text-stone-500">
                            #{b.roomNumber} · {formatShortDate(b.checkInDate, language)} →{' '}
                            {formatShortDate(b.checkOutDate, language)}
                          </p>
                        </div>
                        <BookingStatusBadge status={b.status} />
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* BOOKING REQUESTS FULL PAGE (fallback route) */}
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
                {t('checkout.kpis.todaysCheckOuts')} ({todaysExpectedCheckouts.length})
              </h2>
              <div className="mt-4 space-y-3">
                {todaysExpectedCheckouts.map((b) => (
                  <div
                    key={b.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#102820]">
                        {t('common.room')} #{b.roomNumber} · {b.guest.fullName} ({b.bookingCode})
                      </p>
                      <p className="text-stone-500">
                        {b.guest.phone} · {formatFullDate(b.checkOutDate, language)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startCheckoutForBooking(b)}
                      className="rounded-xl bg-[#102820] px-4 py-2 font-bold text-[#e2c283]"
                    >
                      {t('checkout.overviewPanels.launchCheckout')}
                    </button>
                  </div>
                ))}
                {todaysExpectedCheckouts.length === 0 && (
                  <p className="rounded-xl bg-stone-50 p-8 text-center text-xs text-stone-500">
                    {t('checkout.overviewPanels.noCheckOuts')}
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
                  {t('checkout.nav.guestRecords')} ({searchedAllBookings.length})
                </h2>
                <div className="relative w-full max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={globalQuery}
                    onChange={(e) => setGlobalQuery(e.target.value)}
                    placeholder={t('bookings.searchPlaceholder')}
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
                        {b.guest.fullName} · {t('common.room')} #{b.roomNumber} ({b.bookingCode})
                      </p>
                      <p className="text-stone-500">
                        {b.guest.phone} · {b.checkInDate} → {b.checkOutDate} ·{' '}
                        {tSource(b.source, language)}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <BookingStatusBadge status={b.status} />
                      {(b.status === 'Pending' ||
                        b.status === 'Accepted' ||
                        b.status === 'Confirmed') && (
                        <button
                          type="button"
                          onClick={() => {
                            setCheckInBookingId(b.id);
                            setNav('checkin');
                          }}
                          className="rounded-lg bg-emerald-700 px-3 py-1.5 font-bold text-white"
                        >
                          {t('checkout.nav.checkin')}
                        </button>
                      )}
                      {b.status === 'Checked-in' && (
                        <button
                          type="button"
                          onClick={() => startCheckoutForBooking(b)}
                          className="rounded-lg bg-[#102820] px-3 py-1.5 font-bold text-[#e2c283]"
                        >
                          {t('checkout.nav.checkout')}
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
              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  {t('checkin.expectedArrivals')}
                </h2>
                <p className="mt-1 text-xs text-stone-500">{t('checkin.bannerMsg')}</p>

                {pendingArrivals.length > 0 ? (
                  <form onSubmit={handleConfirmArrivalCheckIn} className="mt-5 space-y-4 text-xs">
                    <label className="block font-semibold text-stone-600">
                      {t('checkout.billingSection.selectGuest')}
                      <select
                        value={checkInBookingId || pendingArrivals[0].id}
                        onChange={(e) => setCheckInBookingId(e.target.value)}
                        className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                      >
                        {pendingArrivals.map((b) => (
                          <option key={b.id} value={b.id}>
                            {t('common.room')} #{b.roomNumber} — {b.guest.fullName} ({b.bookingCode}{' '}
                            · {b.checkInDate})
                          </option>
                        ))}
                      </select>
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="font-semibold text-stone-600">
                        {t('checkin.idTypeLabel')}
                        <select
                          value={idType}
                          onChange={(e) => setIdType(e.target.value as GuestDetails['idType'])}
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        >
                          <option value="Aadhaar">Aadhaar</option>
                          <option value="Driving License">Driving License</option>
                          <option value="Passport">Passport</option>
                          <option value="Voter ID">Voter ID</option>
                        </select>
                      </label>
                      <label className="font-semibold text-stone-600">
                        {t('checkin.idLastFourLabel')}
                        <input
                          value={idLastFour}
                          onChange={(e) => setIdLastFour(e.target.value)}
                          maxLength={4}
                          placeholder="4821"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                      <label className="font-semibold text-stone-600">
                        {t('checkin.cityLabel')}
                        <input
                          value={guestCity}
                          onChange={(e) => setGuestCity(e.target.value)}
                          placeholder="Pune"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                      <label className="font-semibold text-stone-600">
                        {t('checkin.vehicleLabel')}
                        <input
                          value={vehicleNum}
                          onChange={(e) => setVehicleNum(e.target.value)}
                          placeholder="MH-07-AB-1234"
                          className="mt-1.5 h-10 w-full rounded-xl border border-stone-200 px-3"
                        />
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#102820] py-3 text-xs font-bold text-[#e2c283]"
                    >
                      <Check className="h-4 w-4" /> {t('checkin.completeCheckInBtn')}
                    </button>
                  </form>
                ) : (
                  <p className="mt-6 rounded-xl bg-stone-50 p-6 text-center text-xs text-stone-500">
                    {t('checkin.noArrivals')}
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                <h2 className="font-display text-2xl font-bold text-[#102820]">
                  {t('checkin.walkInCheckIn')}
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {t('dashboard.emptyRooms')}:{' '}
                  {rooms.filter((r) => r.status === 'Available').length} / {rooms.length}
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
                      <p className="font-bold text-[#102820]">#{r.roomNumber}</p>
                      <p className="text-[10px] text-stone-500">{tRoomStatus(r.status, language)}</p>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setNewBookingOpen(true)}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c79a55] py-3 text-xs font-bold text-[#102820]"
                >
                  <CalendarPlus className="h-4 w-4" /> {t('checkout.walkInBooking')}
                </button>
              </section>
            </div>
          )}

          {/* 5. 6-STEP GUIDED CHECK-OUT */}
          {nav === 'checkout' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                  {checkoutSteps.map((st) => {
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
                    #{completedRecord.roomNumber} ·{' '}
                    {tRoomStatus(completedRecord.roomNextStatus, language)}
                  </p>
                  <h2 className="mt-2 font-display text-3xl font-bold text-[#102820]">
                    {completedRecord.guestName} — {tBookingStatus('Checked-out', language)}
                  </h2>
                  <p className="mt-2 text-xs text-stone-600">
                    {completedRecord.invoiceNumber} · {t('common.total')}{' '}
                    {formatINR(completedRecord.totalBill)} · {t('common.amountPaid')}{' '}
                    {formatINR(completedRecord.amountPaid)} · {t('common.balanceDue')}{' '}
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
                        <Eye className="h-4 w-4" /> {t('checkout.overviewPanels.viewBill')}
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
                      {t('checkout.overviewPanels.launchCheckout')}
                    </button>
                  </div>
                </section>
              ) : (
                <>
                  {step === 1 && (
                    <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <h2 className="font-display text-2xl font-bold text-[#102820]">
                          1. {checkoutSteps[0].label}
                        </h2>
                        <input
                          value={guestSearch}
                          onChange={(e) => setGuestSearch(e.target.value)}
                          placeholder={t('bookings.searchPlaceholder')}
                          className="h-10 w-full rounded-xl border border-stone-200 px-3 text-xs sm:w-64"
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
                                #{b.roomNumber}
                              </span>
                              <BookingStatusBadge status={b.status} />
                            </div>
                            <p className="mt-2 font-bold text-[#102820]">{b.guest.fullName}</p>
                            <p className="text-xs text-stone-500">
                              {b.bookingCode} · {formatShortDate(b.checkOutDate, language)}
                            </p>
                          </button>
                        ))}
                      </div>
                    </section>
                  )}

                  {step === 2 && activeBooking && (
                    <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        2. {checkoutSteps[1].label} ({activeBooking.bookingCode})
                      </h2>
                      <div className="mt-4 grid gap-4 rounded-xl bg-[#fbfaf7] p-4 sm:grid-cols-3">
                        <div>
                          <p className="text-stone-400">{t('common.guest')}</p>
                          <p className="font-bold text-[#102820]">{activeBooking.guest.fullName}</p>
                          <p>{activeBooking.guest.phone}</p>
                        </div>
                        <div>
                          <p className="text-stone-400">{t('roomMgmt.roomCategory')}</p>
                          <p className="font-bold text-[#183a31]">
                            #{activeBooking.roomNumber} ·{' '}
                            {tRoomCategory(activeBooking.roomCategory, language)}
                          </p>
                          <p>{tSource(activeBooking.source, language)}</p>
                        </div>
                        <div>
                          <p className="text-stone-400">{t('common.date')}</p>
                          <p className="font-bold">
                            {activeBooking.checkInDate} → {activeBooking.checkOutDate}
                          </p>
                          <p>{tBookingStatus(activeBooking.status, language)}</p>
                        </div>
                      </div>
                      <div className="mt-5 flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="inline-flex items-center gap-1 rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          <ArrowLeft className="h-4 w-4" /> {t('common.cancel')}
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(3)}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          {checkoutSteps[2].label} <ArrowRight className="h-4 w-4" />
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 3 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        3. {checkoutSteps[2].label}
                      </h2>
                      <div className="grid gap-5 lg:grid-cols-2">
                        <div className="space-y-3 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold text-[#102820]">
                            #{activeBill.roomNumber} ({activeBill.nights} ×{' '}
                            {formatINR(activeBill.roomRatePerNight)} ={' '}
                            {formatINR(activeTotals.roomTotal)})
                          </p>
                          <form onSubmit={handleAddExtraService} className="flex flex-wrap gap-2">
                            <input
                              value={extraServiceDesc}
                              onChange={(e) => setExtraServiceDesc(e.target.value)}
                              placeholder={t('billing.customDescPlaceholder')}
                              className="h-9 min-w-[160px] flex-1 rounded-lg border border-stone-200 px-2.5"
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
                              className="rounded-lg bg-[#c79a55] px-3 py-2 font-bold text-[#102820]"
                            >
                              <Plus className="inline h-3.5 w-3.5" /> {t('common.confirm')}
                            </button>
                          </form>
                        </div>

                        <div className="space-y-2 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold text-[#102820]">
                            {t('checkout.billingSection.restaurantOrdersTitle')}
                          </p>
                          {matchingRoomOrders.map((ord) => (
                            <div
                              key={ord.id}
                              className="flex items-center justify-between rounded-lg bg-[#fbfaf7] p-2.5"
                            >
                              <div>
                                <p className="font-bold">
                                  {ord.orderCode} · {formatINR(ord.totalAmount)}
                                </p>
                                <PaymentStatusBadge status={ord.paymentStatus} />
                              </div>
                              {ord.addedToRoomBill ? (
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-900">
                                  {t('checkout.billingSection.combinedBill')}
                                </span>
                              ) : ord.paymentStatus === 'Paid' ? (
                                <span className="rounded-full bg-stone-200 px-2.5 py-0.5 text-[10px] font-bold">
                                  {t('common.paidInFull')}
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => handleLinkFoodOrder(ord)}
                                  className="rounded-lg bg-[#102820] px-2.5 py-1 text-[11px] font-bold text-[#e2c283]"
                                >
                                  + {t('checkout.billingSection.combinedBill')}
                                </button>
                              )}
                            </div>
                          ))}
                          {matchingRoomOrders.length === 0 && (
                            <p className="text-stone-500">{t('kitchen.noOrders')}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          {checkoutSteps[3].label} →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 4 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-display text-2xl font-bold text-[#102820]">
                          4. {checkoutSteps[3].label} ({activeBill.invoiceNumber})
                        </h2>
                        <button
                          type="button"
                          onClick={() =>
                            setInvoiceTarget({ bill: activeBill, booking: activeBooking })
                          }
                          className="inline-flex items-center gap-1 rounded-xl border border-[#b58b4c] px-3 py-1.5 font-bold text-[#8a652e]"
                        >
                          <Eye className="h-3.5 w-3.5" /> {t('checkout.overviewPanels.viewBill')}
                        </button>
                      </div>
                      <div className="grid gap-5 lg:grid-cols-2">
                        <div className="space-y-1.5 rounded-xl bg-[#fbfaf7] p-4">
                          <div className="flex justify-between">
                            <span>{t('invoice.roomSubtotal')}</span>
                            <strong>{formatINR(activeTotals.roomTotal)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>{t('invoice.restaurantSubtotal')}</span>
                            <strong>{formatINR(activeTotals.foodTotal)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>{t('invoice.additionalServices')}</span>
                            <strong>{formatINR(activeTotals.serviceTotal)}</strong>
                          </div>
                          <div className="flex justify-between text-emerald-800">
                            <span>{t('invoice.discounts')}</span>
                            <strong>− {formatINR(activeTotals.discount)}</strong>
                          </div>
                          <div className="flex justify-between">
                            <span>{t('invoice.taxesGst', { pct: activeBill.taxPercent })}</span>
                            <strong>{formatINR(activeTotals.taxAmount)}</strong>
                          </div>
                          <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-black text-[#102820]">
                            <span>{t('invoice.grandTotal')}</span>
                            <span>{formatINR(activeTotals.grandTotal)}</span>
                          </div>
                          <div className="flex justify-between font-bold text-[#9b763f]">
                            <span>{t('invoice.balanceDue')}</span>
                            <span>{formatINR(activeTotals.balanceDue)}</span>
                          </div>
                        </div>

                        <div className="space-y-3 rounded-xl border border-stone-200 p-4">
                          <p className="font-bold">{t('billing.discountLabel')}</p>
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
                              {t('common.confirm')}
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
                          ←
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
                          {checkoutSteps[4].label} →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 5 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        5. {checkoutSteps[4].label} ({t('common.balanceDue')}:{' '}
                        {formatINR(activeTotals.balanceDue)})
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
                          placeholder="₹"
                          className="h-10 rounded-lg border border-stone-200 bg-white px-3"
                        />
                        <select
                          value={payMethod}
                          onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                          className="h-10 rounded-lg border border-stone-200 bg-white px-3"
                        >
                          {PAYMENT_METHODS.map((m) => (
                            <option key={m} value={m}>
                              {tPaymentMethod(m, language)}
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
                          <CreditCard className="mr-1 inline h-3.5 w-3.5" /> {checkoutSteps[4].label}
                        </button>
                      </form>
                      <div className="flex justify-between">
                        <button
                          type="button"
                          onClick={() => setStep(4)}
                          className="rounded-xl border border-stone-200 px-4 py-2 font-bold"
                        >
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={() => setStep(6)}
                          className="rounded-xl bg-[#102820] px-5 py-2 font-bold text-[#e2c283]"
                        >
                          {checkoutSteps[5].label} →
                        </button>
                      </div>
                    </section>
                  )}

                  {step === 6 && activeBooking && activeBill && activeTotals && (
                    <section className="space-y-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
                      <h2 className="font-display text-2xl font-bold text-[#102820]">
                        6. {checkoutSteps[5].label}
                      </h2>
                      <div className="grid gap-6 lg:grid-cols-2">
                        <div className="space-y-2 rounded-xl bg-[#fbfaf7] p-4">
                          {defaultChecklist.map((c) => (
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
                          <p className="font-bold">
                            #{activeBooking.roomNumber} · {t('common.status')}
                          </p>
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
                                {tRoomStatus(st, language)}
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
                                {t('common.balanceDue')}: {formatINR(activeTotals.balanceDue)}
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
                          ←
                        </button>
                        <button
                          type="button"
                          onClick={handleFinalizeCheckout}
                          className="inline-flex items-center gap-2 rounded-xl bg-[#c79a55] px-6 py-3 font-bold text-[#102820]"
                        >
                          <Sparkles className="h-4 w-4" /> {checkoutSteps[5].label}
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
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                {t('checkout.nav.guestRecords')} ({bookings.length})
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                <div className="relative min-w-[220px] flex-1">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                  <input
                    value={guestSearch}
                    onChange={(e) => setGuestSearch(e.target.value)}
                    placeholder={t('bookings.searchPlaceholder')}
                    className="h-10 w-full rounded-xl border border-stone-300 pl-9 pr-3 text-xs"
                  />
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="px-2.5 py-2.5">ID</th>
                      <th className="px-2.5 py-2.5">{t('common.guest')}</th>
                      <th className="px-2.5 py-2.5">{t('common.phone')}</th>
                      <th className="px-2.5 py-2.5">{t('checkin.idTypeLabel')}</th>
                      <th className="px-2.5 py-2.5">{t('common.room')}</th>
                      <th className="px-2.5 py-2.5">{t('common.date')}</th>
                      <th className="px-2.5 py-2.5">{t('common.status')}</th>
                      <th className="px-2.5 py-2.5 text-right">{t('common.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {bookings
                      .filter((b) => {
                        const q = guestSearch.trim().toLowerCase();
                        return (
                          !q ||
                          `${b.guest.fullName} ${b.bookingCode} ${b.guest.phone} ${b.roomNumber}`
                            .toLowerCase()
                            .includes(q)
                        );
                      })
                      .map((b) => (
                        <tr key={b.id}>
                          <td className="px-2.5 py-2.5 font-mono font-bold whitespace-nowrap">{b.bookingCode}</td>
                          <td className="px-2.5 py-2.5 font-bold text-[#102820]">{b.guest.fullName}</td>
                          <td className="px-2.5 py-2.5 text-stone-600">
                            {b.guest.phone} {b.guest.city ? `· ${b.guest.city}` : ''}
                          </td>
                          <td className="px-2.5 py-2.5 text-stone-600">
                            {b.guest.idType
                              ? `${b.guest.idType} *${b.guest.idLastFour}`
                              : t('common.pending')}
                          </td>
                          <td className="px-2.5 py-2.5 font-bold whitespace-nowrap">#{b.roomNumber}</td>
                          <td className="px-2.5 py-2.5 whitespace-nowrap">
                            {b.checkInDate} → {b.checkOutDate}
                          </td>
                          <td className="px-2.5 py-2.5">
                            <BookingStatusBadge status={b.status} />
                          </td>
                          <td className="px-2.5 py-2.5 text-right">
                            <button
                              type="button"
                              onClick={() => startCheckoutForBooking(b)}
                              className="whitespace-nowrap rounded-lg border border-stone-300 px-2.5 py-1.5 font-bold"
                            >
                              {t('requests.viewDetails')}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* UNIFIED BILLING & PAYMENTS (WITH RESTAURANT RECORDS + DISH PHOTOGRAPHS) */}
          {nav === 'billing' && (
            <section className="space-y-5">
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-bold text-[#102820]">
                      {t('checkout.billingSection.title')}
                    </h2>
                    <p className="text-xs text-stone-500">
                      {t('checkout.billingSection.subtitle')}
                    </p>
                  </div>
                  <div className="flex flex-wrap rounded-xl border border-stone-200 bg-[#faf8f3] p-1">
                    {(['room', 'restaurant', 'combined'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setBillingTab(tab)}
                        className={`rounded-lg px-3 py-2 text-xs font-bold ${
                          billingTab === tab ? 'bg-[#183a31] text-white' : 'text-stone-600'
                        }`}
                      >
                        {tab === 'room'
                          ? t('checkout.billingSection.roomBill')
                          : tab === 'restaurant'
                            ? t('checkout.billingSection.restaurantBill')
                            : t('checkout.billingSection.combinedBill')}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
                  <select
                    value={billingBookingId}
                    onChange={(e) => setBillingBookingId(e.target.value)}
                    className="h-11 rounded-xl border border-stone-300 px-3 text-xs"
                  >
                    <option value="">{t('checkout.billingSection.selectGuest')}</option>
                    {bookings
                      .filter((b) => b.status !== 'Cancelled')
                      .map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.guest.fullName} · {b.bookingCode} · #{b.roomNumber}
                        </option>
                      ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      const booking = bookings.find((b) => b.id === billingBookingId);
                      if (!booking) {
                        setFeedback({
                          type: 'err',
                          text: t('checkout.billingSection.selectGuest'),
                        });
                        return;
                      }
                      const existingIndex = bills.findIndex((b) => b.bookingId === booking.id);
                      const unpaidOrders = foodOrders.filter(
                        (o) =>
                          o.bookingId === booking.id &&
                          o.paymentStatus !== 'Paid' &&
                          !o.addedToRoomBill
                      );
                      const foodItems =
                        billingTab === 'restaurant' || billingTab === 'combined'
                          ? unpaidOrders.flatMap((o) =>
                              o.items.map((it) => ({
                                id: `li-${o.id}-${it.menuItemId}`,
                                description: `${it.name} (${o.orderCode})`,
                                type: 'food' as const,
                                quantity: it.quantity,
                                unitPrice: it.unitPrice,
                                orderId: o.id,
                              }))
                            )
                          : [];
                      const roomBill =
                        existingIndex >= 0
                          ? bills[existingIndex]
                          : {
                              id: `bill-${Date.now()}`,
                              invoiceNumber: `INV-${Math.floor(1000 + Math.random() * 8999)}`,
                              bookingId: booking.id,
                              roomNumber: booking.roomNumber,
                              guestName: booking.guest.fullName,
                              guestPhone: booking.guest.phone,
                              billDate: today,
                              nights: 1,
                              roomRatePerNight: booking.nightlyRateSnapshot,
                              items: [],
                              discountAmount: 0,
                              taxPercent: settings.defaultTaxPercent,
                              amountPaid: booking.advancePaid || 0,
                              paymentStatus: 'Pending' as const,
                            };
                      const nextBill: Bill = {
                        ...roomBill,
                        billType: billingTab,
                        items:
                          billingTab === 'room'
                            ? (roomBill.items || []).filter((it) => it.type !== 'food')
                            : billingTab === 'restaurant'
                              ? foodItems
                              : [
                                  ...(roomBill.items || []).filter((it) => it.type !== 'food'),
                                  ...foodItems,
                                ],
                        roomRatePerNight:
                          billingTab === 'restaurant' ? 0 : booking.nightlyRateSnapshot,
                        nights: billingTab === 'restaurant' ? 0 : roomBill.nights,
                      };
                      upsertBill(nextBill);
                      setInvoiceTarget({ bill: nextBill, booking });
                      setFeedback({
                        type: 'ok',
                        text: `${booking.guest.fullName} — ${nextBill.invoiceNumber}`,
                      });
                    }}
                    className="h-11 rounded-xl bg-[#183a31] px-5 text-xs font-bold text-white"
                  >
                    {t('checkout.billingSection.createBill')}
                  </button>
                </div>
              </div>

              {/* Standalone Payment Recorder */}
              <form
                onSubmit={handleStandalonePayment}
                className="grid gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:grid-cols-5"
              >
                <select
                  value={paymentBillId || (bills[0]?.id ?? '')}
                  onChange={(e) => setPaymentBillId(e.target.value)}
                  className="h-10 rounded-xl border border-stone-200 px-3 sm:col-span-2"
                >
                  {bills.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.invoiceNumber} — {b.guestName} ({t('common.balanceDue')}:{' '}
                      {formatINR(calculateBillTotals(b).balanceDue)})
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={1}
                  value={standaloneAmt}
                  onChange={(e) => setStandaloneAmt(e.target.value)}
                  placeholder="₹"
                  className="h-10 rounded-xl border border-stone-200 px-3"
                />
                <select
                  value={standaloneMethod}
                  onChange={(e) => setStandaloneMethod(e.target.value as PaymentMethod)}
                  className="h-10 rounded-xl border border-stone-200 px-3"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {tPaymentMethod(m, language)}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  className="h-10 rounded-xl bg-[#102820] font-bold text-[#e2c283]"
                >
                  {checkoutSteps[4].label}
                </button>
              </form>

              {/* Billing History Table */}
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                <h3 className="font-display text-xl font-bold text-[#102820]">
                  {t('checkout.billingSection.billingHistory')}
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-xs">
                    <thead>
                      <tr className="border-b bg-[#faf7f1] text-[10px] uppercase text-stone-500">
                        <th className="px-2.5 py-2.5">{t('billing.billNumber')}</th>
                        <th className="px-2.5 py-2.5">{t('common.guest')}</th>
                        <th className="px-2.5 py-2.5">{t('common.booking')}</th>
                        <th className="px-2.5 py-2.5">{t('common.total')}</th>
                        <th className="px-2.5 py-2.5">{t('common.amountPaid')}</th>
                        <th className="px-2.5 py-2.5">{t('common.balanceDue')}</th>
                        <th className="px-2.5 py-2.5">{t('common.status')}</th>
                        <th className="px-2.5 py-2.5 text-right">{t('common.actions')}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {bills.map((bill) => {
                        const totals = calculateBillTotals(bill);
                        const booking = bookings.find((b) => b.id === bill.bookingId);
                        return (
                          <tr key={bill.id}>
                            <td className="px-2.5 py-2.5 font-bold whitespace-nowrap">{bill.invoiceNumber}</td>
                            <td className="px-2.5 py-2.5">{bill.guestName}</td>
                            <td className="px-2.5 py-2.5 whitespace-nowrap">{booking?.bookingCode || bill.bookingId || '—'}</td>
                            <td className="px-2.5 py-2.5 font-bold whitespace-nowrap">{formatINR(totals.grandTotal)}</td>
                            <td className="px-2.5 py-2.5 whitespace-nowrap">{formatINR(bill.amountPaid)}</td>
                            <td className="px-2.5 py-2.5 whitespace-nowrap">{formatINR(totals.balanceDue)}</td>
                            <td className="px-2.5 py-2.5">
                              <PaymentStatusBadge status={totals.derivedStatus} />
                            </td>
                            <td className="px-2.5 py-2.5 text-right">
                              <button
                                type="button"
                                onClick={() => setInvoiceTarget({ bill, booking })}
                                className="whitespace-nowrap rounded-lg border border-stone-300 px-2.5 py-1.5 font-bold"
                              >
                                {t('checkout.overviewPanels.viewBill')}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Restaurant Records with Live Dish Photographs */}
              <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
                <h3 className="font-display text-xl font-bold text-[#102820]">
                  {t('checkout.billingSection.restaurantOrdersTitle')} ({foodOrders.length})
                </h3>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {foodOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="rounded-xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-2.5">
                        <div>
                          <p className="font-bold text-[#102820]">
                            {ord.orderCode} · {ord.customerName}
                          </p>
                          <p className="text-[11px] text-stone-500">
                            {tOrderType(ord.orderType, language)}
                            {ord.roomNumber ? ` · #${ord.roomNumber}` : ''}
                          </p>
                        </div>
                        <div className="text-right">
                          <PaymentStatusBadge status={ord.paymentStatus} />
                          <p className="mt-1 font-bold text-[#102820]">
                            {formatINR(ord.totalAmount)}
                          </p>
                        </div>
                      </div>

                      <ul className="mt-2.5 space-y-1.5">
                        {ord.items.map((it, idx) => {
                          const menuItem = foodMenu.find((m) => m.id === it.menuItemId);
                          const photoUrl = menuItem
                            ? resolveFoodPhotoUrl(menuItem, customPhotoOverrides)
                            : resolveFoodPhotoUrl({ id: it.menuItemId }, customPhotoOverrides);
                          const dishLabel = menuItem ? tDishName(menuItem, language) : it.name;

                          return (
                            <li
                              key={`${it.menuItemId}-${idx}`}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5"
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {photoUrl ? (
                                  <img
                                    src={photoUrl}
                                    alt={dishLabel}
                                    className="h-7 w-7 shrink-0 rounded-md object-cover"
                                  />
                                ) : (
                                  <UtensilsCrossed className="h-4 w-4 shrink-0 text-[#9b763f]" />
                                )}
                                <span className="truncate font-semibold">
                                  {dishLabel} × {it.quantity}
                                </span>
                              </span>
                              <span className="shrink-0 font-bold">
                                {formatINR(it.quantity * it.unitPrice)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                      {!ord.addedToRoomBill && !ord.billId && ord.status !== 'Cancelled' && (
                        <button
                          type="button"
                          onClick={() => {
                            const created = generateRestaurantBill(ord.id);
                            setInvoiceTarget({ bill: created, booking: null });
                            setFeedback({
                              type: 'ok',
                              text: `${created.invoiceNumber}`,
                            });
                          }}
                          className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#102820] px-3 py-1.5 font-bold text-[#e2c283]"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />{' '}
                          {t('checkout.billingSection.createBill')}
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* BILLING HISTORY */}
          {nav === 'billingHistory' && (
            <CheckoutHistorySection
              checkoutHistory={checkoutHistory}
              bills={bills}
              bookings={bookings}
              onViewInvoice={(bill, booking) => setInvoiceTarget({ bill, booking })}
            />
          )}

          {/* NOTIFICATIONS */}
          {nav === 'notifications' && (
            <section className="rounded-2xl border border-[#e6dfd2] bg-white p-5 text-xs shadow-xs sm:p-6">
              <h2 className="font-display text-2xl font-bold text-[#102820]">
                {t('checkout.nav.notifications')} ({checkoutNotifications.length})
              </h2>
              <div className="mt-4 divide-y divide-stone-100">
                {checkoutNotifications.map((n) => (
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
                {checkoutNotifications.length === 0 && (
                  <p className="py-6 text-center text-stone-500">{t('notifications.empty')}</p>
                )}
              </div>
            </section>
          )}

          {/* PROFILE */}
          {nav === 'profile' && (
            <section className="grid max-w-4xl gap-5 rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6 md:grid-cols-[220px_1fr]">
              <div className="text-center">
                <div className="mx-auto h-40 w-40 overflow-hidden rounded-2xl border border-[#d5ad67]/40 bg-[#f4efe4]">
                  {checkoutProfile.photo ? (
                    <img
                      src={checkoutProfile.photo}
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
                        setCheckoutProfile((p: typeof checkoutProfile) => ({
                          ...p,
                          photo: String(reader.result),
                        }));
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
                {checkoutProfile.photo && (
                  <button
                    type="button"
                    onClick={() =>
                      setCheckoutProfile((p: typeof checkoutProfile) => ({ ...p, photo: '' }))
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
                    {t('checkout.profileTitle')}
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
                      ['staffId', 'Staff ID', checkoutProfile.staffId || 'CHK-001'],
                      ['designation', 'Role', checkoutProfile.designation || t('checkout.portalTitle')],
                      ['department', 'Department', checkoutProfile.department || 'Front Office'],
                      ['phone', t('common.phone'), checkoutProfile.phone || user.username],
                      ['dateJoined', t('common.date'), checkoutProfile.dateJoined || '2024-01-01'],
                    ].map(([key, label, value]) => (
                      <label key={key} className="text-[11px] font-semibold text-stone-500">
                        {label}
                        <input
                          value={checkoutProfile[key] ?? value}
                          onChange={(e) =>
                            setCheckoutProfile((p: typeof checkoutProfile) => ({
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
                      [t('common.name'), checkoutProfile.fullName || user.name],
                      ['Staff ID', checkoutProfile.staffId || 'CHK-001'],
                      ['Role', checkoutProfile.designation || t('checkout.portalTitle')],
                      ['Department', checkoutProfile.department || 'Front Office'],
                      ['Login ID', user.username],
                      [t('common.phone'), checkoutProfile.phone || t('common.none')],
                      [t('common.status'), t('common.active')],
                      ['Joined', checkoutProfile.dateJoined || '2024-01-01'],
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
                        `checkout_profile_${user.username}`,
                        JSON.stringify(checkoutProfile)
                      );
                      setProfileEditing(false);
                      setFeedback({ type: 'ok', text: t('common.saved') });
                    }}
                    className="mt-4 rounded-lg bg-[#183a31] px-4 py-2 text-xs font-bold text-white"
                  >
                    {t('checkout.saveChanges')}
                  </button>
                )}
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
