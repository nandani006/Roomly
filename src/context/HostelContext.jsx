import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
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
import { computeHostelMetrics } from '../utils/calculations';
import { useToast } from './ToastContext';

const HostelContext = createContext();

export const HostelProvider = ({ children }) => {
  const { addToast } = useToast();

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

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  // Main data states with localStorage backing
  const [students, setStudents] = useState(() => getStorageItem('students_v6', initialStudents));
  const [rooms, setRooms] = useState(() => getStorageItem('rooms_v6', initialRooms));
  const [attendance, setAttendance] = useState(() => getStorageItem('attendance_v6', initialAttendanceRecords));
  const [leaveRequests, setLeaveRequests] = useState(() => getStorageItem('leave_requests_v6', initialLeaveRequests));
  const [complaints, setComplaints] = useState(() => getStorageItem('complaints_v6', initialComplaints));
  const [payments, setPayments] = useState(() => getStorageItem('payments_v6', initialPayments));
  const [staff, setStaff] = useState(() => getStorageItem('staff_v6', initialStaff));
  const [notices, setNotices] = useState(() => getStorageItem('notices_v6', initialNotices));
  const [mess, setMess] = useState(() => getStorageItem('mess_v6', initialMessData));
  const [notifications, setNotifications] = useState(() => getStorageItem('notifications_v6', initialNotifications));
  const [activityTimeline, setActivityTimeline] = useState(() => getStorageItem('activities_v6', initialActivityTimeline));
  const [settings, setSettings] = useState(() => getStorageItem('settings_v6', initialHostelSettings));

  // Sync back to storage on change
  useEffect(() => { setStorageItem('students_v6', students); }, [students]);
  useEffect(() => { setStorageItem('rooms_v6', rooms); }, [rooms]);
  useEffect(() => { setStorageItem('attendance_v6', attendance); }, [attendance]);
  useEffect(() => { setStorageItem('leave_requests_v6', leaveRequests); }, [leaveRequests]);
  useEffect(() => { setStorageItem('complaints_v6', complaints); }, [complaints]);
  useEffect(() => { setStorageItem('payments_v6', payments); }, [payments]);
  useEffect(() => { setStorageItem('staff_v6', staff); }, [staff]);
  useEffect(() => { setStorageItem('notices_v6', notices); }, [notices]);
  useEffect(() => { setStorageItem('mess_v6', mess); }, [mess]);
  useEffect(() => { setStorageItem('notifications_v6', notifications); }, [notifications]);
  useEffect(() => { setStorageItem('activities_v6', activityTimeline); }, [activityTimeline]);
  useEffect(() => { setStorageItem('settings_v6', settings); }, [settings]);

  // Log activity helper
  const addActivity = (title, type = 'general', actor = 'Hostel Office') => {
    const newActivity = {
      id: `ACT-${Date.now()}`,
      title,
      time: 'Just now',
      type,
      actor,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
    };
    setActivityTimeline((prev) => [newActivity, ...prev]);
  };

  // Add Notification helper
  const addNotification = (title, message, type = 'info', link = '/student/dashboard', recipientStudentId = null) => {
    const newNotification = {
      id: `NT-${Date.now()}`,
      title,
      message,
      time: 'Just now',
      read: false,
      type,
      link,
      recipientStudentId
    };
    setNotifications((prev) => [newNotification, ...prev]);
  };

  // 1. STUDENT ACTIONS
  const addStudent = (studentData) => {
    const newId = studentData.id || `ST${1050 + students.length + 1}`;
    let assignedBed = studentData.bed;

    // Find available bed if room is provided but bed wasn't specified
    if (studentData.room && !assignedBed) {
      const matchRoom = rooms.find(
        (r) =>
          (r.id === studentData.room || r.roomNumber === studentData.room) &&
          (!studentData.hostel || r.hostel === studentData.hostel)
      );
      if (matchRoom) {
        const freeBed = matchRoom.beds.find((b) => b.status === 'Available');
        if (freeBed) assignedBed = freeBed.bedId;
      }
    }

    const newStudent = {
      ...studentData,
      id: newId,
      bed: assignedBed ? String(assignedBed) : undefined,
      status: studentData.status || 'Active',
      attendance: studentData.attendance || 100,
      feeStatus: studentData.feeStatus || 'Paid',
      admissionDate: studentData.admissionDate || new Date().toISOString().split('T')[0],
      avatar: studentData.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80`
    };

    setStudents((prev) => [newStudent, ...prev]);

    // Automatically create and add an attendance record for the new resident
    const newAttendanceRecord = {
      studentId: newStudent.id,
      studentName: newStudent.name,
      room: newStudent.room || '',
      hostel: newStudent.hostel || 'Rose Hostel',
      block: newStudent.hostel || 'Rose Hostel',
      course: newStudent.course || '',
      status: 'Present',
      checkInTime: '08:30 AM',
      date: new Date().toISOString().split('T')[0]
    };
    setAttendance((prev) => [newAttendanceRecord, ...prev]);

    // If assigned to room/bed, update the room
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
            const occupiedCount = updatedBeds.filter((b) => b.status === 'Occupied').length;
            return {
              ...r,
              beds: updatedBeds,
              occupied: occupiedCount,
              available: r.capacity - occupiedCount,
              status: occupiedCount === r.capacity ? 'Full' : occupiedCount === 0 ? 'Available' : 'Partially Occupied'
            };
          }
          return r;
        })
      );
    }

    addActivity(`New student enrolled: ${newStudent.name} (${newStudent.hostel || 'Hostel'} Room ${newStudent.room || 'TBD'})`, 'student');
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
    addToast('Resident profile updated successfully.');
  };

  const deleteStudent = (id) => {
    const student = students.find((s) => s.id === id);
    if (!student) return;

    // Vacate bed if assigned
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
            const occupiedCount = updatedBeds.filter((b) => b.status === 'Occupied').length;
            return {
              ...r,
              beds: updatedBeds,
              occupied: occupiedCount,
              available: r.capacity - occupiedCount,
              status: occupiedCount === 0 ? 'Available' : 'Partially Occupied'
            };
          }
          return r;
        })
      );
    }

    setStudents((prev) => prev.filter((s) => s.id !== id));
    setAttendance((prev) => prev.filter((a) => a.studentId !== id));
    addActivity(`Resident record removed: ${student.name}`, 'student');
    addToast(`Resident ${student.name} removed.`);
  };

  // 2. ROOM & BED ALLOCATION ACTIONS
  const allocateBed = (roomId, bedId, studentId) => {
    const targetStudent = students.find((s) => s.id === studentId);
    if (!targetStudent) return;

    let targetHostelName = '';

    setRooms((prevRooms) =>
      prevRooms.map((r) => {
        if (r.id === roomId || r.roomNumber === roomId) {
          targetHostelName = r.hostel;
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
          const occupiedCount = updatedBeds.filter((b) => b.status === 'Occupied').length;
          return {
            ...r,
            beds: updatedBeds,
            occupied: occupiedCount,
            available: r.capacity - occupiedCount,
            status: occupiedCount === r.capacity ? 'Full' : 'Partially Occupied'
          };
        }
        return r;
      })
    );

    // Update student's profile room and bed
    setStudents((prev) =>
      prev.map((s) => (s.id === studentId ? { ...s, hostel: targetHostelName, block: targetHostelName, room: roomId.replace(/^[a-z]+-/, ''), bed: String(bedId) } : s))
    );

    addActivity(`Bed ${bedId} in Room ${roomId} allocated to ${targetStudent.name}`, 'room');
    addToast(`Bed ${bedId} in Room ${roomId} allocated to ${targetStudent.name}.`);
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
          const occupiedCount = updatedBeds.filter((b) => b.status === 'Occupied').length;
          return {
            ...r,
            beds: updatedBeds,
            occupied: occupiedCount,
            available: r.capacity - occupiedCount,
            status: occupiedCount === 0 ? 'Available' : 'Partially Occupied'
          };
        }
        return r;
      })
    );

    if (vacatedResidentId) {
      setStudents((prev) => prev.map((s) => (s.id === vacatedResidentId ? { ...s, room: null, bed: null } : s)));
    }

    addActivity(`Bed ${bedId} in Room ${roomId} vacated (${vacatedResidentName || 'Resident'})`, 'room');
    addToast(`Bed ${bedId} vacated successfully.`);
  };

  // 3. ATTENDANCE ACTIONS
  const updateAttendanceStatus = (studentId, newStatus) => {
    setAttendance((prev) => prev.map((a) => (a.studentId === studentId ? { ...a, status: newStatus } : a)));
    addToast(`Attendance status updated to ${newStatus}.`);
  };

  const markAllPresent = () => {
    setAttendance((prev) => prev.map((a) => ({ ...a, status: 'Present', checkInTime: '08:00 AM' })));
    addActivity('All residents marked Present for today', 'attendance');
    addToast('Marked all students as Present.');
  };

  // 4. LEAVE REQUEST ACTIONS
  const approveLeaveRequest = (leaveId, remarks = 'Approved by Hostel Warden') => {
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status: 'Approved', wardenRemarks: remarks } : l))
    );

    const req = leaveRequests.find((l) => l.id === leaveId);
    if (req) {
      setAttendance((prev) => prev.map((a) => (a.studentId === req.studentId ? { ...a, status: 'On Leave' } : a)));
      addActivity(`Leave request approved for ${req.studentName}`, 'leave');
      addNotification(
        'Leave Approved',
        `Your outstation leave pass from ${req.from} to ${req.to} has been approved by the warden.`,
        'leave',
        '/student/leave',
        req.studentId
      );
    }
    addToast('Leave request approved.');
  };

  const rejectLeaveRequest = (leaveId, remarks = 'Request declined by warden.') => {
    setLeaveRequests((prev) =>
      prev.map((l) => (l.id === leaveId ? { ...l, status: 'Rejected', wardenRemarks: remarks } : l))
    );
    const req = leaveRequests.find((l) => l.id === leaveId);
    if (req) {
      addActivity(`Leave request declined for ${req.studentName}`, 'leave');
      addNotification(
        'Leave Declined',
        `Your leave request was declined: ${remarks}`,
        'leave',
        '/student/leave',
        req.studentId
      );
    }
    addToast('Leave request declined.', 'error');
  };

  const addLeaveRequest = (leaveData) => {
    const newRequest = {
      ...leaveData,
      id: `LV-${new Date().getFullYear()}-${String(leaveRequests.length + 1).padStart(3, '0')}`,
      appliedOn: new Date().toLocaleDateString('en-GB'),
      status: 'Pending',
      wardenRemarks: ''
    };
    setLeaveRequests((prev) => [newRequest, ...prev]);
    addActivity(`Leave request submitted by ${newRequest.studentName}`, 'leave');
    addNotification('New Leave Application', `${newRequest.studentName} applied for leave (${newRequest.duration}).`, 'leave', '/warden/leave');
    addToast('Leave application submitted for approval.');
    return newRequest;
  };

  // 5. COMPLAINTS & MAINTENANCE ACTIONS
  const addComplaint = (complaintData) => {
    const newComplaint = {
      ...complaintData,
      id: `RM-${1024 + complaints.length + 1}`,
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
    addActivity(`New issue reported: ${newComplaint.title} (${newComplaint.hostel || 'Hostel'} Room ${newComplaint.room})`, 'complaint');
    addNotification('New Issue Reported', `${newComplaint.studentName} reported: ${newComplaint.title} (Room ${newComplaint.room})`, 'complaint', '/warden/complaints');
    addToast('Your issue has been submitted.');
    return newComplaint;
  };

  const updateComplaintStatus = (complaintId, newStatus, assignedStaff = '', notes = '') => {
    let targetComplaint = null;

    setComplaints((prev) =>
      prev.map((c) => {
        if (c.id === complaintId) {
          targetComplaint = c;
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

    if (targetComplaint) {
      if (newStatus === 'In Progress') {
        addNotification(
          'Issue Updated',
          'Your maintenance request is now being handled.',
          'complaint',
          '/student/complaints',
          targetComplaint.studentId
        );
      } else if (newStatus === 'Resolved') {
        addNotification(
          'Issue Resolved',
          'Your maintenance request has been resolved.',
          'complaint',
          '/student/complaints',
          targetComplaint.studentId
        );
      }
    }

    addActivity(`Complaint #${complaintId} marked as ${newStatus}`, 'complaint');
    addToast(`Complaint marked as ${newStatus}.`);
  };

  // 6. MESS MENU ACTIONS (4 Meal Times: Breakfast, Lunch, Evening Snacks, Dinner)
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

    // Student notification
    addNotification(
      'Mess Menu Updated',
      `${day} ${readableMeal} menu has been updated.`,
      'mess',
      '/student/mess'
    );

    addActivity(`Mess menu updated for ${day} ${readableMeal}`, 'mess', 'Neha Sharma (Warden)');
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
    addNotification(
      'Mess Menu Updated',
      `Today's ${readableMeal} menu has been updated.`,
      'mess',
      '/student/mess'
    );
    addActivity(`Today's ${readableMeal} menu updated`, 'mess');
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

  // 7. PAYMENTS ACTIONS
  const updatePaymentStatus = (paymentId, newStatus) => {
    setPayments((prev) =>
      prev.map((p) => {
        if (p.id === paymentId) {
          return {
            ...p,
            status: newStatus,
            paymentDate: newStatus === 'Paid' ? new Date().toISOString().split('T')[0] : p.paymentDate,
            transactionId: newStatus === 'Paid' && !p.transactionId ? `TXN-UPI-${Math.floor(1000000 + Math.random() * 9000000)}` : p.transactionId,
            paymentMethod: newStatus === 'Paid' && !p.paymentMethod ? 'Online UPI' : p.paymentMethod
          };
        }
        return p;
      })
    );
    addToast(`Payment status updated to ${newStatus}.`);
  };

  // 8. NOTICES ACTIONS
  const addNotice = (noticeData) => {
    const newNotice = {
      ...noticeData,
      id: `NOT-${new Date().getFullYear()}-${String(notices.length + 1).padStart(2, '0')}`,
      publishDate: new Date().toISOString().split('T')[0],
      author: noticeData.author || "Hostel Administration"
    };
    setNotices((prev) => [newNotice, ...prev]);
    addActivity(`New notice published: ${newNotice.title}`, 'notice');
    addNotification('New Notice Published', newNotice.title, 'notice', '/student/notices');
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
      avatar: staffData.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'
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
  const markNotificationAsRead = (id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('All notifications marked as read.');
  };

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

  return (
    <HostelContext.Provider
      value={{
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
        addComplaint,
        updateComplaintStatus,
        updateWeeklyMeal,
        updateTodayMeal,
        addMessFeedback,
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
        resetToDemoData
      }}
    >
      {children}
    </HostelContext.Provider>
  );
};

export const useHostel = () => {
  const context = useContext(HostelContext);
  if (!context) throw new Error('useHostel must be used within HostelProvider');
  return context;
};
