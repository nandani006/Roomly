// Named Hostels in Roomly
export const HOSTEL_BUILDINGS = [
  { id: "ROSE", name: "Rose Hostel", type: "Boys Residence", totalFloors: 7, roomsPerFloor: 10, description: "Engineering & Computing Students" },
  { id: "MAPLE", name: "Maple Hostel", type: "Girls Residence", totalFloors: 7, roomsPerFloor: 10, description: "Sciences & Tech Students" },
  { id: "NIGHTINGALE", name: "Nightingale Hostel", type: "Boys Residence", totalFloors: 7, roomsPerFloor: 10, description: "Core Engineering & Polytechnic" },
  { id: "BLOOM", name: "Bloom Hostel", type: "Executive & Senior Residence", totalFloors: 7, roomsPerFloor: 10, description: "Postgraduate & Final Year Students" },
];

// Helper to get room type and bed capacity for a room index (1 to 10)
export const getRoomTypeAndCapacity = (roomIdx) => {
  // Rooms 1-6: 4 Seater (24 beds)
  // Rooms 7-9: 3 Seater (9 beds)
  // Room 10: 2 Seater (2 beds)
  // Total = 35 beds per floor
  if (roomIdx <= 6) {
    return { roomType: "4 Seater", capacity: 4 };
  } else if (roomIdx <= 9) {
    return { roomType: "3 Seater", capacity: 3 };
  } else {
    return { roomType: "2 Seater", capacity: 2 };
  }
};

/**
 * Generates all 70 rooms for each of the 4 hostels (280 rooms total).
 * Floor 1 -> 101–110
 * Floor 2 -> 201–210
 * Floor 3 -> 301–310
 * Floor 4 -> 401–410
 * Floor 5 -> 501–510
 * Floor 6 -> 601–610
 * Floor 7 -> 701–710
 */
export const generateAllHostelRooms = (studentsList = []) => {
  const allRooms = [];

  HOSTEL_BUILDINGS.forEach((hostel) => {
    for (let floor = 1; floor <= 7; floor++) {
      for (let roomIdx = 1; roomIdx <= 10; roomIdx++) {
        const roomNum = `${floor}${String(roomIdx).padStart(2, '0')}`; // e.g. "101", "203", "710"
        const roomId = `${hostel.id.toLowerCase()}-${roomNum}`;
        const { roomType, capacity } = getRoomTypeAndCapacity(roomIdx);

        // Find students assigned to this hostel, floor, and room
        const roomStudents = studentsList.filter(
          (s) =>
            (s.hostel === hostel.name || s.hostelId === hostel.id) &&
            s.floor === floor &&
            (s.room === roomNum || s.room === String(roomNum))
        );

        // Generate individual beds strictly mapped to students
        const beds = [];
        for (let b = 1; b <= capacity; b++) {
          const studentForBed = roomStudents.find((s) => s.bed === String(b));

          if (studentForBed) {
            beds.push({
              bedId: `${b}`,
              label: `Bed ${b}`,
              residentId: studentForBed.id,
              residentName: studentForBed.name,
              course: `${studentForBed.course} · ${studentForBed.year}`,
              status: "Occupied"
            });
          } else {
            beds.push({
              bedId: `${b}`,
              label: `Bed ${b}`,
              residentId: null,
              residentName: null,
              course: null,
              status: "Available"
            });
          }
        }

        const occupied = beds.filter((b) => b.status === "Occupied").length;
        const available = capacity - occupied;
        const status =
          occupied === capacity
            ? "Full"
            : occupied === 0
            ? "Available"
            : "Partially Occupied";

        allRooms.push({
          id: roomId,
          hostel: hostel.name,
          hostelId: hostel.id,
          floor,
          roomNumber: roomNum,
          roomType,
          capacity,
          occupied,
          available,
          status,
          ac: roomIdx % 2 === 1,
          attachedBath: true,
          balcony: roomIdx <= 5,
          beds
        });
      }
    }
  });

  return allRooms;
};
