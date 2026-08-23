import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getRoleConfig } from '../../routes/roleConfig';

export const RoomlyLogo = ({ showTagline = true, isCompact = false, className = '' }) => (
  <div className={`flex items-center gap-2.5 ${className}`}>
    <div className="w-8 h-8 rounded-xl bg-[#F5EBE6] border border-[#EADBD3] flex items-center justify-center text-[#8D5961] shadow-xs flex-shrink-0">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M4 21V10C4 5.58172 7.58172 2 12 2C16.4183 2 20 5.58172 20 10V21" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
        <path d="M8 21V13C8 10.7909 9.79086 9 12 9C14.2091 9 16 10.7909 16 13V21" stroke="#8D5961" strokeWidth="1.8"/>
        <path d="M2 21H22" stroke="#8D5961" strokeWidth="2.2" strokeLinecap="round"/>
      </svg>
    </div>
    {!isCompact && (
      <div>
        <span className="font-bold text-base font-heading text-[#443631] tracking-tight block">
          Roomly
        </span>
        {showTagline && (
          <span className="text-[10px] text-[#8B7D76] block -mt-0.5">
            Hostel Living
          </span>
        )}
      </div>
    )}
  </div>
);

export const Sidebar = ({ isOpen, onClose, isCollapsed = false, onToggleCollapse }) => {
  const { role, logout } = useAuth();
  const navigate = useNavigate();

  const config = getRoleConfig(role);
  const navItems = config.navigation || [];

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-[#443631]/25 z-40 lg:hidden backdrop-blur-xs"
          onClick={onClose}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 bg-[#FAF5F1] border-r border-[#EEE4DD] flex flex-col justify-between transition-all duration-200 ease-in-out lg:translate-x-0 ${
          isCollapsed ? 'lg:w-20' : 'lg:w-60'
        } ${
          isOpen ? 'translate-x-0 w-60' : '-translate-x-full w-60'
        }`}
      >
        <div className="flex flex-col h-full overflow-hidden">
          {/* Header Brand & Toggle Button */}
          <div
            className={`py-4 border-b border-[#EEE4DD]/80 flex items-center transition-all ${
              isCollapsed ? 'px-3 justify-between lg:flex-col lg:gap-2' : 'px-5 justify-between'
            }`}
          >
            <RoomlyLogo isCompact={isCollapsed} />

            {/* Collapse / Expand Toggle Button (Desktop) */}
            {onToggleCollapse && (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex p-1.5 rounded-lg text-[#8B7D76] hover:text-[#443631] hover:bg-[#F5EBE6] transition-colors"
                title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {isCollapsed ? (
                  <ChevronRight className="w-4 h-4" />
                ) : (
                  <ChevronLeft className="w-4 h-4" />
                )}
              </button>
            )}
          </div>

          {/* Navigation Links for Current Role */}
          <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.to} className="relative group">
                  <NavLink
                    to={item.to}
                    onClick={() => {
                      if (window.innerWidth < 1024) onClose();
                    }}
                    className={({ isActive }) =>
                      `flex items-center rounded-[11px] text-xs font-medium transition-all ${
                        isCollapsed
                          ? 'justify-center p-2.5'
                          : 'gap-3 px-3.5 py-2.5'
                      } ${
                        isActive
                          ? 'bg-[#F5EBE6] text-[#8D5961] font-semibold shadow-xs'
                          : 'text-[#756963] hover:text-[#443631] hover:bg-[#F7EFEB]'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 flex-shrink-0" />
                    {!isCollapsed && <span>{item.label}</span>}
                  </NavLink>

                  {/* Tooltip on hover when collapsed (Desktop only) */}
                  {isCollapsed && (
                    <div className="hidden lg:block absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[#443631] text-[#FAF5F1] shadow-[0_4px_12px_rgba(68,54,49,0.18)] whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                      {item.label}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bottom Profile & Logout */}
          <div className="p-2.5 border-t border-[#EEE4DD]/80">
            <div className="relative group">
              <button
                type="button"
                onClick={handleLogout}
                className={`w-full flex items-center rounded-[11px] text-xs font-medium text-[#756963] hover:text-[#9A5D64] hover:bg-[#F1DDDD]/50 transition-colors ${
                  isCollapsed
                    ? 'justify-center p-2.5'
                    : 'gap-2.5 px-3.5 py-2'
                }`}
              >
                <LogOut className="w-4 h-4 flex-shrink-0" />
                {!isCollapsed && <span>Logout</span>}
              </button>

              {/* Tooltip on hover when collapsed */}
              {isCollapsed && (
                <div className="hidden lg:block absolute left-full top-1/2 -translate-y-1/2 ml-3 px-2.5 py-1 text-[11px] font-medium rounded-lg bg-[#443631] text-[#FAF5F1] shadow-[0_4px_12px_rgba(68,54,49,0.18)] whitespace-nowrap z-50 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                  Logout
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
