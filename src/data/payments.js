import { initialStudents } from './students.js';

const paymentMethods = [
  "UPI (Google Pay)",
  "UPI (PhonePe)",
  "UPI (Paytm)",
  "Net Banking (HDFC)",
  "Net Banking (ICICI)",
  "Net Banking (SBI)",
  "Debit Card (Visa)",
  "Credit Card (Mastercard)",
  "NEFT / RTGS Transfer"
];

/**
 * Helper to generate YYYY-MM-DD dates relative to today so Due Soon / Overdue
 * reminders work reliably regardless of when the evaluation is run.
 */
const getRelativeIsoDate = (offsetDays) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Generates payment / fee ledger records for all enrolled residents.
 * Connects 1:1 (and multi-installment for key demo accounts) with the students dataset.
 */
export const generateAllPayments = (studentsList = initialStudents) => {
  const records = [];

  studentsList.forEach((student, idx) => {
    const rawNum = student.id.replace('ST', '');
    const id = `PAY-2026-${rawNum}`;
    const invoiceNumber = `INV-RML-2026-${rawNum}`;
    const hostel = student.hostel || student.block || 'Rose Hostel';
    const room = student.room || '101';
    const floor = student.floor || 1;
    const course = student.course || 'B.Tech';

    // Special realistic multi-invoice setup for primary Demo Student (Rahul Sharma - ST1024):
    // Total Fee = ₹80,000 | Paid = ₹50,000 | Pending = ₹30,000 | Next Due Date = +3 days (Due Soon)
    if (student.id === 'ST1024') {
      records.push({
        id: 'PAY-2026-1024-1',
        studentId: student.id,
        studentName: student.name,
        hostel,
        block: hostel,
        floor,
        room: String(room),
        course,
        feeType: "Hostel Accommodation Fee (Term 1)",
        amount: 45000,
        amountPaid: 45000,
        balance: 0,
        dueDate: getRelativeIsoDate(-45),
        paymentDate: getRelativeIsoDate(-48),
        status: "Paid",
        transactionId: "TXN-UPI-9948201",
        paymentMethod: "UPI (Google Pay)",
        academicYear: "2026-2027",
        invoiceNumber: "INV-RML-2026-1024-A",
        paymentHistory: [
          {
            id: "TXN-UPI-9948201",
            date: getRelativeIsoDate(-48),
            amount: 45000,
            method: "UPI (Google Pay)",
            recordedBy: "Student Portal",
            note: "Term 1 hostel accommodation fee cleared"
          }
        ]
      });

      records.push({
        id: 'PAY-2026-1024-2',
        studentId: student.id,
        studentName: student.name,
        hostel,
        block: hostel,
        floor,
        room: String(room),
        course,
        feeType: "Mess & Utility Fee (Term 2)",
        amount: 35000,
        amountPaid: 5000,
        balance: 30000,
        dueDate: getRelativeIsoDate(3),
        paymentDate: getRelativeIsoDate(-12),
        status: "Partially Paid",
        transactionId: "TXN-UPI-9951142",
        paymentMethod: "UPI (PhonePe)",
        academicYear: "2026-2027",
        invoiceNumber: "INV-RML-2026-1024-B",
        paymentHistory: [
          {
            id: "TXN-UPI-9951142",
            date: getRelativeIsoDate(-12),
            amount: 5000,
            method: "UPI (PhonePe)",
            recordedBy: "Hostel Accounts Office",
            note: "Booking & mess advance installment"
          }
        ]
      });
      return;
    }

    const baseAmount = 45000;
    let status = "Paid";
    let amountPaid = 45000;
    let balance = 0;
    let paymentDate = getRelativeIsoDate(-20);
    let paymentMethod = paymentMethods[idx % paymentMethods.length];
    let transactionId = `TXN-UPI-${8800000 + parseInt(rawNum, 10) || idx}`;
    let dueDate = getRelativeIsoDate(15);

    if (student.id === 'ST1026') {
      // Aman Verma - Overdue
      status = "Pending";
      amountPaid = 0;
      balance = 45000;
      dueDate = getRelativeIsoDate(-5);
      paymentDate = null;
      paymentMethod = null;
      transactionId = null;
    } else if (student.id === 'ST1027') {
      // Raj Kumar - Paid
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = getRelativeIsoDate(-22);
      transactionId = "TXN-UPI-8837190";
      paymentMethod = "UPI (PhonePe)";
    } else if (student.id === 'ST1025') {
      // Priya Mehta - Overdue
      status = "Pending";
      amountPaid = 0;
      balance = 45000;
      dueDate = getRelativeIsoDate(-3);
      paymentDate = null;
      paymentMethod = null;
      transactionId = null;
    } else if (student.id === 'ST1029') {
      // Arjun Kapoor - Paid
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = getRelativeIsoDate(-25);
      transactionId = "TXN-NET-1192834";
      paymentMethod = "Net Banking (SBI)";
    } else if (student.id === 'ST1031') {
      // Karan Malhotra - Partially Paid & Due Soon
      status = "Partially Paid";
      amountPaid = 20000;
      balance = 25000;
      dueDate = getRelativeIsoDate(4);
      paymentDate = getRelativeIsoDate(-14);
      transactionId = "TXN-CARD-4482910";
      paymentMethod = "Debit Card (Visa)";
    } else if (student.id === 'ST1039') {
      // Manish Tiwari - Paid
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = getRelativeIsoDate(-28);
      transactionId = "TXN-UPI-3329012";
      paymentMethod = "UPI (Paytm)";
    } else if (student.id === 'ST1043') {
      // Varun Singhania - Partially Paid
      status = "Partially Paid";
      amountPaid = 25000;
      balance = 20000;
      dueDate = getRelativeIsoDate(12);
      paymentDate = getRelativeIsoDate(-10);
      transactionId = "TXN-NET-5544332";
      paymentMethod = "Net Banking (HDFC)";
    } else {
      const mod = (idx * 7 + 3) % 100;
      if (mod < 76) {
        status = "Paid";
        amountPaid = baseAmount;
        balance = 0;
        paymentDate = getRelativeIsoDate(-(10 + (idx % 15)));
      } else if (mod < 88) {
        status = "Partially Paid";
        amountPaid = idx % 2 === 0 ? 25000 : 20000;
        balance = baseAmount - amountPaid;
        dueDate = idx % 3 === 0 ? getRelativeIsoDate(5) : getRelativeIsoDate(14);
        paymentDate = getRelativeIsoDate(-(5 + (idx % 10)));
      } else {
        status = "Pending";
        amountPaid = 0;
        balance = baseAmount;
        dueDate = idx % 2 === 0 ? getRelativeIsoDate(-2) : getRelativeIsoDate(6);
        paymentDate = null;
        paymentMethod = null;
        transactionId = null;
      }
    }

    const paymentHistory =
      amountPaid > 0
        ? [
            {
              id: transactionId || `TXN-${rawNum}`,
              date: paymentDate || getRelativeIsoDate(-10),
              amount: amountPaid,
              method: paymentMethod || "Online UPI",
              recordedBy: "Hostel Accounts Office",
              note: status === "Paid" ? "Full term fee payment" : "Partial fee installment"
            }
          ]
        : [];

    records.push({
      id,
      studentId: student.id,
      studentName: student.name,
      hostel,
      block: hostel,
      floor,
      room: String(room),
      course,
      feeType: "Hostel & Mess Term Fee (2026-27)",
      amount: baseAmount,
      amountPaid,
      balance,
      dueDate,
      paymentDate,
      status,
      transactionId,
      paymentMethod,
      academicYear: "2026-2027",
      invoiceNumber,
      paymentHistory
    });
  });

  return records;
};

export const initialPayments = generateAllPayments(initialStudents);
