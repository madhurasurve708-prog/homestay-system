import type { StaffAccount, StaffRole } from '../types/hms';

export interface DemoCredential {
  id: string;
  role: StaffRole;
  label: string;
  username: string;
  password: string;
  name: string;
  email: string;
  redirectTo: string;
  description: string;
}

export const DEMO_CREDENTIALS: DemoCredential[] = [
  {
    id: 'usr-admin',
    role: 'admin',
    label: 'Admin',
    username: 'admin',
    password: 'Sunshine@2026',
    name: 'Sun Shine Administrator',
    email: 'admin@sunshinehomestaymalvan.in',
    redirectTo: '/admin',
    description: 'Full access to rooms, bookings, OTA UI, staff, menu, billing & analytics',
  },
  {
    id: 'usr-kitchen',
    role: 'kitchen',
    label: 'Kitchen Staff',
    username: 'kitchen01',
    password: 'Kitchen@2026',
    name: 'Malvani Kitchen Lead',
    email: 'kitchen@sunshinehomestaymalvan.in',
    redirectTo: '/kitchen',
    description: 'Live food order queue, preparation status & daily dish availability',
  },
  {
    id: 'usr-checkout',
    role: 'checkout',
    label: 'Checkout Staff',
    username: 'checkout01',
    password: 'Checkout@2026',
    name: 'Front Desk & Checkout',
    email: 'checkout@sunshinehomestaymalvan.in',
    redirectTo: '/checkout',
    description: 'Guest check-in/out, room & restaurant combined bills & invoices',
  },
];

export const INITIAL_STAFF_ACCOUNTS: StaffAccount[] = DEMO_CREDENTIALS.map((cred) => ({
  id: cred.id,
  username: cred.username,
  name: cred.name,
  email: cred.email,
  phone: '+91 98230 00000',
  role: cred.role,
  mustChangePassword: false,
  isActive: true,
  lastLoginAt: null,
  createdAt: new Date().toISOString(),
}));

export function getRoleDashboardPath(role: StaffRole): string {
  if (role === 'admin') return '/admin';
  if (role === 'kitchen') return '/kitchen';
  return '/checkout';
}

