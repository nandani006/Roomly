import React, { useState } from 'react';
import { useHostel } from '../../context/HostelContext';
import { Modal } from '../common/Modal';

export const AddStudentModal = ({ isOpen, onClose }) => {
  const { addStudent, rooms } = useHostel();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    gender: '',
    course: 'Computer Science & Engineering',
    year: '1st Year',
    hostel: 'Rose Hostel',
    room: '101',
    guardianName: '',
    guardianPhone: '',
    guardianRelation: 'Father',
  });

  const [errorMsg, setErrorMsg] = useState('');

  const availableRooms = rooms.filter(
    (r) => r.hostel === formData.hostel && r.available > 0
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.gender) {
      setErrorMsg('Please select a gender.');
      return;
    }
    setErrorMsg('');
    addStudent({
      ...formData,
      block: formData.hostel,
      status: 'Active',
      feeStatus: 'Pending',
      attendance: 100,
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Add New Resident"
      subtitle="Enroll a student and assign an available bed"
      maxWidth="max-w-xl"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-[#F1DDDD] text-[#9A5D64] text-xs font-medium border border-[#EAD9D5]">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Full Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              placeholder="rahul@example.com"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Phone Number
            </label>
            <input
              type="tel"
              required
              placeholder="+91 98765 43210"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Gender
            </label>
            <select
              required
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.gender}
              onChange={(e) => {
                setFormData({ ...formData, gender: e.target.value });
                setErrorMsg('');
              }}
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
              <option value="Prefer not to say">Prefer not to say</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Academic Course
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Computer Science & Engineering"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.course}
              onChange={(e) => setFormData({ ...formData, course: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Academic Year
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: e.target.value })}
            >
              <option value="1st Year">1st Year</option>
              <option value="2nd Year">2nd Year</option>
              <option value="3rd Year">3rd Year</option>
              <option value="4th Year">4th Year</option>
              <option value="Postgraduate">Postgraduate</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Hostel Building
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.hostel}
              onChange={(e) => {
                const newHostel = e.target.value;
                setFormData({
                  ...formData,
                  hostel: newHostel,
                  room: ''
                });
              }}
            >
              <option value="Rose Hostel">Rose Hostel</option>
              <option value="Maple Hostel">Maple Hostel</option>
              <option value="Nightingale Hostel">Nightingale Hostel</option>
              <option value="Bloom Hostel">Bloom Hostel</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Assign Room
            </label>
            <select
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
              value={formData.room}
              onChange={(e) => setFormData({ ...formData, room: e.target.value })}
            >
              <option value="">Select an available room</option>
              {availableRooms.map((r) => (
                <option key={r.id} value={r.roomNumber}>
                  Room {r.roomNumber} (Floor {r.floor} • {r.available} beds free)
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#443631] mb-1">
              Parent / Guardian Name
            </label>
            <input
              type="text"
              placeholder="e.g. Sunil Sharma"
              className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
              value={formData.guardianName}
              onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[#EEE4DD]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold rounded-[11px] bg-[#FAF5F1] text-[#756963] hover:bg-[#F5EBE6] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn-primary shadow-subtle"
          >
            Save Resident
          </button>
        </div>
      </form>
    </Modal>
  );
};
