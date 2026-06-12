import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { fetchPayrolls } from "../../redux/slices/payrollSlice";
import DataTable from "../../components/tables/DataTable";
import FormSelect from "../../components/forms/FormSelect";
import { FaUserCircle, FaCreditCard, FaPrint } from "react-icons/fa";
import api from "../../services/api";

const EmployeePayroll = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { employees } = useSelector((state) => state.employees);
  const { payrolls, loading } = useSelector((state) => state.payroll);

  const isPayrollAdmin = ["Admin", "HR Manager", "Payroll Manager"].includes(user?.role);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [currentEmployeeProfile, setCurrentEmployeeProfile] = useState(null);

  // Initialize
  useEffect(() => {
    if (isPayrollAdmin) {
      dispatch(fetchEmployees({ limit: 1000 }));
    } else {
      // Find matching employee profile for current user
      api.get("/employees")
        .then(res => {
          const matching = res.data.find(e => e.email === user.email);
          if (matching) {
            setSelectedEmployeeId(matching.employee_id);
            setCurrentEmployeeProfile(matching);
          }
        })
        .catch(err => console.error(err));
    }
  }, [dispatch, isPayrollAdmin, user]);

  useEffect(() => {
    if (selectedEmployeeId) {
      dispatch(fetchPayrolls());
      if (isPayrollAdmin && employees.length > 0) {
        const profile = employees.find(e => String(e.employee_id) === String(selectedEmployeeId));
        setCurrentEmployeeProfile(profile);
      }
    }
  }, [selectedEmployeeId, dispatch, isPayrollAdmin, employees]);

  // Filter payroll records for selected employee
  const filteredPayrolls = payrolls.filter(
    (p) => String(p.employee_id) === String(selectedEmployeeId)
  );

  const employeeOptions = employees.map((emp) => ({
    value: emp.employee_id,
    label: `${emp.first_name} ${emp.last_name} (${emp.employee_code})`,
  }));

  const columns = [
    { key: "month", label: "Month", sortable: true },
    {
      key: "basic_salary",
      label: "Basic Pay",
      render: (val) => `$${parseFloat(val).toFixed(2)}`,
    },
    {
      key: "allowances",
      label: "Allowances",
      render: (val, row) => `$${(parseFloat(row.hra) + parseFloat(row.allowances)).toFixed(2)}`,
    },
    {
      key: "bonus",
      label: "Bonus",
      render: (val) => (parseFloat(val) > 0 ? `$${parseFloat(val).toFixed(2)}` : "-"),
    },
    {
      key: "incentives",
      label: "Incentives",
      render: (val) => (parseFloat(val) > 0 ? `$${parseFloat(val).toFixed(2)}` : "-"),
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
    { key: "status", label: "Status" },
    {
      key: "actions",
      label: "Action",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => navigate(`/payroll/payslips?empId=${row.employee_id}&month=${row.month}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 rounded-lg cursor-pointer"
        >
          <FaPrint size={10} />
          View Slip
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Employee Payroll File</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Access individualized compensation files, monthly slips, and tax statements.
        </p>
      </div>

      {/* Selector Card (Managers only) */}
      {isPayrollAdmin && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 shadow-sm max-w-md">
          <FormSelect
            label="Select Employee Record"
            name="selected_employee"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
            options={employeeOptions}
            placeholder="Select employee profile..."
          />
        </div>
      )}

      {selectedEmployeeId && currentEmployeeProfile ? (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-blue-50 dark:bg-blue-950/20 text-blue-600 dark:text-blue-450 flex items-center justify-center">
                <FaUserCircle size={28} />
              </div>
              <div>
                <h2 className="text-base font-bold text-slate-850 dark:text-slate-100">
                  {currentEmployeeProfile.first_name} {currentEmployeeProfile.last_name}
                </h2>
                <p className="text-xs font-bold text-slate-400">
                  {currentEmployeeProfile.designation} &bull; {currentEmployeeProfile.employee_code}
                </p>
              </div>
            </div>

            <div className="flex gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">Joining Date</span>
                <span className="text-xs font-bold text-slate-850 dark:text-slate-250">
                  {currentEmployeeProfile.joining_date
                    ? new Date(currentEmployeeProfile.joining_date).toLocaleDateString()
                    : "Not specified"}
                </span>
              </div>
              <div className="p-3 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-slate-100 dark:border-slate-800">
                <span className="text-[9px] uppercase font-bold text-slate-400 block">General Status</span>
                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-450 uppercase">
                  {currentEmployeeProfile.status}
                </span>
              </div>
            </div>
          </div>

          {/* Payroll History Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200 uppercase tracking-wider pl-1">
              Payroll Run Slips History
            </h3>
            <DataTable
              columns={columns}
              data={filteredPayrolls}
              searchPlaceholder="Filter monthly run records..."
              searchKey="month"
            />
          </div>
        </div>
      ) : (
        <div className="bg-slate-50 dark:bg-slate-800/20 border border-slate-200/50 dark:border-slate-800/80 rounded-xl p-8 text-center text-slate-400 dark:text-slate-500 font-semibold text-sm">
          Please select an employee profile to view their payroll record history file.
        </div>
      )}
    </div>
  );
};

export default EmployeePayroll;
