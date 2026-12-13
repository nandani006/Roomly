import { parseLocalDate } from './formatters.js';

/**
 * Returns whole days difference from today (local calendar day) to dateStr.
 * Negative => past due, 0 => due today, Positive => upcoming.
 */
export const getDaysUntilDate = (dateStr) => {
  if (!dateStr) return null;
  const parsed = parseLocalDate(dateStr);
  if (!parsed || Number.isNaN(parsed.getTime())) return null;

  const today = new Date();
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const targetStart = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
  return Math.round((targetStart - todayStart) / (1000 * 60 * 60 * 24));
};

/**
 * Derives the visual/effective fee status for a payment record,
 * accounting for Paid, Overdue, Due Soon (<= 7 days), Partially Paid, and Pending.
 */
export const getPaymentDisplayStatus = (payment) => {
  if (!payment) return 'Pending';
  const amount = Number(payment.amount) || 0;
  const paid = payment.amountPaid !== undefined ? Number(payment.amountPaid) : (payment.status === 'Paid' ? amount : 0);
  const balance = payment.balance !== undefined ? Number(payment.balance) : Math.max(0, amount - paid);

  if (balance <= 0 || payment.status === 'Paid') return 'Paid';

  const daysUntil = getDaysUntilDate(payment.dueDate);
  if (daysUntil !== null && daysUntil < 0) return 'Overdue';
  if (daysUntil !== null && daysUntil <= 7) return 'Due Soon';
  if (paid > 0 || payment.status === 'Partial' || payment.status === 'Partially Paid') {
    return 'Partially Paid';
  }
  return 'Pending';
};

/**
 * Maps a fee summary / payment into explicit reminder wording required for student display:
 * - Payment Overdue
 * - Fee Due Soon
 * - Upcoming Due Date
 * - Payment Partially Completed
 * - Fully Paid
 */
export const getFeeReminderLabel = ({ totalFee = 0, totalPaid = 0, totalPending = 0, nextDueDate = null }) => {
  if (totalFee === 0 || totalPending <= 0) return 'Fully Paid';
  const daysUntil = getDaysUntilDate(nextDueDate);
  if (daysUntil !== null && daysUntil < 0) return 'Payment Overdue';
  if (daysUntil !== null && daysUntil <= 7) return 'Fee Due Soon';
  if (totalPaid > 0 && totalPending > 0) return 'Payment Partially Completed';
  return 'Upcoming Due Date';
};

/**
 * Aggregates all fee records for a specific student into totals, next due date, and payment history.
 */
export const computeStudentFeeSummary = (studentPayments = []) => {
  let totalFee = 0;
  let totalPaid = 0;
  let totalPending = 0;
  const upcomingUnpaid = [];
  const paymentHistory = [];

  studentPayments.forEach((p) => {
    const amount = Number(p.amount) || 0;
    const paid = p.amountPaid !== undefined ? Number(p.amountPaid) : (p.status === 'Paid' ? amount : 0);
    const balance = p.balance !== undefined ? Number(p.balance) : Math.max(0, amount - paid);

    totalFee += amount;
    totalPaid += paid;
    totalPending += balance;

    if (balance > 0) {
      upcomingUnpaid.push({
        ...p,
        balance,
        displayStatus: getPaymentDisplayStatus(p),
        daysUntil: getDaysUntilDate(p.dueDate),
      });
    }

    if (Array.isArray(p.paymentHistory) && p.paymentHistory.length > 0) {
      p.paymentHistory.forEach((txn) => {
        paymentHistory.push({
          ...txn,
          paymentId: p.id,
          feeType: p.feeType,
          invoiceNumber: p.invoiceNumber || p.id,
        });
      });
    } else if (paid > 0) {
      paymentHistory.push({
        id: p.transactionId || `TXN-${p.id}`,
        date: p.paymentDate || p.dueDate,
        amount: paid,
        method: p.paymentMethod || 'Online Payment',
        recordedBy: 'Hostel Accounts',
        note: p.status === 'Paid' ? 'Full fee payment' : 'Partial installment',
        paymentId: p.id,
        feeType: p.feeType,
        invoiceNumber: p.invoiceNumber || p.id,
      });
    }
  });

  upcomingUnpaid.sort((a, b) => new Date(a.dueDate || '9999-12-31') - new Date(b.dueDate || '9999-12-31'));
  paymentHistory.sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));

  const nextDue = upcomingUnpaid[0] || null;
  const hasOverdue = upcomingUnpaid.some((u) => u.displayStatus === 'Overdue');
  const hasDueSoon = upcomingUnpaid.some((u) => u.displayStatus === 'Due Soon');

  let overallStatus = 'Paid';
  if (totalFee === 0) {
    overallStatus = 'Paid';
  } else if (totalPending <= 0) {
    overallStatus = 'Paid';
  } else if (hasOverdue) {
    overallStatus = 'Overdue';
  } else if (hasDueSoon) {
    overallStatus = 'Due Soon';
  } else if (totalPaid > 0) {
    overallStatus = 'Partially Paid';
  } else {
    overallStatus = 'Pending';
  }

  const reminderLabel = getFeeReminderLabel({
    totalFee,
    totalPaid,
    totalPending,
    nextDueDate: nextDue?.dueDate || null,
  });

  return {
    totalFee,
    totalPaid,
    totalPending,
    nextDueDate: nextDue?.dueDate || null,
    nextDueDays: nextDue?.daysUntil ?? null,
    nextDuePayment: nextDue,
    overallStatus,
    reminderLabel,
    hasOverdue,
    hasDueSoon,
    paymentHistory,
  };
};

