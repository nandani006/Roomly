import { initialStudents } from './students';
import { generateAllHostelRooms, HOSTEL_BUILDINGS } from './rooms';
import { initialAttendanceRecords, weeklyAttendanceTrend } from './attendance';
import { initialLeaveRequests } from './leaveRequests';
import { initialComplaints } from './complaints';
import { initialPayments } from './payments';
import { initialStaff } from './staff';
import { initialNotices } from './notices';
import { initialMessData } from './mess';
import { initialNotifications } from './notifications';

export const initialRooms = generateAllHostelRooms(initialStudents);

export const initialHostelSettings = {
  hostelName: "Roomly Central Residence Complex",
  institutionName: "National Institute of Technology",
  totalHostels: 4,
  hostels: HOSTEL_BUILDINGS.map(h => h.name),
  totalFloorsPerHostel: 7,
  roomsPerFloor: 10,
  totalRooms: 280,
  curfewTime: "10:00 PM",
  messTimings: {
    breakfast: "07:30 AM - 09:30 AM",
    lunch: "12:30 PM - 02:30 PM",
    snacks: "05:00 PM - 06:15 PM",
    dinner: "07:30 PM - 09:30 PM"
  },
  emergencyContact: "+91 1800 123 4567",
  wardenOfficeEmail: "warden.office@roomly.edu",
  notifications: {
    emailAlerts: true,
    smsAlerts: true,
    complaintUpdates: true,
    leaveApprovals: true,
    paymentReminders: true
  }
};

export const initialActivityTimeline = [
  {
    id: "ACT-01",
    title: "Mess menu updated for Monday breakfast",
    time: "Just now",
    type: "mess",
    actor: "Neha Sharma (Warden)",
    avatar: null
  },
  {
    id: "ACT-02",
    title: "Rahul Sharma reported AC maintenance issue in Rose Hostel Room 203",
    time: "10 minutes ago",
    type: "complaint",
    actor: "Rahul Sharma",
    avatar: null
  },
  {
    id: "ACT-03",
    title: "Complaint #RM-1018 marked as Resolved in Rose Hostel",
    time: "1 hour ago",
    type: "complaint",
    actor: "Deepak Verma (Carpentry)",
    avatar: null
  },
  {
    id: "ACT-04",
    title: "Rahul Sharma submitted outstation leave request",
    time: "2 hours ago",
    type: "leave",
    actor: "Rahul Sharma",
    avatar: null
  }
];

export {
  initialStudents,
  HOSTEL_BUILDINGS,
  initialAttendanceRecords,
  weeklyAttendanceTrend,
  initialLeaveRequests,
  initialComplaints,
  initialPayments,
  initialStaff,
  initialNotices,
  initialMessData,
  initialNotifications
};
