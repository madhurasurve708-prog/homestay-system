import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  Crown,
  Edit3,
  Eye,
  FileSpreadsheet,
  Plus,
  ReceiptIndianRupee,
  Search,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { CreateBillModal, type BillTypeOption } from '../components/CreateBillModal';
import { InvoiceModal } from '../components/InvoiceModal';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { tPaymentStatus } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Bill,
  Booking,
  FoodMenuItem,
  FoodOrder,
  PaymentRecord,
  PaymentStatus,
  PropertySettings,
  Room,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR } from '../utils/dateUtils';

interface AdminBillingMonitoringProps {
  bills: Bill[];
  bookings: Booking[];
  rooms?: Room[];
  foodMenu?: FoodMenuItem[];
  foodOrders: FoodOrder[];
  payments: PaymentRecord[];
  settings: PropertySettings;
  initialBookingId?: string | null;
  onUpsertBill?: (bill: Bill) => void;
}

type ViewBillModalData =
  | { kind: 'room'; bill: Bill; booking?: Booking | null }
  | { kind: 'restaurant'; title: string; subtitle: string; items: { name: string; qty: number; price: number }[]; total: number; paid: number; pending: number; status: PaymentStatus; date: string; method?: string }
  | { kind: 'combined'; bill: Bill; booking?: Booking | null };

