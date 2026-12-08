export type StaffRole = 'admin' | 'kitchen' | 'checkout';

export type NavSection =
  | 'dashboard'
  | 'analytics'
  | 'rooms'
  | 'bookings'
  | 'bookingRequests'
  | 'ota'
  | 'calendar'
  | 'checkin'
  | 'checkoutOversight'
  | 'restaurant'
  | 'restaurantOrders'
  | 'billing'
  | 'staff'
  | 'notifications'
  | 'whatsapp'
  | 'reports'
  | 'settings';

export type RoomType =
  | 'Standard Cottage'
  | 'Standard Room'
  | 'Deluxe Sea-Facing';

export type RoomCategory = 'Standard Room' | 'Deluxe Room' | RoomType;

export type RoomStatus = 'Available' | 'Booked' | 'Occupied' | 'Maintenance';

export type BookingSource =
  | 'Direct'
  | 'Walk-in'
  | 'MakeMyTrip'
  | 'Goibibo'
  | 'Agoda'
  | 'Booking.com';

export type BookingStatus =
  | 'Pending'
  | 'Accepted'
  | 'Declined'
  | 'Confirmed'
  | 'Checked-in'
  | 'Checked-out'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Pending' | 'Refunded';
export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Online Gateway'
  | 'Online Payment Demo'
  | 'Card / Bank'
  | 'Pay at Property';
export type OtaSyncStatus = 'local_only' | 'synced' | 'pending_sync' | 'not_configured' | 'sync_failed';

export type Language = 'en' | 'mr';

export interface PhotoAsset {
  id: string;
  label: string;
  category: 'exterior' | 'standard' | 'deluxe' | 'dining' | 'surroundings';
  url: string | null;
  verified: boolean;
  sourceNote: string;
  caption: string;
}

export interface Room {
  id: string;
  roomNumber: string; // 'S1' - 'S5', 'B1' - 'B4'
  roomType: RoomType;
  category: RoomCategory;
  categoryGroup?: 'Standard' | 'Deluxe';
  name: string;
  floor?: string;
  description?: string;
  amenities?: string[];
  capacity: number;
  maxCapacity: number;
  extraGuestAllowed: boolean;
  extraGuestRate?: number;
  status: RoomStatus;
  sampleRatePerNight: number;
  photoId: string;
  photoIds?: string[];
  notes?: string;
}

export interface GuestDetails {
  fullName: string;
  phone: string;
  email?: string;
  city?: string;
  idType?: 'Aadhaar' | 'Driving License' | 'Passport' | 'Voter ID' | '';
  idLastFour?: string;
  vehicleNumber?: string;
  specialRequests?: string;
  whatsappOptIn?: boolean;
}

export interface Booking {
  id: string;
  bookingCode: string;
  externalReference?: string;
  roomNumber: string;
  roomCategory: RoomCategory;
  guest: GuestDetails;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  guestsCount: number;
  extraGuestsCount?: number;
  source: BookingSource;
  status: BookingStatus;
  nightlyRateSnapshot: number;
  totalAmount?: number;
  advancePaid?: number;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  otaSyncStatus?: OtaSyncStatus;
  otaSyncMessage?: string;
  otaLastSyncedAt?: string | null;
  createdAt: string;
  checkedInAt?: string | null;
  checkedOutAt?: string | null;
}

export type FoodCategory =
  | 'Breakfast'
  | 'Vegetarian'
  | 'Non-Vegetarian'
  | 'Fish Thali'
  | 'Fish Fry';

export interface FoodMenuItem {
  id: string;
  name: string;
  nameMr?: string;
  category: FoodCategory;
  samplePrice: number;
  isAvailable: boolean;
  description?: string;
  descriptionMr?: string;
  photoKey?: string;
  imageUrl?: string;
}

export type FoodOrderType = 'Room Service' | 'Dine-in' | 'Takeaway';
export type FoodOrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Preparing'
  | 'Ready'
  | 'Served'
  | 'Completed'
  | 'Cancelled';

export interface FoodOrderItem {
  menuItemId: string;
  name: string;
  quantity: number;
  unitPrice: number;
}

export interface FoodOrder {
  id: string;
  orderCode: string;
  customerName: string;
  phone: string;
  meal: 'Breakfast' | 'Lunch' | 'Dinner';
  orderType: FoodOrderType;
  roomNumber?: string;
  bookingId?: string;
  tableNumber?: string;
  pickupName?: string;
  items: FoodOrderItem[];
  subtotal: number;
  taxAmount: number;
  totalAmount: number;
  specialInstructions?: string;
  status: FoodOrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  gpsLocation?: {
    latitude: number;
    longitude: number;
    confirmedAt?: string;
  } | null;
  addedToRoomBill: boolean;
  billId?: string;
  assignedKitchenStaff?: string;
  createdAt: string;
  updatedAt: string;
}

