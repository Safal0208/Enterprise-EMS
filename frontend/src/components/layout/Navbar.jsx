import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FaBars, FaBell, FaSignOutAlt, FaChevronDown, FaSearch, FaSun, FaMoon, FaDesktop, FaUser } from "react-icons/fa";
import { logoutUser } from "../../redux/slices/authSlice";
import { markAsRead, markAllAsRead } from "../../redux/slices/notificationSlice";
import { setLocalTheme, updateUserSettings } from "../../redux/slices/settingsSlice";

const Navbar = ({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  const { user } = useSelector((state) => state.auth);
  const { notifications } = useSelector((state) => state.notifications);

  // Read theme from Redux settings, fallback to localStorage, fallback to 'system'
  const theme = useSelector((state) => state.settings?.userSettings?.theme) || localStorage.getItem("theme") || "system";

  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate("/login");
  };

  const handleThemeToggle = () => {
    const nextTheme = theme === "light" ? "dark" : theme === "dark" ? "system" : "light";
    dispatch(setLocalTheme(nextTheme));
    if (user) {
      dispatch(updateUserSettings({ theme: nextTheme }));
    }
  };

  const renderThemeIcon = () => {
    switch (theme) {
      case "light":
        return <FaSun size={16} />;
      case "dark":
        return <FaMoon size={16} />;
      case "system":
      default:
        return <FaDesktop size={16} />;
    }
  };

  // Dynamic Breadcrumbs
  const getBreadcrumbs = () => {
    const paths = location.pathname.split("/").filter((x) => x);
    if (paths.length === 0) return [{ label: "Dashboard", path: "/" }];
    
    return [
      { label: "Home", path: "/" },
      ...paths.map((p, idx) => {
        const path = `/${paths.slice(0, idx + 1).join("/")}`;
        const label = p.charAt(0).toUpperCase() + p.slice(1).replace("-", " ");
        return { label, path };
      }),
    ];
  };

  const breadcrumbs = getBreadcrumbs();

  return (
    <header className="h-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 shrink-0 sticky top-0 z-20 transition-colors">
      {/* Left section: Collapse toggle + Breadcrumbs */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            if (window.innerWidth >= 1024) {
              setCollapsed(!collapsed);
            } else {
              setMobileOpen(!mobileOpen);
            }
          }}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
        >
          <FaBars size={18} />
        </button>

        {/* Breadcrumbs */}
        <nav className="hidden sm:flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={idx}>
              {idx > 0 && <span className="text-slate-300 dark:text-slate-600">/</span>}
              {idx === breadcrumbs.length - 1 ? (
                <span className="text-slate-800 dark:text-slate-200 font-bold">{crumb.label}</span>
              ) : (
                <Link to={crumb.path} className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                  {crumb.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right section: Search + Notifications + Theme + Profile */}
      <div className="flex items-center gap-4 sm:gap-6">
        {/* Search */}
        <div className="relative hidden md:block w-64">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <FaSearch size={13} />
          </span>
          <input
            type="text"
            placeholder="Quick search..."
            className="w-full pl-9 pr-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 dark:focus:border-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all"
          />
        </div>

        {/* Theme Toggle */}
        <button
          onClick={handleThemeToggle}
          title={`Theme: ${theme}`}
          className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
        >
          {renderThemeIcon()}
        </button>

        {/* Notification center */}
        <div className="relative">
          <button
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors relative"
          >
            <FaBell size={16} />
            {unreadCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-red-500 text-[9px] font-bold text-white rounded-full flex items-center justify-center animate-pulse">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {notificationsOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setNotificationsOpen(false)} />
              <div className="absolute right-0 mt-3 w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-40 overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/30">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">Notifications</h4>
                  <button
                    onClick={() => dispatch(markAllAsRead())}
                    className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div
                        key={notif.id}
                        onClick={() => {
                          dispatch(markAsRead(notif.id));
                          setNotificationsOpen(false);
                          navigate("/notifications");
                        }}
                        className={`p-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer text-left ${
                          !notif.read ? "bg-blue-50/30 dark:bg-blue-900/20" : ""
                        }`}
                      >
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-200 mb-0.5">{notif.title}</p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mb-1 truncate">{notif.message}</p>
                        <span className="text-[9px] text-slate-400 dark:text-slate-500 font-medium">{notif.time}</span>
                      </div>
                    ))
                  ) : (
                    <div className="p-6 text-center text-xs text-slate-400 dark:text-slate-500 font-semibold">
                      No notifications yet
                    </div>
                  )}
                </div>
                <div className="p-3 border-t border-slate-100 dark:border-slate-800 text-center bg-slate-50/50 dark:bg-slate-800/30">
                  <Link
                    to="/notifications"
                    onClick={() => setNotificationsOpen(false)}
                    className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300"
                  >
                    View all notifications
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-3 p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <img
              src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"}
              alt="Avatar"
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700"
            />
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold text-slate-800 dark:text-slate-200">{user?.name || "Admin User"}</p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold">{user?.role || "Administrator"}</p>
            </div>
            <FaChevronDown size={10} className="text-slate-400 dark:text-slate-500 hidden sm:block" />
          </button>

          {profileDropdownOpen && (
            <>
              <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)} />
              <div className="absolute right-0 mt-3 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl z-40 p-2 space-y-1">
                <Link
                  to={`/employees/${user?.id || 1}`}
                  onClick={() => setProfileDropdownOpen(false)}
                  className="flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white rounded-lg transition-colors"
                >
                  <FaUser size={12} className="text-slate-400 dark:text-slate-500" />
                  My Profile
                </Link>
                <hr className="border-slate-100 dark:border-slate-800 my-1" />
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-colors text-left cursor-pointer"
                >
                  <FaSignOutAlt size={12} />
                  Sign Out
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default Navbar;