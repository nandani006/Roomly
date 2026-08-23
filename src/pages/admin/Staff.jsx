import React, { useState, useMemo } from 'react';
import {
  UserCheck,
  Search,
  Plus,
  Trash2
} from 'lucide-react';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { AddStaffModal } from '../../components/staff/AddStaffModal';
import { ConfirmDialog } from '../../components/common/ConfirmDialog';
import { EmptyState } from '../../components/common/EmptyState';

export const Staff = () => {
  const { staff, deleteStaff } = useHostel();

  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [staffToDelete, setStaffToDelete] = useState(null);

  const filteredStaff = useMemo(() => {
    return staff.filter((s) => {
      const q = searchQuery.toLowerCase();
      return (
        !searchQuery ||
        s.name.toLowerCase().includes(q) ||
        s.role.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    });
  }, [staff, searchQuery]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
            Staff
          </h1>
          <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
            Wardens, technicians, security and housekeeping personnel.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-primary flex items-center gap-1.5 shadow-subtle"
        >
          <Plus className="w-4 h-4" />
          <span>Add Staff</span>
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
        <input
          type="text"
          placeholder="Search staff by name or role..."
          className="w-full pl-9 pr-3 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961]"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Staff Table */}
      <div className="bg-white border border-[#EEE4DD] rounded-[18px] shadow-[0_8px_20px_rgba(88,67,59,0.06)] overflow-hidden">
        {filteredStaff.length === 0 ? (
          <EmptyState
            icon={UserCheck}
            title="No staff members found"
            description="No personnel matched your search query."
            actionText="Add Staff Member"
            onAction={() => setIsAddModalOpen(true)}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF5F1] text-[#756963] uppercase font-semibold text-[10px] tracking-wider">
                <tr>
                  <th className="px-5 py-3">Staff Name</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3">Contact</th>
                  <th className="px-5 py-3">Shift</th>
                  <th className="px-5 py-3 text-center">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EEE4DD]/60">
                {filteredStaff.map((person) => (
                  <tr key={person.id} className="hover:bg-[#FFFAF7] transition-colors">
                    <td className="px-5 py-3.5 font-medium text-[#443631]">
                      <div className="flex items-center gap-3">
                        <Avatar src={person.avatar} name={person.name} size="sm" />
                        <div>
                          <p className="font-semibold text-[#443631]">{person.name}</p>
                          <p className="text-[11px] text-[#8D5961] font-mono">{person.id}</p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#443631]">{person.role}</p>
                      <span className="text-[10px] text-[#8B7D76]">{person.category}</span>
                    </td>

                    <td className="px-5 py-3.5 text-[#51433E] font-mono">
                      {person.phone}
                    </td>

                    <td className="px-5 py-3.5 text-[#756963]">
                      {person.shift}
                    </td>

                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge status={person.status} size="xs" />
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setStaffToDelete(person)}
                        className="p-1.5 rounded-lg text-[#8B7D76] hover:text-[#9A5D64] hover:bg-[#F1DDDD] transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modals */}
      <AddStaffModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />

      <ConfirmDialog
        isOpen={!!staffToDelete}
        onClose={() => setStaffToDelete(null)}
        onConfirm={() => deleteStaff(staffToDelete?.id)}
        title="Remove Staff"
        message={`Are you sure you want to remove ${staffToDelete?.name} (${staffToDelete?.role})?`}
        confirmText="Remove Staff"
        isDangerous={true}
      />
    </div>
  );
};
