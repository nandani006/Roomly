import { HOSTEL_BUILDINGS, getRoomTypeAndCapacity } from './rooms.js';

// Realistic first and last names for student directory generation
const maleFirstNames = [
  "Aarav", "Aman", "Aditya", "Akash", "Arjun", "Abhishek", "Aryan", "Ankit", "Ayush", "Bhavya",
  "Chirag", "Devansh", "Deepak", "Dhruv", "Gaurav", "Harsh", "Hrithik", "Ishaan", "Jay", "Karan",
  "Kartik", "Kunal", "Lakshay", "Manish", "Mayank", "Nikhil", "Naveen", "Pranav", "Prateek", "Rahul",
  "Raj", "Rishi", "Rohan", "Rohit", "Sahil", "Sameer", "Siddharth", "Sourabh", "Tanmay", "Tarun",
  "Utkarsh", "Varun", "Vikas", "Vikram", "Vishal", "Yash", "Yuvraj", "Anmol", "Ashwin", "Dev"
];

const femaleFirstNames = [
  "Aanya", "Aditi", "Ananya", "Anushka", "Avani", "Bhavna", "Deepika", "Dia", "Divya", "Esha",
  "Gauri", "Ishita", "Janvi", "Kavya", "Khushi", "Kirti", "Komal", "Lavanya", "Meera", "Muskan",
  "Nandini", "Neha", "Nidhi", "Palak", "Pooja", "Prerna", "Priya", "Radhika", "Rhea", "Riya",
  "Sakshi", "Sanya", "Sara", "Shreya", "Shruti", "Simran", "Sneha", "Sonam", "Srishti", "Tanvi",
  "Tara", "Trisha", "Urvi", "Vaishnavi", "Vanshika", "Vidhi", "Zara", "Navya", "Ritu", "Payal"
];

const lastNames = [
  "Sharma", "Verma", "Gupta", "Malhotra", "Kapoor", "Mehta", "Singh", "Kumar", "Joshi", "Choudhury",
  "Deshmukh", "Nair", "Nambiar", "Bannerjee", "Patel", "Reddy", "Iyer", "Rao", "Hegde", "Bhatt",
  "Saxena", "Mishra", "Tiwari", "Singhania", "Jain", "Bansal", "Agarwal", "Bhatia", "Seth", "Chauhan",
  "Thakur", "Yadav", "Pandey", "Shukla", "Tripathi", "Dubey", "Goswami", "Menon", "Pillai", "Kulkarni",
  "Rana", "Sen", "Roy", "Bose", "Dutta", "Mukherjee", "Chatterjee", "Kaur", "Grewal", "Gill"
];

const courseOptions = [
  { course: "Computer Science & Engineering", dept: "School of Engineering", prefix: "CS" },
  { course: "Artificial Intelligence & ML", dept: "School of Computing", prefix: "AI" },
  { course: "Information Technology", dept: "School of Computing", prefix: "IT" },
  { course: "Electronics & Communication", dept: "School of Engineering", prefix: "EC" },
  { course: "Data Science & Analytics", dept: "School of Computing", prefix: "DS" },
  { course: "Mechanical Engineering", dept: "School of Mechanical", prefix: "ME" },
  { course: "Civil Engineering", dept: "School of Civil", prefix: "CE" },
  { course: "Biotechnology Engineering", dept: "School of Biosciences", prefix: "BT" },
  { course: "Business Administration (BBA)", dept: "School of Management", prefix: "BBA" },
  { course: "Business Administration (MBA)", dept: "School of Management", prefix: "MBA" },
  { course: "Electrical Engineering (M.Tech)", dept: "School of Electrical", prefix: "EE" },
];

const years = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Postgraduate"];
const feeStatuses = ["Paid", "Paid", "Paid", "Paid", "Paid", "Paid", "Pending", "Overdue"];
const guardianRelations = ["Father", "Father", "Father", "Mother", "Mother", "Guardian"];

