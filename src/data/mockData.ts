import { INITIAL_STAFF_ACCOUNTS } from './demoCredentials';
import type {
  AuditLogItem,
  Bill,
  Booking,
  CheckoutRecord,
  ContactEnquiry,
  FoodMenuItem,
  FoodOrder,
  HmsState,
  NotificationItem,
  OtaIntegration,
  PaymentRecord,
  PropertySettings,
  Room,
  WhatsAppMessageRecord,
  WhatsAppTemplate,
} from '../types/hms';

export const DEFAULT_SETTINGS: PropertySettings = {
  propertyName: 'Sun Shine Home Stay',
  tagline: 'Coastal Konkan Hospitality · Near Rock Garden, Malvan',
  address: 'Medha Rajkot, Near Rock Garden & Dr. Nandu Vaze Road',
  city: 'Malvan',
  state: 'Maharashtra',
  pincode: '416606',
  contactPhone: '+91 98230 00000',
  whatsappNumber: '919823000000',
  email: 'stay@sunshinehomestaymalvan.in',
  checkInTime: '11:00 AM',
  checkOutTime: '10:00 AM',
  lunchOrderCutoff: '11:00 AM',
  dinnerOrderCutoff: '06:00 PM',
  fishNotice: 'Fresh fish preparation is subject to daily catch availability.',
  defaultTaxPercent: 12,
  restaurantTaxPercent: 5,
  payAtPropertyEnabled: true,
  onlineGatewayEnabled: false,
  upiEnabled: true,
  upiId: 'sunshinehomestay@upi',
  advancePercent: 30,
  standardRoomCount: 5,
  deluxeRoomCount: 4,
};

export const ACTUAL_FOOD_MENU: FoodMenuItem[] = [
  // Breakfast (8 items)
  { id: 'f-bf-1', name: 'Tea', nameMr: 'चहा', category: 'Breakfast', samplePrice: 20, isAvailable: true, description: 'A comforting cup brewed fresh to order.' },
  { id: 'f-bf-2', name: 'Coffee', nameMr: 'कॉफी', category: 'Breakfast', samplePrice: 25, isAvailable: true, description: 'Warm, freshly prepared homestyle milk coffee.' },
  { id: 'f-bf-3', name: 'Pohe', nameMr: 'पोहे', category: 'Breakfast', samplePrice: 40, isAvailable: true, description: 'Light flattened rice tempered with curry leaves, onion & lemon.' },
  { id: 'f-bf-4', name: 'Upma', nameMr: 'उपमा', category: 'Breakfast', samplePrice: 40, isAvailable: true, description: 'Soft roasted semolina seasoned with mustard seeds & herbs.' },
  { id: 'f-bf-5', name: 'Shira', nameMr: 'शिरा', category: 'Breakfast', samplePrice: 40, isAvailable: true, description: 'Traditional warm sweet semolina finished with ghee.' },
  { id: 'f-bf-6', name: 'Bread Omelette', nameMr: 'ब्रेड ऑम्लेट', category: 'Breakfast', samplePrice: 50, isAvailable: true, description: 'Fluffy spiced homestyle omelette with toasted bread.' },
  { id: 'f-bf-7', name: 'Ghavna Chutney', nameMr: 'घावणे चटणी', category: 'Breakfast', samplePrice: 50, isAvailable: true, description: 'Delicate Konkan rice crepes served with coconut chutney.' },
  { id: 'f-bf-8', name: 'Misal Pav', nameMr: 'मिसळ पाव', category: 'Breakfast', samplePrice: 50, isAvailable: true, description: 'Spiced sprouted curry topped with farsan and soft pav.' },

  // Vegetarian (2 items)
  { id: 'f-veg-1', name: 'Veg Thali', nameMr: 'व्हेज थाळी', category: 'Vegetarian', samplePrice: 150, isAvailable: true, description: 'Wholesome Konkan vegetarian thali with bhaji, dal, chapati, rice & solkadhi.' },
  { id: 'f-veg-2', name: 'Dal Tadka', nameMr: 'दाल तडका', category: 'Vegetarian', samplePrice: 240, isAvailable: true, description: 'Slow-cooked yellow lentils finished with fragrant garlic-jeera tadka.' },

  // Non-Vegetarian (2 items)
  { id: 'f-nveg-1', name: 'Chicken Thali', nameMr: 'चिकन थाळी', category: 'Non-Vegetarian', samplePrice: 240, isAvailable: true, description: 'Authentic Malvani chicken curry & sukka served with chapati, rice & solkadhi.' },
  { id: 'f-nveg-2', name: 'Egg Curry Thali', nameMr: 'अंडी करी थाळी', category: 'Non-Vegetarian', samplePrice: 150, isAvailable: true, description: 'Spiced coastal coconut egg curry served as a complete meal.' },

  // Fish Thali (5 items)
  { id: 'f-fth-1', name: 'Surmai (King Fish) Thali', nameMr: 'सुरमई (किंग फिश) थाळी', category: 'Fish Thali', samplePrice: 400, isAvailable: true, description: 'King fish fry & curry served with chapati/bhakri, rice & solkadhi (catch permitting).' },
  { id: 'f-fth-2', name: 'Prawns Thali', nameMr: 'कोळंबी थाळी', category: 'Fish Thali', samplePrice: 400, isAvailable: true, description: 'Malvani spiced prawns curry & fry thali, subject to daily catch.' },
  { id: 'f-fth-3', name: 'Pomfret Thali', nameMr: 'पापलेट थाळी', category: 'Fish Thali', samplePrice: 450, isAvailable: true, description: 'Fresh silver pomfret curry & crisp rava fry with traditional accompaniments.' },
  { id: 'f-fth-4', name: 'Bangda Thali', nameMr: 'बांगडा थाळी', category: 'Fish Thali', samplePrice: 220, isAvailable: true, description: 'Classic coastal mackerel curry & fry thali, prepared fresh on order.' },
  { id: 'f-fth-5', name: 'Saundala Thali', nameMr: 'सौंदाळा थाळी', category: 'Fish Thali', samplePrice: 200, isAvailable: true, description: 'Local Malvani fish thali with coconut gravy, catch permitting.' },

  // Fish Fry (5 items)
  { id: 'f-ffr-1', name: 'Surmai Fry', nameMr: 'सुरमई फ्राय', category: 'Fish Fry', samplePrice: 300, isAvailable: true, description: 'Crisp rava-coated king fish fillets marinated in Malvani masala.' },
  { id: 'f-ffr-2', name: 'Pomfret Fry', nameMr: 'पापलेट फ्राय', category: 'Fish Fry', samplePrice: 350, isAvailable: true, description: 'Whole or fillet pomfret shallow-fried with kokum & coastal spices.' },
  { id: 'f-ffr-3', name: 'Prawns Fry', nameMr: 'कोळंबी फ्राय', category: 'Fish Fry', samplePrice: 300, isAvailable: true, description: 'Juicy coastal prawns pan-seared in garlic, turmeric & chilli masala.' },
  { id: 'f-ffr-4', name: 'Bangda Fry', nameMr: 'बांगडा फ्राय', category: 'Fish Fry', samplePrice: 100, isAvailable: true, description: 'Crispy marinated mackerel fry served hot with lime & onion.' },
  { id: 'f-ffr-5', name: 'Saundala Fry', nameMr: 'सौंदाळा फ्राय', category: 'Fish Fry', samplePrice: 120, isAvailable: true, description: 'Local coastal fish fry prepared fresh, subject to daily catch.' },
];

