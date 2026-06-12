import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import api from "../../services/api";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { fetchDepartments } from "../../redux/slices/departmentSlice";
import { fetchAssets } from "../../redux/slices/assetSlice";
import { fetchLeaves } from "../../redux/slices/leaveSlice";
import { fetchNotifications } from "../../redux/slices/notificationSlice";
import {
  FaUsers,
  FaUserCheck,
  FaBuilding,
  FaLaptop,
  FaClipboardList,
  FaBell,
} from "react-icons/fa";

import StatCard from "../../components/dashboard/StatCard";
import QuickActions from "../../components/dashboard/QuickActions";
import EmployeeChart from "../../components/charts/EmployeeChart";
import AssetChart from "../../components/charts/AssetChart";
import LeaveChart from "../../components/charts/LeaveChart";
import DepartmentChart from "../../components/charts/DepartmentChart";

const Dashboard = () => {
  const dispatch = useDispatch();
  const { employees } = useSelector((state) => state.employees);
  const { departments } = useSelector((state) => state.departments);
  const { assets } = useSelector((state) => state.assets);
  const { leaves } = useSelector((state) => state.leaves);
  const { notifications } = useSelector((state) => state.notifications);

  const [dbStats, setDbStats] = useState(null);

  useEffect(() => {
    dispatch(fetchEmployees({ limit: 1000 }));
    dispatch(fetchDepartments());
    dispatch(fetchAssets({ limit: 1000 }));
    dispatch(fetchLeaves({ limit: 1000 }));
    dispatch(fetchNotifications({ limit: 1000 }));

    // Fetch live logs and database status
    api.get("/dashboard/stats")
      .then(res => {
        if (res.data && res.data.success) {
          setDbStats(res.data.data);
        }
      })
      .catch(err => {
        console.error("Failed to load dashboard live stats:", err);
      });
  }, [dispatch]);

  // Derive Statistics dynamically
  const totalEmployees = employees.length;
  const activeEmployees = employees.filter((emp) => emp.status === "Active").length;
  const totalDepartments = departments.length;
  const assignedAssets = assets.filter((ast) => ast.status === "Assigned").length;
  const pendingLeaves = leaves.filter((lv) => lv.status === "Pending").length;
  const openRequests = pendingLeaves + notifications.filter((n) => !n.read).length;

  const recentLogs = dbStats?.recentLogs || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Dashboard Overview</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Real-time statistics & analytics for EAMS.</p>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Employees"
          value={totalEmployees}
          subtitle="All registered staff"
          icon={<FaUsers size={20} />}
          color="bg-slate-900 dark:bg-slate-800"
        />
        <StatCard
          title="Active Employees"
          value={activeEmployees}
          subtitle="Currently active"
          icon={<FaUserCheck size={20} />}
          color="bg-emerald-600"
        />
        <StatCard
          title="Departments"
          value={totalDepartments}
          subtitle="Operational units"
          icon={<FaBuilding size={20} />}
          color="bg-blue-600"
        />
        <StatCard
          title="Assets Assigned"
          value={assignedAssets}
          subtitle={`${assets.length - assignedAssets} available`}
          icon={<FaLaptop size={20} />}
          color="bg-indigo-600"
        />
        <StatCard
          title="Pending Leaves"
          value={pendingLeaves}
          subtitle="Awaiting decision"
          icon={<FaClipboardList size={20} />}
          color="bg-amber-500"
        />
        <StatCard
          title="Open Requests"
          value={openRequests}
          subtitle="Action required"
          icon={<FaBell size={20} />}
          color="bg-rose-500"
        />
      </div>

      {/* Analytics Section Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Employee Growth */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
              Employee Growth
            </h3>
            <EmployeeChart />
          </div>
        </div>

        {/* Asset Allocation */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
              Asset Types Distribution
            </h3>
            <AssetChart />
          </div>
        </div>

        {/* Quick Actions */}
        <QuickActions />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Leave Trends */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
            Leave Trends By Month
          </h3>
          <LeaveChart />
        </div>

        {/* Department headcount */}
        <div className="bg-white dark:bg-slate-900 rounded-xl p-5 border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mb-4">
            Department Headcount
          </h3>
          <DepartmentChart />
        </div>
      </div>

      {/* Bottom Section: Tables and Activity Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Recent Employees Table */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm xl:col-span-2 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Recent Employees
            </h3>
            <Link to="/employees" className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-300">
              View All
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Code</th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Name</th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Email</th>
                  <th className="p-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase">Department</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300">
                {employees.slice(0, 3).map((emp) => (
                  <tr key={emp.employee_id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/30">
                    <td className="p-4 font-semibold text-slate-700 dark:text-slate-400">{emp.employee_code}</td>
                    <td className="p-4 font-semibold text-slate-900 dark:text-slate-100">{emp.first_name} {emp.last_name}</td>
                    <td className="p-4 font-semibold text-slate-500 dark:text-slate-400">{emp.email}</td>
                    <td className="p-4 font-semibold text-slate-600 dark:text-slate-400">{emp.department_name || "Unassigned"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Activity Feed */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col justify-between">
          <div className="p-5 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
              Recent Activity Feed
            </h3>
          </div>
          <div className="p-5 flex-1 divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto space-y-4 max-h-[300px]">
            {recentLogs && recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div key={log.id || log.audit_log_id} className="flex gap-3 text-xs font-semibold pt-3 first:pt-0">
                  <div className="w-2.5 h-2.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                  <div>
                    <p className="text-slate-800 dark:text-slate-200 leading-tight">{log.details}</p>
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium block mt-1">
                      {new Date(log.created_at).toLocaleString()} by {log.user_name || "System"}
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-xs text-slate-400 dark:text-slate-500 text-center py-4">No recent activities</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;