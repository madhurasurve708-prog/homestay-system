import React from 'react';
import { Printer, X } from 'lucide-react';
import { useTranslation } from '../i18n/LanguageContext';
import type { Bill, PropertySettings } from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR } from '../utils/dateUtils';
import { PaymentStatusBadge } from './StatusBadge';

interface InvoiceModalProps {
  bill: Bill | null;
  settings: PropertySettings;
  onClose: () => void;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  bill,
  settings,
  onClose,
}) => {
  const { t } = useTranslation();
  if (!bill) return null;

  const totals = calculateBillTotals(bill);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-[2px]">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-stone-200 bg-white shadow-2xl">
        <div className="no-print sticky top-0 z-10 flex items-center justify-between border-b-2 border-stone-200 bg-white px-6 py-4">
          <span className="text-xs sm:text-sm font-bold text-stone-700">
            {t('billing.printReceiptBtn')}
          </span>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0f292e] px-4 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-[#173a41] shadow-xs cursor-pointer"
            >
              <Printer className="h-4 w-4 text-amber-300" />
              {t('common.print')}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-900 cursor-pointer"
              aria-label="Close bill preview"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div id="printable-invoice" className="p-8 text-stone-900 font-sans">
          <div className="flex flex-col justify-between gap-4 border-b-2 border-stone-200 pb-6 sm:flex-row">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#0f292e]">
                {settings.propertyName}
              </h2>
              <p className="mt-1 text-xs text-stone-600">{settings.address}</p>
              <p className="text-xs text-stone-600">
                {settings.city}, {settings.state} – {settings.pincode}
              </p>
              <p className="mt-1 text-xs font-semibold text-stone-700">Phone: {settings.contactPhone}</p>
              <p className="text-[11px] text-stone-500 mt-1">
                Check-in: {settings.checkInTime} • Check-out: {settings.checkOutTime}
              </p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase tracking-wider text-stone-400">
                {t('billing.billNumber')}
              </p>
              <p className="text-base font-black text-stone-900">{bill.invoiceNumber}</p>
              <p className="mt-1 text-xs text-stone-600">
                {t('common.date')}: {formatFullDate(bill.billDate)}
              </p>
              <div className="mt-2 sm:flex sm:justify-end">
                <PaymentStatusBadge status={totals.derivedStatus} />
              </div>
            </div>
          </div>

          <div className="my-5 grid grid-cols-1 gap-4 rounded-2xl border border-stone-200 bg-stone-50 p-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase text-stone-500">
                Guest Details
              </p>
              <p className="mt-1 text-base font-bold text-stone-900">
                {bill.guestName}
              </p>
              <p className="text-xs text-stone-700 font-semibold">{bill.guestPhone}</p>
            </div>
            <div className="sm:text-right">
              <p className="text-xs font-bold uppercase text-stone-500">
                Room Stay
              </p>
              <p className="mt-1 text-base font-bold text-stone-900">
                Room #{bill.roomNumber} ({bill.nights} {bill.nights === 1 ? t('common.night') : t('common.nights')})
              </p>
              <p className="text-xs text-stone-700">
                {formatINR(bill.roomRatePerNight)} {t('common.perNight')}
              </p>
            </div>
          </div>

          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-b-2 border-stone-200 text-left text-xs font-bold uppercase text-stone-600">
                <th className="py-3">Item Description</th>
                <th className="py-3 text-right">Qty</th>
                <th className="py-3 text-right">Rate</th>
                <th className="py-3 text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-200 text-xs sm:text-sm">
              <tr>
                <td className="py-3.5 font-bold text-stone-900">
                  Room Stay Charges — Room #{bill.roomNumber}
                </td>
                <td className="py-3.5 text-right font-medium">{bill.nights}</td>
                <td className="py-3.5 text-right">{formatINR(bill.roomRatePerNight)}</td>
                <td className="py-3.5 text-right font-black text-stone-900">
                  {formatINR(totals.roomTotal)}
                </td>
              </tr>
              {bill.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3 text-stone-800 font-medium">
                    {item.description}
                  </td>
                  <td className="py-3 text-right">{item.quantity}</td>
                  <td className="py-3 text-right">{formatINR(item.unitPrice)}</td>
                  <td className="py-3 text-right font-bold text-stone-900">
                    {formatINR(item.quantity * item.unitPrice)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-6 border-t-2 border-stone-200 pt-4">
            <div className="ml-auto max-w-xs space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between text-stone-700">
                <span>Room Charges</span>
                <span>{formatINR(totals.roomTotal)}</span>
              </div>
              <div className="flex justify-between text-stone-700">
                <span>Food &amp; Extra Items</span>
                <span>{formatINR(totals.foodTotal + totals.serviceTotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Discount</span>
                  <span>-{formatINR(totals.discount)}</span>
                </div>
              )}
              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-stone-500">
                  <span>GST ({bill.taxPercent}%)</span>
                  <span>{formatINR(totals.taxAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-stone-300 pt-2 text-base font-black text-stone-900">
                <span>{t('billing.totalBill')}</span>
                <span>{formatINR(totals.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-stone-700">
                <span>{t('billing.moneyReceived')}</span>
                <span>{formatINR(bill.amountPaid)}</span>
              </div>
              <div className="flex justify-between font-bold text-amber-900">
                <span>{t('billing.balanceDueText')}</span>
                <span>{formatINR(totals.balanceDue)}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 border-t border-stone-200 pt-4 text-center text-[11px] text-stone-500">
            Thank you for staying at {settings.propertyName}, Malvan!
          </div>
        </div>
      </div>
    </div>
  );
};
