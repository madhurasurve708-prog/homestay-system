import React, { useMemo, useState } from 'react';
import {
  ChefHat,
  Clock3,
  Plus,
  Search,
  ToggleLeft,
  ToggleRight,
  UtensilsCrossed,
} from 'lucide-react';
import type { FoodCategory, FoodMenuItem, FoodOrder, FoodOrderStatus } from '../types/hms';
import { formatINR } from '../utils/dateUtils';

const DISH_PHOTOS: Record<string, string> = {
  'f-bf-1': 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=640&q=75',
  'f-bf-2': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=640&q=75',
  'f-bf-3': 'https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=640&q=75',
  'f-bf-4': 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=640&q=75',
  'f-bf-5': 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=640&q=75',
  'f-bf-6': 'https://images.unsplash.com/photo-1606755962773-d324e0a13086?auto=format&fit=crop&w=640&q=75',
  'f-bf-7': 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=640&q=75',
  'f-bf-8': 'https://images.unsplash.com/photo-1604152135912-04a022e23696?auto=format&fit=crop&w=640&q=75',
  'f-veg-1': 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=640&q=75',
  'f-veg-2': 'https://images.unsplash.com/photo-1596797038530-2c107229654b?auto=format&fit=crop&w=640&q=75',
  'f-nveg-1': 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=640&q=75',
  'f-nveg-2': 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=640&q=75',
  'f-fth-1': 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47?auto=format&fit=crop&w=640&q=75',
  'f-fth-2': 'https://images.unsplash.com/photo-1631292784640-2b24be784d5d?auto=format&fit=crop&w=640&q=75',
  'f-fth-3': 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=640&q=75',
  'f-fth-4': 'https://images.unsplash.com/photo-1574484284002-952d92456975?auto=format&fit=crop&w=640&q=75',
  'f-fth-5': 'https://images.unsplash.com/photo-1567337710282-00832b415979?auto=format&fit=crop&w=640&q=75',
  'f-ffr-1': 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=640&q=75',
  'f-ffr-2': 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=640&q=75',
  'f-ffr-3': 'https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=640&q=75',
  'f-ffr-4': 'https://images.unsplash.com/photo-1600891964599-f61ba0e24092?auto=format&fit=crop&w=640&q=75',
  'f-ffr-5': 'https://images.unsplash.com/photo-1559847844-5315695dadae?auto=format&fit=crop&w=640&q=75',
};

const CATEGORIES: FoodCategory[] = [
  'Breakfast',
  'Vegetarian',
  'Non-Vegetarian',
  'Fish Thali',
  'Fish Fry',
];

interface AdminMenuManagementProps {
  foodMenu: FoodMenuItem[];
  onUpsertMenuItem: (item: FoodMenuItem) => void;
  onToggleAvailability: (itemId: string) => void;
}

export const AdminMenuManagementPage: React.FC<AdminMenuManagementProps> = ({
  foodMenu,
  onUpsertMenuItem,
  onToggleAvailability,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodCategory>('All');
  const [newName, setNewName] = useState('');
  const [newNameMr, setNewNameMr] = useState('');
  const [newCat, setNewCat] = useState<FoodCategory>('Breakfast');
  const [newPrice, setNewPrice] = useState('100');
  const [newDesc, setNewDesc] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const visibleItems = useMemo(
    () =>
      categoryFilter === 'All'
        ? foodMenu
        : foodMenu.filter((m) => m.category === categoryFilter),
    [foodMenu, categoryFilter]
  );

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(newPrice);
    if (!newName.trim() || !Number.isFinite(price) || price <= 0) return;
    onUpsertMenuItem({
      id: `f-custom-${Date.now()}`,
      name: newName.trim(),
      nameMr: newNameMr.trim() || undefined,
      category: newCat,
      samplePrice: Math.round(price),
      isAvailable: true,
      description: newDesc.trim() || 'Freshly prepared in Sun Shine Malvan Kitchen.',
    });
    setNewName('');
    setNewNameMr('');
    setNewPrice('100');
    setNewDesc('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6dfd2] bg-white p-6 shadow-xs">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b763f]">
            Restaurant Administration · Menu &amp; Tariffs
          </p>
          <h2 className="mt-1 font-display text-3xl font-bold text-[#102820]">
            Malvani Kitchen Menu ({foodMenu.length} Items)
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-4 py-2.5 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? 'Close New Dish Form' : 'Add Demo Menu Item'}
        </button>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddItem}
          className="rounded-2xl border-2 border-[#c79a55] bg-white p-6 shadow-sm"
        >
          <h3 className="font-display text-xl font-bold text-[#102820]">Add New Kitchen Dish</h3>
          <div className="mt-4 grid gap-4 sm:grid-cols-4 text-xs">
            <label className="font-semibold text-stone-600">
              Dish Name *
              <input
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Kombdi Vade"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
              />
            </label>
            <label className="font-semibold text-stone-600">
              Marathi Name (optional)
              <input
                value={newNameMr}
                onChange={(e) => setNewNameMr(e.target.value)}
                placeholder="कोंबडी वडे"
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
              />
            </label>
            <label className="font-semibold text-stone-600">
              Category
              <select
                value={newCat}
                onChange={(e) => setNewCat(e.target.value as FoodCategory)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
            <label className="font-semibold text-stone-600">
              Price (₹) *
              <input
                required
                type="number"
                min={1}
                value={newPrice}
                onChange={(e) => setNewPrice(e.target.value)}
                className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
              />
            </label>
          </div>
          <label className="mt-3 block text-xs font-semibold text-stone-600">
            Description
            <input
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="Traditional coastal preparation…"
              className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
            />
          </label>
          <div className="mt-4 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#c79a55] px-5 py-2.5 text-xs font-bold text-[#102820]"
            >
              Save Dish to Menu
            </button>
          </div>
        </form>
      )}

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {(['All', ...CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoryFilter(cat)}
            className={`rounded-full px-4 py-2 text-xs font-bold transition ${
              categoryFilter === cat
                ? 'bg-[#102820] text-[#e2c283]'
                : 'border border-stone-200 bg-white text-stone-600 hover:border-[#b58b4c]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Menu Cards Grid with Photos & Inline Price Editor */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item) => (
          <div
            key={item.id}
            className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs ${
              item.isAvailable ? 'border-[#e6dfd2]' : 'border-rose-200 opacity-80'
            }`}
          >
            <div>
              <div className="relative h-36 bg-[#ece7dc]">
                {DISH_PHOTOS[item.id] ? (
                  <img
                    src={DISH_PHOTOS[item.id]}
                    alt={item.name}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="grid h-full place-items-center text-xs text-stone-500">
                    <UtensilsCrossed className="h-6 w-6 text-[#9b763f]" />
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-[#102820]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#e2c283]">
                  {item.category}
                </span>
              </div>

              <div className="p-4">
                <h3 className="font-display text-lg font-bold text-[#102820]">{item.name}</h3>
                {item.nameMr && <p className="text-[11px] text-stone-500">{item.nameMr}</p>}
                {item.description && (
                  <p className="mt-1.5 text-[11px] leading-4 text-stone-500">{item.description}</p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-[#fbfaf7] px-4 py-3">
              <label className="flex items-center gap-1 text-xs font-bold text-[#102820]">
                <span>₹</span>
                <input
                  type="number"
                  min={0}
                  defaultValue={item.samplePrice}
                  onBlur={(e) => {
                    const next = Number(e.target.value);
                    if (Number.isFinite(next) && next >= 0 && next !== item.samplePrice) {
                      onUpsertMenuItem({ ...item, samplePrice: next });
                    }
                  }}
                  aria-label={`Price for ${item.name}`}
                  className="h-8 w-16 rounded-lg border border-stone-200 bg-white px-2 text-right font-bold"
                />
              </label>

              <button
                type="button"
                onClick={() => onToggleAvailability(item.id)}
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                  item.isAvailable
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {item.isAvailable ? (
                  <>
                    <ToggleRight className="h-3.5 w-3.5" /> Available
                  </>
                ) : (
                  <>
                    <ToggleLeft className="h-3.5 w-3.5" /> Unavailable
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

interface AdminRestaurantOrdersMonitorProps {
  foodOrders: FoodOrder[];
}

export const AdminRestaurantOrdersMonitor: React.FC<AdminRestaurantOrdersMonitorProps> = ({
  foodOrders,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | FoodOrderStatus>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foodOrders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        (o.roomNumber || '').toLowerCase().includes(q) ||
        o.phone.includes(q)
      );
    });
  }, [foodOrders, search, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#d5ad67]/40 bg-[#102820] px-6 py-5 text-white">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#e2c283]">
            Read-Only Kitchen Visibility
          </p>
          <h2 className="mt-1 font-display text-3xl">
            Live Restaurant Orders Monitor ({filtered.length})
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#efdbad]">
          <ChefHat className="h-4 w-4" />
          Accept / Preparing / Ready / Served actions belong to Kitchen Staff
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
        <div className="relative min-w-60 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order ID, customer name, phone or room…"
            className="h-10 w-full rounded-xl border border-stone-200 bg-[#fbfaf7] pl-9 pr-3 text-xs outline-none focus:border-[#b58b4c]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | FoodOrderStatus)}
          aria-label="Filter restaurant orders by status"
          className="h-10 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="Accepted">Accepted</option>
          <option value="Preparing">Preparing</option>
          <option value="Ready">Ready</option>
          <option value="Served">Served</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {filtered.map((ord) => (
          <article
            key={ord.id}
            className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs"
          >
            <div className="flex flex-wrap items-start justify-between gap-2 border-b border-stone-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded-lg bg-[#102820] px-2.5 py-0.5 font-mono text-xs font-bold text-[#e2c283]">
                    {ord.orderCode}
                  </span>
                  <span className="rounded-full bg-[#f4efe4] px-2.5 py-0.5 text-[10px] font-bold text-[#8a652e]">
                    {ord.orderType} · {ord.meal}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[#102820]">{ord.customerName}</p>
                <p className="text-xs text-stone-500">
                  {ord.phone}
                  {ord.roomNumber ? ` · Room #${ord.roomNumber}` : ''}
                  {ord.tableNumber ? ` · ${ord.tableNumber}` : ''}
                </p>
              </div>
              <div className="text-right">
                <span className="inline-block rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
                  {ord.status}
                </span>
                <p className="mt-1 text-sm font-black text-[#102820]">
                  {formatINR(ord.totalAmount)}
                </p>
              </div>
            </div>

            <ul className="mt-3 space-y-1 text-xs text-stone-700">
              {ord.items.map((it, idx) => (
                <li key={`${it.menuItemId}-${idx}`} className="flex justify-between">
                  <span>
                    {it.name} × {it.quantity}
                  </span>
                  <span className="font-semibold">{formatINR(it.quantity * it.unitPrice)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1">
                <ChefHat className="h-3.5 w-3.5 text-[#9b763f]" />
                Updated by: <strong>{ord.assignedKitchenStaff || 'Kitchen Queue'}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" />
                {new Date(ord.updatedAt).toLocaleString('en-IN')}
              </span>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-xs text-stone-500 md:col-span-2">
            No restaurant orders match your filter criteria.
          </div>
        )}
      </div>
    </div>
  );
};

