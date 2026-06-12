import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import {
  fetchSalaryStructures,
  saveSalaryStructure,
  deleteSalaryStructure,
} from "../../redux/slices/payrollSlice";
import DataTable from "../../components/tables/DataTable";
import FormInput from "../../components/forms/FormInput";
import { FaTimes, FaCoins } from "react-icons/fa";

const SalaryStructure = () => {
  const dispatch = useDispatch();
  const { employees } = useSelector((state) => state.employees);
  const { salaryStructures, loading } = useSelector((state) => state.payroll);

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [formData, setFormData] = useState({
    basic_salary: "",
    hra: "",
    allowances: "",
    deductions: "",
  });

  useEffect(() => {
    dispatch(fetchEmployees({ limit: 1000 }));
    dispatch(fetchSalaryStructures());
  }, [dispatch]);

  // Combined data structure linking employees and salary structure details
  const tableData = employees.map((emp) => {
    const struct = salaryStructures.find(
      (s) => String(s.employee_id) === String(emp.employee_id)
    );
    return {
      id: emp.employee_id,
      employee_id: emp.employee_id,
      employee_code: emp.employee_code,
      first_name: emp.first_name,
      last_name: emp.last_name,
      designation: emp.designation,
      basic_salary: struct ? parseFloat(struct.basic_salary) : null,
      hra: struct ? parseFloat(struct.hra) : null,
      allowances: struct ? parseFloat(struct.allowances) : null,
      deductions: struct ? parseFloat(struct.deductions) : null,
      has_structure: !!struct,
    };
  });

  const handleOpenConfigure = (row) => {
    setSelectedEmp(row);
    setFormData({
      basic_salary: row.basic_salary !== null ? String(row.basic_salary) : "",
      hra: row.hra !== null ? String(row.hra) : "",
      allowances: row.allowances !== null ? String(row.allowances) : "",
      deductions: row.deductions !== null ? String(row.deductions) : "",
    });
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setSelectedEmp(null);
    setModalOpen(false);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!selectedEmp) return;

    dispatch(
      saveSalaryStructure({
        employee_id: selectedEmp.employee_id,
        basic_salary: parseFloat(formData.basic_salary || 0),
        hra: parseFloat(formData.hra || 0),
        allowances: parseFloat(formData.allowances || 0),
        deductions: parseFloat(formData.deductions || 0),
      })
    )
      .unwrap()
      .then(() => {
        alert("Salary structure configured successfully");
        dispatch(fetchSalaryStructures());
        handleCloseModal();
      })
      .catch((err) => alert("Failed to save structure: " + err));
  };

  const handleDelete = () => {
    if (!selectedEmp || !selectedEmp.has_structure) return;
    if (confirm("Are you sure you want to delete this employee's salary structure config?")) {
      dispatch(deleteSalaryStructure(selectedEmp.employee_id))
        .unwrap()
        .then(() => {
          alert("Salary structure configuration deleted");
          dispatch(fetchSalaryStructures());
          handleCloseModal();
        })
        .catch((err) => alert("Failed to delete structure: " + err));
    }
  };

  const columns = [
    { key: "employee_code", label: "Emp Code", sortable: true },
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (_, row) => `${row.first_name} ${row.last_name}`,
    },
    { key: "designation", label: "Designation", sortable: true },
    {
      key: "basic_salary",
      label: "Basic Salary",
      sortable: true,
      render: (val) =>
        val !== null ? (
          <span className="font-bold text-slate-800 dark:text-slate-100">${val.toFixed(2)}</span>
        ) : (
          <span className="text-slate-400 font-normal">Not Set</span>
        ),
    },
    {
      key: "hra",
      label: "HRA",
      sortable: true,
      render: (val) => (val !== null ? `$${val.toFixed(2)}` : "-"),
    },
    {
      key: "allowances",
      label: "Allowances",
      sortable: true,
      render: (val) => (val !== null ? `$${val.toFixed(2)}` : "-"),
    },
    {
      key: "deductions",
      label: "Deductions",
      sortable: true,
      render: (val) => (val !== null ? `$${val.toFixed(2)}` : "-"),
    },
    {
      key: "actions",
      label: "Action",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleOpenConfigure(row)}
          className={`px-3 py-1.5 text-xs font-bold rounded-lg cursor-pointer transition-colors ${
            row.has_structure
              ? "bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350"
              : "bg-blue-600 hover:bg-blue-700 text-white"
          }`}
        >
          {row.has_structure ? "Edit" : "Configure"}
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Salary Structures</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Define core salary components, tax reliefs, and standard deductions on an individual employee basis.
        </p>
      </div>

      {/* Table grid */}
      <DataTable
        columns={columns}
        data={tableData}
        searchPlaceholder="Filter employees by code or name..."
        searchKey=""
      />

      {/* Configuration Modal */}
      {modalOpen && selectedEmp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-950/30 flex items-center justify-center text-blue-600 dark:text-blue-400">
                  <FaCoins size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-850 dark:text-slate-200">
                    {selectedEmp.has_structure ? "Edit Salary Structure" : "Configure Salary Structure"}
                  </h3>
                  <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold uppercase">
                    {selectedEmp.first_name} {selectedEmp.last_name} ({selectedEmp.employee_code})
                  </p>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
              >
                <FaTimes size={16} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormInput
                  label="Basic Salary ($)"
                  name="basic_salary"
                  type="number"
                  step="0.01"
                  value={formData.basic_salary}
                  onChange={(e) => setFormData({ ...formData, basic_salary: e.target.value })}
                  placeholder="3500.00"
                  required
                />
                <FormInput
                  label="HRA (House Rent Allow.) ($)"
                  name="hra"
                  type="number"
                  step="0.01"
                  value={formData.hra}
                  onChange={(e) => setFormData({ ...formData, hra: e.target.value })}
                  placeholder="1200.00"
                />
                <FormInput
                  label="Special Allowances ($)"
                  name="allowances"
                  type="number"
                  step="0.01"
                  value={formData.allowances}
                  onChange={(e) => setFormData({ ...formData, allowances: e.target.value })}
                  placeholder="500.00"
                />
                <FormInput
                  label="Total Deductions ($)"
                  name="deductions"
                  type="number"
                  step="0.01"
                  value={formData.deductions}
                  onChange={(e) => setFormData({ ...formData, deductions: e.target.value })}
                  placeholder="250.00"
                />
              </div>

              {/* Total Calculation Preview */}
              <div className="p-4 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-800">
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span>Gross Estimation:</span>
                  <span className="text-slate-850 dark:text-slate-200">
                    $
                    {(
                      parseFloat(formData.basic_salary || 0) +
                      parseFloat(formData.hra || 0) +
                      parseFloat(formData.allowances || 0)
                    ).toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between items-center text-xs font-bold text-slate-500 dark:text-slate-400 mt-1.5">
                  <span>Deductions:</span>
                  <span className="text-red-500">
                    -${parseFloat(formData.deductions || 0).toFixed(2)}
                  </span>
                </div>
                <hr className="border-slate-200/50 dark:border-slate-800 my-2" />
                <div className="flex justify-between items-center text-sm font-bold text-slate-850 dark:text-slate-100">
                  <span>Estimated Net Pay:</span>
                  <span className="text-emerald-600 dark:text-emerald-400">
                    $
                    {(
                      parseFloat(formData.basic_salary || 0) +
                      parseFloat(formData.hra || 0) +
                      parseFloat(formData.allowances || 0) -
                      parseFloat(formData.deductions || 0)
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800">
                <div>
                  {selectedEmp.has_structure && (
                    <button
                      type="button"
                      onClick={handleDelete}
                      className="px-4 py-2.5 text-xs font-bold bg-red-50 hover:bg-red-100 dark:bg-red-950/20 text-red-600 dark:text-red-400 rounded-lg cursor-pointer transition-colors"
                    >
                      Delete Config
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleCloseModal}
                    className="px-4 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-450 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-850 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    Save Configuration
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalaryStructure;
