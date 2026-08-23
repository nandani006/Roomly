export const COMPLAINT_CATEGORIES = [
  "Electrical",
  "Plumbing",
  "Cleaning",
  "Furniture",
  "AC / Fan",
  "Internet",
  "Mess",
  "Room",
  "Other"
];

export const COMPLAINT_PRIORITIES = ["Low", "Medium", "High"];

export const initialComplaints = [
  {
    id: "RM-1024",
    title: "AC not cooling properly",
    category: "AC / Fan",
    description: "AC is not cooling properly since last night. Thermostat display shows error code E4.",
    priority: "High",
    status: "Open",
    studentId: "ST1024",
    studentName: "Rahul Sharma",
    hostel: "Rose Hostel",
    floor: 2,
    room: "203",
    assignedStaff: "Ramesh Kumar (HVAC Lead)",
    createdDate: "10 mins ago",
    photoUrl: null,
    timeline: [
      { status: "Submitted", date: "Today, 08:30 AM", message: "Complaint lodged by Rahul Sharma." }
    ]
  },
  {
    id: "RM-1021",
    title: "Washroom tap water leakage",
    category: "Plumbing",
    description: "Attached washroom tap is continuously dripping, wasting water.",
    priority: "Medium",
    status: "In Progress",
    studentId: "ST1024",
    studentName: "Rahul Sharma",
    hostel: "Rose Hostel",
    floor: 2,
    room: "203",
    assignedStaff: "Manoj Singh (Plumbing)",
    createdDate: "Yesterday",
    photoUrl: null,
    timeline: [
      { status: "Submitted", date: "Yesterday, 10:15 AM", message: "Complaint lodged by Rahul Sharma." },
      { status: "In Progress", date: "Yesterday, 02:00 PM", message: "Assigned to Manoj Singh. New washer valve ordered." }
    ]
  },
  {
    id: "RM-1018",
    title: "Study chair armrest broken",
    category: "Furniture",
    description: "Right armrest of the study chair in Bed 2 is loose and unstable.",
    priority: "Low",
    status: "Resolved",
    studentId: "ST1024",
    studentName: "Rahul Sharma",
    hostel: "Rose Hostel",
    floor: 2,
    room: "203",
    assignedStaff: "Deepak Verma (Carpentry)",
    createdDate: "4 days ago",
    resolutionNotes: "Armrest screws replaced and tightened.",
    photoUrl: null,
    timeline: [
      { status: "Submitted", date: "15 Aug 2026, 09:00 AM", message: "Complaint lodged by Rahul Sharma." },
      { status: "In Progress", date: "15 Aug 2026, 11:30 AM", message: "Carpenter visited for inspection." },
      { status: "Resolved", date: "16 Aug 2026, 03:00 PM", message: "Repaired and confirmed in working condition." }
    ]
  },
  {
    id: "RM-1022",
    title: "Study room Wi-Fi frequent disconnection",
    category: "Internet",
    description: "Wi-Fi access point in 1st floor corridor is rebooting every 10 minutes.",
    priority: "High",
    status: "In Progress",
    studentId: "ST1025",
    studentName: "Priya Mehta",
    hostel: "Maple Hostel",
    floor: 1,
    room: "102",
    assignedStaff: "Suresh Rao (IT Admin)",
    createdDate: "1 day ago",
    photoUrl: null,
    timeline: [
      { status: "Submitted", date: "Yesterday, 11:00 AM", message: "Complaint lodged by Priya Mehta." },
      { status: "In Progress", date: "Yesterday, 01:30 PM", message: "Network switch rebooted and port reconfigured." }
    ]
  },
  {
    id: "RM-1019",
    title: "Ceiling fan making vibrating squeaking sound",
    category: "Electrical",
    description: "Ceiling fan bearing is loose and squeaking at speeds above 2.",
    priority: "Medium",
    status: "Open",
    studentId: "ST1029",
    studentName: "Arjun Kapoor",
    hostel: "Nightingale Hostel",
    floor: 1,
    room: "101",
    assignedStaff: "Ramesh Kumar (Electrical)",
    createdDate: "2 days ago",
    photoUrl: null,
    timeline: [
      { status: "Submitted", date: "17 Aug 2026, 04:00 PM", message: "Complaint lodged by Arjun Kapoor." }
    ]
  }
];
