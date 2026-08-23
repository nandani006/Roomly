import React, { useState } from 'react';
import {
  User,
  Building
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../../components/common/Avatar';
import { useToast } from '../../context/ToastContext';

export const Settings = () => {
  const { user } = useAuth();
  const { settings, updateSettings } = useHostel();
  const { addToast } = useToast();

  const [activeSection, setActiveSection] = useState('profile');

  // Profile Form initialized from authenticated user
  const [profileForm, setProfileForm] = useState({
    name: user?.name || 'Aanya Kapoor',
    email: user?.email || 'admin@roomly.com',
    phone: user?.phone || '+91 98112 34567',
    avatar: user?.avatar
  });

  // Hostel Settings Form
  const [hostelForm, setHostelForm] = useState({
    hostelName: settings.hostelName || 'Roomly Central Residence Complex',
    institutionName: settings.institutionName || 'National Institute of Technology',
    curfewTime: settings.curfewTime || '10:00 PM',
    emergencyContact: settings.emergencyContact || '+91 1800 123 4567',
  });

  const handleSaveProfile = (e) => {
    e.preventDefault();
    addToast('Profile details updated.');
  };

  const handleSaveHostel = (e) => {
    e.preventDefault();
    updateSettings(hostelForm);
    addToast('Hostel settings updated.');
  };

  const sections = [
    { id: 'profile', label: 'My Profile', icon: User },
    { id: 'hostel', label: 'Hostel Setup', icon: Building }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-heading text-[#443631] tracking-tight">
          Settings
        </h1>
        <p className="text-xs sm:text-sm text-[#756963] mt-1 font-sans">
          Configure profile details and hostel residence rules.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Menu */}
        <div className="lg:col-span-3 space-y-1">
          {sections.map((sec) => {
            const Icon = sec.icon;
            const isActive = activeSection === sec.id;
            return (
              <button
                key={sec.id}
                onClick={() => setActiveSection(sec.id)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-[11px] text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-[#F5EBE6] text-[#8D5961] shadow-xs'
                    : 'text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>

        {/* Right Settings Container */}
        <div className="lg:col-span-9 bg-white border border-[#EEE4DD] rounded-[18px] p-6 sm:p-8 shadow-[0_8px_20px_rgba(88,67,59,0.06)]">
          {/* Profile */}
          {activeSection === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-5">
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  User Profile
                </h3>
                <p className="text-xs text-[#8B7D76]">Update your account details</p>
              </div>

              <div className="flex items-center gap-4 py-2">
                <Avatar src={profileForm.avatar} name={profileForm.name} size="xl" />
                <div>
                  <span className="text-xs font-semibold text-[#443631] block">{profileForm.name}</span>
                  <span className="text-[11px] text-[#8B7D76] block">{profileForm.email}</span>
                  <span className="inline-block mt-1 text-[10px] font-semibold text-[#8D5961] bg-[#F5EBE6] px-2 py-0.5 rounded-full">
                    {user?.roleTitle || 'Administrator'}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Display Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={profileForm.name}
                    onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={profileForm.email}
                    onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={profileForm.phone}
                    onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Designation / Role
                  </label>
                  <input
                    type="text"
                    disabled
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EEE4DD] bg-[#FAF5F1] text-[#756963] font-medium cursor-not-allowed"
                    value={user?.roleTitle || 'Administrator'}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEE4DD] flex justify-end">
                <button
                  type="submit"
                  className="btn-primary shadow-subtle"
                >
                  Save Changes
                </button>
              </div>
            </form>
          )}

          {/* Hostel Setup */}
          {activeSection === 'hostel' && (
            <form onSubmit={handleSaveHostel} className="space-y-5">
              <div>
                <h3 className="text-base font-bold font-heading text-[#443631]">
                  Hostel Property Details
                </h3>
                <p className="text-xs text-[#8B7D76]">Configure hostel residence name and curfew</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Residence Complex Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={hostelForm.hostelName}
                    onChange={(e) => setHostelForm({ ...hostelForm, hostelName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Institution Name
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={hostelForm.institutionName}
                    onChange={(e) => setHostelForm({ ...hostelForm, institutionName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Curfew Time
                  </label>
                  <input
                    type="text"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={hostelForm.curfewTime}
                    onChange={(e) => setHostelForm({ ...hostelForm, curfewTime: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#443631] mb-1">
                    Emergency Helpline
                  </label>
                  <input
                    type="tel"
                    required
                    className="w-full px-3.5 py-2 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] focus:outline-none focus:border-[#8D5961]"
                    value={hostelForm.emergencyContact}
                    onChange={(e) => setHostelForm({ ...hostelForm, emergencyContact: e.target.value })}
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-[#EEE4DD] flex justify-end">
                <button
                  type="submit"
                  className="btn-primary shadow-subtle"
                >
                  Save Settings
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
