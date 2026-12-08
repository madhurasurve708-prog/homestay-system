import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Globe,
  Save,
  Upload,
} from 'lucide-react';
import { DemoNoticeBanner } from '../components/DemoNoticeBanner';
import { PropertyPhoto } from '../components/PropertyPhoto';
import { PHOTO_ASSET_LIST } from '../data/photoAssets';
import { useTranslation } from '../i18n/LanguageContext';
import type { PropertySettings } from '../types/hms';

interface SettingsPageProps {
  settings: PropertySettings;
  customPhotoOverrides: Record<string, string>;
  onUpdateSettings: (patch: Partial<PropertySettings>) => void;
  onSetPhotoOverride: (photoId: string, dataUrl: string | null) => void;
  onResetDemo: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  settings,
  customPhotoOverrides,
  onUpdateSettings,
  onSetPhotoOverride,
}) => {
  const { t, language, setLanguage } = useTranslation();
  const [form, setForm] = useState<PropertySettings>(settings);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(form);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handlePhotoUpload = (
    photoId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetPhotoOverride(photoId, reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <DemoNoticeBanner
        title={t('settings.bannerTitle')}
        message={t('settings.bannerMsg')}
      />

      {savedNotice && (
        <div className="flex items-center gap-2 rounded-2xl border-2 border-emerald-300 bg-emerald-50 px-5 py-4 text-sm font-bold text-emerald-950 shadow-md">
          <CheckCircle2 className="h-5 w-5 text-emerald-600" />
          {t('common.saved')}
        </div>
      )}

      {/* Language Preference Card */}
      <section className="rounded-2xl border-2 border-stone-200 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-2.5 border-b border-stone-200 pb-3 mb-4">
          <Globe className="h-5 w-5 text-[#0f292e]" />
          <h3 className="font-display text-lg font-bold text-stone-900">
            {t('settings.languagePreference')}
          </h3>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setLanguage('en')}
            className={`flex items-center gap-2 rounded-2xl border-2 px-5 py-3 text-sm font-bold transition cursor-pointer ${
              language === 'en'
                ? 'border-[#0f292e] bg-[#0f292e] text-white shadow-xs'
                : 'border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100'
            }`}
          >
            <span className="text-base">🇬🇧</span>
            <span>English (Default)</span>
          </button>
          <button
            type="button"
            onClick={() => setLanguage('mr')}
            className={`flex items-center gap-2 rounded-2xl border-2 px-5 py-3 text-sm font-bold transition cursor-pointer ${
              language === 'mr'
                ? 'border-[#0f292e] bg-[#0f292e] text-white shadow-xs'
                : 'border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100'
            }`}
          >
            <span className="text-base">🇮🇳</span>
            <span>मराठी (Marathi)</span>
          </button>
        </div>
      </section>

      {/* Hotel Profile & Timings */}
      <form
        onSubmit={handleSave}
        className="rounded-2xl border-2 border-stone-200 bg-white p-6 shadow-sm space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-4">
          <div>
            <h3 className="font-display text-xl font-bold text-stone-900">
              {t('settings.propertyInfo')}
            </h3>
            <p className="text-xs sm:text-sm text-stone-600">
              Hotel name, address, contact, check-in/out hours &amp; meal order cutoff times
            </p>
          </div>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#0f292e] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#173a41] shadow-xs active:scale-[0.98] cursor-pointer"
          >
            <Save className="h-4 w-4 text-amber-300" />
            {t('settings.saveSettings')}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Hotel Name
            </label>
            <input
              type="text"
              value={form.propertyName}
              onChange={(e) => setForm({ ...form, propertyName: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Hotel Address &amp; Landmark
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Contact Phone Number
            </label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              {t('settings.checkInTime')}
            </label>
            <input
              type="text"
              value={form.checkInTime}
              onChange={(e) => setForm({ ...form, checkInTime: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              {t('settings.checkOutTime')}
            </label>
            <input
              type="text"
              value={form.checkOutTime}
              onChange={(e) => setForm({ ...form, checkOutTime: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              {t('settings.lunchCutoff')}
            </label>
            <input
              type="text"
              value={form.lunchOrderCutoff}
              onChange={(e) => setForm({ ...form, lunchOrderCutoff: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              {t('settings.dinnerCutoff')}
            </label>
            <input
              type="text"
              value={form.dinnerOrderCutoff}
              onChange={(e) => setForm({ ...form, dinnerOrderCutoff: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Room GST / Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={28}
              value={form.defaultTaxPercent}
              onChange={(e) => setForm({ ...form, defaultTaxPercent: Number(e.target.value) })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Restaurant Tax Rate (%)
            </label>
            <input
              type="number"
              min={0}
              max={28}
              value={form.restaurantTaxPercent ?? 5}
              onChange={(e) => setForm({ ...form, restaurantTaxPercent: Number(e.target.value) })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Property UPI ID
            </label>
            <input
              type="text"
              value={form.upiId ?? ''}
              onChange={(e) => setForm({ ...form, upiId: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-mono text-stone-900"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              Advance Payment (%)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              value={form.advancePercent ?? 30}
              onChange={(e) => setForm({ ...form, advancePercent: Number(e.target.value) })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm font-bold text-stone-900"
            />
          </div>

          <div className="sm:col-span-2 flex flex-wrap items-center gap-5 pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-stone-700">
              <input
                type="checkbox"
                checked={form.payAtPropertyEnabled !== false}
                onChange={(e) => setForm({ ...form, payAtPropertyEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#183a31]"
              />
              Allow Pay at Property
            </label>
            <label className="flex items-center gap-2 text-xs font-bold text-stone-700">
              <input
                type="checkbox"
                checked={form.upiEnabled !== false}
                onChange={(e) => setForm({ ...form, upiEnabled: e.target.checked })}
                className="h-4 w-4 accent-[#183a31]"
              />
              Enable UPI Advance
            </label>
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label className="mb-1 block text-xs sm:text-sm font-bold text-stone-700">
              {t('settings.fishNoticeLabel')}
            </label>
            <input
              type="text"
              value={form.fishNotice}
              onChange={(e) => setForm({ ...form, fishNotice: e.target.value })}
              className="w-full rounded-xl border-2 border-stone-300 px-3.5 py-2.5 text-sm text-stone-900"
            />
          </div>
        </div>
      </form>

      {/* Hotel Photographs */}
      <section className="rounded-2xl border-2 border-stone-200 bg-white p-6 shadow-sm space-y-4">
        <div>
          <h3 className="font-display text-xl font-bold text-stone-900">
            {language === 'mr'
              ? 'हॉटेल छायाचित्रे (पडताळलेले फोटो)'
              : 'Hotel Photographs (Verified Public Photos)'}
          </h3>
          <p className="text-xs sm:text-sm text-stone-600">
            {language === 'mr'
              ? 'सन शाईन होम स्टे, मालवणची अधिकृत छायाचित्रे.'
              : 'Verified public listing photographs of Sun Shine Home Stay, Malvan.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PHOTO_ASSET_LIST.map((asset) => {
            const hasOverride = Boolean(customPhotoOverrides[asset.id]);
            return (
              <div
                key={asset.id}
                className="flex flex-col overflow-hidden rounded-2xl border-2 border-stone-200 bg-stone-50/50 shadow-2xs"
              >
                <PropertyPhoto
                  photoId={asset.id}
                  customOverrides={customPhotoOverrides}
                  aspectClass="aspect-[16/10]"
                />
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-bold text-stone-900">
                        {asset.label}
                      </h4>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          asset.verified || hasOverride
                            ? 'bg-emerald-100 text-emerald-950'
                            : 'bg-amber-100 text-amber-950'
                        }`}
                      >
                        {hasOverride
                          ? 'Custom'
                          : asset.verified
                          ? 'Verified'
                          : 'Slot'}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-stone-600">
                      {asset.sourceNote}
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2.5 border-t border-stone-200 pt-3">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-1.5 text-xs font-bold text-stone-800 hover:bg-stone-50">
                      <Upload className="h-3.5 w-3.5" />
                      Upload Photo
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handlePhotoUpload(asset.id, e)}
                        className="hidden"
                      />
                    </label>
                    {hasOverride && (
                      <button
                        type="button"
                        onClick={() => onSetPhotoOverride(asset.id, null)}
                        className="text-xs font-bold text-rose-700 hover:underline cursor-pointer"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
