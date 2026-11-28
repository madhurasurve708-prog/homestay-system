import React, { useMemo, useState } from 'react';
import {
  FileText,
  ReceiptIndianRupee,
  RotateCcw,
  Settings,
  ShieldCheck,
  Wallet,
} from 'lucide-react';
import { InvoiceModal } from '../components/InvoiceModal';
import { PaymentStatusBadge } from '../components/StatusBadge';
import type {
  AuditLogItem,
  Bill,
  Booking,
  CheckoutRecord,
  PaymentRecord,
  PropertySettings,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR, getTodayISO } from '../utils/dateUtils';
import { CheckoutHistorySection } from './CheckoutHistorySection';

interface AdminCheckoutOversightProps {
  checkoutHistory: CheckoutRecord[];
  bills: Bill[];
  bookings: Booking[];
  payments: PaymentRecord[];
  auditLogs: AuditLogItem[];
  settings: PropertySettings;
  onRefundPayment: (paymentId: string) => void;
  onOpenTaxSettings: () => void;
}

export const AdminCheckoutOversight: React.FC<AdminCheckoutOversightProps> = ({
  checkoutHistory,
  bills,
  bookings,
  payments,
  auditLogs,
  settings,
  onRefundPayment,
  onOpenTaxSettings,
}) => {
  const today = getTodayISO();
  const [invoiceTarget, setInvoiceTarget] = useState<{
    bill: Bill;
    booking?: Booking | null;
  } | null>(null);

  const metrics = useMemo(() => {
    const dailyCollection = payments
      .filter((p) => p.status !== 'Refunded' && p.createdAt.slice(0, 10) === today)
      .reduce((sum, p) => sum + p.amount, 0);
    const totalPendingBalance = bills.reduce(
      (sum, b) => sum + calculateBillTotals(b).balanceDue,
      0
    );
    const totalCheckouts = checkoutHistory.length;
    const paidInvoices = bills.filter(
      (b) => calculateBillTotals(b).derivedStatus === 'Paid'
    ).length;
    return { dailyCollection, totalPendingBalance, totalCheckouts, paidInvoices };
  }, [checkoutHistory, bills, payments, today]);

  const checkoutAuditLogs = useMemo(
    () =>
      auditLogs.filter(
        (log) =>
          log.actorRole === 'checkout' ||
          log.entityType === 'checkout' ||
          log.entityType === 'payment' ||
          log.entityType === 'bill'
      ),
    [auditLogs]
  );

  return (
    <div className="space-y-6">
      {/* Top KPI Cards & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b763f]">
            Admin Checkout &amp; Folio Control
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#102820]">
            Checkout Oversight, Invoices &amp; Refunds
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenTaxSettings}
          className="inline-flex items-center gap-2 rounded-xl bg-[#102820] px-4 py-2.5 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]"
        >
          <Settings className="h-4 w-4" />
          Configure Tax ({settings.defaultTaxPercent}% Stay / {settings.restaurantTaxPercent ?? 5}% Food)
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <ShieldCheck className="h-4 w-4 text-emerald-700" /> Completed Checkouts
          </p>
          <p className="mt-2 text-3xl font-black text-[#102820]">{metrics.totalCheckouts}</p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <Wallet className="h-4 w-4 text-[#9b763f]" /> Daily Collection Today
          </p>
          <p className="mt-2 text-3xl font-black text-[#8a652e]">
            {formatINR(metrics.dailyCollection)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <ReceiptIndianRupee className="h-4 w-4 text-rose-700" /> Total Pending Balances
          </p>
          <p className="mt-2 text-3xl font-black text-rose-700">
            {formatINR(metrics.totalPendingBalance)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs">
          <p className="flex items-center gap-2 text-xs font-bold uppercase text-stone-500">
            <FileText className="h-4 w-4 text-sky-700" /> Settled Invoices
          </p>
          <p className="mt-2 text-3xl font-black text-[#102820]">
            {metrics.paidInvoices} / {bills.length}
          </p>
        </div>
      </div>

      {/* Full Checkout History Table */}
      <CheckoutHistorySection
        checkoutHistory={checkoutHistory}
        bills={bills}
        bookings={bookings}
        onViewInvoice={(bill, booking) => setInvoiceTarget({ bill, booking })}
      />

      {/* All Guest Invoices Register */}
      <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <h3 className="font-display text-2xl font-bold text-[#102820]">
          All Invoices &amp; Balances ({bills.length})
        </h3>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                <th className="p-3">Invoice #</th>
                <th className="p-3">Guest &amp; Room</th>
                <th className="p-3">Bill Date</th>
                <th className="p-3 text-right">Grand Total</th>
                <th className="p-3 text-right">Paid</th>
                <th className="p-3 text-right">Balance Due</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {bills.map((bill) => {
                const totals = calculateBillTotals(bill);
                const booking = bookings.find((b) => b.id === bill.bookingId) ?? null;
                return (
                  <tr key={bill.id} className="hover:bg-[#fbfaf7]">
                    <td className="p-3 font-mono font-bold text-[#102820]">{bill.invoiceNumber}</td>
                    <td className="p-3">
                      <span className="font-bold text-[#102820]">{bill.guestName}</span> ·{' '}
                      <span className="text-stone-500">#{bill.roomNumber}</span>
                    </td>
                    <td className="p-3 text-stone-600">{formatFullDate(bill.billDate)}</td>
                    <td className="p-3 text-right font-bold">{formatINR(totals.grandTotal)}</td>
                    <td className="p-3 text-right font-semibold text-emerald-800">
                      {formatINR(bill.amountPaid)}
                    </td>
                    <td
                      className={`p-3 text-right font-bold ${
                        totals.balanceDue > 0 ? 'text-rose-700' : 'text-stone-400'
                      }`}
                    >
                      {formatINR(totals.balanceDue)}
                    </td>
                    <td className="p-3">
                      <PaymentStatusBadge status={totals.derivedStatus} />
                    </td>
                    <td className="p-3 text-right">
                      <button
                        type="button"
                        onClick={() => setInvoiceTarget({ bill, booking })}
                        className="rounded-lg border border-[#b58b4c] bg-[#fbf8f1] px-2.5 py-1 text-[11px] font-bold text-[#8a652e]"
                      >
                        View / Print
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Payment Ledger with Refund Control + Checkout Staff Audit Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl font-bold text-[#102820]">
            Payment History &amp; Refunds
          </h3>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                  <th className="p-2.5">Code</th>
                  <th className="p-2.5">Method</th>
                  <th className="p-2.5 text-right">Amount</th>
                  <th className="p-2.5">Status</th>
                  <th className="p-2.5 text-right">Admin Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="p-2.5">
                      <p className="font-bold">{p.paymentCode}</p>
                      <p className="font-mono text-[10px] text-stone-500">
                        {p.transactionRef || 'Counter'}
                      </p>
                    </td>
                    <td className="p-2.5">{p.method}</td>
                    <td className="p-2.5 text-right font-bold text-emerald-800">
                      {formatINR(p.amount)}
                    </td>
                    <td className="p-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          p.status === 'Refunded'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-900'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-right">
                      {p.status !== 'Refunded' ? (
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Mark payment ${p.paymentCode} (${formatINR(p.amount)}) as Refunded?`
                              )
                            ) {
                              onRefundPayment(p.id);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[10px] font-bold text-rose-800 hover:bg-rose-100"
                        >
                          <RotateCcw className="h-3 w-3" /> Refund
                        </button>
                      ) : (
                        <span className="text-[10px] text-stone-400">Refunded</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
          <h3 className="font-display text-2xl font-bold text-[#102820]">
            Checkout Staff &amp; Billing Audit Activity
          </h3>
          <div className="mt-4 max-h-96 space-y-2.5 overflow-y-auto pr-1 text-xs">
            {checkoutAuditLogs.map((log) => (
              <div key={log.id} className="rounded-xl border border-stone-200 bg-[#fbfaf7] p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#102820]">
                    {log.action} ({log.actorUsername})
                  </span>
                  <span className="text-[10px] text-stone-400">
                    {new Date(log.createdAt).toLocaleString('en-IN')}
                  </span>
                </div>
                <p className="mt-1 text-stone-600">{log.details}</p>
              </div>
            ))}
            {checkoutAuditLogs.length === 0 && (
              <p className="text-stone-500">No checkout or billing audit logs recorded yet.</p>
            )}
          </div>
        </section>
      </div>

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