// Deterministic Pseudo-Random helper
const createSeededRandom = (seed) => {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
};

/**
 * Generates 180 demo residents per hostel (720 total), distributed across all 7 floors with varied room occupancy.
 * Each hostel has 245 beds, so every room is occupied while three beds remain available.
 */
export const generateAllStudents = () => {
  const students = [];
  const rng = createSeededRandom(42);

  // Key seed students that must exist with exact values
  const specialSeeds = {
    // Rose 203: Rahul Sharma, Aman Verma, Raj Kumar (Bed 4 is Available)
    "ROSE-2-203-1": {
      id: "ST1026",
      name: "Aman Verma",
      email: "aman.verma@college.edu",
      phone: "+91 98765 43212",
      gender: "Male",
      dob: "2003-09-08",
      course: "Computer Science & Engineering",
      department: "School of Engineering",
      year: "2nd Year",
      collegeId: "CS2023-1026",
      admissionDate: "2023-08-01",
      guardianName: "Vipin Verma",
      guardianPhone: "+91 98765 00003",
      guardianRelation: "Father",
      attendance: 91,
      feeStatus: "Paid",
      status: "Active",
      bio: "Full stack enthusiast and competitive coder. Roommate with Rahul and Raj."
    },
    "ROSE-2-203-2": {
      id: "ST1024",
      name: "Rahul Sharma",
      email: "student@roomly.com",
      phone: "+91 98765 43210",
      gender: "Male",
      dob: "2003-05-14",
      course: "Computer Science & Engineering",
      department: "School of Engineering",
      year: "2nd Year",
      collegeId: "CS2023-1024",
      admissionDate: "2023-08-01",
      guardianName: "Sunil Sharma",
      guardianPhone: "+91 98765 00001",
      guardianRelation: "Father",
      attendance: 94,
      feeStatus: "Paid",
      status: "Active",
      bio: "Passionate about algorithms, web development, and competitive programming. Resident in Rose Hostel Room 203."
    },
    "ROSE-2-203-3": {
      id: "ST1027",
      name: "Raj Kumar",
      email: "raj.kumar@college.edu",
      phone: "+91 98765 43213",
      gender: "Male",
      dob: "2003-03-25",
      course: "Artificial Intelligence & ML",
      department: "School of Computing",
      year: "2nd Year",
      collegeId: "AI2023-1027",
      admissionDate: "2023-08-02",
      guardianName: "Brijesh Kumar",
      guardianPhone: "+91 98765 00004",
      guardianRelation: "Father",
      attendance: 96,
      feeStatus: "Paid",
      status: "Active",
      bio: "AI researcher and math nerd. Loves deep learning architectures."
    },
    // Maple 102: Priya Mehta, Divya Nambiar, Pooja Hegde
    "MAPLE-1-102-1": {
      id: "ST1025",
      name: "Priya Mehta",
      email: "priya.mehta@college.edu",
      phone: "+91 98765 43211",
      gender: "Female",
      dob: "2002-11-20",
      course: "Artificial Intelligence & ML",
      department: "School of Computing",
      year: "3rd Year",
      collegeId: "AI2022-1025",
      admissionDate: "2022-08-05",
      guardianName: "Ramesh Mehta",
      guardianPhone: "+91 98765 00002",
      guardianRelation: "Father",
      attendance: 89,
      feeStatus: "Pending",
      status: "Active",
      bio: "AI researcher and student council member. Resident in Maple Hostel Room 102."
    },
    "MAPLE-1-102-2": {
      id: "ST1042",
      name: "Divya Nambiar",
      email: "divya.nambiar@college.edu",
      phone: "+91 98765 43228",
      gender: "Female",
      dob: "2003-08-14",
      course: "Artificial Intelligence & ML",
      department: "School of Computing",
      year: "2nd Year",
      collegeId: "AI2023-1042",
      admissionDate: "2023-08-01",
      guardianName: "M. G. Nambiar",
      guardianPhone: "+91 98765 00019",
      guardianRelation: "Father",
      attendance: 92,
      feeStatus: "Paid",
      status: "Active",
      bio: "Tech enthusiast and music club lead."
    },
    "MAPLE-1-102-3": {
      id: "ST1055",
      name: "Pooja Hegde",
      email: "pooja.hegde@college.edu",
      phone: "+91 98765 43240",
      gender: "Female",
      dob: "2003-06-18",
      course: "Biotechnology Engineering",
      department: "School of Biosciences",
      year: "2nd Year",
      collegeId: "BT2023-1055",
      admissionDate: "2023-08-01",
      guardianName: "Raghavendra Hegde",
      guardianPhone: "+91 98765 00031",
      guardianRelation: "Father",
      attendance: 95,
      feeStatus: "Paid",
      status: "Active",
      bio: "Bioinformatics enthusiast and student mentor."
    },
    // Rose 101: Rohan Nair, Akash Bannerjee
    "ROSE-1-101-1": {
      id: "ST1033",
      name: "Rohan Nair",
      email: "rohan.nair@college.edu",
      phone: "+91 98765 43219",
      gender: "Male",
      dob: "2004-01-15",
      course: "Information Technology",
      department: "School of Computing",
      year: "1st Year",
      collegeId: "IT2024-1033",
      admissionDate: "2024-08-01",
      guardianName: "K. K. Nair",
      guardianPhone: "+91 98765 00010",
      guardianRelation: "Father",
      attendance: 97,
      feeStatus: "Paid",
      status: "Active",
      bio: "First year IT enthusiast. Loves campus football."
    },
    "ROSE-1-101-2": {
      id: "ST1046",
      name: "Akash Bannerjee",
      email: "akash.b@college.edu",
      phone: "+91 98765 43232",
      gender: "Male",
      dob: "2004-03-22",
      course: "Information Technology",
      department: "School of Computing",
      year: "1st Year",
      collegeId: "IT2024-1046",
      admissionDate: "2024-08-01",
      guardianName: "Subhash Bannerjee",
      guardianPhone: "+91 98765 00023",
      guardianRelation: "Father",
      attendance: 88,
      feeStatus: "Paid",
      status: "Active",
      bio: "Passionate about open-source and cybersecurity."
    },
    // Rose 102 (Full): Vikram Joshi, Devansh Singhal, Nikhil Gupta, Saurabh Mishra
    "ROSE-1-102-1": {
      id: "ST1035",
      name: "Vikram Joshi",
      email: "vikram.j@college.edu",
      phone: "+91 98765 43221",
      gender: "Male",
      dob: "2003-07-11",
      course: "Electronics & Communication",
      department: "School of Engineering",
      year: "2nd Year",
      collegeId: "EC2023-1035",
      admissionDate: "2023-08-01",
      guardianName: "Dinesh Joshi",
      guardianPhone: "+91 98765 00012",
      guardianRelation: "Father",
      attendance: 93,
      feeStatus: "Paid",
      status: "Active",
      bio: "Robotics club member and hardware enthusiast."
    },
    "ROSE-1-102-2": {
      id: "ST1011",
      name: "Devansh Singhal",
      email: "devansh.s@college.edu",
      phone: "+91 98765 43201",
      gender: "Male",
      dob: "2004-02-10",
      course: "Computer Science & Engineering",
      department: "School of Engineering",
      year: "1st Year",
      collegeId: "CS2024-1011",
      admissionDate: "2024-08-01",
      guardianName: "Ashok Singhal",
      guardianPhone: "+91 98765 00013",
      guardianRelation: "Father",
      attendance: 90,
      feeStatus: "Paid",
      status: "Active",
      bio: "Competitive coding participant."
    },
    "ROSE-1-102-3": {
      id: "ST1012",
      name: "Nikhil Gupta",
      email: "nikhil.g@college.edu",
      phone: "+91 98765 43202",
      gender: "Male",
      dob: "2004-04-19",
      course: "Electronics & Communication",
      department: "School of Engineering",
      year: "1st Year",
      collegeId: "EC2024-1012",
      admissionDate: "2024-08-01",
      guardianName: "Manoj Gupta",
      guardianPhone: "+91 98765 00014",
      guardianRelation: "Father",
      attendance: 94,
      feeStatus: "Paid",
      status: "Active",
      bio: "Embedded systems researcher."
    },
    "ROSE-1-102-4": {
      id: "ST1013",
      name: "Saurabh Mishra",
      email: "saurabh.m@college.edu",
      phone: "+91 98765 43203",
      gender: "Male",
      dob: "2004-05-23",
      course: "Computer Science & Engineering",
      department: "School of Engineering",
      year: "1st Year",
      collegeId: "CS2024-1013",
      admissionDate: "2024-08-01",
      guardianName: "Pankaj Mishra",
      guardianPhone: "+91 98765 00015",
      guardianRelation: "Father",
      attendance: 96,
      feeStatus: "Paid",
      status: "Active",
      bio: "Algorithms and web design enthusiast."
    },
    // Nightingale 101: Arjun Kapoor
    "NIGHTINGALE-1-101-1": {
      id: "ST1029",
      name: "Arjun Kapoor",
      email: "arjun.kapoor@college.edu",
      phone: "+91 98765 43215",
      gender: "Male",
      dob: "2002-04-12",
      course: "Mechanical Engineering",
      department: "School of Mechanical",
      year: "3rd Year",
      collegeId: "ME2022-1029",
      admissionDate: "2022-08-01",
      guardianName: "Rakesh Kapoor",
      guardianPhone: "+91 98765 00006",
      guardianRelation: "Father",
      attendance: 86,
      feeStatus: "Paid",
      status: "Active",
      bio: "Automotive club lead and CAD enthusiast. Resident in Nightingale Hostel."
    },
    // Nightingale 201: Karan Malhotra
    "NIGHTINGALE-2-201-1": {
      id: "ST1031",
      name: "Karan Malhotra",
      email: "karan.malhotra@college.edu",
      phone: "+91 98765 43217",
      gender: "Male",
      dob: "2003-01-30",
      course: "Civil Engineering",
      department: "School of Civil",
      year: "2nd Year",
      collegeId: "CE2023-1031",
      admissionDate: "2023-08-01",
      guardianName: "Vijay Malhotra",
      guardianPhone: "+91 98765 00008",
      guardianRelation: "Father",
      attendance: 93,
      feeStatus: "Paid",
      status: "Active",
      bio: "Structural design enthusiast and hostel chess champion."
    },
    // Bloom 101: Manish Tiwari
    "BLOOM-1-101-1": {
      id: "ST1039",
      name: "Manish Tiwari",
      email: "manish.tiwari@college.edu",
      phone: "+91 98765 43225",
      gender: "Male",
      dob: "2001-09-18",
      course: "Electrical Engineering (M.Tech)",
      department: "School of Electrical",
      year: "Postgraduate",
      collegeId: "EE2021-1039",
      admissionDate: "2021-08-01",
      guardianName: "Shashikant Tiwari",
      guardianPhone: "+91 98765 00016",
      guardianRelation: "Father",
      attendance: 98,
      feeStatus: "Paid",
      status: "Active",
      bio: "Power systems research scholar and senior resident mentor."
    },
    // Bloom 201: Varun Singhania
    "BLOOM-2-201-1": {
      id: "ST1043",
      name: "Varun Singhania",
      email: "varun.s@college.edu",
      phone: "+91 98765 43229",
      gender: "Male",
      dob: "2002-12-05",
      course: "Business Administration (MBA)",
      department: "School of Management",
      year: "Postgraduate",
      collegeId: "MBA2022-1043",
      admissionDate: "2022-08-01",
      guardianName: "Deepak Singhania",
      guardianPhone: "+91 98765 00020",
      guardianRelation: "Father",
      attendance: 90,
      feeStatus: "Paid",
      status: "Active",
      bio: "Finance and management lead. Senior resident in Bloom Hostel."
    }
  };

  let globalIdCounter = 1001;
  // Keep occupancy realistic: 180 residents across 245 beds per hostel.
  // This creates a visible mix of partially occupied and full rooms on every floor.
  const DEMO_RESIDENTS_PER_HOSTEL = 180;
  const reservedVacancies = {
    ROSE: new Set(["ROSE-2-203-4", "ROSE-1-101-3", "ROSE-1-101-4"]),
    MAPLE: new Set(["MAPLE-1-102-4", "MAPLE-6-610-2", "MAPLE-7-710-2"]),
    NIGHTINGALE: new Set(["NIGHTINGALE-5-510-2", "NIGHTINGALE-6-610-2", "NIGHTINGALE-7-710-2"]),
    BLOOM: new Set(["BLOOM-5-510-2", "BLOOM-6-610-2", "BLOOM-7-710-2"]),
  };

  HOSTEL_BUILDINGS.forEach((hostel) => {
    const isFemaleHostel = hostel.id === "MAPLE";
    const hostelStudents = [];

    // 1. Add all special seeds for this hostel first
    Object.entries(specialSeeds).forEach(([key, seed]) => {
      const [hostelId, floorStr, roomNum, bedStr] = key.split('-');
      if (hostelId === hostel.id) {
        const floor = parseInt(floorStr, 10);
        const roomIdx = parseInt(roomNum.slice(-2), 10);
        const { roomType } = getRoomTypeAndCapacity(roomIdx);
        hostelStudents.push({
          ...seed,
          hostel: hostel.name,
          hostelId: hostel.id,
          block: hostel.name,
          floor,
          room: roomNum,
          bed: String(bedStr),
          roomType,
          avatar: null
        });
      }
    });

    // 2. Ensure every room has at least one resident, then distribute the
    // remaining residents across all floors and rooms to create realistic,
    // varied occupancy (some rooms have 1-2 residents, others are full).
    const allRoomSlots = [];
    const firstResidentPerRoom = [];
    const roomsAlreadySeeded = new Set(
      hostelStudents.map((student) => `${student.floor}-${student.room}`)
    );

    for (let floor = 1; floor <= 7; floor++) {
      for (let roomIdx = 1; roomIdx <= 10; roomIdx++) {
        const roomNum = `${floor}${String(roomIdx).padStart(2, '0')}`;
        const { roomType, capacity } = getRoomTypeAndCapacity(roomIdx);
        const roomKey = `${floor}-${roomNum}`;

        for (let b = 1; b <= capacity; b++) {
          const bedKey = `${hostel.id}-${floor}-${roomNum}-${b}`;
          if (specialSeeds[bedKey] || reservedVacancies[hostel.id]?.has(bedKey)) continue;
          const slot = { floor, roomIdx, roomNum, roomType, b, bedKey, roomKey };
          allRoomSlots.push(slot);

          if (!roomsAlreadySeeded.has(roomKey) && b === 1) {
            firstResidentPerRoom.push(slot);
          }
        }
      }
    }

    // Deterministically shuffle the remaining beds so the same demo dataset
    // is generated on every refresh, without filling floors sequentially.
    const allocationSeed = hostel.id.split('').reduce((value, char) => value + char.charCodeAt(0), 0) + 731;
    const allocationRandom = createSeededRandom(allocationSeed);
    const firstSlotKeys = new Set(firstResidentPerRoom.map((slot) => slot.bedKey));
    const remainingSlots = allRoomSlots.filter((slot) => !firstSlotKeys.has(slot.bedKey));

    for (let i = remainingSlots.length - 1; i > 0; i--) {
      const j = Math.floor(allocationRandom() * (i + 1));
      [remainingSlots[i], remainingSlots[j]] = [remainingSlots[j], remainingSlots[i]];
    }

    const candidateBeds = [...firstResidentPerRoom, ...remainingSlots];

    for (const slot of candidateBeds) {
      if (hostelStudents.length >= DEMO_RESIDENTS_PER_HOSTEL) break;

      const { floor, roomNum, roomType, b } = slot;
      const bedKey = `${hostel.id}-${floor}-${roomNum}-${b}`;

      // Special residents are already inserted above.
      if (specialSeeds[bedKey]) continue;

      // Preserve three specific vacancies per hostel for predictable allocation demos.
      if (reservedVacancies[hostel.id]?.has(bedKey)) continue;

      while (
        globalIdCounter === 1024 ||
        globalIdCounter === 1025 ||
        globalIdCounter === 1026 ||
        globalIdCounter === 1027 ||
        globalIdCounter === 1029 ||
        globalIdCounter === 1031 ||
        globalIdCounter === 1033 ||
        globalIdCounter === 1035 ||
        globalIdCounter === 1039 ||
        globalIdCounter === 1042 ||
        globalIdCounter === 1043 ||
        globalIdCounter === 1046 ||
        globalIdCounter === 1055 ||
        globalIdCounter === 1011 ||
        globalIdCounter === 1012 ||
        globalIdCounter === 1013
      ) {
        globalIdCounter++;
      }

      const studentId = `ST${globalIdCounter++}`;
      const isFemale = isFemaleHostel;
      const firstNamesList = isFemale ? femaleFirstNames : maleFirstNames;
      const firstName = firstNamesList[Math.floor(rng() * firstNamesList.length)];
      const lastName = lastNames[Math.floor(rng() * lastNames.length)];
      const fullName = `${firstName} ${lastName}`;

      const courseObj = courseOptions[Math.floor(rng() * courseOptions.length)];
      const year = years[Math.min(years.length - 1, Math.floor(rng() * years.length))];
      const feeStatus = feeStatuses[Math.floor(rng() * feeStatuses.length)];
      const attendanceRate = Math.floor(82 + rng() * 17);
      const guardianRel = guardianRelations[Math.floor(rng() * guardianRelations.length)];
      const guardianName = `${guardianRel === "Mother" ? femaleFirstNames[Math.floor(rng() * femaleFirstNames.length)] : maleFirstNames[Math.floor(rng() * maleFirstNames.length)]} ${lastName}`;
      const admissionYear = 2026 - (years.indexOf(year) + 1);

      hostelStudents.push({
        id: studentId,
        name: fullName,
        email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${Math.floor(rng() * 90 + 10)}@college.edu`,
        phone: `+91 ${Math.floor(90000 + rng() * 9999)} ${Math.floor(10000 + rng() * 89999)}`,
        gender: isFemale ? "Female" : "Male",
        dob: `${2005 - years.indexOf(year)}-${String(Math.floor(rng() * 12 + 1)).padStart(2, '0')}-${String(Math.floor(rng() * 28 + 1)).padStart(2, '0')}`,
        course: courseObj.course,
        department: courseObj.dept,
        year,
        collegeId: `${courseObj.prefix}${admissionYear}-${studentId.slice(2)}`,
        hostel: hostel.name,
        hostelId: hostel.id,
        block: hostel.name,
        floor,
        room: roomNum,
        bed: String(b),
        roomType,
        admissionDate: `${admissionYear}-08-01`,
        guardianName,
        guardianPhone: `+91 ${Math.floor(90000 + rng() * 9999)} ${Math.floor(10000 + rng() * 89999)}`,
        guardianRelation: guardianRel,
        attendance: attendanceRate,
        feeStatus,
        status: "Active",
        avatar: null,
        bio: `Enrolled in ${courseObj.course}. Resident in ${hostel.name} Room ${roomNum}.`
      });
    }

    if (hostelStudents.length !== DEMO_RESIDENTS_PER_HOSTEL) {
      throw new Error(`Expected ${DEMO_RESIDENTS_PER_HOSTEL} demo residents for ${hostel.name}, generated ${hostelStudents.length}.`);
    }

    students.push(...hostelStudents);
  });

  return students;
};

export const initialStudents = generateAllStudents();

