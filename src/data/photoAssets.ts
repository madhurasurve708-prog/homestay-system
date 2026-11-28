import type { PhotoAsset } from '../types/hms';

const baseUrl = import.meta.env.BASE_URL.endsWith('/')
  ? import.meta.env.BASE_URL
  : `${import.meta.env.BASE_URL}/`;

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
