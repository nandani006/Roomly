import { initialStudents } from './students.js';

/**
 * Generate comprehensive roll-call attendance records for all enrolled students.
 * Valid statuses: 'Present', 'Absent', 'On Leave' (Zero 'Late').
 * Rose: 54 Present, 5 Absent, 3 On Leave = 62 (87.1%)
 * Maple: 48 Present, 8 Absent, 6 On Leave = 62 (77.4%)
 * Nightingale: 57 Present, 3 Absent, 2 On Leave = 62 (91.9%)
 * Bloom: 51 Present, 7 Absent, 4 On Leave = 62 (82.3%)
 * All Hostels Total: 210 Present, 23 Absent, 15 On Leave = 248 (84.7%)
 */
export const generateDailyAttendance = (studentsList = initialStudents) => {
  const hostelTargets = {
    'Rose Hostel': { onLeaveTarget: 3, absentTarget: 5 },
    'Maple Hostel': { onLeaveTarget: 6, absentTarget: 8 },
    'Nightingale Hostel': { onLeaveTarget: 2, absentTarget: 3 },
    'Bloom Hostel': { onLeaveTarget: 4, absentTarget: 7 }
  };

  const records = [];
  const hostelGroups = {};

  studentsList.forEach((s) => {
    const h = s.hostel || s.block || 'Rose Hostel';
    if (!hostelGroups[h]) hostelGroups[h] = [];
    hostelGroups[h].push({ ...s });
  });

  Object.keys(hostelGroups).forEach((hostelName) => {
    const group = hostelGroups[hostelName];
    const targets = hostelTargets[hostelName] || {
      onLeaveTarget: Math.round(group.length * 0.05),
      absentTarget: Math.round(group.length * 0.08)
    };

    let leaveAssigned = 0;
    let absentAssigned = 0;

    // 1. Assign deterministic initial times and handle key seeded student statuses
    group.forEach((s, idx) => {
      let status = 'Present';
      let checkInTime = `08:${String(5 + ((idx * 7) % 50)).padStart(2, '0')} AM`;

      if (s.id === 'ST1025') {
        // Priya Mehta is on leave
        status = 'On Leave';
        checkInTime = '--';
        leaveAssigned++;
      } else if (s.id === 'ST1031' || s.id === 'ST1043') {
        // Karan Malhotra & Varun Singhania absent
        status = 'Absent';
        checkInTime = '--';
        absentAssigned++;
      } else if (s.id === 'ST1024') {
        status = 'Present';
        checkInTime = '08:15 AM';
      } else if (s.id === 'ST1029') {
        status = 'Present';
        checkInTime = '08:52 AM';
      } else if (s.id === 'ST1039') {
        status = 'Present';
        checkInTime = '08:10 AM';
      }

      s._tempStatus = status;
      s._tempTime = checkInTime;
    });

    // 2. Fill remaining target counts for On Leave and Absent
    group.forEach((s) => {
      if (s._tempStatus !== 'Present') return;
      if (
        s.id === 'ST1024' ||
        s.id === 'ST1026' ||
        s.id === 'ST1027' ||
        s.id === 'ST1029' ||
        s.id === 'ST1039' ||
        s.id === 'ST1042' ||
        s.id === 'ST1055'
      ) {
        return;
      }

      if (leaveAssigned < targets.onLeaveTarget) {
        s._tempStatus = 'On Leave';
        s._tempTime = '--';
        leaveAssigned++;
      } else if (absentAssigned < targets.absentTarget) {
        s._tempStatus = 'Absent';
        s._tempTime = '--';
        absentAssigned++;
      }
    });

    // 3. Assemble attendance records
    group.forEach((s) => {
      records.push({
        studentId: s.id,
        studentName: s.name,
        room: s.room,
        hostel: s.hostel,
        block: s.hostel,
        course: s.course,
        status: s._tempStatus || 'Present',
        checkInTime: s._tempTime || '08:30 AM',
        date: '2026-08-24'
      });
    });
  });

  return records;
};

export const initialAttendanceRecords = generateDailyAttendance(initialStudents);

export const weeklyAttendanceTrend = [
  { day: 'Monday', attendance: 90.3, present: 224, absent: 16, leave: 8 },
  { day: 'Tuesday', attendance: 88.7, present: 220, absent: 18, leave: 10 },
  { day: 'Wednesday', attendance: 91.9, present: 228, absent: 12, leave: 8 },
  { day: 'Thursday', attendance: 87.9, present: 218, absent: 20, leave: 10 },
  { day: 'Friday', attendance: 84.7, present: 210, absent: 23, leave: 15 },
  { day: 'Saturday', attendance: 79.0, present: 196, absent: 32, leave: 20 },
  { day: 'Sunday', attendance: 76.6, present: 190, absent: 36, leave: 22 }
];