export interface BillLineItem {
  id: string;
  description: string;
  type: 'room' | 'food' | 'service';
  quantity: number;
  unitPrice: number;
  orderId?: string;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  billType?: 'room' | 'restaurant' | 'combined';
  billStatus?: 'Draft' | 'Generated';
  bookingId: string;
  orderId?: string;
  roomNumber: string;
  guestName: string;
  guestPhone: string;
  billDate: string; // YYYY-MM-DD
  checkInDate?: string;
  checkOutDate?: string;
  nights: number;
  roomRatePerNight: number;
  items: BillLineItem[];
  discountAmount: number;
  taxPercent: number;
  advancePaid?: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  notes?: string;
}

export interface PaymentRecord {
  id: string;
  paymentCode: string;
  billId?: string;
  bookingId?: string;
  orderId?: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  transactionRef?: string;
  verified: boolean;
  collectedBy: string;
  notes?: string;
  createdAt: string;
}

export interface OtaIntegration {
  platform: 'MakeMyTrip' | 'Goibibo' | 'Booking.com' | 'Agoda';
  displayName: string;
  mode: 'channel_manager' | 'direct_api' | 'unconfigured';
  isConfigured: boolean;
  propertyId?: string;
  lastSyncAt?: string | null;
  lastSyncStatus: string;
  lastError?: string;
  supportsTwoWay: boolean;
}

export interface StaffAccount {
  id: string;
  username: string;
  name: string;
  email?: string;
  phone?: string;
  role: StaffRole;
  mustChangePassword: boolean;
  isActive: boolean;
  lastLoginAt?: string | null;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  targetRole: StaffRole | 'all';
  type: string;
  title: string;
  message: string;
  relatedId?: string;
  severity: 'info' | 'success' | 'warning' | 'error';
  isRead: boolean;
  createdAt: string;
}

export interface AuditLogItem {
  id: string;
  actorId?: string;
  actorUsername: string;
  actorRole: string;
  action: string;
  entityType: string;
  entityId?: string;
  details: string;
  createdAt: string;
}

export interface WhatsAppMessageRecord {
  id: string;
  recipientPhone: string;
  recipientName?: string;
  templateName: string;
  messageBody: string;
  category: 'booking' | 'order' | 'promo' | 'menu' | 'general';
  sentByRole: string;
  sentByUsername: string;
  deliveryStatus: 'sent' | 'click_to_chat_fallback' | 'failed' | 'not_configured';
  providerResponse?: string;
  clickToChatUrl?: string;
  consentVerified: boolean;
  createdAt: string;
}

export interface WhatsAppTemplate {
  id: string;
  label: string;
  category: 'booking' | 'order' | 'promo' | 'menu';
  allowedRoles: StaffRole[];
  body: string;
}

export interface ContactEnquiry {
  id: string;
  name: string;
  phone: string;
  email?: string;
  message: string;
  status: 'New' | 'Contacted' | 'Closed';
  createdAt: string;
}

export interface PropertySettings {
  propertyName: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  whatsappNumber?: string;
  email?: string;
  checkInTime: string;
  checkOutTime: string;
  lunchOrderCutoff: string;
  dinnerOrderCutoff: string;
  fishNotice: string;
  defaultTaxPercent: number;
  restaurantTaxPercent?: number;
  payAtPropertyEnabled?: boolean;
  onlineGatewayEnabled?: boolean;
  upiEnabled?: boolean;
  upiId?: string;
  advancePercent?: number;
  standardRoomCount?: number;
  deluxeRoomCount?: number;
}

export interface CheckoutRecord {
  id: string;
  bookingId: string;
  bookingCode: string;
  guestName: string;
  guestPhone: string;
  roomNumber: string;
  roomCategory: string;
  checkoutDate: string;
  invoiceNumber: string;
  billId: string;
  totalBill: number;
  amountPaid: number;
  outstandingBalance: number;
  paymentStatus: PaymentStatus;
  roomNextStatus: 'Available' | 'Maintenance';
  completedBy: string;
  completedAt: string;
}

export interface HmsState {
  rooms: Room[];
  bookings: Booking[];
  bills: Bill[];
  payments: PaymentRecord[];
  checkoutHistory: CheckoutRecord[];
  foodMenu: FoodMenuItem[];
  foodOrders: FoodOrder[];
  otaIntegrations: OtaIntegration[];
  notifications: NotificationItem[];
  auditLogs: AuditLogItem[];
  whatsappMessages: WhatsAppMessageRecord[];
  staffAccounts: StaffAccount[];
  enquiries: ContactEnquiry[];
  settings: PropertySettings;
  customPhotoOverrides: Record<string, string>;
}
