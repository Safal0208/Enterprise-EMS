import React, { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { fetchAssets } from "../../redux/slices/assetSlice";
import { fetchSkills } from "../../redux/slices/skillSlice";
import { FaArrowLeft, FaLaptop, FaGraduationCap, FaCalendarAlt, FaEnvelope, FaPhone, FaBuilding, FaDollarSign } from "react-icons/fa";

const EmployeeProfile = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { employees, loading: empLoading } = useSelector((state) => state.employees);
  const { assets, loading: assetLoading } = useSelector((state) => state.assets);
  const { skills, loading: skillLoading } = useSelector((state) => state.skills);

  useEffect(() => {
    dispatch(fetchEmployees({ limit: 1000 }));
    dispatch(fetchAssets({ limit: 1000 }));
    dispatch(fetchSkills());
  }, [dispatch]);

  // Convert IDs to String for safe check
  const employee = employees.find((emp) => String(emp.employee_id) === String(id));

  if (empLoading && employees.length === 0) {
    return <div className="text-center py-12 dark:text-slate-400">Loading profile data...</div>;
  }

  if (!employee) {
    return (
      <div className="text-center py-12">
        <h2 className="text-lg font-bold text-slate-700 dark:text-slate-300">Employee profile not found</h2>
        <Link to="/employees" className="text-blue-600 dark:text-blue-400 font-semibold hover:underline mt-2 inline-block">
          Go back to directory
        </Link>
      </div>
    );
  }

  // Filter skills and assets for this employee
  const employeeName = `${employee.first_name} ${employee.last_name}`;
  // Handle assigned_to_id as number/string match
  const assignedAssets = assets.filter((a) => String(a.assigned_to_id) === String(id));
  const employeeSkills = skills.filter((s) => String(s.employee_id) === String(id));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Back button */}
      <Link to="/employees" className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition">
        <FaArrowLeft />
        Directory List
      </Link>

      {/* Header Profile Info */}
      <div className="bg-slate-900 dark:bg-slate-950 text-white rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-md border dark:border-slate-800">
        <div className="flex items-center gap-5">
          <div className="w-20 h-20 rounded-full bg-blue-600 border-4 border-slate-800 dark:border-slate-900 flex items-center justify-center font-bold text-2xl text-white shadow-inner shrink-0">
            {employee.first_name.charAt(0)}{employee.last_name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight">{employee.first_name} {employee.last_name}</h1>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider uppercase ${
                employee.status === "Active" ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30" : "bg-rose-500/20 text-rose-300 border border-rose-500/30"
              }`}>
                {employee.status}
              </span>
            </div>
            <p className="text-xs text-slate-400 font-semibold mt-1">{employee.designation}</p>
            <span className="text-[10px] bg-slate-800 px-2 py-1 rounded text-slate-400 font-bold tracking-wider inline-block mt-2">{employee.employee_code}</span>
          </div>
        </div>
        <div>
          <Link
            to={`/employees/edit/${employee.employee_id}`}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg tracking-wide transition shadow-sm inline-block text-center cursor-pointer"
          >
            Edit Profile details
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Contact and Job Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5 md:col-span-2">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
            Profile Details
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-slate-600 dark:text-slate-400 text-xs font-semibold">
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Email Address</span>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                <FaEnvelope className="text-slate-400 dark:text-slate-500" />
                <span>{employee.email}</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Phone Number</span>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                <FaPhone className="text-slate-400 dark:text-slate-500" />
                <span>{employee.phone || "Not specified"}</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Department</span>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                <FaBuilding className="text-slate-400 dark:text-slate-500" />
                <span>{employee.department_name || "Unassigned"}</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Compensation</span>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                <FaDollarSign className="text-slate-400 dark:text-slate-500" />
                <span>{employee.salary ? `$${Number(employee.salary).toLocaleString()}` : "Confidential"}</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-[10px] text-slate-400 dark:text-slate-500 uppercase tracking-wider block">Date of Joining</span>
              <div className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-bold">
                <FaCalendarAlt className="text-slate-400 dark:text-slate-500" />
                <span>{employee.joining_date ? new Date(employee.joining_date).toLocaleDateString() : "Not specified"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Technical Skills Card */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Skills inventory
            </h3>
            <Link to="/skills" className="text-[10px] font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300 uppercase">
              Configure
            </Link>
          </div>
          <div className="space-y-3.5 max-h-72 overflow-y-auto pr-1">
            {employeeSkills.length > 0 ? (
              employeeSkills.map((sk) => (
                <div key={sk.id} className="p-3 border border-slate-100 dark:border-slate-800 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <div className="flex items-center justify-between font-bold text-xs text-slate-800 dark:text-slate-200">
                    <span>{sk.skill_name}</span>
                    <span className="text-[10px] bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full font-semibold">
                      {sk.proficiency}
                    </span>
                  </div>
                  {sk.certification && (
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-1 flex items-center gap-1">
                      <FaGraduationCap size={12} className="text-slate-400 dark:text-slate-500" />
                      {sk.certification}
                    </p>
                  )}
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 font-semibold text-center py-4">No skills assigned</p>
            )}
          </div>
        </div>
      </div>

      {/* Asset Allocations Table */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Assigned Hardware & Assets
          </h3>
          <Link to="/assets" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
            Allocate New
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Asset</th>
                <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Type</th>
                <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Serial Number</th>
                <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Purchase Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300">
              {assignedAssets.length > 0 ? (
                assignedAssets.map((ast) => (
                  <tr key={ast.asset_id} className="hover:bg-slate-50/20 dark:hover:bg-slate-800/20">
                    <td className="p-4 flex items-center gap-3 font-semibold text-slate-900 dark:text-slate-100">
                      <FaLaptop className="text-slate-400 dark:text-slate-500 shrink-0" size={14} />
                      {ast.name}
                    </td>
                    <td className="p-4">{ast.type}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-400 font-mono">{ast.serial_number}</td>
                    <td className="p-4 text-slate-500 dark:text-slate-400">{ast.purchase_date ? new Date(ast.purchase_date).toLocaleDateString() : ""}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-xs text-slate-400 dark:text-slate-500 font-semibold">
                    No hardware assets allocated to this employee.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeeProfile;