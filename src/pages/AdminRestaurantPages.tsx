import React, { useMemo, useState } from 'react';
import { ChefHat, Clock3, Search } from 'lucide-react';
import { MenuManagementSection } from '../components/MenuManagementSection';
import { PaymentStatusBadge } from '../components/StatusBadge';
import { useHms } from '../context/HmsContext';
import { resolveFoodPhotoUrl } from '../data/photoAssets';
import {
  tDishName,
  tMeal,
  tOrderStatus,
  tOrderType,
} from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { FoodOrder, FoodOrderStatus } from '../types/hms';
import { formatINR } from '../utils/dateUtils';

interface AdminMenuManagementProps {
  onStatusToast?: (msg: string) => void;
}

export const AdminMenuManagementPage: React.FC<AdminMenuManagementProps> = ({
  onStatusToast,
}) => <MenuManagementSection allowDelete onStatusToast={onStatusToast} />;

interface AdminRestaurantOrdersMonitorProps {
  foodOrders: FoodOrder[];
}

export const AdminRestaurantOrdersMonitor: React.FC<AdminRestaurantOrdersMonitorProps> = ({
  foodOrders,
}) => {
  const { state } = useHms();
  const { foodMenu, customPhotoOverrides } = state;
  const { language, t } = useTranslation();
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
            {t('admin.ordersMonitor.eyebrow')}
          </p>
          <h2 className="mt-1 font-display text-2xl sm:text-3xl">
            {t('admin.ordersMonitor.title', { count: filtered.length })}
          </h2>
        </div>
        <div className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-[#efdbad]">
          <ChefHat className="h-4 w-4 shrink-0" />
          <span>{t('admin.ordersMonitor.roleNote')}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('admin.ordersMonitor.searchPlaceholder')}
            className="h-10 w-full rounded-xl border border-stone-200 bg-[#fbfaf7] pl-9 pr-3 text-xs outline-none focus:border-[#b58b4c]"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'All' | FoodOrderStatus)}
          aria-label="Filter restaurant orders by status"
          className="h-10 rounded-xl border border-stone-200 bg-[#fbfaf7] px-3 text-xs font-semibold outline-none focus:border-[#b58b4c]"
        >
          <option value="All">{t('admin.ordersMonitor.allStatuses')}</option>
          {(['Pending', 'Accepted', 'Preparing', 'Ready', 'Served', 'Completed', 'Cancelled'] as const).map(
            (st) => (
              <option key={st} value={st}>
                {tOrderStatus(st, language)}
              </option>
            )
          )}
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
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-[#102820] px-2.5 py-0.5 font-mono text-xs font-bold text-[#e2c283]">
                    {ord.orderCode}
                  </span>
                  <span className="rounded-full bg-[#f4efe4] px-2.5 py-0.5 text-[10px] font-bold text-[#8a652e]">
                    {tOrderType(ord.orderType, language)} · {tMeal(ord.meal, language)}
                  </span>
                </div>
                <p className="mt-2 text-base font-bold text-[#102820]">{ord.customerName}</p>
                <p className="text-xs text-stone-500">
                  {ord.phone}
                  {ord.roomNumber ? ` · ${t('common.room')} #${ord.roomNumber}` : ''}
                  {ord.tableNumber ? ` · ${ord.tableNumber}` : ''}
                </p>
              </div>
              <div className="text-right">
                <div className="flex flex-col items-end gap-1">
                  <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-bold text-amber-900">
                    {tOrderStatus(ord.status, language)}
                  </span>
                  <PaymentStatusBadge status={ord.paymentStatus} />
                </div>
                <p className="mt-1.5 text-sm font-black text-[#102820]">
                  {formatINR(ord.totalAmount)}
                </p>
              </div>
            </div>

            <ul className="mt-3 space-y-2 text-xs text-stone-700">
              {ord.items.map((it, idx) => {
                const menuItem = foodMenu.find((m) => m.id === it.menuItemId);
                const itemPhoto = menuItem
                  ? resolveFoodPhotoUrl(menuItem, customPhotoOverrides)
                  : resolveFoodPhotoUrl({ id: it.menuItemId }, customPhotoOverrides);
                const label = menuItem ? tDishName(menuItem, language) : it.name;

                return (
                  <li
                    key={`${it.menuItemId}-${idx}`}
                    className="flex items-center justify-between gap-2 rounded-xl bg-[#fbfaf7] px-3 py-1.5"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      {itemPhoto && (
                        <img
                          src={itemPhoto}
                          alt={label}
                          className="h-8 w-8 shrink-0 rounded-lg object-cover"
                        />
                      )}
                      <span className="truncate font-semibold">
                        {label} × {it.quantity}
                      </span>
                    </span>
                    <span className="shrink-0 font-semibold">
                      {formatINR(it.quantity * it.unitPrice)}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-[11px] text-stone-500">
              <span className="inline-flex items-center gap-1">
                <ChefHat className="h-3.5 w-3.5 text-[#9b763f]" />
                {t('admin.ordersMonitor.updatedBy')}{' '}
                <strong>{ord.assignedKitchenStaff || t('admin.ordersMonitor.kitchenQueue')}</strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock3 className="h-3.5 w-3.5" />
                {new Date(ord.updatedAt).toLocaleString(language === 'mr' ? 'mr-IN' : 'en-IN')}
              </span>
            </div>
          </article>
        ))}
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center text-xs text-stone-500 md:col-span-2">
            {t('admin.ordersMonitor.noOrders')}
          </div>
        )}
      </div>
    </div>
  );
};
