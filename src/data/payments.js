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
 * Generates payment / fee ledger records for all enrolled residents.
 * Connects 1:1 with the students dataset.
 */
export const generateAllPayments = (studentsList = initialStudents) => {
  return studentsList.map((student, idx) => {
    const rawNum = student.id.replace('ST', '');
    const id = `PAY-2026-${rawNum}`;
    const invoiceNumber = `INV-RML-2026-${rawNum}`;
    const hostel = student.hostel || student.block || 'Rose Hostel';
    const room = student.room || '101';
    const floor = student.floor || 1;
    const course = student.course || 'B.Tech';

    const baseAmount = 45000;
    let status = "Paid";
    let amountPaid = 45000;
    let balance = 0;
    let paymentDate = "2026-08-04";
    let paymentMethod = paymentMethods[idx % paymentMethods.length];
    let transactionId = `TXN-UPI-${8800000 + parseInt(rawNum, 10) || idx}`;
    let dueDate = "2026-08-15";

    // Hardcoded seed accounts for prototype consistency
    if (student.id === 'ST1024') {
      // Rahul Sharma
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = "2026-08-04";
      transactionId = "TXN-UPI-9948201";
      paymentMethod = "UPI (Google Pay)";
    } else if (student.id === 'ST1026') {
      // Aman Verma
      status = "Pending";
      amountPaid = 0;
      balance = 45000;
      paymentDate = null;
      paymentMethod = null;
      transactionId = null;
    } else if (student.id === 'ST1027') {
      // Raj Kumar
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = "2026-08-03";
      transactionId = "TXN-UPI-8837190";
      paymentMethod = "UPI (PhonePe)";
    } else if (student.id === 'ST1025') {
      // Priya Mehta
      status = "Pending";
      amountPaid = 0;
      balance = 45000;
      paymentDate = null;
      paymentMethod = null;
      transactionId = null;
    } else if (student.id === 'ST1029') {
      // Arjun Kapoor
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = "2026-08-01";
      transactionId = "TXN-NET-1192834";
      paymentMethod = "Net Banking (SBI)";
    } else if (student.id === 'ST1031') {
      // Karan Malhotra
      status = "Partial";
      amountPaid = 20000;
      balance = 25000;
      paymentDate = "2026-08-05";
      transactionId = "TXN-CARD-4482910";
      paymentMethod = "Debit Card (Visa)";
    } else if (student.id === 'ST1039') {
      // Manish Tiwari
      status = "Paid";
      amountPaid = 45000;
      balance = 0;
      paymentDate = "2026-07-28";
      transactionId = "TXN-UPI-3329012";
      paymentMethod = "UPI (Paytm)";
    } else if (student.id === 'ST1043') {
      // Varun Singhania
      status = "Partial";
      amountPaid = 25000;
      balance = 20000;
      paymentDate = "2026-08-06";
      transactionId = "TXN-NET-5544332";
      paymentMethod = "Net Banking (HDFC)";
    } else {
      // Realistic Distribution: ~76% Paid, ~12% Partial, ~12% Pending
      const mod = (idx * 7 + 3) % 100;
      if (mod < 76) {
        status = "Paid";
        amountPaid = baseAmount;
        balance = 0;
        const day = 1 + (idx % 12);
        paymentDate = `2026-08-${String(day).padStart(2, '0')}`;
      } else if (mod < 88) {
        status = "Partial";
        amountPaid = idx % 2 === 0 ? 25000 : 20000;
        balance = baseAmount - amountPaid;
        const day = 1 + (idx % 10);
        paymentDate = `2026-08-${String(day).padStart(2, '0')}`;
      } else {
        status = "Pending";
        amountPaid = 0;
        balance = baseAmount;
        paymentDate = null;
        paymentMethod = null;
        transactionId = null;
      }
    }

    return {
      id,
      studentId: student.id,
      studentName: student.name,
      hostel,
      block: hostel,
      floor,
      room: String(room),
      course,
      feeType: "Hostel & Mess Term Fee (Odd Sem 2026)",
      amount: baseAmount,
      amountPaid,
      balance,
      dueDate,
      paymentDate,
      status,
      transactionId,
      paymentMethod,
      academicYear: "2026-2027",
      invoiceNumber
    };
  });
};

export const initialPayments = generateAllPayments(initialStudents);
