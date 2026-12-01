import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { getVisibleNotifications } from '../utils/requestStatus';
import {
  Activity,
  Bell,
  LogOut,
  Menu,
  X,
  CheckCheck,
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react';

export const Navbar = () => {
  const {
    currentUser,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    logoutUser
  } = useApp();
  const { theme, toggleTheme } = useTheme();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const notifRef = useRef(null);
  const userRef = useRef(null);

  const isHomepage =
    location.pathname === '/' ||
    location.pathname === '/BloodLink' ||
    location.pathname === '/BloodLink/';

  const visibleNotifications = getVisibleNotifications(notifications, currentUser);
  const unreadCount = visibleNotifications.filter((n) => !n.is_read).length;

  const getDashboardPath = (role) => {
    switch (role) {
      case 'hospital': return '/hospital';
      case 'blood_bank': return '/blood-bank';
      case 'public': return '/caregiver';
      case 'donor': return '/donor';
      case 'admin': return '/admin';
      default: return '/';
    }
  };

  // Close menus on outside click or Escape key
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifMenu(false);
      }
      if (userRef.current && !userRef.current.contains(e.target)) {
        setShowUserDropdown(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setShowNotifMenu(false);
        setShowUserDropdown(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setShowNotifMenu(false);
    setShowUserDropdown(false);
  }, [location.pathname]);

  const handleNotificationClick = (notif) => {
    markNotificationRead(notif.id);
    setShowNotifMenu(false);

    if (notif.request_id) {
      const suffix = notif.tab === 'chat' ? '?tab=chat' : '';
      navigate(`/requests/${notif.request_id}${suffix}`);
    } else if (notif.role_target === 'admin') {
      navigate('/admin');
    } else if (notif.role_target === 'hospital') {
      navigate('/hospital');
    } else if (notif.role_target === 'blood_bank') {
      navigate('/blood-bank');
    } else if (notif.role_target === 'public') {
      navigate('/caregiver');
    } else {
      navigate('/');
    }
  };

  return (
    <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          
          {/* Brand Logo */}
          <div className="flex items-center space-x-3">
            <Link to="/" className="flex items-center space-x-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center text-white font-bold text-lg shadow-sm group-hover:shadow-md group-hover:scale-105 transition-smooth">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-slate-900 dark:text-slate-50 tracking-tight text-xl leading-none">
                  BLOOD<span className="text-red-600 dark:text-red-400">LINK</span>
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 font-medium">
                  Emergency Blood Coordination
                </span>
              </div>
            </Link>
          </div>

          {/* Center Navigation Links: Home, How It Works, About, Safety */}
          <nav aria-label="Main Navigation" className="hidden md:flex items-center space-x-1 text-sm font-medium text-slate-600 dark:text-slate-300">
            <Link
              to="/"
              className={`px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-smooth ${
                location.pathname === '/' ? 'text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/40 font-semibold' : ''
              }`}
            >
              Home
            </Link>
            <Link
              to="/how-it-works"
              className={`px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-smooth ${
                location.pathname === '/how-it-works' ? 'text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/40 font-semibold' : ''
              }`}
            >
              How It Works
            </Link>
            <Link
              to="/verified-directory"
              className={`px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-smooth ${
                location.pathname === '/verified-directory' ? 'text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/40 font-semibold' : ''
              }`}
            >
              About
            </Link>
            <Link
              to="/safety-transfusion"
              className={`px-3 py-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-smooth ${
                location.pathname === '/safety-transfusion' ? 'text-red-600 dark:text-red-400 bg-red-50/70 dark:bg-red-950/40 font-semibold' : ''
              }`}
            >
              Safety
            </Link>
          </nav>

          {/* Right Area */}
          <div className="flex items-center space-x-2.5 sm:space-x-3">
            
            {/* Theme Toggle (Sun / Moon) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-2 rounded-xl border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/70 dark:bg-slate-800/80 text-slate-600 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-smooth btn-press"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* If on Public Homepage OR logged out: show clean Login button only */}
            {isHomepage || !currentUser ? (
              <div className="hidden sm:flex items-center space-x-3">
                <Link
                  to="/login"
                  className="px-5 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg transition-smooth btn-press shadow-xs hover:shadow-md"
                >
                  Login
                </Link>
              </div>
            ) : (
              /* Logged in on portal pages: show scoped Notifications, Dashboard, and Profile */
              <div className="hidden sm:flex items-center space-x-3">
                
                {/* Notifications */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={() => setShowNotifMenu(!showNotifMenu)}
                    aria-label={`Notifications (${unreadCount} unread)`}
                    aria-expanded={showNotifMenu}
                    aria-haspopup="true"
                    className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 relative transition-smooth btn-press"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-red-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  {showNotifMenu && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-200 py-2 z-50 animate-slide-down">
                      <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-900">
                          Notifications ({unreadCount} unread)
                        </span>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="text-xs text-blue-600 hover:underline flex items-center space-x-1"
                          >
                            <CheckCheck className="w-3.5 h-3.5" />
                            <span>Mark all read</span>
                          </button>
                        )}
                      </div>
                      <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                        {visibleNotifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-500">
                            No notifications for this account yet.
                          </div>
                        ) : (
                          visibleNotifications.slice(0, 8).map((n) => (
                            <button
                              key={n.id}
                              type="button"
                              onClick={() => handleNotificationClick(n)}
                              className={`w-full text-left p-3 text-xs hover:bg-slate-50 transition-smooth block ${
                                !n.is_read ? 'bg-red-50/40' : ''
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="font-semibold text-slate-900">{n.title}</div>
                                {!n.is_read && (
                                  <span className="w-2 h-2 rounded-full bg-red-600 flex-shrink-0 mt-1" />
                                )}
                              </div>
                              <div className="text-slate-600 text-xs mt-0.5 leading-snug">{n.message}</div>
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* Dashboard Link */}
                <Link
                  to={getDashboardPath(currentUser.role)}
                  className="px-3.5 py-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-smooth btn-press"
                >
                  Dashboard
                </Link>

                {/* User menu dropdown */}
                <div className="relative" ref={userRef}>
                  <button
                    type="button"
                    onClick={() => setShowUserDropdown(!showUserDropdown)}
                    aria-expanded={showUserDropdown}
                    aria-haspopup="true"
                    className="flex items-center space-x-2 text-slate-700 hover:text-slate-900 px-2 py-1.5 rounded-lg hover:bg-slate-100 transition-smooth btn-press"
                  >
                    <div className="w-7 h-7 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      {currentUser?.name ? currentUser.name[0] : 'U'}
                    </div>
                    <span className="text-xs font-semibold text-slate-800 max-w-[110px] truncate">
                      {currentUser?.name}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showUserDropdown && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-slate-200 py-1 z-50 animate-slide-down">
                      <div className="px-4 py-2 border-b border-slate-100">
                        <p className="text-xs font-semibold text-slate-900 truncate">{currentUser.name}</p>
                        <p className="text-xs text-slate-500 capitalize">{currentUser.role.replace('_', ' ')}</p>
                      </div>
                      <Link
                        to="/profile"
                        onClick={() => setShowUserDropdown(false)}
                        className="block px-4 py-2 text-xs text-slate-700 hover:bg-slate-50"
                      >
                        Profile Settings
                      </Link>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUserDropdown(false);
                          logoutUser();
                          navigate('/');
                        }}
                        className="w-full text-left px-4 py-2 text-xs text-red-600 hover:bg-red-50 flex items-center space-x-1.5"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>

              </div>
            )}

            {/* Mobile menu toggle */}
            <div className="flex md:hidden">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>

          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-2 pb-4 space-y-2 animate-slide-down">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Home
          </Link>
          <Link
            to="/how-it-works"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            How It Works
          </Link>
          <Link
            to="/verified-directory"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            About
          </Link>
          <Link
            to="/safety-transfusion"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
          >
            Safety
          </Link>

          {isHomepage || !currentUser ? (
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center px-4 py-2.5 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-lg mt-2"
            >
              Login
            </Link>
          ) : (
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <div className="px-3 py-1.5 text-xs text-slate-500">
                Signed in as <strong className="text-slate-900">{currentUser.name}</strong> ({unreadCount} unread alerts)
              </div>
              <Link
                to={getDashboardPath(currentUser.role)}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-semibold text-slate-900 bg-slate-100 rounded-lg"
              >
                Go to Dashboard
              </Link>
              <Link
                to="/profile"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 rounded-lg"
              >
                Profile Settings
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  logoutUser();
                  navigate('/');
                }}
                className="w-full text-left px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
