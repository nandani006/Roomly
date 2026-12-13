import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import {
  initialStudents,
  initialRooms,
  HOSTEL_BUILDINGS,
  initialAttendanceRecords,
  weeklyAttendanceTrend,
  initialLeaveRequests,
  initialComplaints,
  initialPayments,
  initialStaff,
  initialNotices,
  initialMessData,
  initialNotifications,
  initialHostelSettings,
  initialActivityTimeline
} from '../data/initialData';
import { getStorageItem, setStorageItem, clearStorage } from '../utils/storage';
import { computeHostelMetrics, computeStudentFeeSummary, getPaymentDisplayStatus, getDaysUntilDate } from '../utils/calculations';
import { formatCurrency, formatDate, formatTime12h, getLocalTodayIso, getLocalRelativeIso } from '../utils/formatters';
import { useToast } from './ToastContext';
import { useAuth } from './AuthContext';

const HostelContext = createContext();

/**
 * Computes consistent room occupancy counters and availability status from its beds array.
 */
const recalculateRoomOccupancy = (room, updatedBeds) => {
  const occupiedCount = updatedBeds.filter((b) => b.status === 'Occupied').length;
  return {
    ...room,
    beds: updatedBeds,
    occupied: occupiedCount,
    available: room.capacity - occupiedCount,
    status:
      occupiedCount === room.capacity
        ? 'Full'
        : occupiedCount === 0
        ? 'Available'
        : 'Partially Occupied',
  };
};

