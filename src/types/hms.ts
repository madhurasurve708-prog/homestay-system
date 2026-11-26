export type NavSection =
  | 'dashboard'
  | 'rooms'
  | 'bookings'
  | 'calendar'
  | 'checkin'
  | 'billing'
  | 'reports'
  | 'settings';

export type RoomType =
  | 'Standard Cottage'
  | 'Standard Room'
  | 'Deluxe Sea-Facing';

export type RoomCategory = RoomType;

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
  | 'Confirmed'
  | 'Checked-in'
  | 'Checked-out'
  | 'Cancelled';

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Pending';

export type Language = 'en' | 'mr';

export interface PhotoAsset {
  id: string;
  label: string;
  category: 'exterior' | 'room' | 'dining' | 'surroundings' | 'amenity';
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
  name: string;
  capacity: number;
  maxCapacity: number;
  extraGuestAllowed: boolean;
  extraGuestRate?: number; // S1 allows additional guest at ₹500
  status: RoomStatus;
  sampleRatePerNight: number; // Recorded rate supplied by owner
  photoId: string;
  notes?: string;
}

export interface GuestDetails {
  fullName: string;
  phone: string;
  city?: string;
  idType?: 'Aadhaar' | 'Driving License' | 'Passport' | 'Voter ID';
  idLastFour?: string;
  vehicleNumber?: string;
  specialRequests?: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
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
  createdAt: string;
  checkedInAt?: string;
  checkedOutAt?: string;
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
}

export interface BillLineItem {
  id: string;
  description: string;
  type: 'food' | 'service';
  quantity: number;
  unitPrice: number;
}

export interface Bill {
  id: string;
  invoiceNumber: string;
  bookingId: string;
  roomNumber: string;
  guestName: string;
  guestPhone: string;
  billDate: string; // YYYY-MM-DD
  nights: number;
  roomRatePerNight: number;
  items: BillLineItem[];
  discountAmount: number;
  taxPercent: number;
  amountPaid: number;
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface PropertySettings {
  propertyName: string;
  tagline: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactPhone: string;
  checkInTime: string; // '11:00 AM'
  checkOutTime: string; // '10:00 AM'
  lunchOrderCutoff: string; // '11:00 AM'
  dinnerOrderCutoff: string; // '06:00 PM'
  fishNotice: string;
  defaultTaxPercent: number;
}

export interface HmsState {
  rooms: Room[];
  bookings: Booking[];
  bills: Bill[];
  foodMenu: FoodMenuItem[];
  settings: PropertySettings;
  customPhotoOverrides: Record<string, string>;
}
