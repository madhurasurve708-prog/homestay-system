import type {
  BookingSource,
  BookingStatus,
  FoodCategory,
  FoodMenuItem,
  FoodOrderStatus,
  FoodOrderType,
  Language,
  PaymentMethod,
  PaymentStatus,
  Room,
  RoomStatus,
} from '../types/hms';

export function tRoomStatus(status: RoomStatus | string, lang: Language): string {
  if (lang === 'en') return status === 'Maintenance' ? 'Cleaning / Maintenance' : status;
  const map: Record<string, string> = {
    Available: 'उपलब्ध',
    Occupied: 'पाहुणे आहेत',
    Booked: 'बुक केलेली',
    Maintenance: 'स्वच्छता / दुरुस्ती',
  };
  return map[status] || status;
}

export function tBookingStatus(status: BookingStatus | string, lang: Language): string {
  if (lang === 'en') return status;
  const map: Record<string, string> = {
    Pending: 'प्रलंबित',
    Accepted: 'स्वीकारलेले',
    Declined: 'नाकारलेले',
    Confirmed: 'निश्चित',
    'Checked-in': 'चेक-इन झालेले',
    'Checked-out': 'चेक-आऊट झालेले',
    Cancelled: 'रद्द',
  };
  return map[status] || status;
}

export function tPaymentStatus(status: PaymentStatus | string, lang: Language): string {
  if (lang === 'en') return status;
  const map: Record<string, string> = {
    Paid: 'पूर्ण जमा',
    'Partially Paid': 'अंशतः जमा',
    Pending: 'प्रलंबित',
    Refunded: 'परतावा दिला',
  };
  return map[status] || status;
}

export function tPaymentMethod(method: PaymentMethod | string, lang: Language): string {
  if (lang === 'en') return method;
  const map: Record<string, string> = {
    Cash: 'रोख',
    UPI: 'यूपीआय (UPI)',
    'Online Gateway': 'ऑनलाइन गेटवे',
    'Online Payment Demo': 'ऑनलाइन पेमेंट डेमो',
    'Card / Bank': 'कार्ड / बँक',
    'Pay at Property': 'हॉटेलवर देय',
  };
  return map[method] || method;
}

export function tFoodCategory(category: FoodCategory | 'All' | string, lang: Language): string {
  if (lang === 'en') return category;
  const map: Record<string, string> = {
    All: 'सर्व',
    Breakfast: 'नाश्ता',
    Vegetarian: 'शाकाहारी',
    'Non-Vegetarian': 'मांसाहारी',
    'Fish Thali': 'फिश थाळी',
    'Fish Fry': 'फिश फ्राय',
  };
  return map[category] || category;
}

export function tOrderStatus(status: FoodOrderStatus | string, lang: Language): string {
  if (lang === 'en') return status;
  const map: Record<string, string> = {
    Pending: 'नवीन',
    Accepted: 'स्वीकारली',
    Preparing: 'तयार होत आहे',
    Ready: 'तयार आहे',
    Served: 'वाढली',
    Completed: 'पूर्ण झाली',
    Cancelled: 'रद्द',
  };
  return map[status] || status;
}

export function tOrderType(orderType: FoodOrderType | string, lang: Language): string {
  if (lang === 'en') return orderType;
  const map: Record<string, string> = {
    'Room Service': 'रूम सर्व्हिस',
    'Dine-in': 'डाइन-इन',
    Takeaway: 'टेकअवे',
  };
  return map[orderType] || orderType;
}

export function tMeal(meal: 'Breakfast' | 'Lunch' | 'Dinner' | string, lang: Language): string {
  if (lang === 'en') return meal;
  const map: Record<string, string> = {
    Breakfast: 'नाश्ता',
    Lunch: 'दुपारचे जेवण',
    Dinner: 'रात्रीचे जेवण',
  };
  return map[meal] || meal;
}

export function tRoomCategory(category: string, lang: Language): string {
  if (lang === 'en') return category;
  const map: Record<string, string> = {
    'Standard Room': 'स्टँडर्ड रूम',
    'Standard Cottage': 'स्टँडर्ड कॉटेज',
    Standard: 'स्टँडर्ड',
    'Deluxe Room': 'डीलक्स रूम',
    'Deluxe Sea-Facing': 'डीलक्स सी-फेसिंग',
    Deluxe: 'डीलक्स',
  };
  return map[category] || category;
}

export function tRoomName(room: Pick<Room, 'name' | 'roomNumber' | 'roomType'>, lang: Language): string {
  if (lang === 'en') return room.name;
  return room.name
    .replace(/^Standard Cottage/i, 'स्टँडर्ड कॉटेज')
    .replace(/^Standard Room/i, 'स्टँडर्ड रूम')
    .replace(/^Deluxe Room/i, 'डीलक्स रूम');
}

export function tSource(source: BookingSource | string, lang: Language): string {
  if (lang === 'en') return source === 'Direct' ? 'Direct Website' : source;
  const map: Record<string, string> = {
    Direct: 'थेट वेबसाइट',
    'Walk-in': 'वॉक-इन',
    MakeMyTrip: 'मेकमायट्रिप',
    Goibibo: 'गोआयबिबो',
    'Booking.com': 'बुकिंग.कॉम',
    Agoda: 'अगोडा',
  };
  return map[source] || source;
}

export function tDishName(item: Pick<FoodMenuItem, 'name' | 'nameMr'>, lang: Language): string {
  if (lang === 'mr' && item.nameMr?.trim()) return item.nameMr;
  return item.name;
}
