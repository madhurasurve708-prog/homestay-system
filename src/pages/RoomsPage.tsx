import React, { useMemo, useState } from 'react';
import {
  BedDouble,
  CalendarPlus,
  CheckCircle2,
  Edit3,
  RotateCcw,
  Save,
  Search,
  SlidersHorizontal,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { PropertyPhoto } from '../components/PropertyPhoto';
import { RoomStatusBadge } from '../components/StatusBadge';
import { ROOM_DESC_MR } from '../data/bilingualPublicCopy';
import {
  getRoomPhotoKey,
  PHOTO_ASSETS,
  REMOVED_PHOTO_SENTINEL,
  resolveRoomPhotoUrl,
} from '../data/photoAssets';
import { tRoomCategory, tRoomName, tRoomStatus } from '../i18n/labelHelpers';
import { useTranslation } from '../i18n/LanguageContext';
import type { Booking, Room, RoomCategory, RoomStatus } from '../types/hms';
import { formatShortDate } from '../utils/dateUtils';
import { readAndCompressImage } from '../utils/imageUtils';

interface RoomsPageProps {
  rooms: Room[];
  bookings: Booking[];
  customPhotoOverrides: Record<string, string>;
  onUpdateStatus: (roomNumber: string, status: RoomStatus) => void;
  onUpdateRate: (roomNumber: string, rate: number) => void;
  onUpdateRoomDetails?: (
    roomNumber: string,
    patch: Partial<
      Pick<Room, 'name' | 'category' | 'categoryGroup' | 'roomType' | 'description' | 'sampleRatePerNight' | 'status'>
    >
  ) => void;
  onSetPhotoOverride?: (photoId: string, dataUrl: string | null) => void;
  onOpenNewBooking: (roomNumber: string) => void;
  onConfigureAllocation?: (standardCount: number, deluxeCount: number) => Promise<void>;
}

export const RoomsPage: React.FC<RoomsPageProps> = ({
  rooms,
  bookings,
  customPhotoOverrides,
  onUpdateStatus,
  onUpdateRate,
  onUpdateRoomDetails,
  onSetPhotoOverride,
  onOpenNewBooking,
  onConfigureAllocation,
}) => {
  const { language, t } = useTranslation();
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Standard' | 'Deluxe'>('All');
  const [statusFilter, setStatusFilter] = useState<'All' | RoomStatus>('All');
  const [search, setSearch] = useState('');

  const initialStandard = rooms.filter(
    (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Standard'
  ).length;
  const [standardCount, setStandardCount] = useState(initialStandard || 5);
  const [allocBusy, setAllocBusy] = useState(false);
  const [allocMessage, setAllocMessage] = useState('');
  const [toast, setToast] = useState('');

  // Room & Photograph Editor Modal state
  const [editRoom, setEditRoom] = useState<Room | null>(null);
  const [editCategoryGroup, setEditCategoryGroup] = useState<'Standard' | 'Deluxe'>('Standard');
  const [editDescription, setEditDescription] = useState('');
  const [editRate, setEditRate] = useState('');
  const [draftPhoto, setDraftPhoto] = useState<string | undefined>(undefined);

  const filteredRooms = useMemo(() => {
    return rooms.filter((r) => {
      const group = r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
      if (categoryFilter === 'Standard' && group !== 'Standard') return false;
      if (categoryFilter === 'Deluxe' && group !== 'Deluxe') return false;
      if (statusFilter !== 'All' && r.status !== statusFilter) return false;
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        if (
          !r.roomNumber.toLowerCase().includes(q) &&
          !r.name.toLowerCase().includes(q) &&
          !r.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [rooms, categoryFilter, statusFilter, search]);

  const counts = useMemo(
    () => ({
      total: rooms.length,
      standard: rooms.filter(
        (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Standard'
      ).length,
      deluxe: rooms.filter(
        (r) => (r.categoryGroup || (r.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Deluxe'
      ).length,
    }),
    [rooms]
  );

  const saveAllocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onConfigureAllocation) return;
    setAllocBusy(true);
    setAllocMessage('');
    try {
      await onConfigureAllocation(standardCount, 9 - standardCount);
      setAllocMessage(
        language === 'mr'
          ? `९ रूम्स अद्ययावत केल्या: ${standardCount} स्टँडर्ड आणि ${9 - standardCount} डीलक्स.`
          : `Updated 9 rooms: ${standardCount} Standard and ${9 - standardCount} Deluxe.`
      );
    } catch (err) {
      setAllocMessage(err instanceof Error ? err.message : 'Failed to update allocation.');
    } finally {
      setAllocBusy(false);
    }
  };

  const openRoomEditor = (room: Room) => {
    const group = room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard');
    setEditRoom(room);
    setEditCategoryGroup(group);
    setEditDescription(room.description || '');
    setEditRate(String(room.sampleRatePerNight));
    setDraftPhoto(undefined);
  };

  const handleRoomFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await readAndCompressImage(file);
      setDraftPhoto(dataUrl);
    } catch {
      // ignore invalid file
    }
    e.target.value = '';
  };

  const handleSaveRoomChanges = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editRoom) return;

    const photoKey = getRoomPhotoKey(editRoom.roomNumber);
    if (onSetPhotoOverride && draftPhoto !== undefined) {
      if (draftPhoto === '__RESTORE__') {
        onSetPhotoOverride(photoKey, null);
      } else {
        onSetPhotoOverride(photoKey, draftPhoto);
      }
    }

    if (onUpdateRoomDetails) {
      const nextCategory: RoomCategory =
        editCategoryGroup === 'Deluxe' ? 'Deluxe Room' : 'Standard Room';
      const nextRoomType: Room['roomType'] =
        editCategoryGroup === 'Deluxe'
          ? 'Deluxe Sea-Facing'
          : editRoom.roomNumber === 'S1' || editRoom.roomNumber === 'S2'
            ? 'Standard Cottage'
            : 'Standard Room';
      const parsedRate = Number(editRate);

      onUpdateRoomDetails(editRoom.roomNumber, {
        categoryGroup: editCategoryGroup,
        category: nextCategory,
        roomType: nextRoomType,
        description: editDescription.trim(),
        sampleRatePerNight:
          Number.isFinite(parsedRate) && parsedRate >= 0
            ? Math.round(parsedRate)
            : editRoom.sampleRatePerNight,
      });
    }

    setToast(t('roomMgmt.savedToast', { room: editRoom.roomNumber }));
    setEditRoom(null);
    setDraftPhoto(undefined);
  };

  const savedModalRoomPhoto = useMemo(() => {
    if (!editRoom) return null;
    return resolveRoomPhotoUrl(editRoom, customPhotoOverrides);
  }, [editRoom, customPhotoOverrides]);

  const previewModalRoomPhoto = useMemo(() => {
    if (!editRoom) return null;
    if (draftPhoto === REMOVED_PHOTO_SENTINEL) return null;
    if (draftPhoto === '__RESTORE__') {
      return PHOTO_ASSETS[editRoom.photoId]?.url ?? '/images/verified/photo-1.jpg';
    }
    if (draftPhoto) return draftPhoto;
    return savedModalRoomPhoto;
  }, [editRoom, draftPhoto, savedModalRoomPhoto]);

  return (
    <div className="space-y-6">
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

      {/* Room Management Header */}
      <div className="rounded-2xl border border-[#e6dfd2] bg-white p-5 shadow-xs sm:p-6">
        <h2 className="font-display text-2xl font-bold text-[#102820] sm:text-3xl">
          {t('roomMgmt.title')}
        </h2>
        <p className="mt-1 text-xs text-stone-500">{t('roomMgmt.subtitle')}</p>
      </div>

      {/* 9-Room Category Allocation Control */}
      {onConfigureAllocation && (
        <form
          onSubmit={saveAllocation}
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e3dacb] bg-white p-5 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f3efe6] text-[#9b763f]">
              <SlidersHorizontal className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-display text-xl text-[#18362e]">{t('roomMgmt.allocTitle')}</h3>
              <p className="text-xs text-stone-500">{t('roomMgmt.allocSub')}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <label className="flex items-center gap-2">
              {t('roomMgmt.stdRoomsLabel')}
              <input
                type="number"
                min={0}
                max={9}
                value={standardCount}
                onChange={(e) => setStandardCount(Math.max(0, Math.min(9, Number(e.target.value))))}
                className="h-9 w-16 rounded-lg border border-stone-300 px-2 text-center"
              />
            </label>
            <span className="rounded-lg bg-[#f4efe4] px-3 py-2 text-[#18362e]">
              {t('roomMgmt.dlxRoomsLabel')} {9 - standardCount}
            </span>
            <button
              type="submit"
              disabled={allocBusy}
              className="rounded-xl bg-[#183a31] px-4 py-2 text-white hover:bg-[#245247]"
            >
              {allocBusy ? t('roomMgmt.saving') : t('roomMgmt.applyAlloc')}
            </button>
          </div>
          {allocMessage && (
            <p className="w-full text-xs font-semibold text-emerald-800">{allocMessage}</p>
          )}
        </form>
      )}

      {/* Filter Bar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:p-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex flex-wrap rounded-xl border border-stone-200 bg-stone-50 p-1">
            {[
              { id: 'All', label: `${t('common.all')} (${counts.total})` },
              {
                id: 'Standard',
                label: `${tRoomCategory('Standard', language)} (${counts.standard})`,
              },
              {
                id: 'Deluxe',
                label: `${tRoomCategory('Deluxe', language)} (${counts.deluxe})`,
              },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setCategoryFilter(item.id as 'All' | 'Standard' | 'Deluxe')}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  categoryFilter === item.id
                    ? 'bg-[#183a31] text-white'
                    : 'text-stone-700 hover:text-stone-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap rounded-xl border border-stone-200 bg-stone-50 p-1">
            {(['All', 'Available', 'Occupied', 'Maintenance'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                  statusFilter === st ? 'bg-[#b58b4c] text-white' : 'text-stone-600'
                }`}
              >
                {st === 'All' ? t('common.all') : tRoomStatus(st, language)}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('rooms.searchPlaceholder')}
            className="w-full rounded-xl border border-stone-200 bg-stone-50 py-2 pl-10 pr-3 text-xs text-stone-900 focus:border-[#183a31] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* 9 Room Cards */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {filteredRooms.map((room) => {
          const isDeluxe =
            (room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) ===
            'Deluxe';
          const activeBooking = bookings.find(
            (b) =>
              b.roomNumber === room.roomNumber &&
              (b.status === 'Checked-in' ||
                b.status === 'Confirmed' ||
                b.status === 'Accepted' ||
                b.status === 'Pending')
          );
          const displayDesc =
            language === 'mr'
              ? room.description || ROOM_DESC_MR[isDeluxe ? 'Deluxe' : 'Standard']
              : room.description || room.notes;

          return (
            <article
              key={room.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
            >
              <div className="relative">
                <PropertyPhoto
                  photoId={room.photoId}
                  directOverrideKey={getRoomPhotoKey(room.roomNumber)}
                  customOverrides={customPhotoOverrides}
                  aspectClass="aspect-[16/10]"
                  slotTitle={`${t('common.room')} ${room.roomNumber} (${tRoomCategory(
                    room.category,
                    language
                  )})`}
                />
                <div className="absolute left-3.5 top-3.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-xl bg-stone-950/90 px-3 py-1 text-xs font-black text-white">
                    {room.roomNumber}
                  </span>
                  <span
                    className={`rounded-xl px-2.5 py-1 text-xs font-bold ${
                      isDeluxe ? 'bg-[#b58b4c] text-white' : 'bg-white/95 text-[#183a31]'
                    }`}
                  >
                    {tRoomCategory(room.category, language)}
                  </span>
                </div>
                <div className="absolute right-3.5 top-3.5">
                  <RoomStatusBadge status={room.status} compact />
                </div>
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="font-display text-xl font-bold text-stone-900">
                        {tRoomName(room, language)}
                      </h4>
                      <p className="mt-1 flex items-center gap-1 text-xs text-stone-600">
                        <Users className="h-4 w-4 text-stone-500" />
                        <span>
                          {t('roomMgmt.capacity')}: <strong>{room.capacity}</strong> (
                          {t('roomMgmt.max')} {room.maxCapacity})
                        </span>
                      </p>
                    </div>

                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-2 text-right">
                      <p className="text-[10px] font-bold text-stone-500">
                        {t('roomMgmt.ratePerNight')}
                      </p>
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-xs font-bold text-stone-600">₹</span>
                        <input
                          type="number"
                          min={0}
                          step={100}
                          value={room.sampleRatePerNight}
                          onChange={(e) => onUpdateRate(room.roomNumber, Number(e.target.value))}
                          className="w-20 rounded-md border border-stone-300 bg-white px-2 py-0.5 text-right text-xs font-bold text-stone-900"
                        />
                      </div>
                    </div>
                  </div>

                  {displayDesc && (
                    <p className="mt-2.5 line-clamp-2 text-xs leading-5 text-stone-600">
                      {displayDesc}
                    </p>
                  )}

                  {activeBooking && (
                    <div className="mt-3 rounded-xl border border-sky-200 bg-sky-50/70 p-3 text-xs text-sky-950">
                      <p className="font-bold">
                        {t('common.guest')}: {activeBooking.guest.fullName}
                      </p>
                      <p className="mt-0.5 text-sky-900">
                        {formatShortDate(activeBooking.checkInDate, language)} →{' '}
                        {formatShortDate(activeBooking.checkOutDate, language)}
                      </p>
                    </div>
                  )}
                </div>

                <div className="space-y-2.5 border-t border-stone-200 pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <select
                      value={room.status}
                      onChange={(e) => onUpdateStatus(room.roomNumber, e.target.value as RoomStatus)}
                      className="rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-900"
                    >
                      <option value="Available">{tRoomStatus('Available', language)}</option>
                      <option value="Occupied">{tRoomStatus('Occupied', language)}</option>
                      <option value="Booked">{tRoomStatus('Booked', language)}</option>
                      <option value="Maintenance">{tRoomStatus('Maintenance', language)}</option>
                    </select>

                    <button
                      type="button"
                      disabled={room.status === 'Maintenance'}
                      onClick={() => onOpenNewBooking(room.roomNumber)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#183a31] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#245247] disabled:opacity-45"
                    >
                      <CalendarPlus className="h-4 w-4 text-amber-300" />
                      {t('roomMgmt.bookRoom')}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => openRoomEditor(room)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#b58b4c]/60 bg-[#faf6ee] px-4 py-2.5 text-xs font-bold text-[#8a652e] transition hover:bg-[#f2e8d4]"
                  >
                    <Edit3 className="h-3.5 w-3.5" />
                    {t('roomMgmt.editRoomPhoto')}
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {/* Room Details & Photograph Manager Modal */}
      {editRoom && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-[#102820]/60 p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveRoomChanges}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#d5c39c] bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-stone-200 bg-[#102820] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <BedDouble className="h-5 w-5 text-[#e2c283]" />
                <div>
                  <h3 className="font-display text-lg font-bold">
                    {t('roomMgmt.editRoomPhoto')} — #{editRoom.roomNumber}
                  </h3>
                  <p className="text-xs text-[#e2c283]">{tRoomName(editRoom, language)}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEditRoom(null)}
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
                    {t('roomMgmt.currentPhoto')}
                  </p>
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border border-stone-200 bg-[#faf7f0]">
                    {savedModalRoomPhoto ? (
                      <img
                        src={savedModalRoomPhoto}
                        alt={editRoom.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-xs text-stone-400">
                        <BedDouble className="mb-1 h-5 w-5" />
                        {t('roomMgmt.noPhoto')}
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9b763f]">
                    {t('roomMgmt.imagePreview')}
                  </p>
                  <div className="aspect-[16/10] overflow-hidden rounded-xl border-2 border-dashed border-[#c79a55]/60 bg-[#faf7f0]">
                    {previewModalRoomPhoto ? (
                      <img
                        src={previewModalRoomPhoto}
                        alt="Room preview"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-xs text-stone-400">
                        <BedDouble className="mb-1 h-5 w-5" />
                        {t('roomMgmt.noPhoto')}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Photo Actions */}
              <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e6dfd2] bg-[#fbfaf7] p-3">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#102820] px-3.5 py-2 text-xs font-bold text-[#e2c283] hover:bg-[#183a31]">
                  <Upload className="h-3.5 w-3.5" />
                  {previewModalRoomPhoto
                    ? t('roomMgmt.changePhoto')
                    : t('roomMgmt.uploadNewPhoto')}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleRoomFileSelect}
                    className="hidden"
                  />
                </label>

                {previewModalRoomPhoto && (
                  <button
                    type="button"
                    onClick={() => setDraftPhoto(REMOVED_PHOTO_SENTINEL)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-white px-3 py-2 text-xs font-bold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t('roomMgmt.removePhoto')}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setDraftPhoto('__RESTORE__')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-bold text-stone-700 hover:bg-stone-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {t('roomMgmt.restoreDefault')}
                </button>
              </div>

              {/* Room Info Fields */}
              <div className="grid gap-3 text-xs sm:grid-cols-3">
                <div className="rounded-xl bg-[#faf8f3] p-3">
                  <span className="text-[10px] font-bold uppercase text-stone-400">
                    {t('roomMgmt.roomNumber')}
                  </span>
                  <p className="mt-1 font-mono text-sm font-black text-[#102820]">
                    #{editRoom.roomNumber}
                  </p>
                </div>

                <label className="font-semibold text-stone-600">
                  {t('roomMgmt.roomCategory')}
                  <select
                    value={editCategoryGroup}
                    onChange={(e) =>
                      setEditCategoryGroup(e.target.value as 'Standard' | 'Deluxe')
                    }
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 bg-white px-3 font-bold text-[#102820]"
                  >
                    <option value="Standard">{tRoomCategory('Standard Room', language)}</option>
                    <option value="Deluxe">{tRoomCategory('Deluxe Room', language)}</option>
                  </select>
                </label>

                <label className="font-semibold text-stone-600">
                  {t('roomMgmt.ratePerNight')} (₹)
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={editRate}
                    onChange={(e) => setEditRate(e.target.value)}
                    className="mt-1 h-10 w-full rounded-xl border border-stone-200 px-3 font-bold text-[#102820]"
                  />
                </label>
              </div>

              <label className="block text-xs font-semibold text-stone-600">
                {t('roomMgmt.roomDescription')}
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-stone-200 p-3 text-xs leading-5 text-[#102820]"
                />
              </label>

              <div className="flex justify-end gap-2 border-t border-stone-100 pt-4">
                <button
                  type="button"
                  onClick={() => setEditRoom(null)}
                  className="rounded-xl border border-stone-300 px-4 py-2 text-xs font-bold text-stone-700"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c79a55] px-5 py-2 text-xs font-bold text-[#102820] hover:bg-[#d8b775]"
                >
                  <Save className="h-4 w-4" />
                  {t('roomMgmt.saveChanges')}
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
