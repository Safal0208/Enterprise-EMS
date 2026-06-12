import React from "react";

const StatCard = ({ title, value, subtitle, icon, color }) => {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all duration-350 flex items-center justify-between group">
      <div className="space-y-2.5">
        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">
          {title}
        </p>
        <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight transition-transform group-hover:scale-[1.02] origin-left">
          {value}
        </h2>
        <p className="text-[11px] font-semibold text-slate-500">
          {subtitle}
        </p>
      </div>
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md shadow-blue-500/10 transition-transform duration-300 group-hover:rotate-6 ${color}`}
      >
        {icon}
      </div>
    </div>
  );
};

export default StatCard;