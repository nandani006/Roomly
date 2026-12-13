import { generateSalt, hashPasswordWithSalt } from '../utils/authCrypto.js';
import { isValidEmail } from '../utils/validation.js';

/**
 * Demonstration-level user directory for Roomly frontend evaluation.
 * Supports strictly two roles: Warden and Student.
 *
 * SECURITY NOTICE:
 * - There is no backend server in this prototype.
 * - Registered student accounts store salted SHA-256 hashes (never plaintext passwords) in localStorage.
 * - Accepting syntactically valid email addresses during demo signup does NOT verify email ownership.
 * - Production deployments must authenticate and manage sessions on a secure backend server.
 */
export const ALLOWED_ROLES = ['warden', 'student'];
const REGISTERED_STUDENTS_KEY = 'roomly_registered_students_v1';

const createSeedAccount = (account, plainPassword) => {
  const passwordSalt = generateSalt();
  const passwordHash = hashPasswordWithSalt(plainPassword, passwordSalt);
  return {
    ...account,
    passwordSalt,
    passwordHash,
  };
};

// Seeded evaluation accounts (Warden is controlled; multiple student emails supported)
export const DEMO_USERS = [
  createSeedAccount(
    {
      id: "USR-WRD-02",
      name: "Neha Sharma",
      email: "warden@roomly.com",
      role: "warden",
      roleTitle: "Hostel Warden",
      subtitle: "Resident Operations & Discipline",
      initials: "NS",
      phone: "+91 98112 34568",
      department: "Residential Life",
      avatar: null
    },
    "warden123"
  ),
  createSeedAccount(
    {
      id: "USR-STU-03",
      name: "Rahul Sharma",
      email: "student@roomly.com",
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
    },
    "student123"
  ),
  createSeedAccount(
    {
      id: "USR-STU-04",
      name: "Priya Mehta",
      email: "priya.mehta@college.edu",
      role: "student",
      roleTitle: "Resident",
      subtitle: "AI/ML · 3rd Year",
      initials: "PM",
      studentId: "ST1025",
      course: "Artificial Intelligence & ML",
      year: "3rd Year",
      hostel: "Maple Hostel",
      floor: 1,
      room: "102",
      bed: "1",
      roomType: "4 Seater",
      phone: "+91 98765 43211",
      avatar: null
    },
    "student123"
  ),
];

export const EVALUATION_CREDENTIALS_HINT = [
  { role: "warden", label: "Hostel Warden", email: "warden@roomly.com", pass: "warden123" },
  { role: "student", label: "Demo Student (Rahul)", email: "student@roomly.com", pass: "student123" },
  { role: "student", label: "Demo Student (Priya)", email: "priya.mehta@college.edu", pass: "student123" },
];

export const validateEmailFormat = isValidEmail;

