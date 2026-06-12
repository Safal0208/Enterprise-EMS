import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import {
  FaDollarSign,
  FaCalculator,
  FaFileInvoiceDollar,
  FaHistory,
  FaBuilding,
  FaArrowRight,
} from "react-icons/fa";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import { fetchPayrollSummary, fetchPayrollAuditLogs } from "../../redux/slices/payrollSlice";
import StatCard from "../../components/dashboard/StatCard";

const PayrollDashboard = () => {
  const dispatch = useDispatch();
  const { summary, auditLogs, loading } = useSelector((state) => state.payroll);

  useEffect(() => {
    dispatch(fetchPayrollSummary());
    dispatch(fetchPayrollAuditLogs());
  }, [dispatch]);

  const totalProcessed = summary?.summary?.total_processed_cost
    ? parseFloat(summary.summary.total_processed_cost)
    : 0;
  const totalDraft = summary?.summary?.total_draft_cost
    ? parseFloat(summary.summary.total_draft_cost)
    : 0;
  const processedCount = summary?.summary?.count_processed || 0;
  const draftCount = summary?.summary?.count_draft || 0;

  // Format charts data
  const trendData = summary?.monthlyTrends || [];
  const deptData = summary?.departmentBreakdown || [];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Payroll Dashboard</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Monitor compensations, salary structures, processing progress, and financial trends.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/payroll/processing"
            className="px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            Process Monthly Payroll
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Paid (All-time)"
          value={`$${totalProcessed.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${processedCount} processed slips`}
          icon={<FaDollarSign size={20} />}
          color="bg-emerald-600"
        />
        <StatCard
          title="Draft Payroll Cost"
          value={`$${totalDraft.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`${draftCount} generated drafts`}
          icon={<FaCalculator size={20} />}
          color="bg-blue-600"
        />
        <StatCard
          title="Processed Runs Count"
          value={processedCount}
          subtitle="Finalized monthly records"
          icon={<FaFileInvoiceDollar size={20} />}
          color="bg-indigo-600"
        />
        <StatCard
          title="Audit Action Logs"
          value={auditLogs.length}
          subtitle="Logged modifications"
          icon={<FaHistory size={20} />}
          color="bg-slate-900 dark:bg-slate-800"
        />
      </div>

      {/* Navigation Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Link
          to="/payroll/salary-structure"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all flex justify-between items-center group cursor-pointer"
        >
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">Salary Structures</h3>
            <p className="text-[11px] text-slate-450 dark:text-slate-500">Configure base salary and component guidelines.</p>
          </div>
          <FaArrowRight className="text-slate-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/payroll/processing"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all flex justify-between items-center group cursor-pointer"
        >
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">Payroll Runs</h3>
            <p className="text-[11px] text-slate-450 dark:text-slate-500">Generate draft items, modify bonus and process.</p>
          </div>
          <FaArrowRight className="text-slate-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/payroll/reports"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm hover:shadow-md hover:border-blue-500/50 dark:hover:border-blue-500/50 transition-all flex justify-between items-center group cursor-pointer"
        >
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">Payroll Reports</h3>
            <p className="text-[11px] text-slate-450 dark:text-slate-500">Extract salary registers and export summary files.</p>
          </div>
          <FaArrowRight className="text-slate-400 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Recharts Analytics Grids */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expenses trend */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider mb-4">
            Compensation Expense Trends
          </h3>
          <div className="w-full h-80">
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="totalTrend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="month"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: "8px",
                    }}
                    labelStyle={{ fontWeight: 600, color: "#1E293B" }}
                  />
                  <Area
                    type="monotone"
                    dataKey="total_cost"
                    name="Total Cost ($)"
                    stroke="#2563EB"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#totalTrend)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No trend stats available.</div>
            )}
          </div>
        </div>

        {/* Department Breakdowns */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm">
          <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider mb-4">
            Department-wise Cost Breakdown (Finalized)
          </h3>
          <div className="w-full h-80">
            {deptData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                  <XAxis
                    dataKey="department_name"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                  />
                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#64748B", fontSize: 11, fontWeight: 500 }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      borderRadius: "8px",
                    }}
                  />
                  <Bar dataKey="total_cost" name="Expenses ($)" fill="#10B981" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">No processed department reports.</div>
            )}
          </div>
        </div>
      </div>

      {/* Audit Logs Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider">
            Recent Payroll Audit Trails
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-800/25 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                <th className="p-4 pl-5">Action</th>
                <th className="p-4">Modified By</th>
                <th className="p-4">Details</th>
                <th className="p-4">IP Address</th>
                <th className="p-4 pr-5">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-650 dark:text-slate-350">
              {auditLogs.slice(0, 5).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10">
                  <td className="p-4 pl-5">
                    <span className="bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-100 dark:border-blue-900/30 px-2 py-0.5 rounded font-bold uppercase text-[9px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="p-4">{log.username || "System"}</td>
                  <td className="p-4 max-w-xs truncate" title={JSON.stringify(log.new_value)}>
                    {log.action === "PAYROLL_GENERATE"
                      ? `Draft generation for month ${log.new_value?.month}`
                      : log.action === "PAYROLL_MONTH_PROCESS"
                      ? `Processed payroll month ${log.new_value?.month}`
                      : `Salary structure modified for employee`}
                  </td>
                  <td className="p-4 font-mono">{log.ip_address || "127.0.0.1"}</td>
                  <td className="p-4 pr-5 text-slate-400 dark:text-slate-500">{new Date(log.timestamp).toLocaleString()}</td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan="5" className="p-8 text-center text-slate-400 dark:text-slate-500 font-semibold">No audit logs available.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PayrollDashboard;
