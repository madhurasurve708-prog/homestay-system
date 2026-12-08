import React, { useMemo, useState } from 'react';
import { Calendar, Eye, Search } from 'lucide-react';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { tPaymentStatus } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { Bill, Booking, CheckoutRecord, PaymentStatus } from '../types/hms';
import { formatFullDate, formatINR } from '../utils/dateUtils';

interface CheckoutHistorySectionProps {
  checkoutHistory: CheckoutRecord[];
  bills: Bill[];
  bookings: Booking[];
  onViewInvoice: (bill: Bill, booking?: Booking | null) => void;
}

export const CheckoutHistorySection: React.FC<CheckoutHistorySectionProps> = ({
  checkoutHistory,
  bills,
  bookings,
  onViewInvoice,
}) => {
  const { language, t } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | PaymentStatus>('All');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const filteredRecords = useMemo(() => {
    const q = search.trim().toLowerCase();
    return checkoutHistory.filter((rec) => {
      if (statusFilter !== 'All' && rec.paymentStatus !== statusFilter) return false;
      if (fromDate && rec.checkoutDate < fromDate) return false;
      if (toDate && rec.checkoutDate > toDate) return false;
      if (!q) return true;
      return (
        rec.guestName.toLowerCase().includes(q) ||
        rec.roomNumber.toLowerCase().includes(q) ||
        rec.bookingCode.toLowerCase().includes(q) ||
        rec.invoiceNumber.toLowerCase().includes(q) ||
        rec.guestPhone.includes(q)
      );
    });
  }, [checkoutHistory, search, statusFilter, fromDate, toDate]);

  return (
    <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9b763f]">
            {t('checkout.billingSection.billingHistory')}
          </p>
          <h3 className="mt-1 font-display text-2xl font-bold text-[#102820]">
            {t('admin.overview.recentCheckOuts')} ({filteredRecords.length})
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('common.search')}
              className="h-9 w-56 rounded-xl border border-stone-200 bg-[#fbfaf7] pl-8 pr-3 text-xs outline-none focus:border-[#b58b4c]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | PaymentStatus)}
            aria-label="Filter checkout history by payment status"
            className="h-9 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
          >
            <option value="All">{t('common.all')}</option>
            <option value="Paid">{tPaymentStatus('Paid', language)}</option>
            <option value="Partially Paid">{tPaymentStatus('Partially Paid', language)}</option>
            <option value="Pending">{tPaymentStatus('Pending', language)}</option>
          </select>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#fbfaf7] px-2.5 py-1 text-[11px] text-stone-600">
            <Calendar className="h-3.5 w-3.5 text-[#9b763f]" />
            <span>From</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="bg-transparent text-xs font-medium outline-none"
            />
          </label>

          <label className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-[#fbfaf7] px-2.5 py-1 text-[11px] text-stone-600">
            <span>To</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="bg-transparent text-xs font-medium outline-none"
            />
          </label>

          {(search || statusFilter !== 'All' || fromDate || toDate) && (
            <button
              type="button"
              onClick={() => {
                setSearch('');
                setStatusFilter('All');
                setFromDate('');
                setToDate('');
              }}
              className="rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-semibold text-stone-600 hover:bg-stone-50"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      <div className="mt-5 overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase tracking-wider text-stone-500">
              <th className="p-3">{t('common.guest')}</th>
              <th className="p-3">{t('common.room')}</th>
              <th className="p-3">ID</th>
              <th className="p-3">{t('common.date')}</th>
              <th className="p-3">{t('billing.billNumber')}</th>
              <th className="p-3 text-right">{t('common.total')}</th>
              <th className="p-3 text-right">{t('common.amountPaid')}</th>
              <th className="p-3 text-right">{t('common.balanceDue')}</th>
              <th className="p-3">{t('common.status')}</th>
              <th className="p-3 text-right">{t('common.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {filteredRecords.map((rec) => {
              const bill = bills.find((b) => b.id === rec.billId);
              const booking = bookings.find((bk) => bk.id === rec.bookingId) ?? null;
              return (
                <tr key={rec.id} className="hover:bg-[#fbfaf7]">
                  <td className="p-3">
                    <p className="font-bold text-[#102820]">{rec.guestName}</p>
                    <p className="text-[11px] text-stone-500">{rec.guestPhone}</p>
                  </td>
                  <td className="p-3 font-semibold text-[#183a31]">
                    #{rec.roomNumber} · {rec.roomCategory}
                  </td>
                  <td className="p-3 font-mono font-semibold text-stone-700">{rec.bookingCode}</td>
                  <td className="p-3 text-stone-600">{formatFullDate(rec.checkoutDate)}</td>
                  <td className="p-3 font-mono text-stone-700">{rec.invoiceNumber}</td>
                  <td className="p-3 text-right font-bold text-[#102820]">
                    {formatINR(rec.totalBill)}
                  </td>
                  <td className="p-3 text-right font-semibold text-emerald-800">
                    {formatINR(rec.amountPaid)}
                  </td>
                  <td
                    className={`p-3 text-right font-bold ${
                      rec.outstandingBalance > 0 ? 'text-rose-700' : 'text-stone-400'
                    }`}
                  >
                    {formatINR(rec.outstandingBalance)}
                  </td>
                  <td className="p-3">
                    <PaymentStatusBadge status={rec.paymentStatus} />
                  </td>
                  <td className="p-3 text-right">
                    {bill ? (
                      <button
                        type="button"
                        onClick={() => onViewInvoice(bill, booking)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[#b58b4c] bg-[#fbf8f1] px-2.5 py-1.5 text-[11px] font-bold text-[#8a652e] hover:bg-[#f2e8d7]"
                      >
                        <Eye className="h-3.5 w-3.5" /> View Bill
                      </button>
                    ) : (
                      <span className="text-stone-400">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
            {filteredRecords.length === 0 && (
              <tr>
                <td colSpan={10} className="p-8 text-center text-stone-500">
                  No checkout records match the current search or date filters.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
};

