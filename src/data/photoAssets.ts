import type { FoodMenuItem, PhotoAsset, Room } from '../types/hms';

const baseUrl = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

export const REMOVED_PHOTO_SENTINEL = '__REMOVED__';

export const PHOTO_ASSETS: Record<string, PhotoAsset> = {
  'exterior-main': {
    id: 'exterior-main',
    label: 'Property Exterior & Coconut Grove',
    category: 'exterior',
    url: `${baseUrl}images/verified/photo-1.jpg`,
    verified: true,
    sourceNote: 'Actual Sun Shine Home Stay photograph (public/images/verified/photo-1.jpg)',
    caption:
      'Two-story Sun Shine Home Stay in Medha Rajkot, Malvan surrounded by coconut palms with ground-floor cottages and upper balcony rooms.',
  },
  'standard-cottage': {
    id: 'standard-cottage',
    label: 'Standard Cottage Interior (S1 / S2)',
    category: 'standard',
    url: `${baseUrl}images/verified/photo-2.jpg`,
    verified: true,
    sourceNote: 'Actual Standard Room photograph (public/images/verified/photo-2.jpg)',
    caption:
      'Clean wooden double bed room with crisp white linens, folded blankets, fresh towels, and bright sliding window.',
  },
  'standard-room-wood': {
    id: 'standard-room-wood',
    label: 'Standard Room — Timber Ceiling (S3 / S4)',
    category: 'standard',
    url: `${baseUrl}images/verified/photo-5.jpeg`,
    verified: true,
    sourceNote: 'Actual Standard Room photograph (public/images/verified/photo-5.jpeg)',
    caption:
      'Standard room featuring a warm timber-paneled ceiling, patterned tiled floor, wooden double bed, wardrobe, and attached bath.',
  },
  'standard-room-butterfly': {
    id: 'standard-room-butterfly',
    label: 'Standard Room — Terracotta Accent & TV (S5)',
    category: 'standard',
    url: `${baseUrl}images/verified/photo-6.jpeg`,
    verified: true,
    sourceNote: 'Actual Standard Room photograph (public/images/verified/photo-6.jpeg)',
    caption:
      'Standard room with warm terracotta accent wall, wall-mounted LED TV, mirrored wardrobe, coffee table, and attached bath.',
  },
  'deluxe-ac-suite': {
    id: 'deluxe-ac-suite',
    label: 'Deluxe AC Room — Cove Lighting & Seating (B1 / B2)',
    category: 'deluxe',
    url: `${baseUrl}images/verified/photo-3.jpeg`,
    verified: true,
    sourceNote: 'Actual Deluxe Room photograph (public/images/verified/photo-3.jpeg)',
    caption:
      'Air-conditioned Deluxe room with ambient LED cove lighting, dark wood headboard, wardrobe, and twin armchairs.',
  },
  'deluxe-tv-cove': {
    id: 'deluxe-tv-cove',
    label: 'Deluxe AC Room — LED TV & Balcony View (B3 / B4)',
    category: 'deluxe',
    url: `${baseUrl}images/verified/photo-4.jpeg`,
    verified: true,
    sourceNote: 'Actual Deluxe Room photograph (public/images/verified/photo-4.jpeg)',
    caption:
      'Air-conditioned Deluxe room with recessed ceiling cove lighting, flat-screen TV, split AC, sheer drapes, and glass side table.',
  },
  'placeholder-dining': {
    id: 'placeholder-dining',
    label: 'Malvani Dining & Kitchen — Photo Slot',
    category: 'dining',
    url: null,
    verified: false,
    sourceNote: 'Owner photo slot — upload genuine Malvani dining photograph in Admin Settings',
    caption: 'Owner photo slot for homestay dining area & freshly served Malvani thali.',
  },
  'placeholder-surroundings': {
    id: 'placeholder-surroundings',
    label: 'Rock Garden & Coastal Approach — Photo Slot',
    category: 'surroundings',
    url: null,
    verified: false,
    sourceNote: 'Owner photo slot — upload genuine Rock Garden / parking courtyard photograph',
    caption: 'Owner photo slot for Rock Garden approach & parking courtyard.',
  },
};

export const PHOTO_ASSET_LIST: PhotoAsset[] = Object.values(PHOTO_ASSETS);

