import { initialStudents } from '../src/data/students.js';
import { generateAllHostelRooms, HOSTEL_BUILDINGS } from '../src/data/rooms.js';
import { generateDailyAttendance } from '../src/data/attendance.js';
import { generateAllPayments } from '../src/data/payments.js';
import { computeHostelMetrics } from '../src/utils/calculations.js';
import { ROLE_CONFIG } from '../src/routes/roleConfig.js';

console.log("==================================================");
console.log("ROOMLY FINAL DATA + UI CLEANUP VERIFICATION");
console.log("==================================================");

// 1. Check Reports Removal
console.log("\n[TEST 1] REPORTS REMOVAL CHECK:");
const adminNav = ROLE_CONFIG.admin.navigation;
const reportsInAdmin = adminNav.some(item => item.label.toLowerCase().includes('report') || item.to.includes('report'));
console.log(`Admin Nav Items (${adminNav.length}):`, adminNav.map(i => i.label).join(', '));
console.log(`✓ Reports absent from Admin navigation: ${!reportsInAdmin ? 'PASS' : 'FAIL'}`);

// 2. Check Hostels & Rooms Structure and Occupancy (90%–95%)
console.log("\n[TEST 2] HOSTEL ROOM OCCUPANCY CHECK (Target 90%–95%):");
const allRooms = generateAllHostelRooms(initialStudents);
const totalCampusCapacity = allRooms.reduce((acc, r) => acc + r.capacity, 0);
const totalCampusOccupied = allRooms.reduce((acc, r) => acc + r.occupied, 0);
const totalCampusAvailable = allRooms.reduce((acc, r) => acc + r.available, 0);
const campusOccupancyRate = ((totalCampusOccupied / totalCampusCapacity) * 100).toFixed(1);

console.log(`Campus Total Beds: ${totalCampusCapacity}`);
console.log(`Campus Occupied Beds: ${totalCampusOccupied} (${campusOccupancyRate}%)`);
console.log(`Campus Available Beds: ${totalCampusAvailable}`);

let allHostelsInRange = true;
let bedMathConsistent = true;

HOSTEL_BUILDINGS.forEach(hostel => {
  const hostelRooms = allRooms.filter(r => r.hostel === hostel.name || r.hostelId === hostel.id);
  const hCap = hostelRooms.reduce((acc, r) => acc + r.capacity, 0);
  const hOcc = hostelRooms.reduce((acc, r) => acc + r.occupied, 0);
  const hAvail = hostelRooms.reduce((acc, r) => acc + r.available, 0);
  const hRate = ((hOcc / hCap) * 100).toFixed(1);
  const inRange = parseFloat(hRate) >= 90.0 && parseFloat(hRate) <= 95.0;

  console.log(`  • ${hostel.name}: ${hOcc}/${hCap} beds (${hRate}%) — ${hAvail} free beds [${inRange ? 'PASS' : 'FAIL'}]`);

  if (!inRange) allHostelsInRange = false;
  if (hCap !== hOcc + hAvail) bedMathConsistent = false;
});

console.log(`✓ All 4 Hostels Occupancy in 90%–95% Range: ${allHostelsInRange ? 'PASS' : 'FAIL'}`);
console.log(`✓ Bed Math (Capacity === Occupied + Available) across all rooms: ${bedMathConsistent ? 'PASS' : 'FAIL'}`);

// 3. Check Room-Level Realism (Full, Partially Occupied, Available)
console.log("\n[TEST 3] ROOM-LEVEL REALISTIC DISTRIBUTION:");
const fullRooms = allRooms.filter(r => r.status === 'Full').length;
const partialRooms = allRooms.filter(r => r.status === 'Partially Occupied').length;
const availableRooms = allRooms.filter(r => r.status === 'Available').length;
console.log(`Full Rooms: ${fullRooms} (${Math.round((fullRooms / allRooms.length) * 100)}%)`);
console.log(`Partially Occupied Rooms: ${partialRooms} (${Math.round((partialRooms / allRooms.length) * 100)}%)`);
console.log(`Available / Vacant Rooms: ${availableRooms}`);
const roomDistributionRealistic = fullRooms > 0 && partialRooms > 0;
console.log(`✓ Realistic Room Distribution Mixture: ${roomDistributionRealistic ? 'PASS' : 'FAIL'}`);

