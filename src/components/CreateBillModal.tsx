import React, { useEffect, useMemo, useState } from 'react';
import {
  BedDouble,
  FileText,
  Info,
  Minus,
  Plus,
  Printer,
  ReceiptIndianRupee,
  Search,
  Trash2,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import type {
  Bill,
  BillLineItem,
  Booking,
  FoodCategory,
  FoodMenuItem,
  FoodOrder,
  PropertySettings,
  Room,
} from '../types/hms';
import { calculateBillTotals } from '../utils/billingUtils';
import { diffNights, formatFullDate, formatINR, getTodayISO } from '../utils/dateUtils';

export type BillTypeOption = 'room' | 'restaurant' | 'combined';

interface CreateBillModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookings: Booking[];
  rooms: Room[];
  foodMenu: FoodMenuItem[];
  foodOrders: FoodOrder[];
  settings: PropertySettings;
  initialBillType?: BillTypeOption;
  editingBill?: Bill | null;
  onSaveBill: (bill: Bill, openInvoiceAfterSave?: boolean) => void;
}

const FOOD_CATEGORIES: (FoodCategory | 'All')[] = [
  'All',
  'Breakfast',
  'Vegetarian',
  'Non-Vegetarian',
  'Fish Thali',
  'Fish Fry',
];

