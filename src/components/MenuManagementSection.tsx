import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Edit3,
  Plus,
  RotateCcw,
  Save,
  Search,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Upload,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useHms } from '../context/HmsContext';
import { DISH_DESC_MR } from '../data/bilingualPublicCopy';
import {
  DEFAULT_FOOD_PHOTOS,
  getFoodPhotoKey,
  REMOVED_PHOTO_SENTINEL,
  resolveFoodPhotoUrl,
} from '../data/photoAssets';
import { tDishName, tFoodCategory } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { FoodCategory, FoodMenuItem } from '../types/hms';
import { formatINR } from '../utils/dateUtils';
import { readAndCompressImage } from '../utils/imageUtils';

const CATEGORIES: FoodCategory[] = [
  'Breakfast',
  'Vegetarian',
  'Non-Vegetarian',
  'Fish Thali',
  'Fish Fry',
];

interface MenuManagementSectionProps {
  allowDelete?: boolean;
  onStatusToast?: (msg: string) => void;
}

export const MenuManagementSection: React.FC<MenuManagementSectionProps> = ({
  allowDelete = true,
  onStatusToast,
}) => {
  const {
    state,
    upsertFoodMenuItem,
    deleteFoodMenuItem,
    toggleFoodAvailability,
    setPhotoOverride,
  } = useHms();
  const { foodMenu, customPhotoOverrides } = state;
  const { language, t } = useTranslation();

  const [categoryFilter, setCategoryFilter] = useState<'All' | FoodCategory>('All');
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [toast, setToast] = useState('');

  // Add New Dish state
  const [newName, setNewName] = useState('');
  const [newNameMr, setNewNameMr] = useState('');
  const [newCat, setNewCat] = useState<FoodCategory>('Breakfast');
  const [newPrice, setNewPrice] = useState('100');
  const [newDesc, setNewDesc] = useState('');
  const [newDescMr, setNewDescMr] = useState('');
  const [newAvailable, setNewAvailable] = useState(true);
  const [newPhotoPreview, setNewPhotoPreview] = useState<string | null>(null);

  // Edit Dish & Photo Modal state
  const [editTarget, setEditTarget] = useState<FoodMenuItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editNameMr, setEditNameMr] = useState('');
  const [editCat, setEditCat] = useState<FoodCategory>('Breakfast');
  const [editPrice, setEditPrice] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editDescMr, setEditDescMr] = useState('');
  const [editAvailable, setEditAvailable] = useState(true);
  const [editDraftPhoto, setEditDraftPhoto] = useState<string | undefined>(undefined);

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState<FoodMenuItem | null>(null);

  const notify = (msg: string) => {
    if (onStatusToast) {
      onStatusToast(msg);
    } else {
      setToast(msg);
    }
  };

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return foodMenu.filter((m) => {
      if (categoryFilter !== 'All' && m.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        (m.nameMr || '').toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q)
      );
    });
  }, [foodMenu, categoryFilter, search]);

  const handleNewFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file);
      setNewPhotoPreview(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleEditFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file);
      setEditDraftPhoto(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const price = Number(newPrice);
    if (!newName.trim() || !Number.isFinite(price) || price <= 0) return;

    const newId = `f-custom-${Date.now()}`;
    const item: FoodMenuItem = {
      id: newId,
      name: newName.trim(),
      nameMr: newNameMr.trim() || undefined,
      category: newCat,
      samplePrice: Math.round(price),
      isAvailable: newAvailable,
      description: newDesc.trim() || 'Freshly prepared in Sun Shine Malvan Kitchen.',
      descriptionMr: newDescMr.trim() || undefined,
      imageUrl: newPhotoPreview || undefined,
    };

    upsertFoodMenuItem(item);
    if (newPhotoPreview) {
      setPhotoOverride(getFoodPhotoKey(newId), newPhotoPreview);
    }
    notify(t('menuMgmt.savedToast', { name: tDishName(item, language) }));
    setNewName('');
    setNewNameMr('');
    setNewPrice('100');
    setNewDesc('');
    setNewDescMr('');
    setNewAvailable(true);
    setNewPhotoPreview(null);
    setShowAddForm(false);
  };

  const openEditModal = (item: FoodMenuItem) => {
    setEditTarget(item);
    setEditName(item.name);
    setEditNameMr(item.nameMr || '');
    setEditCat(item.category);
    setEditPrice(String(item.samplePrice));
    setEditDesc(item.description || '');
    setEditDescMr(item.descriptionMr || DISH_DESC_MR[item.id] || '');
    setEditAvailable(item.isAvailable);
    setEditDraftPhoto(undefined);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget) return;
    const price = Number(editPrice);
    if (!editName.trim() || !Number.isFinite(price) || price < 0) return;

    const photoKey = getFoodPhotoKey(editTarget.id);
    if (editDraftPhoto !== undefined) {
      if (editDraftPhoto === '__RESTORE__') {
        setPhotoOverride(photoKey, null);
      } else {
        setPhotoOverride(photoKey, editDraftPhoto);
      }
    }

    const updated: FoodMenuItem = {
      ...editTarget,
      name: editName.trim(),
      nameMr: editNameMr.trim() || undefined,
      category: editCat,
      samplePrice: Math.round(price),
      isAvailable: editAvailable,
      description: editDesc.trim(),
      descriptionMr: editDescMr.trim() || undefined,
      imageUrl:
        editDraftPhoto === REMOVED_PHOTO_SENTINEL
          ? REMOVED_PHOTO_SENTINEL
          : editDraftPhoto === '__RESTORE__'
            ? undefined
            : editDraftPhoto || editTarget.imageUrl,
    };

    upsertFoodMenuItem(updated);
    notify(t('menuMgmt.photoUpdatedToast', { name: tDishName(updated, language) }));
    setEditTarget(null);
    setEditDraftPhoto(undefined);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    const label = tDishName(deleteTarget, language);
    deleteFoodMenuItem(deleteTarget.id);
    notify(t('menuMgmt.deletedToast', { name: label }));
    setDeleteTarget(null);
  };

  const currentModalPhotoUrl = useMemo(() => {
    if (!editTarget) return null;
    if (editDraftPhoto === REMOVED_PHOTO_SENTINEL) return null;
    if (editDraftPhoto === '__RESTORE__') return DEFAULT_FOOD_PHOTOS[editTarget.id] ?? null;
    if (editDraftPhoto) return editDraftPhoto;
    return resolveFoodPhotoUrl(editTarget, customPhotoOverrides);
  }, [editTarget, editDraftPhoto, customPhotoOverrides]);

  const savedModalPhotoUrl = useMemo(() => {
    if (!editTarget) return null;
    return resolveFoodPhotoUrl(editTarget, customPhotoOverrides);
  }, [editTarget, customPhotoOverrides]);

  return (
    <div className="space-y-5">
      {toast && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-950"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" />
            {toast}
          </span>
          <button type="button" onClick={() => setToast('')} className="underline">
            {t('requests.dismiss')}
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#9b763f]">
            {t('menuMgmt.eyebrow')}
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-[#102820] sm:text-3xl">
            {t('menuMgmt.title', { count: foodMenu.length })}
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setShowAddForm((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#102820] px-4 py-2.5 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]"
        >
          <Plus className="h-4 w-4" />
          {showAddForm ? t('menuMgmt.closeForm') : t('menuMgmt.addNewDish')}
        </button>
      </div>

      {/* Add New Dish Form (with Image Upload & Live Preview) */}
      {showAddForm && (
        <form
          onSubmit={handleAddItem}
          className="rounded-2xl border-2 border-[#c79a55] bg-white p-5 shadow-sm sm:p-6"
        >
          <h3 className="font-display text-xl font-bold text-[#102820]">
            {t('menuMgmt.addFormTitle')}
          </h3>

          <div className="mt-4 grid gap-5 lg:grid-cols-[220px_1fr]">
            {/* Photo Upload & Preview */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-stone-600">{t('menuMgmt.imagePreview')}</p>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-dashed border-stone-300 bg-[#faf7f0]">
                {newPhotoPreview ? (
                  <img
                    src={newPhotoPreview}
                    alt="New dish preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center p-3 text-center text-[11px] text-stone-500">
                    <Camera className="mb-1.5 h-6 w-6 text-[#9b763f]" />
                    <span>{t('menuMgmt.noPhoto')}</span>
                  </div>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-[#102820] hover:bg-stone-50">
                  <Upload className="h-3.5 w-3.5 text-[#9b763f]" />
                  {newPhotoPreview ? t('menuMgmt.changeImage') : t('menuMgmt.uploadNewPhoto')}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleNewFileUpload}
                    className="hidden"
                  />
                </label>
                {newPhotoPreview && (
                  <button
                    type="button"
                    onClick={() => setNewPhotoPreview(null)}
                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    {t('menuMgmt.removeImage')}
                  </button>
                )}
              </div>
            </div>

            {/* Dish Metadata Fields */}
            <div className="space-y-3 text-xs">
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.dishName')}
                  <input
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Kombdi Vade"
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.dishNameMr')}
                  <input
                    value={newNameMr}
                    onChange={(e) => setNewNameMr(e.target.value)}
                    placeholder="कोंबडी वडे"
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.category')}
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as FoodCategory)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {tFoodCategory(c, language)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.price')}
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

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.description')}
                  <input
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder={
                      language === 'mr'
                        ? 'पारंपारिक मालवणी पद्धतीने तयार…'
                        : 'Traditional coastal preparation…'
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.descriptionMr')}
                  <input
                    value={newDescMr}
                    onChange={(e) => setNewDescMr(e.target.value)}
                    placeholder="मराठी वर्णन…"
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <label className="inline-flex items-center gap-2 font-bold text-[#102820]">
                  <input
                    type="checkbox"
                    checked={newAvailable}
                    onChange={(e) => setNewAvailable(e.target.checked)}
                    className="h-4 w-4 accent-[#183a31]"
                  />
                  {t('menuMgmt.availability')}:{' '}
                  {newAvailable ? t('common.available') : t('common.unavailable')}
                </label>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c79a55] px-5 py-2.5 text-xs font-bold text-[#102820] hover:bg-[#d8b775]"
                >
                  <Save className="h-4 w-4" />
                  {t('menuMgmt.saveDish')}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Search & Category Pills */}
      <div className="flex flex-col gap-3 rounded-2xl border border-[#e6dfd2] bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {(['All', ...CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-full px-3.5 py-2 text-xs font-bold transition ${
                categoryFilter === cat
                  ? 'bg-[#102820] text-[#e2c283]'
                  : 'border border-stone-200 bg-white text-stone-600 hover:border-[#b58b4c]'
              }`}
            >
              {tFoodCategory(cat, language)}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('common.search')}
            className="h-10 w-full rounded-xl border border-stone-200 bg-[#fbfaf7] pl-9 pr-3 text-xs outline-none focus:border-[#b58b4c]"
          />
        </div>
      </div>

      {/* Menu Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visibleItems.map((item) => {
          const photoUrl = resolveFoodPhotoUrl(item, customPhotoOverrides);
          const displayName = tDishName(item, language);
          const displayDesc =
            language === 'mr'
              ? item.descriptionMr || DISH_DESC_MR[item.id] || item.description
              : item.description;

          return (
            <div
              key={item.id}
              className={`flex flex-col justify-between overflow-hidden rounded-2xl border bg-white shadow-xs transition hover:shadow-md ${
                item.isAvailable ? 'border-[#e6dfd2]' : 'border-rose-200 opacity-85'
              }`}
            >
              <div>
                <div className="relative aspect-[4/3] bg-[#ece7dc]">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={displayName}
                      loading="lazy"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center px-4 text-center text-xs text-stone-500">
                      <UtensilsCrossed className="mb-1 h-6 w-6 text-[#9b763f]" />
                      <span>{t('menuMgmt.noPhoto')}</span>
                    </div>
                  )}
                  <span className="absolute left-3 top-3 rounded-full bg-[#102820]/90 px-2.5 py-0.5 text-[10px] font-bold text-[#e2c283]">
                    {tFoodCategory(item.category, language)}
                  </span>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-[#102820]">
                      {displayName}
                    </h3>
                    <span className="shrink-0 text-sm font-black text-[#9b763f]">
                      {formatINR(item.samplePrice)}
                    </span>
                  </div>
                  {language === 'en' && item.nameMr && (
                    <p className="text-[11px] text-stone-500">{item.nameMr}</p>
                  )}
                  {displayDesc && (
                    <p className="mt-1.5 line-clamp-2 text-[11px] leading-4 text-stone-500">
                      {displayDesc}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2.5 border-t border-stone-100 bg-[#fbfaf7] px-4 py-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="flex items-center gap-1 text-xs font-bold text-[#102820]">
                    <span>₹</span>
                    <input
                      type="number"
                      min={0}
                      value={item.samplePrice}
                      onChange={(e) => {
                        const next = Number(e.target.value);
                        if (Number.isFinite(next) && next >= 0) {
                          upsertFoodMenuItem({ ...item, samplePrice: next });
                        }
                      }}
                      aria-label={`Price for ${displayName}`}
                      className="h-8 w-16 rounded-lg border border-stone-200 bg-white px-2 text-right font-bold"
                    />
                  </label>

                  <button
                    type="button"
                    onClick={() => toggleFoodAvailability(item.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                      item.isAvailable
                        ? 'bg-emerald-100 text-emerald-900'
                        : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {item.isAvailable ? (
                      <>
                        <ToggleRight className="h-3.5 w-3.5" /> {t('common.available')}
                      </>
                    ) : (
                      <>
                        <ToggleLeft className="h-3.5 w-3.5" /> {t('common.unavailable')}
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#102820] px-3 py-2 text-[11px] font-bold text-[#e2c283] hover:bg-[#183a31]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('menuMgmt.managePhoto')}
                  </button>

                  {allowDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`${t('menuMgmt.deleteDish')} ${displayName}`}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-white px-2.5 py-2 text-[11px] font-bold text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Edit Dish & Food Photograph Modal */}
      {editTarget && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#d5c39c] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#102820] px-6 py-4 text-white">
              <div>
                <h3 className="font-display text-lg font-bold">
                  {t('menuMgmt.editModalTitle')}
                </h3>
                <p className="text-xs text-[#e2c283]">{tDishName(editTarget, language)}</p>
              </div>
              <button
                type="button"
                onClick={() => setEditTarget(null)}
                className="rounded-lg p-1.5 text-white/80 hover:bg-white/10"
                aria-label={t('common.close')}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-5 p-5 sm:p-6">
              {/* Current vs New Image Preview */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    {t('menuMgmt.currentPhoto')}
                  </p>
                  <div className="aspect-[4/3] overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f0]">
                    {savedModalPhotoUrl ? (
                      <img
                        src={savedModalPhotoUrl}
                        alt={editTarget.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-xs text-stone-400">
                        <UtensilsCrossed className="mb-1 h-5 w-5" />
                        {t('menuMgmt.noPhoto')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9b763f]">
                    {t('menuMgmt.imagePreview')}
                  </p>
                  <div className="aspect-[4/3] overflow-hidden rounded-xl border-2 border-dashed border-[#c79a55]/60 bg-[#faf7f0]">
                    {currentModalPhotoUrl ? (
                      <img
                        src={currentModalPhotoUrl}
                        alt="Preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-xs text-stone-400">
                        <UtensilsCrossed className="mb-1 h-5 w-5" />
                        {t('menuMgmt.noPhoto')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Photo Actions */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e6dfd2] bg-[#fbfaf7] p-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#102820] px-3.5 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]">
                  <Upload className="h-3.5 w-3.5" />
                  {currentModalPhotoUrl
                    ? t('menuMgmt.changeImage')
                    : t('menuMgmt.uploadNewPhoto')}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleEditFileUpload}
                    className="hidden"
                  />
                </label>

                {currentModalPhotoUrl && (
                  <button
                    type="button"
                    onClick={() => setEditDraftPhoto(REMOVED_PHOTO_SENTINEL)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('menuMgmt.removeImage')}
                  </button>
                )}

                {DEFAULT_FOOD_PHOTOS[editTarget.id] && (
                  <button
                    type="button"
                    onClick={() => setEditDraftPhoto('__RESTORE__')}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t('menuMgmt.restoreDefault')}
                  </button>
                )}
              </div>

              {/* Dish Text Fields */}
              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.dishName')}
                  <input
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.dishNameMr')}
                  <input
                    value={editNameMr}
                    onChange={(e) => setEditNameMr(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.category')}
                  <select
                    value={editCat}
                    onChange={(e) => setEditCat(e.target.value as FoodCategory)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {tFoodCategory(c, language)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.price')}
                  <input
                    required
                    type="number"
                    min={0}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3"
                  />
                </label>
              </div>

              <div className="grid gap-3 text-xs sm:grid-cols-2">
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.description')}
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 p-2.5"
                  />
                </label>
                <label className="font-semibold text-stone-600">
                  {t('menuMgmt.descriptionMr')}
                  <textarea
                    rows={2}
                    value={editDescMr}
                    onChange={(e) => setEditDescMr(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-stone-200 p-2.5"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-[#102820]">
                <input
                  type="checkbox"
                  checked={editAvailable}
                  onChange={(e) => setEditAvailable(e.target.checked)}
                  className="h-4 w-4 accent-[#183a31]"
                />
                {t('menuMgmt.availability')}:{' '}
                {editAvailable ? t('common.available') : t('common.unavailable')}
              </label>

              <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditTarget(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c79a55] px-5 py-2 text-xs font-bold text-[#102820] hover:bg-[#d8b775]"
                >
                  <Save className="h-4 w-4" />
                  {t('menuMgmt.saveChanges')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-[110] grid place-items-center bg-[#102820]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="font-display text-lg font-bold text-[#102820]">
              {t('menuMgmt.confirmDeleteTitle')}
            </h3>
            <p className="mt-2 text-xs leading-5 text-stone-600">
              {t('menuMgmt.confirmDeleteMsg', { name: tDishName(deleteTarget, language) })}
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
              >
                {t('common.cancel')}
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                className="rounded-xl bg-rose-700 px-4 py-2 text-xs font-bold text-white hover:bg-rose-800"
              >
                {t('menuMgmt.confirmDeleteBtn')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
