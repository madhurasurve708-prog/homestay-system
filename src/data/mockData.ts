import type {
  Bill,
  Booking,
  FoodMenuItem,
  HmsState,
  PropertySettings,
  Room,
} from '../types/hms';

export const DEFAULT_SETTINGS: PropertySettings = {
  propertyName: 'Sun Shine Home Stay',
  tagline: 'Coastal Konkan Hospitality • Near Rock Garden, Malvan',
  address: 'Medha Rajkot, Near Rock Garden & Dr. Nandu Vaze Road',
  city: 'Malvan',
  state: 'Maharashtra',
  pincode: '416606',
  contactPhone: '+91 98XXX XXXXX',
  checkInTime: '11:00 AM',
  checkOutTime: '10:00 AM',
  lunchOrderCutoff: '11:00 AM',
  dinnerOrderCutoff: '06:00 PM',
  fishNotice: 'Fresh fish preparation is subject to catch availability.',
  defaultTaxPercent: 12,
};

export const ACTUAL_FOOD_MENU: FoodMenuItem[] = [
  // Breakfast (8 items)
  { id: 'f-bf-1', name: 'Tea', nameMr: 'चहा', category: 'Breakfast', samplePrice: 20, isAvailable: true },
  { id: 'f-bf-2', name: 'Coffee', nameMr: 'कॉफी', category: 'Breakfast', samplePrice: 25, isAvailable: true },
  { id: 'f-bf-3', name: 'Pohe', nameMr: 'पोहे', category: 'Breakfast', samplePrice: 40, isAvailable: true },
  { id: 'f-bf-4', name: 'Upma', nameMr: 'उपमा', category: 'Breakfast', samplePrice: 40, isAvailable: true },
  { id: 'f-bf-5', name: 'Shira', nameMr: 'शिरा', category: 'Breakfast', samplePrice: 40, isAvailable: true },
  { id: 'f-bf-6', name: 'Bread Omelette', nameMr: 'ब्रेड ऑम्लेट', category: 'Breakfast', samplePrice: 50, isAvailable: true },
  { id: 'f-bf-7', name: 'Ghavna Chutney', nameMr: 'घावणे चटणी', category: 'Breakfast', samplePrice: 50, isAvailable: true },
  { id: 'f-bf-8', name: 'Misal Pav', nameMr: 'मिसळ पाव', category: 'Breakfast', samplePrice: 50, isAvailable: true },

  // Vegetarian (2 items)
  { id: 'f-veg-1', name: 'Veg Thali', nameMr: 'व्हेज थाळी', category: 'Vegetarian', samplePrice: 150, isAvailable: true },
  { id: 'f-veg-2', name: 'Dal Tadka', nameMr: 'दाल तडका', category: 'Vegetarian', samplePrice: 240, isAvailable: true },

  // Non-Vegetarian (2 items)
  { id: 'f-nveg-1', name: 'Chicken Thali', nameMr: 'चिकन थाळी', category: 'Non-Vegetarian', samplePrice: 240, isAvailable: true },
  { id: 'f-nveg-2', name: 'Egg Curry Thali', nameMr: 'अंडी करी थाळी', category: 'Non-Vegetarian', samplePrice: 150, isAvailable: true },

  // Fish Thali (5 items)
  { id: 'f-fth-1', name: 'Surmai Thali', nameMr: 'सुरमई थाळी', category: 'Fish Thali', samplePrice: 400, isAvailable: true },
  { id: 'f-fth-2', name: 'Prawns Thali', nameMr: 'कोळंबी थाळी', category: 'Fish Thali', samplePrice: 400, isAvailable: true },
  { id: 'f-fth-3', name: 'Pomfret Thali', nameMr: 'पापलेट थाळी', category: 'Fish Thali', samplePrice: 450, isAvailable: true },
  { id: 'f-fth-4', name: 'Bangda Thali', nameMr: 'बांगडा थाळी', category: 'Fish Thali', samplePrice: 220, isAvailable: true },
  { id: 'f-fth-5', name: 'Saundala Thali', nameMr: 'सौंदाळा थाळी', category: 'Fish Thali', samplePrice: 200, isAvailable: true },

  // Fish Fry (5 items)
  { id: 'f-ffr-1', name: 'Surmai Fry', nameMr: 'सुरमई फ्राय', category: 'Fish Fry', samplePrice: 300, isAvailable: true },
  { id: 'f-ffr-2', name: 'Pomfret Fry', nameMr: 'पापलेट फ्राय', category: 'Fish Fry', samplePrice: 350, isAvailable: true },
  { id: 'f-ffr-3', name: 'Prawns Fry', nameMr: 'कोळंबी फ्राय', category: 'Fish Fry', samplePrice: 300, isAvailable: true },
  { id: 'f-ffr-4', name: 'Bangda Fry', nameMr: 'बांगडा फ्राय', category: 'Fish Fry', samplePrice: 100, isAvailable: true },
  { id: 'f-ffr-5', name: 'Saundala Fry', nameMr: 'सौंदाळा फ्राय', category: 'Fish Fry', samplePrice: 120, isAvailable: true },
];

