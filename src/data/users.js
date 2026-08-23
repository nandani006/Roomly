// Demo users with strict role definitions for Roomly prototype authentication
export const DEMO_USERS = [
  {
    id: "USR-ADM-01",
    name: "Aanya Kapoor",
    email: "admin@roomly.com",
    password: "admin123",
    role: "admin",
    roleTitle: "Administrator",
    subtitle: "Hostel Operations Director",
    initials: "AK",
    phone: "+91 98112 34567",
    department: "Hostel Administration",
    avatar: null
  },
  {
    id: "USR-WRD-02",
    name: "Neha Sharma",
    email: "warden@roomly.com",
    password: "warden123",
    role: "warden",
    roleTitle: "Hostel Warden",
    subtitle: "Resident Operations & Discipline",
    initials: "NS",
    phone: "+91 98112 34568",
    department: "Residential Life",
    avatar: null
  },
  {
    id: "USR-STU-03",
    name: "Rahul Sharma",
    email: "student@roomly.com",
    password: "student123",
    role: "student",
    roleTitle: "Resident",
    subtitle: "CSE · 2nd Year",
    initials: "RS",
    studentId: "ST1024",
    course: "Computer Science & Engineering",
    year: "2nd Year",
    hostel: "Rose Hostel",
    floor: 2,
    room: "203",
    bed: "2",
    roomType: "4 Seater",
    phone: "+91 98765 43210",
    avatar: null
  }
];

export const findUserByEmail = (email) => {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  return DEMO_USERS.find((u) => u.email.toLowerCase() === normalized) || null;
};

export const authenticateUser = (email, password) => {
  const user = findUserByEmail(email);
  if (!user) {
    return { success: false, error: "No user account found with this email address." };
  }
  if (user.password !== password) {
    return { success: false, error: "Incorrect password. Please try again." };
  }
  return { success: true, user };
};
