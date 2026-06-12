import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchPayrolls } from "../../redux/slices/payrollSlice";
import DataTable from "../../components/tables/DataTable";
import { FaCloudDownloadAlt, FaSpinner } from "react-icons/fa";

const PayrollReports = () => {
  const dispatch = useDispatch();
  const { payrolls, loading } = useSelector((state) => state.payroll);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    return new Date().toISOString().slice(0, 7); // Default to current month YYYY-MM
  });

  useEffect(() => {
    dispatch(fetchPayrolls({ month: selectedMonth }));
  }, [dispatch, selectedMonth]);

  // Calculations for summary reports metrics
  const processedPayrolls = payrolls.filter((p) => p.status === "Processed");
  const totalNetSalary = processedPayrolls.reduce((sum, p) => sum + parseFloat(p.net_salary), 0);
  const totalBasic = processedPayrolls.reduce((sum, p) => sum + parseFloat(p.basic_salary), 0);
  const totalAllowances = processedPayrolls.reduce(
    (sum, p) => sum + parseFloat(p.hra) + parseFloat(p.allowances) + parseFloat(p.bonus) + parseFloat(p.incentives),
    0
  );
  const totalDeductions = processedPayrolls.reduce((sum, p) => sum + parseFloat(p.deductions), 0);

  // Client-side CSV export trigger
  const handleExportCSV = () => {
    if (processedPayrolls.length === 0) {
      alert("No finalized processed payroll records available for this month to export.");
      return;
    }

    const headers = [
      "Employee Code",
      "First Name",
      "Last Name",
      "Department",
      "Basic Salary",
      "HRA",
      "Allowances",
      "Bonus",
      "Incentives",
      "Deductions",
      "Net Salary",
      "Status",
    ];

    const rows = processedPayrolls.map((p) => [
      p.employee_code,
      p.first_name,
      p.last_name,
      p.department_name || "Unassigned",
      p.basic_salary,
      p.hra,
      p.allowances,
      p.bonus,
      p.incentives,
      p.deductions,
      p.net_salary,
      p.status,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.map(val => `"${val}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `payroll_register_${selectedMonth}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const columns = [
    { key: "employee_code", label: "Code", sortable: true },
    {
      key: "name",
      label: "Employee Name",
      sortable: true,
      render: (_, row) => `${row.first_name} ${row.last_name}`,
    },
    { key: "department_name", label: "Department", sortable: true },
    {
      key: "basic_salary",
      label: "Basic Pay",
      render: (val) => `$${parseFloat(val).toFixed(2)}`,
    },
    {
      key: "allowances",
      label: "Allowances",
      render: (val, row) =>
        `$${(parseFloat(row.hra) + parseFloat(row.allowances) + parseFloat(row.bonus) + parseFloat(row.incentives)).toFixed(2)}`,
    },
    {
      key: "deductions",
      label: "Deductions",
      render: (val) => `-$${parseFloat(val).toFixed(2)}`,
    },
    {
      key: "net_salary",
      label: "Net Paid",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-800 dark:text-slate-100">
          ${parseFloat(val).toFixed(2)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Payroll Financial Reports</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Generate and export salary registers, tax summary files, and department cost reports.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
          >
            <FaCloudDownloadAlt size={14} />
            Export Salary Register CSV
          </button>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Staff Finalized</span>
          <span className="text-xl font-black text-slate-800 dark:text-slate-100">{processedPayrolls.length}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Basic Pay Expenses</span>
          <span className="text-xl font-black text-slate-800 dark:text-slate-100">${totalBasic.toFixed(2)}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Allowances Expenses</span>
          <span className="text-xl font-black text-blue-600 dark:text-blue-400">${totalAllowances.toFixed(2)}</span>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm space-y-1">
          <span className="text-[10px] uppercase font-bold text-slate-400 block">Net Payroll Expenses</span>
          <span className="text-xl font-black text-emerald-600 dark:text-emerald-450">${totalNetSalary.toFixed(2)}</span>
        </div>
      </div>

      {/* Reports Grid Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider pl-1">
          Monthly Finalized Run Register
        </h3>
        <DataTable
          columns={columns}
          data={processedPayrolls}
          searchPlaceholder="Search processed items..."
          searchKey=""
        />
      </div>
    </div>
  );
};

export default PayrollReports;