export const AdminBillingMonitoringPage: React.FC<AdminBillingMonitoringProps> = ({
  bills,
  bookings,
  rooms = [],
  foodMenu = [],
  foodOrders,
  payments,
  settings,
  onUpsertBill,
}) => {
  const { language, t } = useTranslation();
  const [activeTab, setActiveTab] = useState<'all' | 'room' | 'restaurant' | 'combined'>('room');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [viewModal, setViewModal] = useState<ViewBillModalData | null>(null);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [createInitialType, setCreateInitialType] = useState<BillTypeOption>('restaurant');
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [invoiceTarget, setInvoiceTarget] = useState<{ bill: Bill; booking?: Booking | null } | null>(
    null
  );

  const allBillRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills
      .map((bill) => {
        const totals = calculateBillTotals(bill);
        const booking = bookings.find((bk) => bk.id === bill.bookingId) ?? null;
        return { bill, totals, booking };
      })
      .filter(({ bill, totals }) => {
        if (statusFilter !== 'All' && totals.derivedStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          bill.guestName.toLowerCase().includes(q) ||
          bill.roomNumber.toLowerCase().includes(q) ||
          bill.invoiceNumber.toLowerCase().includes(q)
        );
      });
  }, [bills, bookings, search, statusFilter]);

  const roomBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills
      .filter((b) => b.billType === 'room' || (b.billType !== 'restaurant' && b.nights > 0))
      .map((bill) => {
        const totals = calculateBillTotals(bill);
        const booking = bookings.find((bk) => bk.id === bill.bookingId) ?? null;
        return { bill, totals, booking };
      })
      .filter(({ bill, totals }) => {
        if (statusFilter !== 'All' && totals.derivedStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          bill.guestName.toLowerCase().includes(q) ||
          bill.roomNumber.toLowerCase().includes(q) ||
          bill.invoiceNumber.toLowerCase().includes(q)
        );
      });
  }, [bills, bookings, search, statusFilter]);

  const standaloneFoodBills = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills
      .filter((b) => b.billType === 'restaurant')
      .map((bill) => {
        const totals = calculateBillTotals(bill);
        const booking = bookings.find((bk) => bk.id === bill.bookingId) ?? null;
        return { bill, totals, booking };
      })
      .filter(({ bill, totals }) => {
        if (statusFilter !== 'All' && totals.derivedStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          bill.guestName.toLowerCase().includes(q) ||
          bill.invoiceNumber.toLowerCase().includes(q)
        );
      });
  }, [bills, bookings, search, statusFilter]);

  const restaurantRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foodOrders
      .filter((o) => o.status !== 'Cancelled')
      .map((ord) => {
        const paidAmt = ord.paymentStatus === 'Paid' ? ord.totalAmount : 0;
        const pendingAmt = Math.max(0, ord.totalAmount - paidAmt);
        return { order: ord, paidAmt, pendingAmt };
      })
      .filter(({ order }) => {
        if (statusFilter !== 'All' && order.paymentStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          order.customerName.toLowerCase().includes(q) ||
          order.orderCode.toLowerCase().includes(q)
        );
      });
  }, [foodOrders, search, statusFilter]);

  const combinedRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return bills
      .filter((b) => b.billType === 'combined' || (!b.billType && Boolean(b.bookingId)))
      .map((bill) => {
        const totals = calculateBillTotals(bill);
        const booking = bookings.find((bk) => bk.id === bill.bookingId) ?? null;
        return { bill, totals, booking };
      })
      .filter(({ bill, totals }) => {
        if (statusFilter !== 'All' && totals.derivedStatus !== statusFilter) return false;
        if (!q) return true;
        return (
          bill.guestName.toLowerCase().includes(q) ||
          bill.invoiceNumber.toLowerCase().includes(q) ||
          bill.roomNumber.toLowerCase().includes(q)
        );
      });
  }, [bills, bookings, search, statusFilter]);

  const openCreateWorkflow = (defaultType: BillTypeOption) => {
    setEditingBill(null);
    setCreateInitialType(defaultType);
    setCreateModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5ad67]/40 bg-[#102820] px-6 py-5 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e2c283]">
            {t('admin.groups.finance')}
          </p>
          <h2 className="mt-1 font-display text-3xl">{t('admin.nav.billing')}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {onUpsertBill && (
            <button
              type="button"
              onClick={() =>
                openCreateWorkflow(
                  activeTab === 'room'
                    ? 'room'
                    : activeTab === 'combined'
                      ? 'combined'
                      : 'restaurant'
                )
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#b58b4c] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#a47b3f] cursor-pointer"
            >
              <Plus className="h-4 w-4" /> {t('checkout.billingSection.createBill')}
            </button>
          )}
        </div>
      </div>

      {/* Tabs + Search/Status Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'all' as const, label: `${t('common.all')} (${allBillRows.length})`, icon: FileSpreadsheet },
            {
              id: 'room' as const,
              label: `${t('checkout.billingSection.roomBill')} (${roomBills.length})`,
              icon: BedDouble,
            },
            {
              id: 'restaurant' as const,
              label: `${t('checkout.billingSection.restaurantBill')} (${standaloneFoodBills.length + restaurantRows.length})`,
              icon: UtensilsCrossed,
            },
            {
              id: 'combined' as const,
              label: `${t('checkout.billingSection.combinedBill')} (${combinedRows.length})`,
              icon: ReceiptIndianRupee,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-[#102820] text-[#e2c283]'
                    : 'border border-stone-200 bg-[#fbfaf7] text-stone-700 hover:bg-stone-100'
                }`}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guest, ID, room…"
              className="h-9 w-52 rounded-xl border border-stone-200 bg-[#fbfaf7] pl-8 pr-3 text-xs outline-none focus:border-[#b58b4c]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatus)}
            aria-label="Filter bills by payment status"
            className="h-9 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
          >
            <option value="All">{t('common.all')}</option>
            <option value="Paid">{tPaymentStatus('Paid', language)}</option>
            <option value="Partially Paid">{tPaymentStatus('Partially Paid', language)}</option>
            <option value="Pending">{tPaymentStatus('Pending', language)}</option>
            <option value="Refunded">{tPaymentStatus('Refunded', language)}</option>
          </select>
        </div>
      </div>

      {/* TAB 0: ALL BILLS */}
      {activeTab === 'all' && (
        <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                  <th className="p-3">Invoice #</th>
                  <th className="p-3">Type</th>
                  <th className="p-3">Bill Status</th>
                  <th className="p-3">Guest Name</th>
                  <th className="p-3">Room / Ref</th>
                  <th className="p-3 text-right">Room</th>
                  <th className="p-3 text-right">Food</th>
                  <th className="p-3 text-right">Grand Total</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {allBillRows.map(({ bill, totals, booking }) => (
                  <tr key={bill.id} className="hover:bg-[#fbfaf7]">
                    <td className="p-3 font-mono font-bold text-[#102820]">{bill.invoiceNumber}</td>
                    <td className="p-3 capitalize font-semibold text-stone-700">
                      {bill.billType === 'restaurant'
                        ? 'Food Bill'
                        : bill.billType === 'room'
                          ? 'Room Bill'
                          : 'Combined'}
                    </td>
                    <td className="p-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                          bill.billStatus === 'Draft'
                            ? 'bg-amber-100 text-amber-900'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {bill.billStatus || 'Generated'}
                      </span>
                    </td>
                    <td className="p-3 font-bold text-[#102820]">{bill.guestName}</td>
                    <td className="p-3 text-stone-600">
                      {bill.roomNumber === 'RESTAURANT' ? 'Restaurant' : `#${bill.roomNumber}`}
                    </td>
                    <td className="p-3 text-right">{formatINR(totals.roomTotal)}</td>
                    <td className="p-3 text-right">{formatINR(totals.foodTotal)}</td>
                    <td className="p-3 text-right font-bold text-[#102820]">
                      {formatINR(totals.grandTotal)}
                    </td>
                    <td className="p-3">
                      <PaymentStatusBadge status={totals.derivedStatus} />
                    </td>
                    <td className="p-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        {onUpsertBill && bill.billStatus === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingBill(bill);
                              setCreateModalOpen(true);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setInvoiceTarget({ bill, booking })}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283] cursor-pointer"
                        >
                          <Eye className="h-3.5 w-3.5" /> View / Print
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {allBillRows.length === 0 && (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-xs text-stone-500">
                      No bills created yet. Click &ldquo;Create New Bill&rdquo; to generate a Room, Food, or Combined bill.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 1: ROOM BILLS */}
      {activeTab === 'room' && (
        <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                  <th className="p-3">Guest Name</th>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3">Room #</th>
                  <th className="p-3 text-right">Room Charges</th>
                  <th className="p-3 text-center">Nights</th>
                  <th className="p-3 text-right">Additional Charges</th>
                  <th className="p-3 text-right">Amount Paid</th>
                  <th className="p-3 text-right">Pending Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">View Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {roomBills.map(({ bill, totals, booking }) => (
                  <tr key={bill.id} className="hover:bg-[#fbfaf7]">
                    <td className="p-3 font-bold text-[#102820]">{bill.guestName}</td>
                    <td className="p-3 font-mono font-semibold text-stone-700">
                      {booking?.bookingCode || 'Walk-in'}
                    </td>
                    <td className="p-3 font-bold text-[#183a31]">#{bill.roomNumber}</td>
                    <td className="p-3 text-right font-semibold">{formatINR(totals.roomTotal)}</td>
                    <td className="p-3 text-center">{bill.nights}</td>
                    <td className="p-3 text-right">{formatINR(totals.serviceTotal)}</td>
                    <td className="p-3 text-right font-semibold text-emerald-800">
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
                        onClick={() => setViewModal({ kind: 'room', bill, booking })}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Bill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: RESTAURANT / FOOD BILLS */}
      {activeTab === 'restaurant' && (
        <div className="space-y-4">
          {standaloneFoodBills.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
              <div className="border-b border-stone-100 bg-[#faf7f0] px-4 py-3 text-xs font-bold text-[#102820]">
                Generated &amp; Draft Food Bills ({standaloneFoodBills.length})
              </div>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <th className="p-3">Invoice #</th>
                      <th className="p-3">Guest Name</th>
                      <th className="p-3">Room / Ref</th>
                      <th className="p-3">Items</th>
                      <th className="p-3 text-right">Total</th>
                      <th className="p-3">Bill Status</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {standaloneFoodBills.map(({ bill, totals, booking }) => (
                      <tr key={bill.id} className="hover:bg-[#fbfaf7]">
                        <td className="p-3 font-mono font-bold text-[#102820]">{bill.invoiceNumber}</td>
                        <td className="p-3 font-bold text-[#102820]">{bill.guestName}</td>
                        <td className="p-3 text-stone-600">
                          {bill.roomNumber === 'RESTAURANT' ? 'Walk-in / Counter' : `#${bill.roomNumber}`}
                        </td>
                        <td className="p-3 text-stone-700">
                          {bill.items.map((i) => `${i.description} ×${i.quantity}`).join(', ')}
                        </td>
                        <td className="p-3 text-right font-bold">{formatINR(totals.grandTotal)}</td>
                        <td className="p-3">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                              bill.billStatus === 'Draft'
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-emerald-100 text-emerald-900'
                            }`}
                          >
                            {bill.billStatus || 'Generated'}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <div className="inline-flex items-center gap-1.5">
                            {onUpsertBill && bill.billStatus === 'Draft' && (
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingBill(bill);
                                  setCreateModalOpen(true);
                                }}
                                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-stone-700 cursor-pointer"
                              >
                                <Edit3 className="h-3 w-3" /> Edit
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setInvoiceTarget({ bill, booking })}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283] cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5" /> View / Print
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                    <th className="p-3">Guest Name</th>
                    <th className="p-3">Order ID</th>
                    <th className="p-3">Food Items</th>
                    <th className="p-3 text-center">Quantities</th>
                    <th className="p-3 text-right">Total Food Amount</th>
                    <th className="p-3 text-right">Amount Paid</th>
                    <th className="p-3 text-right">Pending Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">View Bill</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                {restaurantRows.map(({ order, paidAmt, pendingAmt }) => {
                  const qtySum = order.items.reduce((s, i) => s + i.quantity, 0);
                  return (
                    <tr key={order.id} className="hover:bg-[#fbfaf7]">
                      <td className="p-3 font-bold text-[#102820]">{order.customerName}</td>
                      <td className="p-3 font-mono font-bold text-[#183a31]">{order.orderCode}</td>
                      <td className="p-3 text-stone-700">
                        {order.items.map((i) => i.name).join(', ')}
                      </td>
                      <td className="p-3 text-center font-bold">{qtySum}</td>
                      <td className="p-3 text-right font-bold">{formatINR(order.totalAmount)}</td>
                      <td className="p-3 text-right font-semibold text-emerald-800">
                        {formatINR(paidAmt)}
                      </td>
                      <td className="p-3 text-right font-bold text-rose-700">
                        {formatINR(pendingAmt)}
                      </td>
                      <td className="p-3">
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setViewModal({
                              kind: 'restaurant',
                              title: `Restaurant Order ${order.orderCode}`,
                              subtitle: `${order.customerName} · ${order.orderType} (${order.meal})`,
                              items: order.items.map((it) => ({
                                name: it.name,
                                qty: it.quantity,
                                price: it.unitPrice,
                              })),
                              total: order.totalAmount,
                              paid: paidAmt,
                              pending: pendingAmt,
                              status: order.paymentStatus,
                              date: order.createdAt.slice(0, 10),
                              method: order.paymentMethod,
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283]"
                        >
                          <Eye className="h-3.5 w-3.5" /> View Bill
                        </button>
                      </td>
                    </tr>
                  );
                })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMBINED BILLS */}
      {activeTab === 'combined' && (
        <div className="overflow-hidden rounded-2xl border border-[#e6dfd2] bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                  <th className="p-3">Guest Name</th>
                  <th className="p-3">Booking ID</th>
                  <th className="p-3 text-right">Room</th>
                  <th className="p-3 text-right">Restaurant</th>
                  <th className="p-3 text-right">Services</th>
                  <th className="p-3 text-right">Discounts</th>
                  <th className="p-3 text-right">Taxes</th>
                  <th className="p-3 text-right">Advance Paid</th>
                  <th className="p-3 text-right">Total</th>
                  <th className="p-3 text-right">Outstanding</th>
                  <th className="p-3 text-right">View Bill</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {combinedRows.map(({ bill, totals, booking }) => (
                  <tr key={bill.id} className="hover:bg-[#fbfaf7]">
                    <td className="p-3 font-bold text-[#102820]">{bill.guestName}</td>
                    <td className="p-3 font-mono font-semibold text-stone-700">
                      {booking?.bookingCode || bill.invoiceNumber}
                    </td>
                    <td className="p-3 text-right">{formatINR(totals.roomTotal)}</td>
                    <td className="p-3 text-right">{formatINR(totals.foodTotal)}</td>
                    <td className="p-3 text-right">{formatINR(totals.serviceTotal)}</td>
                    <td className="p-3 text-right text-emerald-800">
                      {formatINR(totals.discount)}
                    </td>
                    <td className="p-3 text-right">{formatINR(totals.taxAmount)}</td>
                    <td className="p-3 text-right text-emerald-800">
                      {formatINR(bill.advancePaid ?? bill.amountPaid)}
                    </td>
                    <td className="p-3 text-right font-bold text-[#102820]">
                      {formatINR(totals.grandTotal)}
                    </td>
                    <td className="p-3 text-right font-black text-rose-700">
                      {formatINR(totals.balanceDue)}
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setViewModal({ kind: 'combined', bill, booking })}
                        className="inline-flex items-center gap-1 rounded-lg bg-[#102820] px-2.5 py-1.5 text-[11px] font-bold text-[#e2c283]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Bill
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* READ-ONLY INVOICE-STYLE VIEW MODAL (STRICTLY NO PRINT BUTTONS OR PAYMENT ACTIONS) */}
      {viewModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#091813]/75 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#d5c39c] bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#102820] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Crown className="h-5 w-5 text-[#d8b775]" />
                <div>
                  <h3 className="font-display text-lg font-bold">
                    Sun Shine Home Stay —{' '}
                    {viewModal.kind === 'room'
                      ? 'Room Bill View'
                      : viewModal.kind === 'restaurant'
                        ? 'Restaurant Bill View'
                        : 'Combined Folio View'}
                  </h3>
                  <p className="text-[11px] text-[#e2c283]">{settings.address}, Malvan</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewModal(null)}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
                aria-label="Close bill view"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {viewModal.kind === 'restaurant' ? (
              <div className="space-y-5 p-6 text-xs">
                <div className="flex flex-wrap justify-between gap-2 border-b border-stone-200 pb-4">
                  <div>
                    <p className="font-display text-xl font-bold text-[#102820]">
                      {viewModal.title}
                    </p>
                    <p className="text-stone-600">{viewModal.subtitle}</p>
                    <p className="text-stone-500">Date: {formatFullDate(viewModal.date)}</p>
                  </div>
                  <PaymentStatusBadge status={viewModal.status} />
                </div>

                <table className="w-full text-left">
                  <thead className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                    <tr>
                      <th className="p-2.5">Dish</th>
                      <th className="p-2.5 text-center">Qty</th>
                      <th className="p-2.5 text-right">Rate</th>
                      <th className="p-2.5 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {viewModal.items.map((it, idx) => (
                      <tr key={idx}>
                        <td className="p-2.5 font-semibold">{it.name}</td>
                        <td className="p-2.5 text-center">{it.qty}</td>
                        <td className="p-2.5 text-right">{formatINR(it.price)}</td>
                        <td className="p-2.5 text-right font-bold">
                          {formatINR(it.qty * it.price)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="space-y-1.5 rounded-2xl bg-[#fbfaf7] p-4">
                  <div className="flex justify-between font-bold text-[#102820]">
                    <span>Total Food Amount (incl. GST)</span>
                    <span>{formatINR(viewModal.total)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-800">
                    <span>Amount Paid ({viewModal.method || 'Counter'})</span>
                    <strong>{formatINR(viewModal.paid)}</strong>
                  </div>
                  <div className="flex justify-between font-bold text-rose-700">
                    <span>Pending Amount</span>
                    <span>{formatINR(viewModal.pending)}</span>
                  </div>
                </div>
              </div>
            ) : (
              (() => {
                const { bill, booking } = viewModal;
                const totals = calculateBillTotals(bill);
                const billPayments = payments.filter(
                  (p) => p.billId === bill.id && p.status !== 'Refunded'
                );
                const showRoom = viewModal.kind === 'room' || viewModal.kind === 'combined';
                const showFoodAndServices = viewModal.kind === 'combined';
                return (
                  <div className="space-y-5 p-6 text-xs">
                    <div className="flex flex-wrap justify-between gap-2 border-b border-stone-200 pb-4">
                      <div>
                        <p className="font-mono text-base font-black text-[#102820]">
                          {bill.invoiceNumber}
                        </p>
                        <p className="mt-1 font-bold text-[#102820]">{bill.guestName}</p>
                        <p className="text-stone-500">
                          Room #{bill.roomNumber} · Booking {booking?.bookingCode || 'N/A'} ·{' '}
                          {formatFullDate(bill.billDate)}
                        </p>
                      </div>
                      <PaymentStatusBadge status={totals.derivedStatus} />
                    </div>

                    <table className="w-full text-left">
                      <thead className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                        <tr>
                          <th className="p-2.5">Particulars</th>
                          <th className="p-2.5 text-center">Qty / Nights</th>
                          <th className="p-2.5 text-right">Rate</th>
                          <th className="p-2.5 text-right">Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-stone-100">
                        {showRoom && totals.roomTotal > 0 && (
                          <tr>
                            <td className="p-2.5 font-semibold">
                              Room Charges (Room #{bill.roomNumber})
                            </td>
                            <td className="p-2.5 text-center">{bill.nights}</td>
                            <td className="p-2.5 text-right">
                              {formatINR(bill.roomRatePerNight)}
                            </td>
                            <td className="p-2.5 text-right font-bold">
                              {formatINR(totals.roomTotal)}
                            </td>
                          </tr>
                        )}
                        {bill.items
                          .filter((it) => (showFoodAndServices ? true : it.type === 'service'))
                          .map((it) => (
                            <tr key={it.id}>
                              <td className="p-2.5">
                                {it.description}{' '}
                                <span className="text-[10px] uppercase text-stone-400">
                                  ({it.type})
                                </span>
                              </td>
                              <td className="p-2.5 text-center">{it.quantity}</td>
                              <td className="p-2.5 text-right">{formatINR(it.unitPrice)}</td>
                              <td className="p-2.5 text-right font-bold">
                                {formatINR(it.quantity * it.unitPrice)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>

                    <div className="space-y-1.5 rounded-2xl bg-[#fbfaf7] p-4">
                      <div className="flex justify-between">
                        <span>Room Subtotal</span>
                        <strong>{formatINR(totals.roomTotal)}</strong>
                      </div>
                      {showFoodAndServices && (
                        <div className="flex justify-between">
                          <span>Restaurant Subtotal</span>
                          <strong>{formatINR(totals.foodTotal)}</strong>
                        </div>
                      )}
                      <div className="flex justify-between">
                        <span>Additional Services</span>
                        <strong>{formatINR(totals.serviceTotal)}</strong>
                      </div>
                      <div className="flex justify-between text-emerald-800">
                        <span>Discounts</span>
                        <strong>− {formatINR(totals.discount)}</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Taxes ({bill.taxPercent}%)</span>
                        <strong>{formatINR(totals.taxAmount)}</strong>
                      </div>
                      <div className="flex justify-between border-t border-stone-200 pt-2 text-sm font-black text-[#102820]">
                        <span>Total Folio Amount</span>
                        <span>{formatINR(totals.grandTotal)}</span>
                      </div>
                      <div className="flex justify-between text-emerald-800">
                        <span>Amount Paid ({billPayments.length} receipts)</span>
                        <strong>{formatINR(bill.amountPaid)}</strong>
                      </div>
                      <div className="flex justify-between font-black text-rose-700">
                        <span>Outstanding Balance</span>
                        <span>{formatINR(totals.balanceDue)}</span>
                      </div>
                    </div>
                  </div>
                );
              })()
            )}
          </div>
        </div>
      )}

      {onUpsertBill && (
        <CreateBillModal
          isOpen={createModalOpen}
          onClose={() => {
            setCreateModalOpen(false);
            setEditingBill(null);
          }}
          bookings={bookings}
          rooms={rooms}
          foodMenu={foodMenu}
          foodOrders={foodOrders}
          settings={settings}
          initialBillType={createInitialType}
          editingBill={editingBill}
          onSaveBill={(bill, openInvoice) => {
            onUpsertBill(bill);
            if (openInvoice) {
              const bk = bookings.find((b) => b.id === bill.bookingId) ?? null;
              setInvoiceTarget({ bill, booking: bk });
            }
          }}
        />
      )}

      <InvoiceModal
        bill={invoiceTarget?.bill ?? null}
        booking={invoiceTarget?.booking ?? null}
        payments={payments}
        settings={settings}
        onClose={() => setInvoiceTarget(null)}
      />
    </div>
  );
};