export const HostelProvider = ({ children }) => {
  const { addToast } = useToast();
  const { user, role } = useAuth();

  // Dark mode state
  const [darkMode, setDarkMode] = useState(() => {
    return getStorageItem('theme_dark', false);
  });

  useEffect(() => {
    setStorageItem('theme_dark', darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const toggleDarkMode = useCallback(() => setDarkMode((prev) => !prev), []);

  // Main shared data states with localStorage backing
  const [students, setStudents] = useState(() => getStorageItem('students_v8', initialStudents));
  const [rooms, setRooms] = useState(() => getStorageItem('rooms_v8', initialRooms));
  const [attendance, setAttendance] = useState(() => getStorageItem('attendance_v6', initialAttendanceRecords));
  const [leaveRequests, setLeaveRequests] = useState(() => getStorageItem('leave_requests_v7', initialLeaveRequests));
  const [complaints, setComplaints] = useState(() => getStorageItem('complaints_v6', initialComplaints));
  const [payments, setPayments] = useState(() => getStorageItem('payments_v7', initialPayments));
  const [staff, setStaff] = useState(() => getStorageItem('staff_v6', initialStaff));
  const [notices, setNotices] = useState(() => getStorageItem('notices_v6', initialNotices));
  const [mess, setMess] = useState(() => getStorageItem('mess_v6', initialMessData));
  const [notifications, setNotifications] = useState(() => getStorageItem('notifications_v7', initialNotifications));
  const [activityTimeline, setActivityTimeline] = useState(() => getStorageItem('activities_v6', initialActivityTimeline));
  const [settings, setSettings] = useState(() => getStorageItem('settings_v6', initialHostelSettings));

  // Sync back to storage on change
  useEffect(() => { setStorageItem('students_v8', students); }, [students]);
  useEffect(() => { setStorageItem('rooms_v8', rooms); }, [rooms]);
  useEffect(() => { setStorageItem('attendance_v6', attendance); }, [attendance]);
  useEffect(() => { setStorageItem('leave_requests_v7', leaveRequests); }, [leaveRequests]);
  useEffect(() => { setStorageItem('complaints_v6', complaints); }, [complaints]);
  useEffect(() => { setStorageItem('payments_v7', payments); }, [payments]);
  useEffect(() => { setStorageItem('staff_v6', staff); }, [staff]);
  useEffect(() => { setStorageItem('notices_v6', notices); }, [notices]);
  useEffect(() => { setStorageItem('mess_v6', mess); }, [mess]);
  useEffect(() => { setStorageItem('notifications_v7', notifications); }, [notifications]);
  useEffect(() => { setStorageItem('activities_v6', activityTimeline); }, [activityTimeline]);
  useEffect(() => { setStorageItem('settings_v6', settings); }, [settings]);

  // Log activity helper
  const addActivity = useCallback((title, type = 'general', actor = 'Hostel Office') => {
    const newActivity = {
      id: `ACT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title,
      time: 'Just now',
      type,
      actor,
      avatar: null
    };
    setActivityTimeline((prev) => [newActivity, ...prev]);
  }, []);

  /**
   * Centralized role-aware notification helper.
   * Supports dedupeKey so reloads or re-renders never produce duplicate notifications.
   */
  const addNotification = useCallback((
    titleOrPayload,
    message,
    type = 'info',
    link = '/student/dashboard',
    recipientStudentId = null,
    recipientRole = null
  ) => {
    const payload =
      typeof titleOrPayload === 'object' && titleOrPayload !== null
        ? titleOrPayload
        : {
            title: titleOrPayload,
            message,
            type,
            link,
            recipientStudentId,
            recipientRole: recipientRole || (recipientStudentId ? 'student' : 'all'),
          };

    const resolvedRole = payload.recipientRole || (payload.recipientStudentId ? 'student' : 'all');

    setNotifications((prev) => {
      if (payload.dedupeKey && prev.some((n) => n.dedupeKey === payload.dedupeKey)) {
        return prev;
      }

      const newNotification = {
        id: `NT-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: payload.title,
        message: payload.message,
        time: 'Just now',
        createdAt: new Date().toISOString(),
        read: false,
        type: payload.type || 'info',
        link: payload.link || '/student/dashboard',
        routeKey: payload.routeKey || null,
        recipientRole: resolvedRole,
        recipientStudentId: payload.recipientStudentId || null,
        dedupeKey: payload.dedupeKey || null,
      };

      return [newNotification, ...prev];
    });
  }, []);

  // Automatic fee due-date reminder generator (deduplicated per payment + status + dueDate)
  useEffect(() => {
    const activeStudentId = role === 'student' ? (user?.studentId || user?.id || null) : null;
    if (!activeStudentId) return;

    const studentPayments = payments.filter((p) => p.studentId === activeStudentId);
    studentPayments.forEach((p) => {
      const displayStatus = getPaymentDisplayStatus(p);
      if (displayStatus === 'Paid' || !(Number(p.balance) > 0)) return;

      const days = getDaysUntilDate(p.dueDate);
      const dedupeKey = `fee-reminder-${p.id}-${displayStatus}-${p.dueDate}`;

      if (displayStatus === 'Overdue') {
        const overdueDays = Math.abs(days || 0);
        addNotification({
          title: 'Payment Overdue',
          message: `${p.feeType}: ${formatCurrency(p.balance)} was due on ${formatDate(p.dueDate)} (${overdueDays} day${overdueDays === 1 ? '' : 's'} overdue).`,
          type: 'payment',
          routeKey: 'payments',
          link: '/student/payments',
          recipientRole: 'student',
          recipientStudentId: p.studentId,
          dedupeKey,
        });
      } else if (displayStatus === 'Due Soon') {
        const dueLabel = days === 0 ? 'today' : `in ${days} day${days === 1 ? '' : 's'}`;
        addNotification({
          title: 'Fee Due Soon',
          message: `${p.feeType}: ${formatCurrency(p.balance)} is due ${dueLabel} (${formatDate(p.dueDate)}).`,
          type: 'payment',
          routeKey: 'payments',
          link: '/student/payments',
          recipientRole: 'student',
          recipientStudentId: p.studentId,
          dedupeKey,
        });
      } else if (p.dueDate && days !== null) {
        addNotification({
          title: 'Upcoming Fee Due Date',
          message: `${p.feeType}: Pending balance ${formatCurrency(p.balance)} is due on ${formatDate(p.dueDate)} (${days} days remaining).`,
          type: 'payment',
          routeKey: 'payments',
          link: '/student/payments',
          recipientRole: 'student',
          recipientStudentId: p.studentId,
          dedupeKey,
        });
      }
    });
  }, [payments, role, user?.studentId, user?.id, addNotification]);

  // Helper to sync a student's feeStatus in `students` from updated payments array
  const syncStudentFeeStatus = useCallback((studentId, updatedPayments) => {
    const summary = computeStudentFeeSummary(
      updatedPayments.filter((p) => p.studentId === studentId)
    );
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, feeStatus: summary.overallStatus } : s))
    );
  }, []);

  // 1. STUDENT ACTIONS
  const addStudent = (studentData) => {
    const newId = studentData.id || `ST${1050 + students.length + 1}`;
    const hasRoom = Boolean(studentData.room && String(studentData.room).trim());
    let assignedBed = studentData.bed;
    let assignedFloor = hasRoom ? (studentData.floor || 1) : null;

    if (hasRoom) {
      const matchRoom = rooms.find(
        (r) =>
          (r.id === studentData.room || r.roomNumber === studentData.room) &&
          (!studentData.hostel || r.hostel === studentData.hostel)
      );
      if (matchRoom) {
        assignedFloor = matchRoom.floor || assignedFloor;
        if (!assignedBed) {
          const freeBed = matchRoom.beds.find((b) => b.status === 'Available');
          if (freeBed) assignedBed = freeBed.bedId;
        }
      }
    }

    const newStudent = {
      ...studentData,
      id: newId,
      hostel: hasRoom ? (studentData.hostel || 'Rose Hostel') : null,
      block: hasRoom ? (studentData.block || studentData.hostel || 'Rose Hostel') : null,
      floor: assignedFloor,
      room: hasRoom ? String(studentData.room).trim() : null,
      bed: hasRoom && assignedBed ? String(assignedBed) : null,
      roomStatus: hasRoom ? 'Allocated' : 'Room Not Allocated',
      status: studentData.status || 'Active',
      attendance: studentData.attendance || 100,
      feeStatus: studentData.feeStatus || 'Pending',
      admissionDate: studentData.admissionDate || getLocalTodayIso(),
      avatar: studentData.avatar || null
    };

    setStudents((prev) => [newStudent, ...prev]);

    // Automatically create a corresponding fee invoice for the new resident
    const dueDate = getLocalRelativeIso(14);
    const cleanNum = newId.replace(/[^A-Za-z0-9]/g, '');
    const newPayment = {
      id: `PAY-2026-${cleanNum}`,
      studentId: newId,
      studentName: newStudent.name,
      hostel: newStudent.hostel || 'Room Not Allocated',
      block: newStudent.hostel || 'Room Not Allocated',
      floor: assignedFloor || '--',
      room: newStudent.room ? String(newStudent.room) : 'Not Allocated',
      course: newStudent.course || 'Undergraduate Resident',
      feeType: 'Hostel & Mess Term Fee (2026-27)',
      amount: 45000,
      amountPaid: newStudent.feeStatus === 'Paid' ? 45000 : 0,
      balance: newStudent.feeStatus === 'Paid' ? 0 : 45000,
      dueDate,
      paymentDate: newStudent.feeStatus === 'Paid' ? getLocalTodayIso() : null,
      status: newStudent.feeStatus === 'Paid' ? 'Paid' : 'Pending',
      transactionId: null,
      paymentMethod: null,
      academicYear: '2026-2027',
      invoiceNumber: `INV-RML-2026-${cleanNum}`,
      paymentHistory: []
    };
    setPayments((prev) => [newPayment, ...prev]);

    const newAttendanceRecord = {
      studentId: newStudent.id,
      studentName: newStudent.name,
      room: newStudent.room || 'Not Allocated',
      hostel: newStudent.hostel || 'Room Not Allocated',
      block: newStudent.hostel || 'Room Not Allocated',
      course: newStudent.course || '',
      status: 'Present',
      checkInTime: '08:30 AM',
      date: getLocalTodayIso()
    };
    setAttendance((prev) => [newAttendanceRecord, ...prev]);

    if (newStudent.room && newStudent.bed) {
      setRooms((prevRooms) =>
        prevRooms.map((r) => {
          const matchRoom =
            (r.id === newStudent.room || r.roomNumber === newStudent.room) &&
            (!newStudent.hostel || r.hostel === newStudent.hostel);
          if (matchRoom) {
            const updatedBeds = r.beds.map((b) => {
              if (b.bedId === String(newStudent.bed) || b.label === `Bed ${newStudent.bed}`) {
                return {
                  ...b,
                  residentId: newStudent.id,
                  residentName: newStudent.name,
                  course: newStudent.course,
                  status: 'Occupied'
                };
              }
              return b;
            });
            return recalculateRoomOccupancy(r, updatedBeds);
          }
          return r;
        })
      );
    }

    addActivity(
      `New student enrolled: ${newStudent.name} (${newStudent.room ? `${newStudent.hostel || 'Hostel'} Room ${newStudent.room}` : 'Room Not Allocated'})`,
      'student',
      user?.name || 'Hostel Office'
    );
    addToast(`Resident ${newStudent.name} added successfully.`);
    return newStudent;
  };

  const updateStudent = (id, updatedData) => {
    setStudents((prev) => prev.map((s) => (s.id === id ? { ...s, ...updatedData } : s)));
    setAttendance((prev) =>
      prev.map((a) =>
        a.studentId === id
          ? {
              ...a,
              studentName: updatedData.name !== undefined ? updatedData.name : a.studentName,
              hostel: updatedData.hostel !== undefined ? updatedData.hostel : a.hostel,
              block: updatedData.hostel !== undefined ? updatedData.hostel : a.block,
              room: updatedData.room !== undefined ? updatedData.room : a.room,
              course: updatedData.course !== undefined ? updatedData.course : a.course
            }
          : a
      )
    );
    if (updatedData.name !== undefined) {
      setPayments((prev) =>
        prev.map((p) => (p.studentId === id ? { ...p, studentName: updatedData.name } : p))
      );
    }
    addToast('Resident profile updated successfully.');
  };

  const deleteStudent = (id) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    if (student.room && student.bed) {
      setRooms((prevRooms) =>
        prevRooms.map((r) => {
          if (r.id === student.room || r.roomNumber === student.room) {
            const updatedBeds = r.beds.map((b) => {
              if (b.residentId === id || b.bedId === String(student.bed)) {
                return { ...b, residentId: null, residentName: null, course: null, status: 'Available' };
              }
              return b;
            });
            return recalculateRoomOccupancy(r, updatedBeds);
          }
          return r;
        })
      );
    }

    setStudents((prev) => prev.filter((s) => s.id !== id));
    setAttendance((prev) => prev.filter((a) => a.studentId !== id));
    addActivity(`Resident record removed: ${student.name}`, 'student', user?.name || 'Hostel Office');
    addToast(`Resident ${student.name} removed.`);
  };

  // 2. ROOM & BED ALLOCATION ACTIONS
  const allocateBed = (roomId, bedId, studentId) => {
    const targetStudent = students.find((s) => s.id === studentId);
    if (!targetStudent) return;

    let targetHostelName = '';
    let targetRoomNumber = roomId.replace(/^[a-z]+-/, '');
    let targetFloor = 1;

    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id === roomId || r.roomNumber === roomId) {
          targetHostelName = r.hostel;
          targetRoomNumber = r.roomNumber;
          targetFloor = r.floor;
          const updatedBeds = r.beds.map((b) => {
            if (b.bedId === String(bedId)) {
              return {
                ...b,
                residentId: targetStudent.id,
                residentName: targetStudent.name,
                course: targetStudent.course,
                status: 'Occupied'
              };
            }
            return b;
          });
          return recalculateRoomOccupancy(r, updatedBeds);
        }
        return r;
      })
    );

    setStudents((prev) =>
      prev.map((s) =>
        s.id === studentId
          ? {
              ...s,
              hostel: targetHostelName || s.hostel,
              block: targetHostelName || s.block,
              floor: targetFloor,
              room: targetRoomNumber,
              bed: String(bedId),
              roomStatus: 'Allocated'
            }
          : s
      )
    );

    addActivity(`Bed ${bedId} in Room ${targetRoomNumber} allocated to ${targetStudent.name}`, 'room', user?.name || 'Hostel Office');
    addToast(`Bed ${bedId} in Room ${targetRoomNumber} allocated to ${targetStudent.name}.`);
  };

  const vacateBed = (roomId, bedId) => {
    let vacatedResidentName = '';
    let vacatedResidentId = null;

    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id === roomId || r.roomNumber === roomId) {
          const updatedBeds = r.beds.map((b) => {
            if (b.bedId === String(bedId)) {
              vacatedResidentName = b.residentName;
              vacatedResidentId = b.residentId;
              return { ...b, residentId: null, residentName: null, course: null, status: 'Available' };
            }
            return b;
          });
          return recalculateRoomOccupancy(r, updatedBeds);
        }
        return r;
      })
    );

    if (vacatedResidentId) {
      setStudents((prev) =>
        prev.map((s) =>
          s.id === vacatedResidentId
            ? { ...s, room: null, bed: null, roomStatus: 'Room Not Allocated' }
            : s
        )
      );
    }

    addActivity(`Bed ${bedId} in Room ${roomId} vacated (${vacatedResidentName || 'Resident'})`, 'room', user?.name || 'Hostel Office');
    addToast(`Bed ${bedId} vacated successfully.`);
  };

  // 3. ATTENDANCE ACTIONS
  const updateAttendanceStatus = (studentId, newStatus) => {
    const nowTime = newStatus === 'Present'
      ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : '--';
    setAttendance((prev) =>
      prev.map((a) => (a.studentId === studentId ? { ...a, status: newStatus, checkInTime: nowTime } : a))
    );
    addToast(`Attendance status updated to ${newStatus}.`);
  };

  const markAllPresent = () => {
    setAttendance((prev) => prev.map((a) => ({ ...a, status: 'Present', checkInTime: '08:00 AM' })));
    addActivity('All residents marked Present for today', 'attendance', user?.name || 'Warden');
    addToast('Marked all students as Present.');
  };

  // 4. DYNAMIC GATEPASS / LEAVE REQUEST ACTIONS
  const approveLeaveRequest = (leaveId, remarks = 'Approved by Hostel Warden') => {
    const req = leaveRequests.find((l) => l.id === leaveId);
    if (!req || req.status === 'Approved') return;

    const reviewer = user?.name ? `${user.name} (${user.roleTitle || 'Warden'})` : 'Hostel Warden';
    const finalRemarks = remarks?.trim() || 'Approved by Hostel Warden';

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId
          ? {
              ...l,
              status: 'Approved',
              wardenRemarks: finalRemarks,
              reviewedBy: reviewer,
              reviewedAt: new Date().toISOString(),
            }
          : l
      )
    );

    setAttendance((prev) =>
      prev.map((a) => (a.studentId === req.studentId ? { ...a, status: 'On Leave', checkInTime: '--' } : a))
    );

    addActivity(`Gatepass approved for ${req.studentName} (${req.id})`, 'leave', reviewer);
    addNotification({
      title: 'Gatepass Approved',
      message: `Your gatepass #${req.id} (${formatDate(req.from)} to ${formatDate(req.to)}) was approved. ${finalRemarks}`,
      type: 'leave',
      routeKey: 'leave',
      link: '/student/leave',
      recipientRole: 'student',
      recipientStudentId: req.studentId,
      dedupeKey: `leave-decision-${req.id}-Approved`,
    });
    addToast(`Gatepass #${req.id} approved for ${req.studentName}.`);
  };

  const rejectLeaveRequest = (leaveId, remarks = 'Request declined by warden.') => {
    const req = leaveRequests.find((l) => l.id === leaveId);
    if (!req || req.status === 'Rejected') return;

    const reviewer = user?.name ? `${user.name} (${user.roleTitle || 'Warden'})` : 'Hostel Warden';
    const finalRemarks = remarks?.trim() || 'Request declined by warden.';

    setLeaveRequests((prev) =>
      prev.map((l) =>
        l.id === leaveId
          ? {
              ...l,
              status: 'Rejected',
              wardenRemarks: finalRemarks,
              reviewedBy: reviewer,
              reviewedAt: new Date().toISOString(),
            }
          : l
      )
    );

    addActivity(`Gatepass declined for ${req.studentName} (${req.id})`, 'leave', reviewer);
    addNotification({
      title: 'Gatepass Rejected',
      message: `Your gatepass #${req.id} was declined: ${finalRemarks}`,
      type: 'leave',
      routeKey: 'leave',
      link: '/student/leave',
      recipientRole: 'student',
      recipientStudentId: req.studentId,
      dedupeKey: `leave-decision-${req.id}-Rejected`,
    });
    addToast(`Gatepass #${req.id} declined.`, 'error');
  };

  const addLeaveRequest = (leaveData) => {
    const maxNum = leaveRequests.reduce((max, item) => {
      const m = String(item.id || '').match(/(\d+)$/);
      const num = m ? parseInt(m[1], 10) : 0;
      return num > max ? num : max;
    }, 100);
    const newId = `LV-${new Date().getFullYear()}-${String(maxNum + 1).padStart(3, '0')}`;
    const newRequest = {
      ...leaveData,
      id: newId,
      appliedOn: new Date().toLocaleString('en-GB', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      }),
      appliedAt: new Date().toISOString(),
      status: 'Pending',
      wardenRemarks: '',
      reviewedBy: '',
      reviewedAt: '',
    };

    setLeaveRequests((prev) => [newRequest, ...prev]);
    addActivity(`Gatepass application submitted by ${newRequest.studentName} (${newId})`, 'leave', newRequest.studentName);
    addNotification({
      title: 'New Gatepass Application',
      message: `${newRequest.studentName} (${newRequest.hostel || 'Hostel'} Room ${newRequest.room}) requested leave from ${formatDate(newRequest.from)} ${formatTime12h(newRequest.departureTime)} to ${formatDate(newRequest.to)} ${formatTime12h(newRequest.returnTime)}.`,
      type: 'leave',
      routeKey: 'leave',
      link: '/warden/leave',
      recipientRole: 'staff',
      recipientStudentId: null,
      dedupeKey: `leave-submitted-${newId}`,
    });
    addToast('Gatepass application submitted for warden approval.');
    return newRequest;
  };

  const updateLeaveRequest = (leaveId, updatedData) => {
    const existing = leaveRequests.find((l) => l.id === leaveId);
    if (!existing) return null;
    if (existing.status !== 'Pending') {
      addToast('Approved or rejected gatepass applications cannot be modified.', 'error');
      return null;
    }

    const updatedRecord = {
      ...existing,
      ...updatedData,
      id: existing.id,
      status: 'Pending',
      updatedAt: new Date().toISOString(),
    };

    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? updatedRecord : l))
    );
    addActivity(`Gatepass application updated by ${updatedRecord.studentName} (${leaveId})`, 'leave', updatedRecord.studentName);
    addNotification({
      title: 'Gatepass Application Updated',
      message: `${updatedRecord.studentName} updated gatepass #${leaveId} (${formatDate(updatedRecord.from)} ${formatTime12h(updatedRecord.departureTime)} → ${formatDate(updatedRecord.to)} ${formatTime12h(updatedRecord.returnTime)}).`,
      type: 'leave',
      routeKey: 'leave',
      link: '/warden/leave',
      recipientRole: 'staff',
      recipientStudentId: null,
    });
    addToast('Gatepass application updated.');
    return updatedRecord;
  };

  // 5. COMPLAINTS & MAINTENANCE ACTIONS
  const addComplaint = (complaintData) => {
    const newId = `RM-${1025 + complaints.length}`;
    const newComplaint = {
      ...complaintData,
      id: newId,
      createdDate: 'Just now',
      status: 'Open',
      resolutionNotes: '',
      timeline: [
        {
          status: 'Submitted',
          date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          message: `Complaint lodged by ${complaintData.studentName}.`
        }
      ]
    };

    setComplaints((prev) => [newComplaint, ...prev]);
    addActivity(`New issue reported: ${newComplaint.title} (${newComplaint.hostel || 'Hostel'} Room ${newComplaint.room})`, 'complaint', newComplaint.studentName);
    addNotification({
      title: 'New Maintenance Complaint',
      message: `${newComplaint.studentName} (Room ${newComplaint.room}) reported: ${newComplaint.title}`,
      type: 'complaint',
      routeKey: 'complaints',
      link: '/warden/complaints',
      recipientRole: 'staff',
      recipientStudentId: null,
      dedupeKey: `complaint-submitted-${newId}`,
    });
    addToast('Your issue has been submitted.');
    return newComplaint;
  };

  const updateComplaintStatus = (complaintId, newStatus, assignedStaff = '', notes = '') => {
    const targetComplaint = complaints.find((c) => c.id === complaintId);
    if (!targetComplaint) return;

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          const updatedTimeline = [...(c.timeline || [])];
          let message = `Status updated to ${newStatus}.`;
          if (newStatus === 'In Progress') {
            message = `Maintenance in progress under ${assignedStaff || c.assignedStaff || 'Technician'}.`;
          }
          if (newStatus === 'Resolved') {
            message = `Issue resolved: ${notes || 'Repaired and verified.'}`;
          }

          updatedTimeline.push({
            status: newStatus,
            date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            message
          });

          return {
            ...c,
            status: newStatus,
            assignedStaff: assignedStaff || c.assignedStaff,
            resolutionNotes: notes || c.resolutionNotes,
            timeline: updatedTimeline
          };
        }
        return c;
      })
    );

    if (newStatus === 'In Progress' || newStatus === 'Resolved') {
      addNotification({
        title: newStatus === 'Resolved' ? 'Maintenance Issue Resolved' : 'Maintenance Request Updated',
        message:
          newStatus === 'Resolved'
            ? `Your ticket #${targetComplaint.id} (${targetComplaint.title}) has been resolved.`
            : `Your ticket #${targetComplaint.id} is now In Progress (${assignedStaff || targetComplaint.assignedStaff || 'Technician'}).`,
        type: 'complaint',
        routeKey: 'complaints',
        link: '/student/complaints',
        recipientRole: 'student',
        recipientStudentId: targetComplaint.studentId,
      });
    }

    addActivity(`Complaint #${complaintId} marked as ${newStatus}`, 'complaint', user?.name || 'Hostel Office');
    addToast(`Complaint marked as ${newStatus}.`);
  };

  // 6. MESS MENU ACTIONS
  const updateWeeklyDayMenu = (day, dayMeals) => {
    setMess((prev) => ({
      ...prev,
      weeklyMenu: {
        ...prev.weeklyMenu,
        [day]: {
          ...prev.weeklyMenu[day],
          ...dayMeals,
        },
      },
    }));

    addNotification({
      title: 'Mess Menu Updated',
      message: `${day} dining hall menu has been updated by the hostel warden.`,
      type: 'mess',
      routeKey: 'mess',
      link: '/student/mess',
      recipientRole: 'student',
      recipientStudentId: null,
    });

    addActivity(`Mess menu updated for ${day}`, 'mess', user?.name || 'Warden');
    addToast(`${day} mess menu updated.`);
  };

  const updateWeeklyMeal = (day, mealKey, value) => {
    setMess((prev) => ({
      ...prev,
      weeklyMenu: {
        ...prev.weeklyMenu,
        [day]: {
          ...prev.weeklyMenu[day],
          [mealKey]: value
        }
      }
    }));

    const readableMeal = mealKey === 'snacks' ? 'evening snacks' : mealKey;
    addNotification({
      title: 'Mess Menu Updated',
      message: `${day} ${readableMeal} menu has been updated.`,
      type: 'mess',
      routeKey: 'mess',
      link: '/student/mess',
      recipientRole: 'student',
      recipientStudentId: null,
    });

    addActivity(`Mess menu updated for ${day} ${readableMeal}`, 'mess', user?.name || 'Warden');
    addToast(`${day} ${readableMeal} menu updated.`);
  };

  const updateTodayMeal = (mealKey, itemsArray, highlightText) => {
    setMess((prev) => ({
      ...prev,
      today: {
        ...prev.today,
        [mealKey]: {
          ...prev.today[mealKey],
          items: itemsArray,
          highlight: highlightText || itemsArray.join(' · ')
        }
      }
    }));

    const readableMeal = mealKey === 'snacks' ? 'evening snacks' : mealKey;
    addNotification({
      title: 'Today’s Mess Menu Updated',
      message: `Today's ${readableMeal} menu has been updated.`,
      type: 'mess',
      routeKey: 'mess',
      link: '/student/mess',
      recipientRole: 'student',
      recipientStudentId: null,
    });
    addActivity(`Today's ${readableMeal} menu updated`, 'mess', user?.name || 'Warden');
    addToast(`Today's ${readableMeal} menu updated.`);
  };

  const addMessFeedback = (feedbackData) => {
    const newFeedback = {
      ...feedbackData,
      id: `FB-${Date.now()}`,
      date: new Date().toLocaleDateString('en-GB')
    };
    setMess((prev) => ({
      ...prev,
      feedback: [newFeedback, ...prev.feedback]
    }));
    addToast('Thank you! Your mess dining feedback has been recorded.');
  };

  // 7. DYNAMIC FEE TRACKING & REMINDER ACTIONS (Warden-managed ledger; no student online checkout)
  const updatePaymentRecord = (paymentId, updates) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;

    const todayStr = getLocalTodayIso();
    const prevPaid = Number(target.amountPaid) || 0;
    const nextAmount = updates.amount !== undefined ? Math.max(0, Number(updates.amount)) : Number(target.amount);
    const nextPaid = updates.amountPaid !== undefined ? Math.min(nextAmount, Math.max(0, Number(updates.amountPaid))) : prevPaid;
    const nextBalance = Math.max(0, nextAmount - nextPaid);
    const nextStatus =
      nextBalance === 0
        ? 'Paid'
        : nextPaid > 0
        ? 'Partially Paid'
        : updates.status || 'Pending';

    const paidDelta = nextPaid - prevPaid;
    const existingHistory = Array.isArray(target.paymentHistory) ? target.paymentHistory : [];
    const nextHistory =
      paidDelta > 0
        ? [
            {
              id: `TXN-${Date.now().toString().slice(-7)}`,
              date: todayStr,
              amount: paidDelta,
              method: updates.paymentMethod || 'Hostel Office Record',
              recordedBy: user?.name || 'Hostel Warden',
              note: updates.note || (nextBalance === 0 ? 'Balance cleared in full' : 'Installment recorded by warden'),
            },
            ...existingHistory,
          ]
        : existingHistory;

    const updatedPayments = payments.map((p) => {
      if (p.id !== paymentId) return p;
      return {
        ...p,
        ...updates,
        amount: nextAmount,
        amountPaid: nextPaid,
        balance: nextBalance,
        status: nextStatus,
        paymentDate: paidDelta > 0 ? todayStr : (nextPaid === 0 ? null : p.paymentDate),
        paymentMethod: updates.paymentMethod || p.paymentMethod,
        paymentHistory: nextHistory,
      };
    });

    setPayments(updatedPayments);
    syncStudentFeeStatus(target.studentId, updatedPayments);

    addActivity(`Fee record updated for ${target.studentName} (${target.id})`, 'payment', user?.name || 'Hostel Warden');
    addNotification({
      title: 'Fee Account Updated',
      message: `Your fee record (${target.feeType}) was updated by the Hostel Warden. Pending balance: ${formatCurrency(nextBalance)}${updates.dueDate || target.dueDate ? `, Due: ${formatDate(updates.dueDate || target.dueDate)}` : ''}.`,
      type: 'payment',
      routeKey: 'payments',
      link: '/student/payments',
      recipientRole: 'student',
      recipientStudentId: target.studentId,
    });
    addToast(`Updated fee ledger for ${target.studentName}.`);
  };

  const updatePaymentStatus = (paymentId, newStatus) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;

    if (newStatus === 'Paid') {
      updatePaymentRecord(paymentId, {
        amountPaid: target.amount,
        status: 'Paid',
        note: 'Marked Paid by Hostel Warden',
      });
      return;
    }

    updatePaymentRecord(paymentId, {
      status: newStatus,
      amountPaid: newStatus === 'Pending' ? 0 : target.amountPaid,
    });
  };

  // 8. NOTICES ACTIONS
  const addNotice = (noticeData) => {
    const newNotice = {
      ...noticeData,
      id: `NOT-${new Date().getFullYear()}-${String(notices.length + 1).padStart(2, '0')}`,
      publishDate: new Date().toISOString().split('T')[0],
      author: noticeData.author || user?.name || "Hostel Administration"
    };
    setNotices((prev) => [newNotice, ...prev]);
    addActivity(`New notice published: ${newNotice.title}`, 'notice', newNotice.author);
    addNotification({
      title: 'New Hostel Notice',
      message: `${newNotice.title} (${newNotice.priority})`,
      type: 'notice',
      routeKey: 'notices',
      link: '/student/notices',
      recipientRole: newNotice.audience === 'Staff' ? 'staff' : 'all',
      recipientStudentId: null,
    });
    addToast('Notice published to hostel notice board.');
  };

  const updateNotice = (id, updatedData) => {
    setNotices((prev) => prev.map((n) => (n.id === id ? { ...n, ...updatedData } : n)));
    addToast('Notice updated successfully.');
  };

  const deleteNotice = (id) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
    addToast('Notice deleted.');
  };

  // 9. STAFF ACTIONS
  const addStaff = (staffData) => {
    const newStaff = {
      ...staffData,
      id: `STF-${110 + staff.length + 1}`,
      assignedTasks: 0,
      status: staffData.status || 'Active',
      joiningDate: staffData.joiningDate || new Date().toISOString().split('T')[0],
      avatar: staffData.avatar || null
    };
    setStaff((prev) => [newStaff, ...prev]);
    addToast(`Staff member ${newStaff.name} added.`);
  };

  const updateStaff = (id, updatedData) => {
    setStaff((prev) => prev.map((s) => (s.id === id ? { ...s, ...updatedData } : s)));
    addToast('Staff details updated.');
  };

  const deleteStaff = (id) => {
    setStaff((prev) => prev.filter((s) => s.id !== id));
    addToast('Staff record removed.');
  };

  // 10. NOTIFICATION ACTIONS
  const markNotificationAsRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsAsRead = useCallback((targetIds = null) => {
    setNotifications((prev) =>
      prev.map((n) => {
        if (Array.isArray(targetIds)) {
          return targetIds.includes(n.id) ? { ...n, read: true } : n;
        }
        return { ...n, read: true };
      })
    );
    addToast('Notifications marked as read.');
  }, [addToast]);

  // 11. SETTINGS & RESET
  const updateSettings = (newSettings) => {
    setSettings((prev) => ({ ...prev, ...newSettings }));
    addToast('Hostel settings updated.');
  };

  const resetToDemoData = () => {
    clearStorage();
    setStudents(initialStudents);
    setRooms(initialRooms);
    setAttendance(initialAttendanceRecords);
    setLeaveRequests(initialLeaveRequests);
    setComplaints(initialComplaints);
    setPayments(initialPayments);
    setStaff(initialStaff);
    setNotices(initialNotices);
    setMess(initialMessData);
    setNotifications(initialNotifications);
    setActivityTimeline(initialActivityTimeline);
    setSettings(initialHostelSettings);
    addToast('Hostel demo data reset to default.');
  };

  // Live calculated metrics
  const metrics = useMemo(() => {
    return computeHostelMetrics({
      students,
      rooms,
      payments,
      complaints,
      attendance,
      leaveRequests
    });
  }, [students, rooms, payments, complaints, attendance, leaveRequests]);

  const contextValue = useMemo(
    () => ({
      darkMode,
      toggleDarkMode,
      students,
      rooms,
      hostels: HOSTEL_BUILDINGS,
      attendance,
      weeklyAttendanceTrend,
      leaveRequests,
      complaints,
      payments,
      staff,
      notices,
      mess,
      notifications,
      activityTimeline,
      settings,
      metrics,
      // Actions
      addStudent,
      updateStudent,
      deleteStudent,
      allocateBed,
      vacateBed,
      updateAttendanceStatus,
      markAllPresent,
      approveLeaveRequest,
      rejectLeaveRequest,
      addLeaveRequest,
      updateLeaveRequest,
      applyLeaveRequest: addLeaveRequest,
      addComplaint,
      updateComplaintStatus,
      updateWeeklyMeal,
      updateWeeklyDayMenu,
      updateTodayMeal,
      addMessFeedback,
      updatePaymentRecord,
      updatePaymentStatus,
      addNotice,
      updateNotice,
      deleteNotice,
      addStaff,
      updateStaff,
      deleteStaff,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      updateSettings,
      resetToDemoData,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      darkMode,
      toggleDarkMode,
      students,
      rooms,
      attendance,
      leaveRequests,
      complaints,
      payments,
      staff,
      notices,
      mess,
      notifications,
      activityTimeline,
      settings,
      metrics,
      markNotificationAsRead,
      markAllNotificationsAsRead,
      user?.name,
    ]
  );

  return (
    <HostelContext.Provider value={contextValue}>
      {children}
    </HostelContext.Provider>
  );
};

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (!context) throw new Error('useHostel must be used within HostelProvider');
  return context;
};
