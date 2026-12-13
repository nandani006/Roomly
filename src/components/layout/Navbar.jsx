import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  LogOut,
  User,
  UserCheck,
  GraduationCap,
  Bell,
  UtensilsCrossed,
  Wrench,
  CalendarCheck,
  BellRing,
  CreditCard,
  Check,
  CheckCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHostel } from '../../context/HostelContext';
import { Avatar } from '../common/Avatar';
import { getRoleConfig } from '../../routes/roleConfig';

const resolveNotificationTarget = (notif, role) => {
  if (notif.routeKey) {
    return `/${role}/${notif.routeKey}`;
  }
  if (notif.link) {
    if (notif.link.startsWith(`/${role}/`)) return notif.link;
    return getRoleConfig(role).dashboardPath;
  }
  return getRoleConfig(role).dashboardPath;
};

const formatRelativeTime = (notif) => {
  if (!notif.createdAt) return notif.time || 'Just now';
  const diffMs = Date.now() - new Date(notif.createdAt).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60000) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return `${days}d ago`;
};

export const Navbar = ({ onOpenSidebar }) => {
  const navigate = useNavigate();
  const { user, role, logout } = useAuth();
  const { notifications, markNotificationAsRead, markAllNotificationsAsRead } = useHostel();

  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const config = getRoleConfig(role);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setShowNotifications(false);
        setShowProfileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  // Strict role-aware notification filtering
  const relevantNotifications = useMemo(() => {
    const studentId = user?.studentId || user?.id || '';
    return notifications.filter((n) => {
      const targetRole = n.recipientRole || (n.recipientStudentId ? 'student' : 'all');

      if (role === 'student') {
        if (targetRole === 'all') return true;
        if (targetRole === 'student') {
          return !n.recipientStudentId || n.recipientStudentId === studentId;
        }
        return false;
      }

      if (role === 'warden') {
        return targetRole === 'warden' || targetRole === 'staff' || targetRole === 'all';
      }

      return false;
    });
  }, [notifications, role, user?.studentId, user?.id]);

  const unreadCount = relevantNotifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const getRoleIcon = () => {
    if (role === 'student') return <GraduationCap className="w-3.5 h-3.5 text-[#8D5961]" />;
    return <UserCheck className="w-3.5 h-3.5 text-[#A47745]" />;
  };

  const getNotificationIcon = (type) => {
    if (type === 'mess') return <UtensilsCrossed className="w-3.5 h-3.5 text-[#8D5961]" />;
    if (type === 'complaint') return <Wrench className="w-3.5 h-3.5 text-[#A47745]" />;
    if (type === 'leave') return <CalendarCheck className="w-3.5 h-3.5 text-[#58775D]" />;
    if (type === 'payment') return <CreditCard className="w-3.5 h-3.5 text-[#8D5961]" />;
    return <BellRing className="w-3.5 h-3.5 text-[#8D5961]" />;
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#FFFDFA] border-b border-[#EEE4DD] px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-xl text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1] transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Global Search Bar */}
        <div className="relative hidden sm:block w-72">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-[#8B7D76]" />
          <input
            type="text"
            readOnly
            placeholder={
              role === 'student'
                ? "Search my room, meals or notices..."
                : "Search residents, rooms or circulars..."
            }
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-[11px] border border-[#EADFD8] bg-white text-[#51433E] placeholder-[#A0928C] focus:outline-none focus:border-[#8D5961] shadow-xs cursor-pointer"
            onClick={() => {
              const el = document.getElementById('search-palette-trigger');
              if (el) el.click();
            }}
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3">
        {/* Subtle Role Badge */}
        <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FAF5F1] text-[#756963] border border-[#EEE4DD] text-[11px] font-medium">
          {getRoleIcon()}
          <span>{user?.roleTitle || config.roleTitle}</span>
        </div>

        {/* Notification Bell Dropdown */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => {
              setShowNotifications((prev) => !prev);
              setShowProfileMenu(false);
            }}
            aria-label={`Notifications (${unreadCount} unread)`}
            title="Notifications"
            className="p-2 rounded-xl text-[#756963] hover:text-[#443631] hover:bg-[#FAF5F1] transition-colors relative"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#8D5961] text-white text-[9px] font-bold flex items-center justify-center ring-2 ring-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#EEE4DD] rounded-2xl shadow-[0_10px_35px_rgba(68,54,49,0.12)] py-2 z-50 animate-scale-in">
              <div className="px-4 py-2.5 border-b border-[#EEE4DD]/80 flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-bold text-[#443631]">Notifications</h4>
                  <span className="text-[10px] text-[#8B7D76]">
                    {unreadCount === 0 ? 'All caught up' : `${unreadCount} unread update${unreadCount === 1 ? '' : 's'}`}
                  </span>
                </div>

                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsAsRead(relevantNotifications.map((n) => n.id))}
                    className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#8D5961] hover:underline"
                  >
                    <CheckCheck className="w-3 h-3" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-[#EEE4DD]/50">
                {relevantNotifications.length === 0 ? (
                  <div className="p-8 text-center space-y-1.5">
                    <Bell className="w-6 h-6 text-[#EADBD3] mx-auto" />
                    <p className="text-xs font-semibold text-[#443631]">No notifications yet</p>
                    <p className="text-[11px] text-[#8B7D76]">Updates for your role will appear here.</p>
                  </div>
                ) : (
                  relevantNotifications.map((notif) => (
                    <div
                      key={notif.id}
                      onClick={() => {
                        markNotificationAsRead(notif.id);
                        setShowNotifications(false);
                        navigate(resolveNotificationTarget(notif, role));
                      }}
                      className={`p-3.5 hover:bg-[#FAF5F1] transition-colors cursor-pointer flex items-start gap-3 text-xs ${
                        !notif.read ? 'bg-[#FAF5F1]/80' : ''
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-white border border-[#EEE4DD] flex-shrink-0 mt-0.5">
                        {getNotificationIcon(notif.type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`truncate ${!notif.read ? 'font-bold text-[#443631]' : 'font-semibold text-[#51433E]'}`}>
                            {!notif.read && <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#8D5961] mr-1.5 align-middle" />}
                            {notif.title}
                          </p>
                          <span className="text-[10px] text-[#8B7D76] whitespace-nowrap">
                            {formatRelativeTime(notif)}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#756963] mt-0.5 line-clamp-2 leading-relaxed">
                          {notif.message}
                        </p>
                        {!notif.read && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              markNotificationAsRead(notif.id);
                            }}
                            className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-[#8D5961] hover:underline"
                          >
                            <Check className="w-3 h-3" /> Mark as read
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => {
              setShowProfileMenu((prev) => !prev);
              setShowNotifications(false);
            }}
            className="flex items-center gap-2.5 pl-2 py-1 rounded-xl hover:bg-[#FAF5F1] transition-colors text-left"
          >
            <Avatar
              src={user?.avatar}
              name={user?.name || 'User'}
              size="sm"
            />
            <div className="hidden md:block">
              <span className="block text-xs font-semibold text-[#443631] leading-tight">
                {user?.name || 'User'}
              </span>
              <span className="block text-[10px] text-[#8B7D76]">
                {user?.subtitle || user?.roleTitle || config.roleTitle}
              </span>
            </div>
          </button>

          {showProfileMenu && (
            <div className="absolute right-0 mt-2 w-52 bg-white border border-[#EEE4DD] rounded-2xl shadow-[0_10px_30px_rgba(68,54,49,0.1)] py-1.5 z-50 animate-scale-in">
              <div className="px-3.5 py-2 border-b border-[#EEE4DD]/80">
                <p className="text-xs font-bold text-[#443631]">{user?.name}</p>
                <p className="text-[10px] text-[#8B7D76] truncate">{user?.email}</p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  navigate(config.profilePath || config.dashboardPath);
                }}
                className="w-full px-3.5 py-2 text-xs text-left flex items-center gap-2 text-[#51433E] hover:bg-[#FAF5F1] transition-colors"
              >
                <User className="w-3.5 h-3.5 text-[#8D5961]" />
                <span>My Profile</span>
              </button>

              <div className="my-1 border-t border-[#EEE4DD]/80" />

              <button
                type="button"
                onClick={() => {
                  setShowProfileMenu(false);
                  handleLogout();
                }}
                className="w-full px-3.5 py-2 text-xs text-left flex items-center gap-2 text-[#9A5D64] hover:bg-[#F1DDDD]/50 transition-colors font-medium"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