export function createActualRooms(): Room[] {
  return [
    // Standard Rooms / Cottages (S1–S5)
    {
      id: 'room-s1',
      roomNumber: 'S1',
      roomType: 'Standard Cottage',
      category: 'Standard Cottage',
      name: 'Standard Cottage S1',
      capacity: 4,
      maxCapacity: 5,
      extraGuestAllowed: true,
      extraGuestRate: 500,
      status: 'Available',
      sampleRatePerNight: 3500,
      photoId: 'room-interior-verified',
      notes: 'Capacity: 4 guests. Allows additional guests at ₹500/extra guest.',
    },
    {
      id: 'room-s2',
      roomNumber: 'S2',
      roomType: 'Standard Cottage',
      category: 'Standard Cottage',
      name: 'Standard Cottage S2',
      capacity: 4,
      maxCapacity: 4,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4000,
      photoId: 'room-interior-verified',
      notes: 'Capacity: 4 guests. Additional guest permission unconfirmed.',
    },
    {
      id: 'room-s3',
      roomNumber: 'S3',
      roomType: 'Standard Room',
      category: 'Standard Room',
      name: 'Standard Room S3',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'placeholder-non-ac',
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-s4',
      roomNumber: 'S4',
      roomType: 'Standard Room',
      category: 'Standard Room',
      name: 'Standard Room S4',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'placeholder-non-ac',
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-s5',
      roomNumber: 'S5',
      roomType: 'Standard Room',
      category: 'Standard Room',
      name: 'Standard Room S5',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'placeholder-non-ac',
      notes: 'Capacity: 3 guests maximum.',
    },

    // Deluxe Sea-Facing Rooms (B1–B4)
    {
      id: 'room-b1',
      roomNumber: 'B1',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Sea-Facing',
      name: 'Deluxe Sea-Facing B1',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'placeholder-balcony-room',
      notes: 'Capacity: 3 guests maximum. No additional guests allowed.',
    },
    {
      id: 'room-b2',
      roomNumber: 'B2',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Sea-Facing',
      name: 'Deluxe Sea-Facing B2',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'placeholder-balcony-room',
      notes: 'Capacity: 3 guests maximum. No additional guests allowed.',
    },
    {
      id: 'room-b3',
      roomNumber: 'B3',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Sea-Facing',
      name: 'Deluxe Sea-Facing B3',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'placeholder-balcony-room',
      notes: 'Capacity: 3 guests maximum. No additional guests allowed.',
    },
    {
      id: 'room-b4',
      roomNumber: 'B4',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Sea-Facing',
      name: 'Deluxe Sea-Facing B4',
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'placeholder-balcony-room',
      notes: 'Capacity: 3 guests maximum. No additional guests allowed.',
    },
  ];
}

export function createInitialBookings(): Booking[] {
  // Real inventory starts with clean empty state - no fake bookings
  return [];
}

export function createInitialBills(): Bill[] {
  // Real inventory starts with clean empty state - no fake bills
  return [];
}

export function createInitialHmsState(): HmsState {
  return {
    rooms: createActualRooms(),
    bookings: createInitialBookings(),
    bills: createInitialBills(),
    foodMenu: ACTUAL_FOOD_MENU,
    settings: DEFAULT_SETTINGS,
    customPhotoOverrides: {},
  };
}
