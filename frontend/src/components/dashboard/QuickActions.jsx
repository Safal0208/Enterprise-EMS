import React from "react";
import { useNavigate } from "react-router-dom";
import { FaUserPlus, FaBuilding, FaLaptop, FaCalendarPlus } from "react-icons/fa";

const QuickActions = () => {
  const navigate = useNavigate();

  const actions = [
    {
      title: "Add Employee",
      icon: <FaUserPlus size={18} />,
      path: "/employees/create",
      color: "bg-blue-50 text-blue-600 hover:bg-blue-100/70 border-blue-100",
    },
    {
      title: "Add Department",
      icon: <FaBuilding size={18} />,
      path: "/departments/create",
      color: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100/70 border-emerald-100",
    },
    {
      title: "Assign Asset",
      icon: <FaLaptop size={18} />,
      path: "/assets/allocation",
      color: "bg-amber-50 text-amber-600 hover:bg-amber-100/70 border-amber-100",
    },
    {
      title: "Apply Leave",
      icon: <FaCalendarPlus size={18} />,
      path: "/leave/apply",
      color: "bg-purple-50 text-purple-600 hover:bg-purple-100/70 border-purple-100",
    },
  ];

  return (
    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm flex flex-col h-full justify-between">
      <div>
        <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider mb-5">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-3.5">
          {actions.map((action, index) => (
            <button
              key={index}
              onClick={() => navigate(action.path)}
              className={`w-full flex items-center gap-4 p-3.5 border rounded-xl font-bold text-sm tracking-wide transition-all duration-200 cursor-pointer ${action.color}`}
            >
              <div className="w-10 h-10 rounded-lg flex items-center justify-center bg-white shadow-sm shrink-0">
                {action.icon}
              </div>
              <span>{action.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default QuickActions;