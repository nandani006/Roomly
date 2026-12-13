import {
  LayoutDashboard,
  Users,
  Bed,
  ClipboardCheck,
  CalendarCheck,
  Wrench,
  CreditCard,
  UtensilsCrossed,
  BellRing,
  User
} from 'lucide-react';

export const ROLE_CONFIG = {
  warden: {
    role: 'warden',
    roleTitle: 'Hostel Warden',
    dashboardPath: '/warden/dashboard',
    profilePath: '/warden/profile',
    navigation: [
      { to: '/warden/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/warden/students', label: 'Residents', icon: Users },
      { to: '/warden/rooms', label: 'Rooms & Beds', icon: Bed },
      { to: '/warden/attendance', label: 'Attendance', icon: ClipboardCheck },
      { to: '/warden/leave', label: 'Gatepasses', icon: CalendarCheck },
      { to: '/warden/complaints', label: 'Issues & Maintenance', icon: Wrench },
      { to: '/warden/payments', label: 'Fees & Payments', icon: CreditCard },
      { to: '/warden/mess', label: 'Mess', icon: UtensilsCrossed },
      { to: '/warden/notices', label: 'Notices', icon: BellRing },
      { to: '/warden/profile', label: 'My Profile', icon: User },
    ]
  },
  student: {
    role: 'student',
    roleTitle: 'Resident',
    dashboardPath: '/student/dashboard',
    profilePath: '/student/profile',
    navigation: [
      { to: '/student/dashboard', label: 'My Living', icon: LayoutDashboard },
      { to: '/student/room', label: 'My Room', icon: Bed },
      { to: '/student/attendance', label: 'Attendance', icon: ClipboardCheck },
      { to: '/student/leave', label: 'Leave Passes', icon: CalendarCheck },
      { to: '/student/complaints', label: 'Maintenance', icon: Wrench },
      { to: '/student/payments', label: 'Fees & Invoices', icon: CreditCard },
      { to: '/student/mess', label: 'Dining Hall', icon: UtensilsCrossed },
      { to: '/student/notices', label: 'Notice Board', icon: BellRing },
      { to: '/student/profile', label: 'My Profile', icon: User },
    ]
  }
};

export const getRoleConfig = (role) => {
  const normalized = (role || 'warden').toLowerCase();
  return ROLE_CONFIG[normalized] || ROLE_CONFIG.warden;
};
