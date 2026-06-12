import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  fetchPayrolls,
  generatePayrolls,
  updatePayrollRecord,
  processPayrollForMonth,
} from "../../redux/slices/payrollSlice";
import DataTable from "../../components/tables/DataTable";
import FormInput from "../../components/forms/FormInput";
import { FaTimes, FaCalculator, FaCheckCircle, FaSpinner } from "react-icons/fa";

const PayrollProcessing = () => {
  const dispatch = useDispatch();
  const { payrolls, loading } = useSelector((state) => state.payroll);

  const [selectedMonth, setSelectedMonth] = useState(() => {
    return new Date().toISOString().slice(0, 7); // Default to YYYY-MM (e.g. 2026-06)
  });

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [formData, setFormData] = useState({
    bonus: "",
    incentives: "",
  });

  useEffect(() => {
    dispatch(fetchPayrolls({ month: selectedMonth }));
  }, [dispatch, selectedMonth]);

  const handleGenerate = () => {
    dispatch(generatePayrolls({ month: selectedMonth }))
      .unwrap()
      .then((msg) => {
        alert(msg);
        dispatch(fetchPayrolls({ month: selectedMonth }));
      })
      .catch((err) => alert("Failed to generate drafts: " + err));
  };

  const handleProcess = () => {
    if (
      confirm(
        `Are you sure you want to finalize and lock the payroll run for ${selectedMonth}? This operation is irreversible.`
      )
    ) {
      dispatch(processPayrollForMonth({ month: selectedMonth }))
        .unwrap()
        .then((msg) => {
          alert(msg);
          dispatch(fetchPayrolls({ month: selectedMonth }));
        })
        .catch((err) => alert("Failed to process payroll run: " + err));
    }
  };

  const handleOpenEdit = (record) => {
    setSelectedRecord(record);
    setFormData({
      bonus: String(parseFloat(record.bonus || 0)),
      incentives: String(parseFloat(record.incentives || 0)),
    });
    setEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedRecord(null);
    setEditModalOpen(false);
  };

  const handleSaveAdjustments = (e) => {
    e.preventDefault();
    if (!selectedRecord) return;

    dispatch(
      updatePayrollRecord({
        id: selectedRecord.id,
        bonus: parseFloat(formData.bonus || 0),
        incentives: parseFloat(formData.incentives || 0),
        status: selectedRecord.status,
      })
    )
      .unwrap()
      .then(() => {
        alert("Bonus and incentives adjusted");
        dispatch(fetchPayrolls({ month: selectedMonth }));
        handleCloseModal();
      })
      .catch((err) => alert("Adjustment failed: " + err));
  };

  const hasDrafts = payrolls.some((p) => p.status === "Generated");
  const processedCount = payrolls.filter((p) => p.status === "Processed").length;
  const draftCount = payrolls.filter((p) => p.status === "Generated").length;

  const columns = [
    { key: "employee_code", label: "Emp Code", sortable: true },
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (_, row) => `${row.first_name} ${row.last_name}`,
    },
    { key: "department_name", label: "Department", sortable: true },
    {
      key: "basic_salary",
      label: "Basic",
      render: (val) => `$${parseFloat(val).toFixed(2)}`,
    },
    {
      key: "hra",
      label: "HRA",
      render: (val) => `$${parseFloat(val).toFixed(2)}`,
    },
    {
      key: "allowances",
      label: "Allowances",
      render: (val) => `$${parseFloat(val).toFixed(2)}`,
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
      label: "Net Salary",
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
      render: (_, row) =>
        row.status === "Generated" ? (
          <button
            onClick={() => handleOpenEdit(row)}
            className="px-2.5 py-1.5 text-xs font-semibold bg-blue-50 dark:bg-slate-800 hover:bg-blue-100 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 rounded-lg cursor-pointer"
          >
            Adjust
          </button>
        ) : (
          <span className="text-xs text-slate-400 font-semibold italic">Locked</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Payroll Processing Runs</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Generate monthly salary lists, amend bonuses and incentives, and process payments.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="px-3.5 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/15"
          />
          <button
            onClick={handleGenerate}
            disabled={loading}
            className="px-4 py-2 text-xs font-bold border border-slate-250 dark:border-slate-700 text-slate-650 dark:text-slate-350 hover:bg-slate-50 dark:hover:bg-slate-850 rounded-lg cursor-pointer transition-all disabled:opacity-50"
          >
            {loading ? <FaSpinner className="animate-spin" /> : "Generate Drafts"}
          </button>
          {hasDrafts && (
            <button
              onClick={handleProcess}
              className="px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg cursor-pointer transition-all shadow-sm shadow-emerald-500/20"
            >
              Process and Lock Run
            </button>
          )}
        </div>
      </div>

      {/* Grid Stats */}
      {payrolls.length > 0 && (
        <div className="grid grid-cols-3 gap-4 bg-slate-50 dark:bg-slate-800/10 p-4 border border-slate-200/50 dark:border-slate-800/80 rounded-xl">
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Records</span>
            <span className="text-lg font-bold text-slate-800 dark:text-slate-100">{payrolls.length}</span>
          </div>
          <div className="text-center border-x border-slate-200/60 dark:border-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Pending Drafts</span>
            <span className="text-lg font-bold text-amber-500">{draftCount}</span>
          </div>
          <div className="text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400 block">Processed & Paid</span>
            <span className="text-lg font-bold text-emerald-600 dark:text-emerald-400">{processedCount}</span>
          </div>
        </div>
      )}

      {/* Data Table */}
      <DataTable
        columns={columns}
        data={payrolls}
        searchPlaceholder="Search generated payroll lists..."
        searchKey=""
      />

      {/* Adjustments Modal */}
      {editModalOpen && selectedRecord && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <FaCalculator size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">Adjust Payroll Adjustments</h3>
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold uppercase">
                    {selectedRecord.first_name} {selectedRecord.last_name} ({selectedRecord.month})
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-650 dark:hover:text-slate-200 cursor-pointer"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleSaveAdjustments} className="space-y-5">
              <div className="space-y-4">
                <FormInput
                  label="Performance Bonus ($)"
                  name="bonus"
                  type="number"
                  step="0.01"
                  value={formData.bonus}
                  onChange={(e) => setFormData({ ...formData, bonus: e.target.value })}
                  placeholder="0.00"
                />
                <FormInput
                  label="Incentives & Reimbursements ($)"
                  name="incentives"
                  type="number"
                  step="0.01"
                  value={formData.incentives}
                  onChange={(e) => setFormData({ ...formData, incentives: e.target.value })}
                  placeholder="0.00"
                />
              </div>

              {/* Live Preview */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500 dark:text-slate-450 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span>Regular Base Net (Basic + HRA + Allowances - Deduct):</span>
                  <span className="text-slate-700 dark:text-slate-350">
                    $
                    {(
                      parseFloat(selectedRecord.basic_salary) +
                      parseFloat(selectedRecord.hra) +
                      parseFloat(selectedRecord.allowances) -
                      parseFloat(selectedRecord.deductions)
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-800 dark:text-slate-300">
                  <span>Additional Bonus + Incentives:</span>
                  <span className="text-blue-600 dark:text-blue-400">
                    +${(parseFloat(formData.bonus || 0) + parseFloat(formData.incentives || 0)).toFixed(2)}
                  </span>
                </div>
                <hr className="border-slate-200 dark:border-slate-800/60 my-2" />
                <div className="flex justify-between items-center text-sm text-slate-850 dark:text-slate-100">
                  <span>Calculated Net Pay:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    $
                    {(
                      parseFloat(selectedRecord.basic_salary) +
                      parseFloat(selectedRecord.hra) +
                      parseFloat(selectedRecord.allowances) -
                      parseFloat(selectedRecord.deductions) +
                      parseFloat(formData.bonus || 0) +
                      parseFloat(formData.incentives || 0)
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                >
                  Apply Adjustments
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PayrollProcessing;