export const CreateBillModal: React.FC<CreateBillModalProps> = ({
  isOpen,
  onClose,
  bookings,
  rooms,
  foodMenu,
  foodOrders,
  settings,
  initialBillType = 'restaurant',
  editingBill = null,
  onSaveBill,
}) => {
  const today = getTodayISO();

  const [billType, setBillType] = useState<BillTypeOption>(initialBillType);
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [foodItems, setFoodItems] = useState<BillLineItem[]>([]);
  const [notes, setNotes] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [foodCategory, setFoodCategory] = useState<FoodCategory | 'All'>('All');
  const [foodSearch, setFoodSearch] = useState('');
  const [error, setError] = useState('');

  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'Cancelled'),
    [bookings]
  );

  // Reset or populate form whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setFoodSearch('');
    setFoodCategory('All');

    if (editingBill) {
      setBillType(editingBill.billType || 'combined');
      setSelectedBookingId(editingBill.bookingId || '');
      setGuestName(editingBill.guestName || '');
      setGuestPhone(editingBill.guestPhone || '');
      setFoodItems(editingBill.items.filter((i) => i.type === 'food'));
      setNotes(editingBill.notes || '');
      setDiscountAmount(editingBill.discountAmount || 0);
    } else {
      setBillType(initialBillType);
      setSelectedBookingId('');
      setGuestName('');
      setGuestPhone('');
      setFoodItems([]);
      setNotes('');
      setDiscountAmount(0);
    }
  }, [isOpen, initialBillType, editingBill]);

  const selectedBooking = useMemo(
    () => activeBookings.find((b) => b.id === selectedBookingId) ?? null,
    [activeBookings, selectedBookingId]
  );

  const selectedRoom = useMemo(
    () =>
      selectedBooking
        ? rooms.find((r) => r.roomNumber === selectedBooking.roomNumber) ?? null
        : null,
    [rooms, selectedBooking]
  );

  // When booking selection changes for non-editing state, sync guest info
  useEffect(() => {
    if (selectedBooking && !editingBill) {
      setGuestName(selectedBooking.guest.fullName);
      setGuestPhone(selectedBooking.guest.phone);
    }
  }, [selectedBooking, editingBill]);

  const nights = useMemo(() => {
    if (!selectedBooking) return 0;
    return Math.max(1, diffNights(selectedBooking.checkInDate, selectedBooking.checkOutDate));
  }, [selectedBooking]);

  const roomRatePerNight = useMemo(() => {
    if (!selectedBooking) return 0;
    return selectedBooking.nightlyRateSnapshot || selectedRoom?.sampleRatePerNight || 0;
  }, [selectedBooking, selectedRoom]);

  const extraGuestServiceItems = useMemo<BillLineItem[]>(() => {
    if (
      billType !== 'restaurant' &&
      selectedBooking &&
      selectedBooking.roomNumber === 'S1' &&
      (selectedBooking.extraGuestsCount ?? 0) > 0
    ) {
      return [
        {
          id: `li-extra-${selectedBooking.id}`,
          description: `Extra Guest Charge (${selectedBooking.extraGuestsCount} guest × ${nights} nights)`,
          type: 'service',
          quantity: (selectedBooking.extraGuestsCount ?? 0) * nights,
          unitPrice: 500,
        },
      ];
    }
    return [];
  }, [billType, selectedBooking, nights]);

  const unbilledBookingOrders = useMemo(() => {
    if (!selectedBooking) return [];
    return foodOrders.filter(
      (o) =>
        o.bookingId === selectedBooking.id &&
        !o.addedToRoomBill &&
        o.status !== 'Cancelled'
    );
  }, [foodOrders, selectedBooking]);

  const filteredMenu = useMemo(() => {
    const q = foodSearch.trim().toLowerCase();
    return foodMenu.filter((item) => {
      if (foodCategory !== 'All' && item.category !== foodCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        (item.nameMr && item.nameMr.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [foodMenu, foodCategory, foodSearch]);

  const addMenuItem = (menuItem: FoodMenuItem) => {
    setError('');
    setFoodItems((prev) => {
      const existing = prev.find(
        (i) => i.description === menuItem.name && i.type === 'food'
      );
      if (existing) {
        return prev.map((i) =>
          i.id === existing.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: `li-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          description: menuItem.name,
          type: 'food',
          quantity: 1,
          unitPrice: menuItem.samplePrice,
        },
      ];
    });
  };

  const updateFoodQty = (itemId: string, delta: number) => {
    setFoodItems((prev) =>
      prev
        .map((i) => (i.id === itemId ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0)
    );
  };

  const removeFoodItem = (itemId: string) => {
    setFoodItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const importUnbilledOrders = () => {
    if (unbilledBookingOrders.length === 0) return;
    setFoodItems((prev) => {
      const next = [...prev];
      for (const ord of unbilledBookingOrders) {
        for (const it of ord.items) {
          const desc = `${it.name} (${ord.orderCode})`;
          if (!next.some((existing) => existing.description === desc && existing.orderId === ord.id)) {
            next.push({
              id: `li-${ord.id}-${it.menuItemId}`,
              description: desc,
              type: 'food',
              quantity: it.quantity,
              unitPrice: it.unitPrice,
              orderId: ord.id,
            });
          }
        }
      }
      return next;
    });
  };

  const taxPercent =
    billType === 'restaurant'
      ? settings.restaurantTaxPercent ?? 5
      : settings.defaultTaxPercent;

  // Build preview Bill object using shared calculateBillTotals
  const previewBill: Bill = useMemo(() => {
    const isRoomIncluded = billType === 'room' || billType === 'combined';
    const isFoodIncluded = billType === 'restaurant' || billType === 'combined';

    const items: BillLineItem[] = [
      ...(isRoomIncluded ? extraGuestServiceItems : []),
      ...(isFoodIncluded ? foodItems : []),
    ];

    return {
      id: editingBill?.id || `bill-${Date.now()}`,
      invoiceNumber:
        editingBill?.invoiceNumber || `INV-${Math.floor(1000 + Math.random() * 8999)}`,
      billType,
      billStatus: editingBill?.billStatus || 'Generated',
      bookingId: selectedBooking?.id || '',
      roomNumber:
        billType === 'restaurant' && !selectedBooking
          ? 'RESTAURANT'
          : selectedBooking?.roomNumber || 'RESTAURANT',
      guestName:
        selectedBooking?.guest.fullName || guestName.trim() || 'Walk-in Guest',
      guestPhone: selectedBooking?.guest.phone || guestPhone.trim() || '',
      billDate: editingBill?.billDate || today,
      checkInDate: isRoomIncluded ? selectedBooking?.checkInDate : undefined,
      checkOutDate: isRoomIncluded ? selectedBooking?.checkOutDate : undefined,
      nights: isRoomIncluded ? nights : 0,
      roomRatePerNight: isRoomIncluded ? roomRatePerNight : 0,
      items,
      discountAmount: Math.max(0, discountAmount),
      taxPercent,
      // Room payments are handled by OTA partners (Goibibo, MakeMyTrip, Agoda); never auto-mark paid
      amountPaid: editingBill?.amountPaid ?? 0,
      paymentStatus: editingBill?.paymentStatus ?? 'Pending',
      paymentMethod:
        editingBill?.paymentMethod ||
        selectedBooking?.paymentMethod ||
        'Pay at Property',
      notes:
        notes.trim() ||
        (selectedBooking
          ? `${billType === 'room' ? 'Room' : billType === 'combined' ? 'Combined' : 'Food'} bill for ${selectedBooking.bookingCode}`
          : 'Standalone Food Bill'),
    };
  }, [
    billType,
    extraGuestServiceItems,
    foodItems,
    editingBill,
    selectedBooking,
    guestName,
    guestPhone,
    today,
    nights,
    roomRatePerNight,
    discountAmount,
    taxPercent,
    notes,
  ]);

  const totals = useMemo(() => calculateBillTotals(previewBill), [previewBill]);

  const handleSave = (status: 'Draft' | 'Generated', openInvoice: boolean) => {
    setError('');

    if ((billType === 'room' || billType === 'combined') && !selectedBooking) {
      setError('Please select an existing guest booking.');
      return;
    }

    if (billType === 'restaurant') {
      if (!selectedBooking && guestName.trim().length < 2) {
        setError('Please enter guest name or select an existing booking.');
        return;
      }
      if (foodItems.length === 0) {
        setError('Please add at least one food item to create a Food Bill.');
        return;
      }
    }

    const finalBill: Bill = {
      ...previewBill,
      billStatus: status,
    };

    onSaveBill(finalBill, openInvoice);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Create New Bill"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#091813]/75 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[94vh] w-full max-w-4xl overflow-y-auto rounded-3xl border border-[#d5c39c] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-stone-200 bg-[#102820] px-6 py-4 text-white">
          <div>
            <h3 className="font-display text-xl font-bold">
              {editingBill ? `Edit Bill · ${editingBill.invoiceNumber}` : 'Create New Bill'}
            </h3>
            <p className="text-xs text-[#e2c283]">
              Select bill type, review charges, and save as Draft or Generate printable bill
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-white/80 transition hover:bg-white/10 cursor-pointer"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-6 p-6 sm:p-7">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
              {error}
            </div>
          )}

          {/* Step 1: Select Bill Type */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500 mb-2">
              1. Select Bill Type
            </label>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'room' as const,
                  label: 'Room Bill',
                  desc: 'Stay charges from booking',
                  icon: BedDouble,
                },
                {
                  id: 'restaurant' as const,
                  label: 'Food Bill',
                  desc: 'Restaurant items & quantities',
                  icon: UtensilsCrossed,
                },
                {
                  id: 'combined' as const,
                  label: 'Combined Bill',
                  desc: 'Room + Food separate subtotals',
                  icon: ReceiptIndianRupee,
                },
              ].map((option) => {
                const Icon = option.icon;
                const active = billType === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setBillType(option.id);
                      setError('');
                    }}
                    className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition cursor-pointer ${
                      active
                        ? 'border-[#102820] bg-[#102820] text-white shadow-sm'
                        : 'border-[#e6dfd2] bg-[#fbfaf7] text-[#102820] hover:border-[#b58b4c]'
                    }`}
                  >
                    <Icon
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        active ? 'text-[#e2c283]' : 'text-[#9b763f]'
                      }`}
                    />
                    <div>
                      <p className="text-xs font-bold">{option.label}</p>
                      <p
                        className={`mt-0.5 text-[11px] ${
                          active ? 'text-white/75' : 'text-stone-500'
                        }`}
                      >
                        {option.desc}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Guest / Booking Selection */}
          <div className="rounded-2xl border border-[#e6dfd2] bg-[#fbfaf7] p-5 space-y-4">
            <label className="block text-[11px] font-bold uppercase tracking-wider text-stone-500">
              2. Guest &amp; Booking Details
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  {billType === 'restaurant'
                    ? 'Link to Guest / Room (Optional for Walk-in)'
                    : 'Select Existing Guest / Booking *'}
                </label>
                <select
                  value={selectedBookingId}
                  onChange={(e) => {
                    setSelectedBookingId(e.target.value);
                    setError('');
                  }}
                  className="h-11 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs font-semibold text-[#102820] outline-none focus:border-[#b58b4c]"
                >
                  <option value="">
                    {billType === 'restaurant'
                      ? 'Walk-in / Counter Guest (No Room Booking)'
                      : '— Select Guest / Booking —'}
                  </option>
                  {activeBookings.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.guest.fullName} · {b.bookingCode} · Room #{b.roomNumber} ({b.status} · {b.source})
                    </option>
                  ))}
                </select>
              </div>

              {billType === 'restaurant' && !selectedBooking && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Guest Name *
                    </label>
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Enter guest / customer name"
                      className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs outline-none focus:border-[#b58b4c]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-stone-700 mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="10-digit mobile number"
                      className="h-10 w-full rounded-xl border border-stone-300 bg-white px-3 text-xs outline-none focus:border-[#b58b4c]"
                    />
                  </div>
                </>
              )}
            </div>

            {/* Auto-retrieved Room Details for Room / Combined Bill */}
            {(billType === 'room' || billType === 'combined') && selectedBooking && (
              <div className="mt-2 rounded-xl border border-[#d5c39c] bg-white p-4 text-xs">
                <div className="grid gap-3 sm:grid-cols-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase text-stone-400">Room</p>
                    <p className="mt-0.5 font-bold text-[#102820]">
                      #{selectedBooking.roomNumber} · {selectedBooking.roomCategory}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-stone-400">Check-in</p>
                    <p className="mt-0.5 font-semibold text-stone-800">
                      {formatFullDate(selectedBooking.checkInDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-stone-400">Check-out</p>
                    <p className="mt-0.5 font-semibold text-stone-800">
                      {formatFullDate(selectedBooking.checkOutDate)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase text-stone-400">Stay Calculation</p>
                    <p className="mt-0.5 font-bold text-[#183a31]">
                      {nights} {nights === 1 ? 'Night' : 'Nights'} × {formatINR(roomRatePerNight)} ={' '}
                      {formatINR(totals.roomTotal)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-[11px] text-amber-950">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-700" />
                  <span>
                    Room payments are handled by OTA partners (Goibibo, MakeMyTrip, Agoda). Room bills are not collected or auto-marked as paid in HMS.
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Step 3: Food Items Selection (for Food Bill or Combined Bill) */}
          {(billType === 'restaurant' || billType === 'combined') && (
            <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  3. Add Food Items &amp; Quantities
                </label>

                {billType === 'combined' && unbilledBookingOrders.length > 0 && (
                  <button
                    type="button"
                    onClick={importUnbilledOrders}
                    className="rounded-lg border border-[#b58b4c] bg-[#faf4e8] px-3 py-1.5 text-[11px] font-bold text-[#8a652e] hover:bg-[#f2e6ce] cursor-pointer"
                  >
                    + Import {unbilledBookingOrders.length} Unbilled Room Order(s)
                  </button>
                )}
              </div>

              {/* Search & Category Filters */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {FOOD_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFoodCategory(cat)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer transition ${
                        foodCategory === cat
                          ? 'bg-[#102820] text-[#e2c283]'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-stone-400" />
                  <input
                    type="text"
                    value={foodSearch}
                    onChange={(e) => setFoodSearch(e.target.value)}
                    placeholder="Search dish…"
                    className="h-8 w-44 rounded-lg border border-stone-200 bg-[#fbfaf7] pl-8 pr-2 text-xs outline-none focus:border-[#b58b4c]"
                  />
                </div>
              </div>

              {/* Menu Grid */}
              <div className="grid max-h-56 gap-2 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
                {filteredMenu.map((item) => {
                  const inBill = foodItems.find(
                    (i) => i.description === item.name && i.type === 'food'
                  );
                  return (
                    <div
                      key={item.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-stone-200 bg-[#fbfaf7] p-2.5 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#102820]">{item.name}</p>
                        <p className="text-[11px] font-semibold text-[#9b763f]">
                          {formatINR(item.samplePrice)}
                        </p>
                      </div>
                      {inBill ? (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => updateFoodQty(inBill.id, -1)}
                            className="grid h-6 w-6 place-items-center rounded-md border border-stone-300 bg-white text-stone-700 hover:bg-stone-100 cursor-pointer"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-4 text-center font-bold">{inBill.quantity}</span>
                          <button
                            type="button"
                            onClick={() => updateFoodQty(inBill.id, 1)}
                            className="grid h-6 w-6 place-items-center rounded-md bg-[#102820] text-[#e2c283] cursor-pointer"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addMenuItem(item)}
                          className="shrink-0 rounded-lg border border-[#c6ad7c] bg-white px-2.5 py-1 text-[11px] font-bold text-[#183a31] hover:bg-[#102820] hover:text-[#e2c283] cursor-pointer transition"
                        >
                          + Add
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Selected Food Items Breakdown */}
              {foodItems.length > 0 && (
                <div className="overflow-hidden rounded-xl border border-stone-200">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-stone-200 bg-[#faf7f0] text-[10px] font-bold uppercase text-stone-500">
                      <tr>
                        <th className="px-3 py-2">Item</th>
                        <th className="px-3 py-2 text-center">Qty</th>
                        <th className="px-3 py-2 text-right">Rate</th>
                        <th className="px-3 py-2 text-right">Total</th>
                        <th className="px-3 py-2 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {foodItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-3 py-2 font-semibold text-[#102820]">
                            {item.description}
                          </td>
                          <td className="px-3 py-2 text-center">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => updateFoodQty(item.id, -1)}
                                className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] font-bold cursor-pointer"
                              >
                                −
                              </button>
                              <span className="font-bold">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => updateFoodQty(item.id, 1)}
                                className="rounded border border-stone-200 px-1.5 py-0.5 text-[10px] font-bold cursor-pointer"
                              >
                                +
                              </button>
                            </div>
                          </td>
                          <td className="px-3 py-2 text-right">{formatINR(item.unitPrice)}</td>
                          <td className="px-3 py-2 text-right font-bold text-[#102820]">
                            {formatINR(item.quantity * item.unitPrice)}
                          </td>
                          <td className="px-3 py-2 text-right">
                            <button
                              type="button"
                              onClick={() => removeFoodItem(item.id)}
                              className="text-rose-600 hover:text-rose-800 cursor-pointer"
                              aria-label={`Remove ${item.description}`}
                            >
                              <Trash2 className="inline h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* Step 4: Summary & Totals */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-[#e6dfd2] bg-[#fbfaf7] p-4 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Discount Amount (₹)
                </label>
                <input
                  type="number"
                  min={0}
                  value={discountAmount}
                  onChange={(e) => setDiscountAmount(Math.max(0, Number(e.target.value) || 0))}
                  className="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-xs outline-none focus:border-[#b58b4c]"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Bill Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional remark for folio…"
                  className="h-9 w-full rounded-lg border border-stone-300 bg-white px-3 text-xs outline-none focus:border-[#b58b4c]"
                />
              </div>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#d5c39c] bg-[#faf7f0] p-4 text-xs">
              {(billType === 'room' || billType === 'combined') && (
                <div className="flex justify-between text-stone-700">
                  <span>Room Charges Subtotal</span>
                  <span className="font-bold">{formatINR(totals.roomTotal)}</span>
                </div>
              )}
              {totals.serviceTotal > 0 && (
                <div className="flex justify-between text-stone-700">
                  <span>Extra Guest / Service Charges</span>
                  <span className="font-bold">{formatINR(totals.serviceTotal)}</span>
                </div>
              )}
              {(billType === 'restaurant' || billType === 'combined') && (
                <div className="flex justify-between text-stone-700">
                  <span>Food Charges Subtotal</span>
                  <span className="font-bold">{formatINR(totals.foodTotal)}</span>
                </div>
              )}
              {totals.discount > 0 && (
                <div className="flex justify-between text-emerald-800 font-semibold">
                  <span>Discount</span>
                  <span>− {formatINR(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-stone-600">
                <span>Taxes &amp; GST ({taxPercent}%)</span>
                <span>{formatINR(totals.taxAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-[#ddd4c3] pt-2 text-base font-black text-[#102820]">
                <span>Grand Total</span>
                <span>{formatINR(totals.grandTotal)}</span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-stone-200 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-stone-300 px-4 py-2.5 text-xs font-bold text-stone-700 hover:bg-stone-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSave('Draft', false)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#b58b4c] bg-[#faf4e8] px-4 py-2.5 text-xs font-bold text-[#8a652e] hover:bg-[#f2e6ce] cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" /> Save as Draft
            </button>
            <button
              type="button"
              onClick={() => handleSave('Generated', false)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#183a31] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#235245] cursor-pointer"
            >
              Generate Bill
            </button>
            <button
              type="button"
              onClick={() => handleSave('Generated', true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-5 py-2.5 text-xs font-bold text-[#e2c283] hover:bg-[#183a31] cursor-pointer shadow-xs"
            >
              <Printer className="h-3.5 w-3.5" /> Generate &amp; Print / Download
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
