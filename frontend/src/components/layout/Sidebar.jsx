import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";
import {
  FaThLarge,
  FaUsers,
  FaBuilding,
  FaClipboardList,
  FaLaptop,
  FaChartBar,
  FaBell,
  FaCog,
  FaGraduationCap,
  FaChevronDown,
  FaChevronRight,
  FaTimes,
  FaDollarSign,
} from "react-icons/fa";

const Sidebar = ({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}) => {
  const location = useLocation();
  const [openSubMenus, setOpenSubMenus] = useState({});
  const { user } = useSelector((state) => state.auth);

  const toggleSubMenu = (label) => {
    setOpenSubMenus((prev) => ({
      ...prev,
      [label]: !prev[label],
    }));
  };

  const isRouteActive = (path) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  const isPayrollAdmin = ["Admin", "HR Manager", "Payroll Manager"].includes(user?.role);

  // Define sidebar navigation dynamically based on user role
  const sections = [
    {
      group: "Core",
      items: [
        {
          label: "Dashboard",
          icon: <FaThLarge size={18} />,
          path: "/",
        },
      ],
    },
    {
      group: "HR & Org Management",
      items: [
        {
          label: "Employees",
          icon: <FaUsers size={18} />,
          path: "/employees",
          subItems: [
            { label: "Employee List", path: "/employees" },
            { label: "Add Employee", path: "/employees/create" },
          ],
        },
        {
          label: "Departments",
          icon: <FaBuilding size={18} />,
          path: "/departments",
          subItems: [
            { label: "Department List", path: "/departments" },
            { label: "Add Department", path: "/departments/create" },
          ],
        },
      ],
    },
    {
      group: "Resources & Time",
      items: [
        {
          label: "Assets",
          icon: <FaLaptop size={18} />,
          path: "/assets",
          subItems: [
            { label: "Asset List", path: "/assets" },
            { label: "Create Asset", path: "/assets/create" },
            { label: "Asset Allocation", path: "/assets/allocation" },
          ],
        },
        {
          label: "Leaves",
          icon: <FaClipboardList size={18} />,
          path: "/leave",
          subItems: [
            { label: "Apply Leave", path: "/leave/apply" },
            { label: "Leave History", path: "/leave/history" },
            { label: "Leave Approval", path: "/leave/approval" },
          ],
        },
      ],
    },
    {
      group: "Payroll Management",
      items: [
        {
          label: "Payroll",
          icon: <FaDollarSign size={18} />,
          path: "/payroll",
          subItems: isPayrollAdmin
            ? [
                { label: "Payroll Dashboard", path: "/payroll" },
                { label: "Salary Structures", path: "/payroll/salary-structure" },
                { label: "Payroll Processing", path: "/payroll/processing" },
                { label: "Employee Payroll", path: "/payroll/employees" },
                { label: "Payslips", path: "/payroll/payslips" },
                { label: "Payroll Reports", path: "/payroll/reports" },
              ]
            : [
                { label: "My Payslips", path: "/payroll/payslips" },
              ],
        },
      ],
    },
    {
      group: "General",
      items: [
        {
          label: "Skills",
          icon: <FaGraduationCap size={18} />,
          path: "/skills",
        },
        {
          label: "Reports",
          icon: <FaChartBar size={18} />,
          path: "/reports",
        },
        {
          label: "Notifications",
          icon: <FaBell size={18} />,
          path: "/notifications",
        },
        {
          label: "Settings",
          icon: <FaCog size={18} />,
          path: "/settings",
        },
      ],
    },
  ];

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0F172A] text-slate-200 border-r border-[#1E293B]">
      {/* Header */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-[#1E293B] shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/25">
            E
          </div>
          {(!collapsed || mobileOpen) && (
            <div>
              <h1 className="text-lg font-bold text-white tracking-wide">EAMS</h1>
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Enterprise ERP</p>
            </div>
          )}
        </div>
        {mobileOpen && (
          <button
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-[#1E293B] hover:text-white cursor-pointer"
          >
            <FaTimes size={18} />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-1.5">
            {(!collapsed || mobileOpen) && (
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest pl-3 block mb-2">
                {section.group}
              </span>
            )}
            {section.items.map((item, itemIdx) => {
              const hasSub = item.subItems && item.subItems.length > 0;
              const isSubOpen = openSubMenus[item.label];
              const active = isRouteActive(item.path);

              return (
                <div key={itemIdx} className="space-y-1">
                  {hasSub ? (
                    <button
                      onClick={() => toggleSubMenu(item.label)}
                      className={`w-full flex items-center justify-between p-3 rounded-lg text-sm font-semibold tracking-wide transition-all cursor-pointer ${
                        active
                          ? "bg-blue-600/10 text-blue-400 border border-blue-600/20"
                          : "hover:bg-[#1E293B] text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        {item.icon}
                        {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                      </div>
                      {(!collapsed || mobileOpen) && (
                        <span>
                          {isSubOpen ? <FaChevronDown size={10} /> : <FaChevronRight size={10} />}
                        </span>
                      )}
                    </button>
                  ) : (
                    <Link
                      to={item.path}
                      onClick={() => mobileOpen && setMobileOpen(false)}
                      className={`flex items-center gap-3.5 p-3 rounded-lg text-sm font-semibold tracking-wide transition-all ${
                        active
                          ? "bg-blue-600 text-white shadow-md shadow-blue-600/15"
                          : "hover:bg-[#1E293B] text-slate-400 hover:text-white border border-transparent"
                      }`}
                    >
                      {item.icon}
                      {(!collapsed || mobileOpen) && <span>{item.label}</span>}
                    </Link>
                  )}

                  {/* Render Subitems if opened and not collapsed */}
                  {hasSub && isSubOpen && (!collapsed || mobileOpen) && (
                    <div className="pl-9 space-y-1 transition-all duration-300">
                      {item.subItems.map((sub, subIdx) => {
                        const subActive = location.pathname === sub.path;
                        return (
                          <Link
                            key={subIdx}
                            to={sub.path}
                            onClick={() => mobileOpen && setMobileOpen(false)}
                            className={`block py-2 px-3 rounded-md text-xs font-semibold tracking-wide transition-all ${
                              subActive
                                ? "text-blue-400 bg-blue-600/5 font-bold"
                                : "text-slate-400 hover:text-white hover:bg-[#1E293B]/50"
                            }`}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Footer / User Profile */}
      <div className="p-4 border-t border-[#1E293B] shrink-0 bg-[#0B0F19]">
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=faces"}
            alt="Profile"
            className="w-9 h-9 rounded-full border border-slate-700 object-cover"
          />
          {(!collapsed || mobileOpen) && (
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-white truncate">{user?.name || "Admin User"}</p>
              <p className="text-[10px] text-slate-400 font-semibold truncate">{user?.email || "admin@enterprise.com"}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Containers */}
      {/* Desktop Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen z-30 transition-all duration-300 hidden lg:block shrink-0 ${
          collapsed ? "w-[72px]" : "w-72"
        }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar (Drawer) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 transition-transform duration-300 transform lg:hidden ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </aside>
    </>
  );
};

export default Sidebar;