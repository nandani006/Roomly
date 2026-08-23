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
  UserCheck,
  Settings,
  User
} from 'lucide-react';

export const ROLE_CONFIG = {
  admin: {
    role: 'admin',
    roleTitle: 'Administrator',
    dashboardPath: '/admin/dashboard',
    profilePath: '/admin/settings',
    navigation: [
      { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
      { to: '/admin/students', label: 'Residents', icon: Users },
      { to: '/admin/rooms', label: 'Rooms & Beds', icon: Bed },
      { to: '/admin/attendance', label: 'Attendance', icon: ClipboardCheck },
      { to: '/admin/leave', label: 'Leave', icon: CalendarCheck },
      { to: '/admin/complaints', label: 'Issues & Maintenance', icon: Wrench },
      { to: '/admin/payments', label: 'Payments', icon: CreditCard },
      { to: '/admin/mess', label: 'Mess', icon: UtensilsCrossed },
      { to: '/admin/notices', label: 'Notices', icon: BellRing },
      { to: '/admin/staff', label: 'Staff', icon: UserCheck },
      { to: '/admin/settings', label: 'Settings', icon: Settings },
    ]
  },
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
      { to: '/warden/leave', label: 'Leave Passes', icon: CalendarCheck },
      { to: '/warden/complaints', label: 'Issues & Maintenance', icon: Wrench },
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
  const normalized = (role || 'admin').toLowerCase();
  return ROLE_CONFIG[normalized] || ROLE_CONFIG.admin;
};
