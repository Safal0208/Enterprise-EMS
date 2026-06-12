import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useSearchParams, useNavigate } from "react-router-dom";
import { fetchPayslip, clearPayslip } from "../../redux/slices/payrollSlice";
import { fetchOrgSettings } from "../../redux/slices/settingsSlice";
import { FaPrint, FaArrowLeft, FaBuilding, FaSpinner } from "react-icons/fa";

const Payslips = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  const empId = searchParams.get("empId");
  const month = searchParams.get("month");

  const { payslip, loading, error } = useSelector((state) => state.payroll);
  const { orgSettings } = useSelector((state) => state.settings);

  useEffect(() => {
    dispatch(fetchOrgSettings());
    if (empId && month) {
      dispatch(fetchPayslip({ empId, month }));
    }
    return () => {
      dispatch(clearPayslip());
    };
  }, [dispatch, empId, month]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <FaSpinner className="animate-spin text-blue-600" size={24} />
      </div>
    );
  }

  if (error || !payslip) {
    return (
      <div className="max-w-md mx-auto text-center space-y-4 py-12">
        <p className="text-sm font-semibold text-red-600">{error || "No payslip parameters specified."}</p>
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
        >
          Go Back
        </button>
      </div>
    );
  }

  const basic = parseFloat(payslip.basic_salary || 0);
  const hra = parseFloat(payslip.hra || 0);
  const allowances = parseFloat(payslip.allowances || 0);
  const bonus = parseFloat(payslip.bonus || 0);
  const incentives = parseFloat(payslip.incentives || 0);
  const deductions = parseFloat(payslip.deductions || 0);
  const netPay = parseFloat(payslip.net_salary || 0);
  const grossPay = basic + hra + allowances + bonus + incentives;

  return (
    <div className="space-y-6 max-w-4xl mx-auto print:p-0">
      {/* Action Bar (hidden when printing) */}
      <div className="flex justify-between items-center print:hidden">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-3 py-2 text-xs font-bold border border-slate-205 dark:border-slate-700 text-slate-650 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer transition-colors"
        >
          <FaArrowLeft size={10} />
          Back
        </button>
        <button
          onClick={handlePrint}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
        >
          <FaPrint size={12} />
          Print / Save PDF
        </button>
      </div>

      {/* Invoice-Style Payslip Document */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-8 sm:p-12 print:border-0 print:shadow-none print:p-0 print:text-black print:bg-white text-slate-800 dark:text-slate-200 transition-colors">
        
        {/* Document Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-slate-100 dark:border-slate-800 pb-8 print:border-slate-200">
          <div className="flex items-center gap-3">
            {orgSettings?.org_logo ? (
              <img src={orgSettings.org_logo} alt="Org Logo" className="w-12 h-12 object-contain" />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-lg">
                E
              </div>
            )}
            <div>
              <h2 className="text-lg font-bold text-slate-850 dark:text-white print:text-black">
                {orgSettings?.org_name || "Enterprise EAMS"}
              </h2>
              <p className="text-[10px] text-slate-450 dark:text-slate-550 uppercase tracking-widest font-semibold print:text-slate-600">
                Staff Salary Payslip Statement
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <h1 className="text-2xl font-black text-slate-400 dark:text-slate-600 print:text-slate-400 tracking-wider">
              PAYSLIP
            </h1>
            <p className="text-xs font-bold text-slate-850 dark:text-slate-300 mt-1 print:text-black">
              Month Period: <span className="font-extrabold text-blue-600 print:text-black">{payslip.month}</span>
            </p>
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 py-8 border-b border-slate-100 dark:border-slate-800 print:border-slate-200 text-xs">
          {/* Employee profile details */}
          <div className="space-y-2.5">
            <h3 className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider">
              Employee Information
            </h3>
            <div className="space-y-1 text-slate-700 dark:text-slate-350 print:text-black font-semibold">
              <p>Name: <span className="text-slate-900 dark:text-white print:text-black font-extrabold">{payslip.first_name} {payslip.last_name}</span></p>
              <p>ID Code: <span>{payslip.employee_code}</span></p>
              <p>Designation: <span>{payslip.designation || "Staff Member"}</span></p>
              <p>Department: <span>{payslip.department_name || "Unassigned"}</span></p>
              <p>Email: <span>{payslip.email}</span></p>
            </div>
          </div>

          {/* Statement details */}
          <div className="space-y-2.5 sm:text-right">
            <h3 className="text-[10px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider sm:text-right">
              Statement Information
            </h3>
            <div className="space-y-1 text-slate-700 dark:text-slate-350 print:text-black font-semibold">
              <p>Status: <span className="text-emerald-600 dark:text-emerald-450 uppercase font-extrabold">{payslip.status}</span></p>
              <p>Payment Date: <span>{payslip.processed_at ? new Date(payslip.processed_at).toLocaleDateString() : "Pending run execution"}</span></p>
              <p>Currency: <span>{orgSettings?.currency || "USD"}</span></p>
            </div>
          </div>
        </div>

        {/* Calculations grids */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 py-8 text-xs font-semibold">
          {/* Earnings */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-500 tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5 print:border-slate-200">
              Earnings Components
            </h3>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 print:text-black">
                <span>Basic Salary</span>
                <span>${basic.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 print:text-black">
                <span>HRA (House Rent Allow.)</span>
                <span>${hra.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 print:text-black">
                <span>Special Allowances</span>
                <span>${allowances.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 print:text-black">
                <span>Performance Bonus</span>
                <span>{bonus > 0 ? `$${bonus.toFixed(2)}` : "-"}</span>
              </div>
              <div className="flex justify-between items-center text-slate-600 dark:text-slate-400 print:text-black">
                <span>Incentives</span>
                <span>{incentives > 0 ? `$${incentives.toFixed(2)}` : "-"}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="space-y-3.5">
            <h3 className="text-[10px] uppercase font-bold text-slate-450 dark:text-slate-500 tracking-wider border-b border-slate-100 dark:border-slate-800 pb-1.5 print:border-slate-200">
              Deductions Components
            </h3>
            <div className="space-y-2.5">
              <div className="flex justify-between items-center text-slate-650 dark:text-slate-400 print:text-black">
                <span>Standard Deductions / Taxes</span>
                <span className="text-red-600">-${deductions.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Totals Summary */}
        <div className="bg-slate-50 dark:bg-slate-800/20 rounded-xl p-5 border border-slate-100 dark:border-slate-800 mt-6 print:border-slate-200 print:bg-slate-100/50">
          <div className="grid grid-cols-3 gap-4 text-center font-bold">
            <div>
              <span className="text-[9px] uppercase text-slate-400 dark:text-slate-500 block mb-1">Gross Earnings</span>
              <span className="text-sm text-slate-850 dark:text-slate-200 print:text-black">${grossPay.toFixed(2)}</span>
            </div>
            <div className="border-x border-slate-200 dark:border-slate-800 print:border-slate-300">
              <span className="text-[9px] uppercase text-slate-400 dark:text-slate-500 block mb-1">Deductions</span>
              <span className="text-sm text-red-600">-${deductions.toFixed(2)}</span>
            </div>
            <div>
              <span className="text-[9px] uppercase text-slate-400 dark:text-slate-500 block mb-1">Net Compensation</span>
              <span className="text-base text-emerald-600 dark:text-emerald-450 print:text-black font-black">${netPay.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Signatures */}
        <div className="flex justify-between items-center pt-24 text-[10px] uppercase font-bold text-slate-400 tracking-widest print:text-black">
          <div className="text-center border-t border-slate-200 dark:border-slate-800 w-40 pt-2 print:border-slate-300">
            Employer Signature
          </div>
          <div className="text-center border-t border-slate-200 dark:border-slate-800 w-40 pt-2 print:border-slate-300">
            Employee Signature
          </div>
        </div>
      </div>
    </div>
  );
};

export default Payslips;
