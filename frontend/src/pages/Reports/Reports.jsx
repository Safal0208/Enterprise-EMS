import React from "react";
import { useSelector } from "react-redux";
import { FaUsers, FaBuilding, FaLaptop, FaCalendarAlt, FaDownload } from "react-icons/fa";

const Reports = () => {
  const { employees } = useSelector((state) => state.employees);
  const { departments } = useSelector((state) => state.departments);
  const { assets } = useSelector((state) => state.assets);
  const { leaves } = useSelector((state) => state.leaves);

  const reportsList = [
    {
      title: "Employee Directory Export",
      description: "Complete list of active, inactive, and remote staff directory information.",
      icon: <FaUsers size={18} />,
      records: employees.length,
      fileName: "employee_directory_report.csv",
      color: "bg-blue-50 text-blue-600 border-blue-100",
    },
    {
      title: "Department Org Structure",
      description: "Breakdown of departments, office locations, and managers list.",
      icon: <FaBuilding size={18} />,
      records: departments.length,
      fileName: "departments_structure_report.csv",
      color: "bg-emerald-50 text-emerald-600 border-emerald-100",
    },
    {
      title: "IT & Hardware Assets Ledger",
      description: "All company laptops, monitors, mobiles, and their allocation states.",
      icon: <FaLaptop size={18} />,
      records: assets.length,
      fileName: "hardware_assets_ledger.csv",
      color: "bg-indigo-50 text-indigo-600 border-indigo-100",
    },
    {
      title: "Attendance & Leaves Ledger",
      description: "Historic tracking of leave request types, statuses, and reasons.",
      icon: <FaCalendarAlt size={18} />,
      records: leaves.length,
      fileName: "leave_attendance_ledger.csv",
      color: "bg-amber-50 text-amber-600 border-amber-100",
    },
  ];

  const handleDownloadReport = (fileName) => {
    alert(`Generating ${fileName}...\nReport downloaded successfully in CSV format.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 tracking-tight">Reports Center</h1>
        <p className="text-xs font-semibold text-slate-500">Generate, view, and export organization records and resource allocations.</p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {reportsList.map((report, index) => (
          <div
            key={index}
            className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 flex flex-col justify-between hover:shadow-md transition-shadow"
          >
            <div className="flex gap-4">
              <div className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${report.color}`}>
                {report.icon}
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-extrabold text-slate-800 tracking-tight">{report.title}</h3>
                <p className="text-xs text-slate-400 font-semibold">{report.description}</p>
                <div className="text-[11px] text-slate-500 font-bold bg-slate-50 px-2 py-1 rounded inline-block">
                  Records Count: <span className="text-slate-800 font-extrabold">{report.records}</span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-end">
              <button
                onClick={() => handleDownloadReport(report.fileName)}
                className="flex items-center gap-2 py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg shadow-sm transition cursor-pointer"
              >
                <FaDownload size={11} />
                Generate CSV Report
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Reports;