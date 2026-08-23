export const initialNotifications = [
  {
    id: "NT-001",
    title: "Urgent Electrical Complaint",
    message: "Manish Tiwari reported MCB breaker tripping in Room D-101.",
    time: "5 minutes ago",
    read: false,
    type: "complaint",
    link: "/complaints"
  },
  {
    id: "NT-002",
    title: "Leave Request Submitted",
    message: "Rahul Sharma applied for 4 days leave for Hackathon in Bengaluru.",
    time: "15 minutes ago",
    read: false,
    type: "leave",
    link: "/leave-requests"
  },
  {
    id: "NT-003",
    title: "Fee Payment Received",
    message: "₹45,000 paid by Aman Verma (Room A-203) via Card.",
    time: "1 hour ago",
    read: false,
    type: "payment",
    link: "/payments"
  },
  {
    id: "NT-004",
    title: "New Notice Published",
    message: "Quarterly Hostel Room & Hygiene Inspection scheduled for tomorrow.",
    time: "2 hours ago",
    read: true,
    type: "notice",
    link: "/notices"
  },
  {
    id: "NT-005",
    title: "Complaint Resolved",
    message: "Socket replacement in Room A-102 completed by Ramesh Chander.",
    time: "3 hours ago",
    read: true,
    type: "complaint",
    link: "/complaints"
  }
];