export const WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: 'booking_confirmation',
    label: 'Booking Confirmation',
    category: 'booking',
    allowedRoles: ['admin', 'checkout'],
    body: 'Namaste {{name}}, your reservation at Sun Shine Home Stay, Malvan is confirmed. Check-in: 11:00 AM, Check-out: 10:00 AM.',
  },
  {
    id: 'booking_update',
    label: 'Arrival & Directions',
    category: 'booking',
    allowedRoles: ['admin', 'checkout'],
    body: 'Namaste {{name}}, we look forward to welcoming you near Rock Garden, Medha Rajkot, Malvan! Reply for parking or arrival help.',
  },
  {
    id: 'order_accepted',
    label: 'Order Accepted & Preparing',
    category: 'order',
    allowedRoles: ['admin', 'kitchen'],
    body: 'Hello {{name}}, your food order has been accepted and is now being freshly prepared in our Malvani kitchen.',
  },
  {
    id: 'order_ready',
    label: 'Order Ready',
    category: 'order',
    allowedRoles: ['admin', 'kitchen'],
    body: 'Hello {{name}}, your order is ready! Thank you for dining with Sun Shine Home Stay, Malvan.',
  },
  {
    id: 'menu_update',
    label: 'Daily Catch & Menu Update',
    category: 'menu',
    allowedRoles: ['admin'],
    body: 'Fresh coastal catch update from Sun Shine Home Stay, Malvan: Surmai, Pomfret & Prawns Thali available today. Lunch orders by 11:00 AM & Dinner by 6:00 PM.',
  },
  {
    id: 'seasonal_promo',
    label: 'Seasonal Konkan Offer (Opt-in Required)',
    category: 'promo',
    allowedRoles: ['admin'],
    body: 'Warm greetings from Sun Shine Home Stay, Malvan! Explore our coastal weekday stay packages near Rock Garden.',
  },
];

