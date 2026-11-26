import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Minus,
  Plus,
  Printer,
  ToggleLeft,
  ToggleRight,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { InvoiceModal } from '../components/InvoiceModal';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { useTranslation } from '../i18n/LanguageContext';
import type {
  Bill,
  BillLineItem,
  FoodCategory,
  FoodMenuItem,
  PropertySettings,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { formatFullDate, formatINR } from '../utils/dateUtils';

interface BillingPageProps {
  bills: Bill[];
  foodMenu: FoodMenuItem[];
  settings: PropertySettings;
  selectedBookingIdForBilling: string | null;
  onUpsertBill: (bill: Bill) => void;
  onUpdateFoodMenuItem: (item: FoodMenuItem) => void;
  onToggleFoodAvailability: (itemId: string) => void;
}

export const BillingPage: React.FC<BillingPageProps> = ({
  bills,
  foodMenu,
  settings,
  selectedBookingIdForBilling,
  onUpsertBill,
  onUpdateFoodMenuItem: _onUpdateFoodMenuItem,
  onToggleFoodAvailability,
}) => {
  const { t, language } = useTranslation();

  const cleanBills = useMemo(
    () => bills.filter((b) => b && b.guestName),
    [bills]
  );

  const [selectedBillId, setSelectedBillId] = useState<string>(() => {
    if (selectedBookingIdForBilling) {
      const found = cleanBills.find((b) => b.bookingId === selectedBookingIdForBilling);
      if (found) return found.id;
    }
    return cleanBills[0]?.id ?? '';
  });

  useEffect(() => {
    if (!selectedBookingIdForBilling) return;
    const found = cleanBills.find((b) => b.bookingId === selectedBookingIdForBilling);
    if (found) {
      setSelectedBillId(found.id);
    }
  }, [selectedBookingIdForBilling, cleanBills]);

  const activeBill = useMemo(
    () => cleanBills.find((b) => b.id === selectedBillId) ?? cleanBills[0] ?? null,
    [cleanBills, selectedBillId]
  );

  const [invoiceBill, setInvoiceBill] = useState<Bill | null>(null);
  const [showMoreOptions, setShowMoreOptions] = useState(false);
  const [selectedFoodCategory, setSelectedFoodCategory] = useState<FoodCategory | 'All'>('All');

  // Custom charge inputs
  const [customDesc, setCustomDesc] = useState('');
  const [customQty, setCustomQty] = useState(1);
  const [customPrice, setCustomPrice] = useState(100);

  // Add dish to bill
  const handleAddFood = (menuItem: FoodMenuItem) => {
    if (!activeBill) return;
    if (!menuItem.isAvailable) return;

    const existing = activeBill.items.find(
      (i) => i.description === menuItem.name && i.type === 'food'
    );
    const updatedItems: BillLineItem[] = existing
      ? activeBill.items.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
        )
      : [
          ...activeBill.items,
          {
            id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
            description: menuItem.name,
            type: 'food',
            quantity: 1,
            unitPrice: menuItem.samplePrice,
          },
        ];

    onUpsertBill({ ...activeBill, items: updatedItems });
  };

  // Change line item quantity
  const changeItemQuantity = (itemId: string, delta: number) => {
    if (!activeBill) return;
    const target = activeBill.items.find((i) => i.id === itemId);
    if (!target) return;

    const newQty = target.quantity + delta;
    if (newQty <= 0) {
      removeLineItem(itemId);
      return;
    }

    const updatedItems = activeBill.items.map((i) =>
      i.id === itemId ? { ...i, quantity: newQty } : i
    );
    onUpsertBill({ ...activeBill, items: updatedItems });
  };

  const removeLineItem = (itemId: string) => {
    if (!activeBill) return;
    onUpsertBill({
      ...activeBill,
      items: activeBill.items.filter((i) => i.id !== itemId),
    });
  };

  const addCustomCharge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBill || !customDesc.trim()) return;
    const item: BillLineItem = {
      id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      description: customDesc.trim(),
      type: 'service',
      quantity: Math.max(1, customQty),
      unitPrice: Math.max(0, customPrice),
    };
    onUpsertBill({ ...activeBill, items: [...activeBill.items, item] });
    setCustomDesc('');
    setCustomQty(1);
    setCustomPrice(100);
  };

  const markFullPaid = () => {
    if (!activeBill || !totals) return;
    onUpsertBill({
      ...activeBill,
      amountPaid: totals.grandTotal,
    });
  };

  const totals = activeBill ? calculateBillTotals(activeBill) : null;

  const categories: (FoodCategory | 'All')[] = [
    'All',
    'Breakfast',
    'Vegetarian',
    'Non-Vegetarian',
    'Fish Thali',
    'Fish Fry',
  ];

  const filteredFoodMenu = useMemo(() => {
    if (selectedFoodCategory === 'All') return foodMenu;
    return foodMenu.filter((f) => f.category === selectedFoodCategory);
  }, [foodMenu, selectedFoodCategory]);

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title={t('billing.bannerTitle')}
        message={t('billing.bannerMsg')}
      />

      {/* Food Ordering Cut-off Times Notice Banner */}
      <div className="flex items-start gap-3 rounded-2xl border-2 border-amber-300 bg-amber-50/90 p-4 text-xs sm:text-sm text-amber-950 shadow-xs">
        <Clock className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <div className="leading-relaxed">
          <p className="font-bold text-amber-900">
            {t('billing.foodCutoffNotice')}
          </p>
          <p className="text-xs text-amber-800 mt-0.5">
            Lunch Order Cutoff: <strong>{settings.lunchOrderCutoff}</strong> • Dinner Order Cutoff: <strong>{settings.dinnerOrderCutoff}</strong> • {settings.fishNotice}
          </p>
        </div>
      </div>

      {/* Room Selector Ribbon */}
      <section className="rounded-2xl border-2 border-stone-200 bg-white p-4 sm:p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-stone-200 pb-3">
          <div>
            <h3 className="text-base sm:text-lg font-black text-stone-900">
              {t('billing.selectRoomToBill')}
            </h3>
          </div>
          <span className="text-xs font-bold text-stone-500">
            {cleanBills.length} {t('billing.activeBills')}
          </span>
        </div>

        {cleanBills.length === 0 ? (
          <div className="py-6 text-center text-sm font-medium text-stone-500">
            {t('billing.noActiveBills')}
          </div>
        ) : (
          <div className="mt-3.5 flex flex-wrap gap-2.5">
            {cleanBills.map((bill) => {
              const bt = calculateBillTotals(bill);
              const selected = activeBill?.id === bill.id;
              const isDue = bt.balanceDue > 0;

              return (
                <button
                  key={bill.id}
                  type="button"
                  onClick={() => setSelectedBillId(bill.id)}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-2.5 text-left transition cursor-pointer shadow-xs ${
                    selected
                      ? 'border-[#0f292e] bg-[#0f292e] text-white shadow-md'
                      : 'border-stone-300 bg-stone-50 text-stone-900 hover:border-stone-400 hover:bg-white'
                  }`}
                >
                  <div>
                    <p className="text-base font-black leading-tight">
                      Room #{bill.roomNumber}
                    </p>
                    <p
                      className={`text-xs font-semibold truncate max-w-[140px] ${
                        selected ? 'text-stone-200' : 'text-stone-700'
                      }`}
                    >
                      {bill.guestName}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-black ${
                      isDue
                        ? selected
                          ? 'bg-amber-400 text-stone-950'
                          : 'bg-amber-100 text-amber-900'
                        : selected
                        ? 'bg-emerald-400 text-stone-950'
                        : 'bg-emerald-100 text-emerald-900'
                    }`}
                  >
                    {isDue ? `Due: ${formatINR(bt.balanceDue)}` : 'Paid'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Main Billing Card */}
      {!activeBill || !totals ? (
        <div className="rounded-2xl border-2 border-stone-200 bg-white p-12 text-center text-base font-medium text-stone-500">
          {t('billing.noActiveBills')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: The Bill Paper */}
          <section className="rounded-3xl border-2 border-stone-300 bg-white p-6 sm:p-8 shadow-sm lg:col-span-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b-2 border-stone-200 pb-5">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-stone-100 px-3 py-1 text-xs font-bold text-stone-700">
                    {t('billing.billNumber')} {activeBill.invoiceNumber}
                  </span>
                  <PaymentStatusBadge status={totals.derivedStatus} />
                </div>
                <h2 className="mt-2 text-2xl sm:text-3xl font-black text-stone-900 font-display">
                  Room #{activeBill.roomNumber} — {activeBill.guestName}
                </h2>
                <p className="text-xs sm:text-sm text-stone-600 mt-1">
                  📞 Phone: <strong>{activeBill.guestPhone}</strong> • Date:{' '}
                  {formatFullDate(activeBill.billDate)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInvoiceBill(activeBill)}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-[#c27d38] px-6 py-3.5 text-sm sm:text-base font-black text-white shadow-md hover:bg-[#b06d2c] transition cursor-pointer shrink-0"
              >
                <Printer className="h-5 w-5" />
                {t('billing.printReceiptBtn')}
              </button>
            </div>

            {/* Room Stay Rent */}
            <div className="rounded-2xl border-2 border-stone-200 bg-stone-50 p-4 sm:p-5">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="text-base font-black text-stone-900">
                  🛏️ {t('billing.roomStayRent')}
                </span>
                <span className="text-lg font-black text-stone-900">
                  {formatINR(totals.roomTotal)}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-stone-700">
                <div className="flex items-center gap-2">
                  <span>Stay:</span>
                  <input
                    type="number"
                    min={1}
                    value={activeBill.nights}
                    onChange={(e) =>
                      onUpsertBill({
                        ...activeBill,
                        nights: Math.max(1, Number(e.target.value)),
                      })
                    }
                    className="w-16 rounded-lg border-2 border-stone-300 bg-white px-2 py-1 text-center font-bold text-stone-900"
                  />
                  <span>nights</span>
                </div>

                <div className="flex items-center gap-2">
                  <span>Price / Night: ₹</span>
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={activeBill.roomRatePerNight}
                    onChange={(e) =>
                      onUpsertBill({
                        ...activeBill,
                        roomRatePerNight: Math.max(0, Number(e.target.value)),
                      })
                    }
                    className="w-24 rounded-lg border-2 border-stone-300 bg-white px-2 py-1 text-right font-bold text-stone-900"
                  />
                </div>
              </div>
            </div>

            {/* Food & Drinks Items */}
            <div>
              <div className="flex items-center justify-between border-b border-stone-200 pb-2 mb-3">
                <span className="text-base font-black text-stone-900">
                  🍲 {t('billing.foodCharges')} ({activeBill.items.length})
                </span>
                <span className="text-base font-bold text-stone-800">
                  Subtotal: {formatINR(totals.foodTotal + totals.serviceTotal)}
                </span>
              </div>

              {activeBill.items.length === 0 ? (
                <div className="rounded-2xl border-2 border-dashed border-stone-300 p-6 text-center text-stone-500 bg-stone-50">
                  <p className="text-sm font-semibold">
                    {t('billing.noFoodAdded')}
                  </p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    {t('billing.noFoodAddedSub')}
                  </p>
                </div>
              ) : (
                <div className="divide-y-2 divide-stone-100 rounded-2xl border-2 border-stone-200 bg-white">
                  {activeBill.items.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-sm"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-stone-900 text-base">
                          {item.description}
                        </p>
                        <p className="text-xs text-stone-500">
                          ₹{item.unitPrice} each • {item.type}
                        </p>
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="flex items-center rounded-xl border-2 border-stone-300 bg-stone-50">
                          <button
                            type="button"
                            onClick={() => changeItemQuantity(item.id, -1)}
                            className="p-1.5 text-stone-700 hover:bg-stone-200 transition rounded-l-lg cursor-pointer"
                            title="Minus 1"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="px-2.5 text-sm font-black text-stone-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => changeItemQuantity(item.id, 1)}
                            className="p-1.5 text-stone-700 hover:bg-stone-200 transition rounded-r-lg cursor-pointer"
                            title="Plus 1"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <span className="w-20 text-right font-black text-stone-900 text-base">
                          {formatINR(item.quantity * item.unitPrice)}
                        </span>

                        <button
                          type="button"
                          onClick={() => removeLineItem(item.id)}
                          className="rounded-lg p-1.5 text-stone-400 hover:bg-rose-50 hover:text-rose-600 transition cursor-pointer"
                          title="Delete item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Totals & Cash Payment */}
            <div className="rounded-2xl border-2 border-stone-300 bg-stone-50 p-5 space-y-3">
              <div className="flex justify-between text-stone-700 text-sm font-semibold">
                <span>Room Charges ({activeBill.nights} nights):</span>
                <span>{formatINR(totals.roomTotal)}</span>
              </div>
              <div className="flex justify-between text-stone-700 text-sm font-semibold">
                <span>Food &amp; Services Total:</span>
                <span>{formatINR(totals.foodTotal + totals.serviceTotal)}</span>
              </div>

              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-800 text-sm font-bold">
                  <span>{t('common.discount')}:</span>
                  <span>-{formatINR(totals.discount)}</span>
                </div>
              )}

              {totals.taxAmount > 0 && (
                <div className="flex justify-between text-stone-500 text-xs">
                  <span>GST ({activeBill.taxPercent}%):</span>
                  <span>{formatINR(totals.taxAmount)}</span>
                </div>
              )}

              {/* Grand Total */}
              <div className="flex items-center justify-between border-t-2 border-stone-300 pt-3">
                <span className="text-xl sm:text-2xl font-black text-stone-900">
                  {t('billing.totalBill')}
                </span>
                <span className="text-2xl sm:text-3xl font-black text-[#0f292e]">
                  {formatINR(totals.grandTotal)}
                </span>
              </div>

              {/* Payment Summary */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-t-2 border-stone-200 pt-3">
                <div>
                  <p className="text-xs text-stone-600 font-bold">
                    {t('billing.moneyReceived')}
                  </p>
                  <p className="text-lg font-black text-emerald-800">
                    {formatINR(activeBill.amountPaid)}
                  </p>
                </div>

                <div className="sm:text-right">
                  <p className="text-xs text-stone-600 font-bold">
                    {t('billing.balanceDueText')}
                  </p>
                  <p
                    className={`text-xl font-black ${
                      totals.balanceDue > 0 ? 'text-amber-800' : 'text-emerald-800'
                    }`}
                  >
                    {formatINR(totals.balanceDue)}
                  </p>
                </div>
              </div>

              {totals.balanceDue > 0 ? (
                <button
                  type="button"
                  onClick={markFullPaid}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-700 py-3.5 text-base font-black text-white shadow-md hover:bg-emerald-800 transition cursor-pointer"
                >
                  <CheckCircle2 className="h-5 w-5" />
                  {t('billing.markPaidFull')} ({formatINR(totals.grandTotal)})
                </button>
              ) : (
                <div className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-100/90 py-3 text-sm font-black text-emerald-950 border border-emerald-300">
                  <CheckCircle2 className="h-5 w-5 text-emerald-700" />
                  {t('billing.billFullyPaid')}
                </div>
              )}
            </div>

            {/* Optional Collapsible */}
            <div className="border-t border-stone-200 pt-3">
              <button
                type="button"
                onClick={() => setShowMoreOptions(!showMoreOptions)}
                className="flex items-center justify-between w-full text-xs font-bold text-stone-600 hover:text-stone-900 py-1 cursor-pointer"
              >
                <span>{t('billing.moreOptions')}</span>
                {showMoreOptions ? (
                  <ChevronUp className="h-4 w-4" />
                ) : (
                  <ChevronDown className="h-4 w-4" />
                )}
              </button>

              {showMoreOptions && (
                <div className="mt-3 space-y-4 rounded-2xl border border-stone-200 bg-stone-50 p-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        {t('billing.discountLabel')}
                      </label>
                      <input
                        type="number"
                        min={0}
                        step={50}
                        value={activeBill.discountAmount}
                        onChange={(e) =>
                          onUpsertBill({
                            ...activeBill,
                            discountAmount: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-stone-700 mb-1">
                        {t('billing.editAmountPaid')}
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={activeBill.amountPaid}
                        onChange={(e) =>
                          onUpsertBill({
                            ...activeBill,
                            amountPaid: Math.max(0, Number(e.target.value)),
                          })
                        }
                        className="w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm font-bold"
                      />
                    </div>
                  </div>

                  {/* Add Extra Service */}
                  <form
                    onSubmit={addCustomCharge}
                    className="flex flex-col sm:flex-row items-center gap-2 border-t border-stone-200 pt-3"
                  >
                    <input
                      type="text"
                      value={customDesc}
                      onChange={(e) => setCustomDesc(e.target.value)}
                      placeholder={t('billing.customDescPlaceholder')}
                      className="w-full sm:flex-1 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs text-stone-900"
                    />
                    <div className="flex items-center gap-1.5 w-full sm:w-auto">
                      <span className="text-xs font-bold">₹</span>
                      <input
                        type="number"
                        min={0}
                        value={customPrice}
                        onChange={(e) => setCustomPrice(Number(e.target.value))}
                        className="w-20 rounded-xl border border-stone-300 bg-white px-2 py-1.5 text-xs font-bold"
                      />
                      <button
                        type="submit"
                        className="rounded-xl bg-stone-800 px-3 py-1.5 text-xs font-bold text-white hover:bg-stone-900 cursor-pointer"
                      >
                        + Add
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </section>

          {/* Right: 22 Malvani Food Items with Category Filters & Live Stock Toggle */}
          <section className="rounded-3xl border-2 border-stone-300 bg-white p-5 sm:p-6 shadow-sm lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5 border-b-2 border-stone-200 pb-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#c27d38]">
                <UtensilsCrossed className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-lg font-black text-stone-900 font-display">
                  {t('billing.tapDishToAdd')}
                </h3>
                <p className="text-xs text-stone-500">
                  Total 22 actual Malvani food & beverage items
                </p>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedFoodCategory(cat)}
                  className={`rounded-xl px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    selectedFoodCategory === cat
                      ? 'bg-[#0f292e] text-white shadow-2xs'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  {cat === 'All'
                    ? t('common.all')
                    : cat === 'Breakfast'
                    ? t('foodCategories.breakfast')
                    : cat === 'Vegetarian'
                    ? t('foodCategories.vegetarian')
                    : cat === 'Non-Vegetarian'
                    ? t('foodCategories.nonVegetarian')
                    : cat === 'Fish Thali'
                    ? t('foodCategories.fishThali')
                    : t('foodCategories.fishFry')}
                </button>
              ))}
            </div>

            {/* Menu Items List */}
            <div className="space-y-2 max-h-[600px] overflow-y-auto pr-1">
              {filteredFoodMenu.map((item) => {
                const displayName = language === 'mr' && item.nameMr ? item.nameMr : item.name;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between rounded-2xl border-2 p-3 text-left transition ${
                      item.isAvailable
                        ? 'border-stone-200 bg-stone-50 hover:border-[#0f292e] hover:bg-teal-50/50 hover:shadow-xs'
                        : 'border-stone-200 bg-stone-100/70 opacity-60'
                    }`}
                  >
                    <button
                      type="button"
                      disabled={!item.isAvailable}
                      onClick={() => handleAddFood(item)}
                      className="min-w-0 flex-1 text-left cursor-pointer disabled:cursor-not-allowed"
                    >
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-stone-900">
                          {displayName}
                        </p>
                        {!item.isAvailable && (
                          <span className="rounded-md bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
                            {t('billing.itemUnavailable')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {item.category} • ₹{item.samplePrice}
                      </p>
                    </button>

                    <div className="flex items-center gap-2 shrink-0 ml-2">
                      <span className="text-base font-black text-emerald-800">
                        ₹{item.samplePrice}
                      </span>

                      {/* Add button */}
                      <button
                        type="button"
                        disabled={!item.isAvailable}
                        onClick={() => handleAddFood(item)}
                        title="Add to bill"
                        className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#0f292e] text-amber-300 font-black text-sm hover:scale-105 transition cursor-pointer disabled:opacity-40 disabled:hover:scale-100"
                      >
                        +
                      </button>

                      {/* Live Stock Toggle */}
                      <button
                        type="button"
                        onClick={() => onToggleFoodAvailability(item.id)}
                        title={item.isAvailable ? t('common.markUnavailable') : t('common.markAvailable')}
                        className="p-1 text-stone-400 hover:text-stone-700 transition cursor-pointer"
                      >
                        {item.isAvailable ? (
                          <ToggleRight className="h-5 w-5 text-emerald-600" />
                        ) : (
                          <ToggleLeft className="h-5 w-5 text-stone-400" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* Printable Invoice Modal */}
      <InvoiceModal
        bill={invoiceBill}
        settings={settings}
        onClose={() => setInvoiceBill(null)}
      />
    </div>
  );
};
