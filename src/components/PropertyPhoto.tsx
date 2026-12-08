import React, { useEffect, useState } from 'react';
import { Camera, CheckCircle2, ImageOff } from 'lucide-react';
import { PHOTO_ASSETS, REMOVED_PHOTO_SENTINEL } from '../data/photoAssets';
import { useTranslation } from '../i18n/LanguageContext';

interface PropertyPhotoProps {
  photoId: string;
  customOverrides?: Record<string, string>;
  directOverrideKey?: string;
  className?: string;
  aspectClass?: string;
  showBadge?: boolean;
  slotTitle?: string;
}

export const PropertyPhoto: React.FC<PropertyPhotoProps> = ({
  photoId,
  customOverrides = {},
  directOverrideKey,
  className = '',
  aspectClass = 'aspect-[16/10]',
  showBadge = true,
  slotTitle,
}) => {
  const { language } = useTranslation();
  const [imgError, setImgError] = useState(false);
  const asset = PHOTO_ASSETS[photoId] ?? PHOTO_ASSETS['standard-cottage'];

  const directVal = directOverrideKey ? customOverrides[directOverrideKey] : undefined;
  const assetVal = customOverrides[photoId];

  const isRemoved =
    directVal === REMOVED_PHOTO_SENTINEL ||
    (!directVal && assetVal === REMOVED_PHOTO_SENTINEL);

  const overrideUrl =
    directVal && directVal !== REMOVED_PHOTO_SENTINEL
      ? directVal
      : assetVal && assetVal !== REMOVED_PHOTO_SENTINEL
        ? assetVal
        : undefined;

  const resolvedUrl = isRemoved ? null : overrideUrl || (!imgError ? asset?.url ?? null : null);

  useEffect(() => {
    setImgError(false);
  }, [resolvedUrl]);

  if (resolvedUrl) {
    return (
      <div
        className={`relative overflow-hidden bg-stone-200 ${aspectClass} ${className}`}
      >
        <img
          src={resolvedUrl}
          alt={slotTitle || asset?.caption || 'Sun Shine Home Stay'}
          onError={() => setImgError(true)}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-[1.03]"
        />
        {showBadge && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-stone-900/75 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-sm">
              <CheckCircle2 className="h-3 w-3 text-emerald-400" />
              {overrideUrl
                ? language === 'mr'
                  ? 'अद्ययावत छायाचित्र'
                  : 'Updated Room Photo'
                : language === 'mr'
                  ? 'खरे छायाचित्र'
                  : 'Verified Property Photo'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center border border-dashed border-stone-300 bg-gradient-to-br from-[#f6f2ea] to-[#ede7dc] p-4 text-center ${aspectClass} ${className}`}
    >
      <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-stone-500 shadow-xs">
        {imgError || isRemoved ? <ImageOff className="h-5 w-5" /> : <Camera className="h-5 w-5" />}
      </div>
      <p className="text-xs font-semibold text-stone-700">
        {slotTitle ?? asset?.label ?? (language === 'mr' ? 'रूम छायाचित्र' : 'Room Photo')}
      </p>
      <p className="mt-1 max-w-[230px] text-[11px] leading-snug text-stone-500">
        {isRemoved
          ? language === 'mr'
            ? 'छायाचित्र काढले आहे. नवीन फोटो अपलोड करा.'
            : 'Photograph removed. Upload a new photo in Room Management.'
          : asset?.sourceNote}
      </p>
    </div>
  );
};