export const VERIFIED_PROPERTY_GALLERY = [
  PHOTO_ASSETS['exterior-main'],
  PHOTO_ASSETS['deluxe-ac-suite'],
  PHOTO_ASSETS['deluxe-tv-cove'],
  PHOTO_ASSETS['standard-cottage'],
  PHOTO_ASSETS['standard-room-wood'],
  PHOTO_ASSETS['standard-room-butterfly'],
];

export const DEFAULT_FOOD_PHOTOS: Record<string, string> = {
  'f-bf-1': `${baseUrl}images/food/f-bf-1.jpg`,
  'f-bf-2': `${baseUrl}images/food/f-bf-2.jpg`,
  'f-bf-3': `${baseUrl}images/food/f-bf-3.jpg`,
  'f-bf-4': `${baseUrl}images/food/f-bf-4.jpg`,
  'f-bf-5': `${baseUrl}images/food/f-bf-5.jpg`,
  'f-bf-6': `${baseUrl}images/food/f-bf-6.jpg`,
  'f-bf-7': `${baseUrl}images/food/f-bf-7.jpg`,
  'f-bf-8': `${baseUrl}images/food/f-bf-8.jpg`,
  'f-veg-1': `${baseUrl}images/food/f-veg-1.jpg`,
  'f-veg-2': `${baseUrl}images/food/f-veg-2.jpg`,
  'f-nveg-1': `${baseUrl}images/food/f-nveg-1.jpg`,
  'f-nveg-2': `${baseUrl}images/food/f-nveg-2.jpg`,
  'f-fth-1': `${baseUrl}images/food/f-fth-1.jpg`,
  'f-fth-2': `${baseUrl}images/food/f-fth-2.jpg`,
  'f-fth-3': `${baseUrl}images/food/f-fth-3.jpg`,
  'f-fth-4': `${baseUrl}images/food/f-fth-4.jpg`,
  'f-fth-5': `${baseUrl}images/food/f-fth-5.jpg`,
  'f-ffr-1': `${baseUrl}images/food/f-ffr-1.jpg`,
  'f-ffr-2': `${baseUrl}images/food/f-ffr-2.jpg`,
  'f-ffr-3': `${baseUrl}images/food/f-ffr-3.jpg`,
  'f-ffr-4': `${baseUrl}images/food/f-ffr-4.jpg`,
  'f-ffr-5': `${baseUrl}images/food/f-ffr-5.jpg`,
};

export function getRoomPhotoKey(roomNumber: string): string {
  return `room:${roomNumber}`;
}

export function getFoodPhotoKey(itemId: string): string {
  return `food:${itemId}`;
}

export function resolveRoomPhotoUrl(
  room: Pick<Room, 'roomNumber' | 'photoId' | 'categoryGroup'>,
  customPhotoOverrides: Record<string, string> = {}
): string | null {
  const roomOverride = customPhotoOverrides[getRoomPhotoKey(room.roomNumber)];
  if (roomOverride === REMOVED_PHOTO_SENTINEL) return null;
  if (roomOverride) return roomOverride;

  const assetOverride = customPhotoOverrides[room.photoId];
  if (assetOverride === REMOVED_PHOTO_SENTINEL) return null;
  if (assetOverride) return assetOverride;

  const isDeluxe =
    (room.categoryGroup || (room.roomNumber.startsWith('B') ? 'Deluxe' : 'Standard')) === 'Deluxe';
  const fallbackAsset = PHOTO_ASSETS[room.photoId] ?? PHOTO_ASSETS[isDeluxe ? 'deluxe-ac-suite' : 'standard-cottage'];
  return fallbackAsset?.url ?? `${baseUrl}images/verified/photo-1.jpg`;
}

export function resolveFoodPhotoUrl(
  item: Pick<FoodMenuItem, 'id' | 'imageUrl'>,
  customPhotoOverrides: Record<string, string> = {}
): string | null {
  const override = customPhotoOverrides[getFoodPhotoKey(item.id)];
  if (override === REMOVED_PHOTO_SENTINEL) return null;
  if (override) return override;

  if (item.imageUrl === REMOVED_PHOTO_SENTINEL) return null;
  if (item.imageUrl) return item.imageUrl;

  return DEFAULT_FOOD_PHOTOS[item.id] ?? null;
}