export function createActualRooms(): Room[] {
  return [
    {
      id: 'room-s1',
      roomNumber: 'S1',
      roomType: 'Standard Cottage',
      category: 'Standard Room',
      categoryGroup: 'Standard',
      name: 'Standard Cottage S1',
      floor: 'Ground Floor',
      description: 'Spacious ground-floor cottage with wooden double bedding, attached bath, and extra guest option.',
      amenities: ['Double Bed', 'Attached Bathroom', 'Wi-Fi', 'Ceiling Fan', 'Fresh Linen & Towels', 'Extra Guest Option'],
      capacity: 4,
      maxCapacity: 5,
      extraGuestAllowed: true,
      extraGuestRate: 500,
      status: 'Available',
      sampleRatePerNight: 3500,
      photoId: 'standard-cottage',
      photoIds: ['standard-cottage', 'exterior-main'],
      notes: 'Capacity: 4 guests. Allows 1 additional guest at ₹500/night.',
    },
    {
      id: 'room-s2',
      roomNumber: 'S2',
      roomType: 'Standard Cottage',
      category: 'Standard Room',
      categoryGroup: 'Standard',
      name: 'Standard Cottage S2',
      floor: 'Ground Floor',
      description: 'Quiet family cottage steps from the coconut-shaded courtyard with natural daylight and crisp cotton linens.',
      amenities: ['Double Bed', 'Attached Bathroom', 'Wi-Fi', 'Ceiling Fan', 'Fresh Linen & Towels'],
      capacity: 4,
      maxCapacity: 4,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4000,
      photoId: 'standard-cottage',
      photoIds: ['standard-cottage', 'standard-room-wood'],
      notes: 'Capacity: 4 guests.',
    },
    {
      id: 'room-s3',
      roomNumber: 'S3',
      roomType: 'Standard Room',
      category: 'Standard Room',
      categoryGroup: 'Standard',
      name: 'Standard Room S3',
      floor: 'Ground Floor',
      description: 'Warm coastal room featuring a wooden-panel ceiling, wardrobe, and attached bath.',
      amenities: ['Double Bed', 'Wardrobe', 'Attached Bathroom', 'Wi-Fi', 'Ceiling Fan'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'standard-room-wood',
      photoIds: ['standard-room-wood', 'standard-cottage'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-s4',
      roomNumber: 'S4',
      roomType: 'Standard Room',
      category: 'Standard Room',
      categoryGroup: 'Standard',
      name: 'Standard Room S4',
      floor: 'Ground Floor',
      description: 'Clean wooden-ceiling room ideal for couples or small families exploring Malvan.',
      amenities: ['Double Bed', 'Wardrobe', 'Attached Bathroom', 'Wi-Fi', 'Ceiling Fan'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'standard-room-wood',
      photoIds: ['standard-room-wood', 'exterior-main'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-s5',
      roomNumber: 'S5',
      roomType: 'Standard Room',
      category: 'Standard Room',
      categoryGroup: 'Standard',
      name: 'Standard Room S5',
      floor: 'Ground Floor',
      description: 'Bright terracotta-accented Standard room with LED TV, mirrored wardrobe, coffee table, and attached bath.',
      amenities: ['Double Bed', 'LED TV', 'Mirrored Wardrobe', 'Attached Bathroom', 'Wi-Fi', 'Coffee Table'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 3000,
      photoId: 'standard-room-butterfly',
      photoIds: ['standard-room-butterfly', 'standard-cottage'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-b1',
      roomNumber: 'B1',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Room',
      categoryGroup: 'Deluxe',
      name: 'Deluxe Room B1',
      floor: 'First Floor',
      description: 'Air-conditioned first-floor Deluxe room with ambient LED cove lighting, dark wood headboard, wardrobe, and seating corner.',
      amenities: ['Split AC', 'LED TV', 'King Double Bed', 'Wardrobe', 'Seating Area', 'Attached Bathroom', 'Wi-Fi', 'Balcony Access'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'deluxe-ac-suite',
      photoIds: ['deluxe-ac-suite', 'deluxe-tv-cove'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-b2',
      roomNumber: 'B2',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Room',
      categoryGroup: 'Deluxe',
      name: 'Deluxe Room B2',
      floor: 'First Floor',
      description: 'Air-conditioned Deluxe room with soothing cove ceiling lighting, blackout drapes, and coastal breeze.',
      amenities: ['Split AC', 'LED TV', 'King Double Bed', 'Wardrobe', 'Seating Area', 'Attached Bathroom', 'Wi-Fi', 'Balcony Access'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'deluxe-ac-suite',
      photoIds: ['deluxe-ac-suite', 'deluxe-tv-cove'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-b3',
      roomNumber: 'B3',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Room',
      categoryGroup: 'Deluxe',
      name: 'Deluxe Room B3',
      floor: 'First Floor',
      description: 'Modern Deluxe suite with wall-mounted LED TV, split AC, glass side table, and upper balcony veranda.',
      amenities: ['Split AC', 'LED TV', 'King Double Bed', 'Wardrobe', 'Glass Side Table', 'Attached Bathroom', 'Wi-Fi', 'Balcony Access'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'deluxe-tv-cove',
      photoIds: ['deluxe-tv-cove', 'deluxe-ac-suite'],
      notes: 'Capacity: 3 guests maximum.',
    },
    {
      id: 'room-b4',
      roomNumber: 'B4',
      roomType: 'Deluxe Sea-Facing',
      category: 'Deluxe Room',
      categoryGroup: 'Deluxe',
      name: 'Deluxe Room B4',
      floor: 'First Floor',
      description: 'Corner Deluxe room on the stone-clad upper level overlooking coconut palms toward the Arabian Sea.',
      amenities: ['Split AC', 'LED TV', 'King Double Bed', 'Wardrobe', 'Seating Area', 'Attached Bathroom', 'Wi-Fi', 'Balcony Access'],
      capacity: 3,
      maxCapacity: 3,
      extraGuestAllowed: false,
      status: 'Available',
      sampleRatePerNight: 4500,
      photoId: 'deluxe-tv-cove',
      photoIds: ['deluxe-tv-cove', 'deluxe-ac-suite'],
      notes: 'Capacity: 3 guests maximum.',
    },
  ];
}

export function createInitialBookings(): Booking[] {
  return [];
}

export function createInitialBills(): Bill[] {
  return [];
}

export function createInitialPayments(): PaymentRecord[] {
  return [];
}

export function createInitialFoodOrders(): FoodOrder[] {
  return [];
}

export function createInitialOtaIntegrations(): OtaIntegration[] {
  return [
    {
      platform: 'MakeMyTrip',
      displayName: 'MakeMyTrip Partner Connect',
      mode: 'unconfigured',
      isConfigured: false,
      propertyId: 'DEMO-MMT-MALVAN',
      lastSyncAt: null,
      lastSyncStatus: 'Integration-Ready UI',
      lastError: 'Demo Mode: Live partner API credentials required for real-time two-way sync.',
      supportsTwoWay: true,
    },
    {
      platform: 'Goibibo',
      displayName: 'Goibibo InGo-MMT Extranet',
      mode: 'unconfigured',
      isConfigured: false,
      propertyId: 'DEMO-GOI-MALVAN',
      lastSyncAt: null,
      lastSyncStatus: 'Integration-Ready UI',
      lastError: 'Demo Mode: Live partner API credentials required for real-time two-way sync.',
      supportsTwoWay: true,
    },
    {
      platform: 'Booking.com',
      displayName: 'Booking.com Connectivity API',
      mode: 'unconfigured',
      isConfigured: false,
      propertyId: 'DEMO-BDC-MALVAN',
      lastSyncAt: null,
      lastSyncStatus: 'Integration-Ready UI',
      lastError: 'Demo Mode: Channel Manager / Connectivity API credentials required.',
      supportsTwoWay: true,
    },
    {
      platform: 'Agoda',
      displayName: 'Agoda YCS Partner API',
      mode: 'unconfigured',
      isConfigured: false,
      propertyId: 'DEMO-AGO-MALVAN',
      lastSyncAt: null,
      lastSyncStatus: 'Integration-Ready UI',
      lastError: 'Demo Mode: Agoda YCS partner key required for live two-way sync.',
      supportsTwoWay: true,
    },
  ];
}

export function createInitialNotifications(): NotificationItem[] {
  return [];
}

export function createInitialWhatsAppMessages(): WhatsAppMessageRecord[] {
  return [];
}

export function createInitialAuditLogs(): AuditLogItem[] {
  return [];
}

export function createInitialEnquiries(): ContactEnquiry[] {
  return [];
}

export function createInitialCheckoutHistory(): CheckoutRecord[] {
  return [];
}

export function createInitialHmsState(): HmsState {
  return {
    rooms: createActualRooms(),
    bookings: createInitialBookings(),
    bills: createInitialBills(),
    payments: createInitialPayments(),
    checkoutHistory: createInitialCheckoutHistory(),
    foodMenu: ACTUAL_FOOD_MENU,
    foodOrders: createInitialFoodOrders(),
    otaIntegrations: createInitialOtaIntegrations(),
    notifications: createInitialNotifications(),
    auditLogs: createInitialAuditLogs(),
    whatsappMessages: createInitialWhatsAppMessages(),
    staffAccounts: INITIAL_STAFF_ACCOUNTS,
    enquiries: createInitialEnquiries(),
    settings: DEFAULT_SETTINGS,
    customPhotoOverrides: {},
  };
}