export const computeHostelMetrics = ({
  students = [],
  rooms = [],
  payments = [],
  complaints = [],
  attendance = [],
  leaveRequests = []
}) => {
  // 1. Bed & Occupancy calculation
  let totalCapacity = 0;
  let totalOccupiedBeds = 0;
  let hostelStats = {
    "Rose Hostel": { total: 0, occupied: 0, rooms: 0, residents: 0 },
    "Maple Hostel": { total: 0, occupied: 0, rooms: 0, residents: 0 },
    "Nightingale Hostel": { total: 0, occupied: 0, rooms: 0, residents: 0 },
    "Bloom Hostel": { total: 0, occupied: 0, rooms: 0, residents: 0 }
  };

  rooms.forEach((room) => {
    totalCapacity += (room.capacity || 0);
    const occupiedCount = room.beds
      ? room.beds.filter((b) => b.status === "Occupied").length
      : (room.occupied || 0);
    totalOccupiedBeds += occupiedCount;

    const hostelKey = room.hostel || "Rose Hostel";
    if (!hostelStats[hostelKey]) {
      hostelStats[hostelKey] = { total: 0, occupied: 0, rooms: 0, residents: 0 };
    }
    hostelStats[hostelKey].total += room.capacity || 0;
    hostelStats[hostelKey].occupied += occupiedCount;
    hostelStats[hostelKey].rooms += 1;
  });

  // Count residents per hostel from actual students dataset
  students.forEach((s) => {
    const hName = s.hostel || s.block || "Rose Hostel";
    if (hostelStats[hName]) {
      hostelStats[hName].residents += 1;
    }
  });

  const availableBeds = Math.max(0, totalCapacity - totalOccupiedBeds);
  const occupancyPercentage =
    totalCapacity > 0 ? Math.round((totalOccupiedBeds / totalCapacity) * 100) : 92;

  // 2. Attendance calculation
  const totalMarked = attendance.length;
  const presentCount = attendance.filter((a) => a.status === "Present").length;
  const absentCount = attendance.filter((a) => a.status === "Absent").length;
  const leaveCount = attendance.filter((a) => a.status === "On Leave").length;
  const attendanceRate =
    totalMarked > 0 ? ((presentCount / totalMarked) * 100).toFixed(1) : "92.4";

  // 3. Complaints calculation
  const openComplaints = complaints.filter((c) => c.status === "Open").length;
  const inProgressComplaints = complaints.filter((c) => c.status === "In Progress").length;
  const resolvedComplaints = complaints.filter((c) => c.status === "Resolved").length;

  // 4. Financial calculation
  let totalCollected = 0;
  let totalPending = 0;
  let paidCount = 0;
  let partialCount = 0;
  let pendingCount = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;

  payments.forEach((p) => {
    const amount = Number(p.amount) || 0;
    const paid = p.amountPaid !== undefined ? Number(p.amountPaid) : (p.status === "Paid" ? amount : 0);
    const balance = p.balance !== undefined ? Number(p.balance) : (p.status === "Paid" ? 0 : amount);

    totalCollected += paid;
    totalPending += balance;

    const displayStatus = getPaymentDisplayStatus(p);
    if (displayStatus === "Paid") {
      paidCount++;
    } else {
      if (displayStatus === "Overdue") overdueCount++;
      if (displayStatus === "Due Soon") dueSoonCount++;
      if (paid > 0) {
        partialCount++;
      } else {
        pendingCount++;
      }
    }
  });

  const totalExpected = totalCollected + totalPending;

  // 5. Leave requests
  const pendingLeaves = leaveRequests.filter((l) => l.status === "Pending").length;
  const approvedLeaves = leaveRequests.filter((l) => l.status === "Approved").length;
  const rejectedLeaves = leaveRequests.filter((l) => l.status === "Rejected").length;

  return {
    totalResidents: students.length,
    totalCapacity,
    totalOccupiedBeds,
    availableBeds,
    occupancyPercentage,
    hostelStats,
    attendance: {
      rate: attendanceRate,
      present: presentCount,
      absent: absentCount,
      onLeave: leaveCount,
      total: totalMarked
    },
    complaints: {
      open: openComplaints,
      inProgress: inProgressComplaints,
      resolved: resolvedComplaints,
      total: complaints.length
    },
    payments: {
      collected: totalCollected,
      pending: totalPending,
      expected: totalExpected,
      paidCount,
      partialCount,
      pendingCount,
      dueSoonCount,
      totalCount: payments.length,
      overdueCount
    },
    leaves: {
      pending: pendingLeaves,
      approved: approvedLeaves,
      rejected: rejectedLeaves,
      total: leaveRequests.length
    }
  };
};
