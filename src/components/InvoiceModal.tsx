import React from 'react';
import { Crown, Printer, X } from 'lucide-react';
import type { Bill, Booking, PaymentRecord, PropertySettings } from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR } from '../utils/dateUtils';
import { PaymentStatusBadge } from './StatusBadge';

interface InvoiceModalProps {
  bill: Bill | null;
  settings: PropertySettings;
  booking?: Booking | null;
  payments?: PaymentRecord[];
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  bill,
  settings,
  booking,
  payments = [],
  onClose,
}) => {
  if (!bill) return null;

  const totals = calculateBillTotals(bill);
  const foodItems = bill.items.filter((i) => i.type === 'food');
  const serviceItems = bill.items.filter((i) => i.type === 'service');
  const billPayments = payments.filter((p) => p.billId === bill.id && p.status !== 'Refunded');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091813]/75 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice ${bill.invoiceNumber}`}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl border border-[#d5c39c] bg-white shadow-2xl">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-stone-200 bg-[#102820] px-6 py-4 text-white print:hidden">
          <div>
            <h3 className="font-display text-lg font-bold">Guest Folio Invoice View</h3>
            <p className="text-xs text-[#e2c283]">{bill.invoiceNumber}</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#e2c283]/40 bg-[#183a31] px-3.5 py-2 text-xs font-bold text-[#e2c283] transition hover:bg-[#235245] cursor-pointer"
            >
              <Printer className="h-4 w-4" /> Print / Download
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-white/80 transition hover:bg-white/10 cursor-pointer"
              aria-label="Close invoice"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="space-y-6 p-7 sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#102820] pb-6">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[#c79a55] bg-[#102820] text-[#e2c283]">
                  <Crown className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-wide text-[#102820]">
                    SUN SHINE HOME STAY
                  </h2>
                  <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9b733b]">
                    MALVAN, MAHARASHTRA
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-5 text-stone-600">
                {settings.address}, {settings.city}, {settings.state} – {settings.pincode}
              </p>
              <p className="text-xs text-stone-600">
                Phone: {settings.contactPhone}
                {settings.email ? ` · Email: ${settings.email}` : ''}
              </p>
            </div>

            <div className="text-left sm:text-right">
              <span className="inline-block rounded-lg bg-[#102820] px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-[#e2c283]">
                {bill.billType === 'restaurant'
                  ? 'Food Bill'
                  : bill.billType === 'room'
                    ? 'Room Bill'
                    : 'Combined Bill'}
              </span>
              <span
                className={`ml-2 inline-block rounded-lg px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                  bill.billStatus === 'Draft'
                    ? 'bg-amber-100 text-amber-900'
                    : 'bg-emerald-100 text-emerald-900'
                }`}
              >
                {bill.billStatus || 'Generated'}
              </span>
              <p className="mt-2 font-mono text-xl font-black text-[#102820]">
                {bill.invoiceNumber}
              </p>
              <p className="text-xs text-stone-500">Issued: {formatFullDate(bill.billDate)}</p>
              <div className="mt-2 sm:flex sm:justify-end">
                <PaymentStatusBadge status={totals.derivedStatus} />
              </div>
            </div>
          </div>

          <div className="grid gap-4 rounded-2xl border border-[#e7dfd1] bg-[#fbfaf7] p-5 sm:grid-cols-2">
            <div className="space-y-1 text-xs text-stone-600">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Guest Information
              </p>
              <p className="text-base font-bold text-[#102820]">{bill.guestName}</p>
              <p>Mobile: {bill.guestPhone || 'Not Provided'}</p>
              {booking?.bookingCode && (
                <p>
                  Booking ID: <span className="font-mono font-semibold">{booking.bookingCode}</span>
                </p>
              )}
            </div>
            <div className="space-y-1 text-xs text-stone-600 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Stay &amp; Room Summary
              </p>
              <p className="text-base font-bold text-[#102820]">
                {bill.roomNumber === 'RESTAURANT'
                  ? 'Restaurant Order'
                  : `Room #${bill.roomNumber}${booking?.roomCategory ? ` · ${booking.roomCategory}` : ''}`}
              </p>
              {booking || (bill.checkInDate && bill.checkOutDate) ? (
                <p>
                  {formatFullDate(booking?.checkInDate || bill.checkInDate || '')} →{' '}
                  {formatFullDate(booking?.checkOutDate || bill.checkOutDate || '')} (
                  {bill.nights} {bill.nights === 1 ? 'Night' : 'Nights'})
                </p>
              ) : (
                bill.nights > 0 && (
                  <p>
                    Duration: {bill.nights} {bill.nights === 1 ? 'Night' : 'Nights'}
                  </p>
                )
              )}
              <p>
                Payment Method:{' '}
                <strong className="text-[#102820]">{bill.paymentMethod || 'Pay at Property'}</strong>
              </p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-stone-200 bg-[#102820] text-[10px] font-bold uppercase tracking-wider text-[#e2c283]">
                <tr>
                  <th className="px-4 py-3">Particulars</th>
                  <th className="px-4 py-3 text-center">Qty / Nights</th>
                  <th className="px-4 py-3 text-right">Rate</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {totals.roomTotal > 0 && (
                  <tr className="bg-white">
                    <td className="px-4 py-3">
                      <p className="font-bold text-[#102820]">
                        Room Stay Charges (Room #{bill.roomNumber})
                      </p>
                    </td>
                    <td className="px-4 py-3 text-center">{bill.nights}</td>
                    <td className="px-4 py-3 text-right">{formatINR(bill.roomRatePerNight)}</td>
                    <td className="px-4 py-3 text-right font-bold text-[#102820]">
                      {formatINR(totals.roomTotal)}
                    </td>
                  </tr>
                )}

                {foodItems.length > 0 && (
                  <>
                    <tr className="bg-[#faf7f0]">
                      <td
                        colSpan={4}
                        className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#8a652e]"
                      >
                        Restaurant &amp; Kitchen Charges
                      </td>
                    </tr>
                    {foodItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2.5 text-stone-800">{item.description}</td>
                        <td className="px-4 py-2.5 text-center">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-right">{formatINR(item.unitPrice)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-stone-900">
                          {formatINR(item.quantity * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </>
                )}

                {serviceItems.length > 0 && (
                  <>
                    <tr className="bg-[#faf7f0]">
                      <td
                        colSpan={4}
                        className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider text-[#8a652e]"
                      >
                        Additional Services
                      </td>
                    </tr>
                    {serviceItems.map((item) => (
                      <tr key={item.id}>
                        <td className="px-4 py-2.5 text-stone-800">{item.description}</td>
                        <td className="px-4 py-2.5 text-center">{item.quantity}</td>
                        <td className="px-4 py-2.5 text-right">{formatINR(item.unitPrice)}</td>
                        <td className="px-4 py-2.5 text-right font-semibold text-stone-900">
                          {formatINR(item.quantity * item.unitPrice)}
                        </td>
                      </tr>
                    ))}
                  </>
                )}
              </tbody>
            </table>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl border border-stone-200 bg-[#fbfaf7] p-4 text-xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                Payment Transactions
              </p>
              {billPayments.length > 0 ? (
                <ul className="mt-2.5 space-y-2">
                  {billPayments.map((p) => (
                    <li
                      key={p.id}
                      className="flex items-center justify-between border-b border-stone-200/70 pb-1.5 last:border-b-0 last:pb-0"
                    >
                      <div>
                        <p className="font-semibold text-[#102820]">
                          {p.method} ({p.paymentCode})
                        </p>
                        <p className="font-mono text-[10px] text-stone-500">
                          Ref: {p.transactionRef || 'Counter Receipt'}
                        </p>
                      </div>
                      <span className="font-bold text-emerald-800">{formatINR(p.amount)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-stone-500">
                  {bill.amountPaid > 0
                    ? `Advance / recorded payment (${bill.paymentMethod || 'Recorded'})`
                    : 'No payments logged against this invoice yet.'}
                </p>
              )}
            </div>

            <div className="space-y-2 rounded-2xl border border-[#e7dfd1] bg-[#faf7f0] p-5 text-xs">
              <div className="flex justify-between text-stone-600">
                <span>Room Subtotal</span>
                <span>{formatINR(totals.roomTotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Restaurant Subtotal</span>
                <span>{formatINR(totals.foodTotal)}</span>
              </div>
              {totals.serviceTotal > 0 && (
                <div className="flex justify-between text-stone-600">
                  <span>Additional Services</span>
                  <span>{formatINR(totals.serviceTotal)}</span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between font-semibold text-emerald-800">
                  <span>Discounts</span>
                  <span>− {formatINR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Taxes &amp; GST ({bill.taxPercent}%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#ddd4c3] pt-2.5 text-base font-bold text-[#102820]">
                <span>Grand Total</span>
                <span>{formatINR(totals.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-800">
                <span>Amount Paid</span>
                <span className="font-bold">{formatINR(bill.amountPaid)}</span>
              </div>
              <div className="flex justify-between border-t border-[#ddd4c3] pt-2.5 text-base font-black text-[#9b733b]">
                <span>Balance Due</span>
                <span>{formatINR(totals.balanceDue)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
