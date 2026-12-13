export const initialNotifications = [
  {
    id: "NT-001",
    title: "Urgent Electrical Complaint",
    message: "Rahul Sharma reported AC cooling error E4 in Rose Hostel Room 203.",
    time: "10 minutes ago",
    createdAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    read: false,
    type: "complaint",
    recipientRole: "staff",
    recipientStudentId: null,
    routeKey: "complaints",
    link: "/warden/complaints"
  },
  {
    id: "NT-002",
    title: "New Gatepass Application",
    message: "Rahul Sharma (Room 203) applied for a 4-day outstation gatepass to Bengaluru.",
    time: "15 minutes ago",
    createdAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    read: false,
    type: "leave",
    recipientRole: "staff",
    recipientStudentId: null,
    routeKey: "leave",
    link: "/warden/leave"
  },
  {
    id: "NT-003",
    title: "Fee Payment Received",
    message: "₹45,000 paid by Raj Kumar (Room 203) via UPI (PhonePe).",
    time: "1 hour ago",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    read: false,
    type: "payment",
    recipientRole: "warden",
    recipientStudentId: null,
    routeKey: "payments",
    link: "/warden/payments"
  },
  {
    id: "NT-004",
    title: "Important Hostel Notice",
    message: "Quarterly Hostel Room & Hygiene Inspection scheduled for tomorrow at 10:00 AM.",
    time: "2 hours ago",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    read: false,
    type: "notice",
    recipientRole: "all",
    recipientStudentId: null,
    routeKey: "notices",
    link: "/student/notices"
  },
  {
    id: "NT-005",
    title: "Maintenance Ticket Resolved",
    message: "Your study chair armrest repair (#RM-1018) has been marked Resolved.",
    time: "3 hours ago",
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    read: true,
    type: "complaint",
    recipientRole: "student",
    recipientStudentId: "ST1024",
    routeKey: "complaints",
    link: "/student/complaints"
  }
];