const getInitials = (name = '') => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export const getRegisteredStudents = () => {
  try {
    if (typeof localStorage === 'undefined') return [];
    const raw = localStorage.getItem(REGISTERED_STUDENTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

const saveRegisteredStudents = (list) => {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(REGISTERED_STUDENTS_KEY, JSON.stringify(list));
  } catch (error) {
    console.error('Error saving registered students', error);
  }
};

/**
 * Strips sensitive fields (password, salt, hash) before storing a user in React state or session.
 */
export const sanitizeUser = (user) => {
  if (!user || typeof user !== 'object') return null;
  const { password: _pw, passwordHash: _ph, passwordSalt: _ps, ...safeUser } = user;
  return safeUser;
};

export const getAllUserAccounts = () => {
  return [...DEMO_USERS, ...getRegisteredStudents()];
};

export const findUserByEmail = (email) => {
  if (!email) return null;
  const normalized = email.trim().toLowerCase();
  return getAllUserAccounts().find((u) => u.email.toLowerCase() === normalized) || null;
};

/**
 * Registers a new Student account only (public Warden registration is strictly disallowed).
 * Stores salted SHA-256 hash — never plaintext passwords.
 */
export const registerStudentAccount = ({
  fullName,
  email,
  password,
  confirmPassword,
  studentId,
  phone,
  roomNumber = '',
  hostel = null,
  floor = null,
  existingStudents = [],
}) => {
  const trimmedName = (fullName || '').trim();
  const normalizedEmail = (email || '').trim().toLowerCase();
  const trimmedStudentId = (studentId || '').trim().toUpperCase();
  const trimmedPhone = (phone || '').trim();
  const trimmedRoom = (roomNumber || '').trim();

  if (trimmedName.length < 2) {
    return { success: false, error: 'Please enter your full name (at least 2 characters).' };
  }
  if (!validateEmailFormat(normalizedEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }
  if (!password || password.length < 6) {
    return { success: false, error: 'Password must be at least 6 characters long.' };
  }
  if (password !== confirmPassword) {
    return { success: false, error: 'Password and Confirm Password do not match.' };
  }
  if (trimmedStudentId.length < 3) {
    return { success: false, error: 'Please enter a valid Student ID / Registration Number.' };
  }
  if (trimmedPhone.replace(/\D/g, '').length < 10) {
    return { success: false, error: 'Please enter a valid 10-digit contact number.' };
  }

  // Prevent duplicate registration across demo accounts, registered accounts, and resident directory
  const allAccounts = getAllUserAccounts();
  if (
    allAccounts.some((u) => u.email.toLowerCase() === normalizedEmail) ||
    existingStudents.some((s) => (s.email || '').toLowerCase() === normalizedEmail)
  ) {
    return { success: false, error: 'An account with this email address is already registered.' };
  }

  if (
    allAccounts.some((u) => (u.studentId || '').toUpperCase() === trimmedStudentId) ||
    existingStudents.some((s) => (s.id || '').toUpperCase() === trimmedStudentId || (s.collegeId || '').toUpperCase() === trimmedStudentId)
  ) {
    return { success: false, error: 'This Student ID / Registration Number is already registered.' };
  }

  const passwordSalt = generateSalt();
  const passwordHash = hashPasswordWithSalt(password, passwordSalt);
  const hasRoom = Boolean(trimmedRoom);

  const newAccount = {
    id: `USR-STU-${Date.now().toString(36).toUpperCase()}`,
    studentId: trimmedStudentId,
    name: trimmedName,
    email: normalizedEmail,
    role: 'student', // Enforced strictly as student
    roleTitle: 'Resident',
    subtitle: hasRoom ? `Room ${trimmedRoom}` : 'Room Not Allocated',
    initials: getInitials(trimmedName),
    phone: trimmedPhone,
    hostel: hasRoom ? (hostel || 'Rose Hostel') : null,
    floor: hasRoom ? (floor || 1) : null,
    room: hasRoom ? trimmedRoom : null,
    bed: null,
    roomStatus: hasRoom ? 'Allocated' : 'Room Not Allocated',
    course: 'Undergraduate Resident',
    year: '1st Year',
    avatar: null,
    passwordSalt,
    passwordHash,
    createdAt: new Date().toISOString(),
  };

  const existing = getRegisteredStudents();
  saveRegisteredStudents([newAccount, ...existing]);

  return { success: true, user: sanitizeUser(newAccount) };
};

export const authenticateUser = (email, password, expectedRole = null) => {
  if (!email || !email.trim()) {
    return { success: false, error: "Please enter your email address." };
  }
  if (!validateEmailFormat(email)) {
    return { success: false, error: "Please enter a valid email address format." };
  }
  if (!password) {
    return { success: false, error: "Please enter your password." };
  }

  const user = findUserByEmail(email);
  if (!user) {
    return { success: false, error: "No registered account found with this email address." };
  }

  const candidateHash = hashPasswordWithSalt(password, user.passwordSalt);
  if (candidateHash !== user.passwordHash) {
    return { success: false, error: "Incorrect password. Please check your credentials and try again." };
  }

  if (expectedRole && user.role !== expectedRole) {
    if (expectedRole === 'warden') {
      return { success: false, error: "Access denied: This account is not authorized as a Hostel Warden." };
    }
    return { success: false, error: "This account belongs to a Hostel Warden. Please switch to Warden Login." };
  }

  return { success: true, user: sanitizeUser(user) };
};

export const verifyAuthoritativeUser = (sessionUser) => {
  if (!sessionUser || !sessionUser.email || !ALLOWED_ROLES.includes(sessionUser.role)) {
    return null;
  }
  const matched = findUserByEmail(sessionUser.email);
  if (!matched) return null;
  if (matched.role !== sessionUser.role || matched.id !== sessionUser.id) {
    return null;
  }
  return sanitizeUser(matched);
};