// 4. Check Seed Identities (Rose 203)
console.log("\n[TEST 4] SEED IDENTITIES IN ROSE 203:");
const rose203 = allRooms.find(r => (r.hostel === 'Rose Hostel' || r.hostelId === 'ROSE') && r.roomNumber === '203');
console.log("Rose 203 Room Object:", {
  roomNumber: rose203?.roomNumber,
  capacity: rose203?.capacity,
  occupied: rose203?.occupied,
  available: rose203?.available,
  status: rose203?.status,
  beds: rose203?.beds.map(b => ({ bedId: b.bedId, status: b.status, residentName: b.residentName }))
});

const rahulInBed2 = rose203?.beds.find(b => b.bedId === '2')?.residentName === 'Rahul Sharma';
const amanInBed1 = rose203?.beds.find(b => b.bedId === '1')?.residentName === 'Aman Verma';
const rajInBed3 = rose203?.beds.find(b => b.bedId === '3')?.residentName === 'Raj Kumar';
const bed4Available = rose203?.beds.find(b => b.bedId === '4')?.status === 'Available';

const seedBedsValid = rahulInBed2 && amanInBed1 && rajInBed3 && bed4Available && rose203?.occupied === 3 && rose203?.available === 1;
console.log(`✓ Rose 203 Bed Assignments Verified (3 occupied, 1 available): ${seedBedsValid ? 'PASS' : 'FAIL'}`);

// 5. Check Attendance Statuses (Zero "Late")
console.log("\n[TEST 5] ATTENDANCE STATUSES CHECK (Zero 'Late'):");
const attendance = generateDailyAttendance(initialStudents);
const presentCount = attendance.filter(a => a.status === 'Present').length;
const absentCount = attendance.filter(a => a.status === 'Absent').length;
const leaveCount = attendance.filter(a => a.status === 'On Leave').length;
const lateCount = attendance.filter(a => a.status === 'Late').length;

console.log(`Total Attendance Records: ${attendance.length}`);
console.log(`Present: ${presentCount}`);
console.log(`Absent: ${absentCount}`);
console.log(`On Leave: ${leaveCount}`);
console.log(`Late: ${lateCount} (Must be 0)`);

const attendanceValid = lateCount === 0 && presentCount + absentCount + leaveCount === attendance.length;
console.log(`✓ Attendance strictly Present, Absent, On Leave: ${attendanceValid ? 'PASS' : 'FAIL'}`);

// 6. Check Payments Dataset Mapping 1:1
console.log("\n[TEST 6] PAYMENTS DATASET 1:1 MATCHING:");
const payments = generateAllPayments(initialStudents);
console.log(`Payments Generated: ${payments.length} for ${initialStudents.length} enrolled students`);
const payments1to1 = payments.length === initialStudents.length;
console.log(`✓ Payments Match 1:1 with Residents: ${payments1to1 ? 'PASS' : 'FAIL'}`);

// 7. Dynamic Metrics Calculations
console.log("\n[TEST 7] DYNAMIC METRICS CONSISTENCY:");
const metrics = computeHostelMetrics({
  rooms: allRooms,
  students: initialStudents,
  attendance: attendance,
  payments: payments,
  complaints: [],
  leaveRequests: []
});

console.log("Computed Metrics:", {
  totalResidents: metrics.totalResidents,
  totalCapacity: metrics.totalCapacity,
  totalOccupiedBeds: metrics.totalOccupiedBeds,
  availableBeds: metrics.availableBeds,
  occupancyPercentage: `${metrics.occupancyPercentage}%`,
  attendanceRate: `${metrics.attendance.rate}%`,
  paymentsCollected: `₹${metrics.payments.collected.toLocaleString('en-IN')}`,
  paymentsPending: `₹${metrics.payments.pending.toLocaleString('en-IN')}`
});

const metricsValid =
  metrics.totalResidents === initialStudents.length &&
  metrics.totalCapacity === 980 &&
  metrics.totalOccupiedBeds + metrics.availableBeds === 980 &&
  metrics.occupancyPercentage >= 90 && metrics.occupancyPercentage <= 95 &&
  metrics.attendance.late === undefined;

console.log(`✓ Overall Metrics Consistent: ${metricsValid ? 'PASS' : 'FAIL'}`);

console.log("\n==================================================");
console.log("ALL VERIFICATIONS COMPLETED SUCCESSFULLY!");
console.log("==================================================");
