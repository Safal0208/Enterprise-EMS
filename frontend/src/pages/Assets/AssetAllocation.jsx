import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import FormSelect from "../../components/forms/FormSelect";
import DataTable from "../../components/tables/DataTable";
import { fetchAssets, allocateAsset, deallocateAsset } from "../../redux/slices/assetSlice";
import { fetchEmployees } from "../../redux/slices/employeeSlice";
import { FaTrash, FaLaptop } from "react-icons/fa";

const AssetAllocation = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { assets, loading: assetLoading } = useSelector((state) => state.assets);
  const { employees, loading: empLoading } = useSelector((state) => state.employees);

  const [formData, setFormData] = useState({
    asset_id: "",
    employee_id: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchAssets({ limit: 1000 }));
    dispatch(fetchEmployees({ limit: 1000 }));
  }, [dispatch]);

  const handleAllocate = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.asset_id) newErrors.asset_id = "Please select a hardware asset";
    if (!formData.employee_id) newErrors.employee_id = "Please select an employee";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      allocateAsset({
        asset_id: parseInt(formData.asset_id),
        employee_id: parseInt(formData.employee_id),
      })
    ).unwrap()
    .then(() => {
      alert("Hardware asset allocated successfully");
      setFormData({ asset_id: "", employee_id: "" });
      dispatch(fetchAssets({ limit: 1000 }));
      dispatch(fetchEmployees({ limit: 1000 }));
    })
    .catch((err) => {
      alert("Failed to allocate asset: " + err);
    });
  };

  const handleDeallocate = (asset_id) => {
    if (window.confirm("Are you sure you want to deallocate this hardware asset?")) {
      dispatch(deallocateAsset(parseInt(asset_id))).unwrap()
      .then(() => {
        alert("Hardware asset returned / deallocated successfully");
        dispatch(fetchAssets({ limit: 1000 }));
        dispatch(fetchEmployees({ limit: 1000 }));
      })
      .catch((err) => {
        alert("Failed to deallocate asset: " + err);
      });
    }
  };

  // Filter available and assigned assets
  const availableAssets = assets.filter((a) => a.status === "Available");
  const assignedAssets = assets.filter((a) => a.status === "Assigned");

  const assetOptions = availableAssets.map((a) => ({
    value: a.asset_id,
    label: `${a.name} (${a.serial_number})`,
  }));

  const employeeOptions = employees.map((emp) => ({
    value: emp.employee_id,
    label: `${emp.first_name} ${emp.last_name} (${emp.employee_code})`,
  }));

  const columns = [
    {
      key: "name",
      label: "Asset Name",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <FaLaptop className="text-slate-400 dark:text-slate-500 shrink-0" size={14} />
          {val}
        </span>
      ),
    },
    {
      key: "serial_number",
      label: "Serial Number",
      sortable: true,
      render: (val) => <span className="font-mono text-slate-500 dark:text-slate-400">{val}</span>,
    },
    {
      key: "assigned_to",
      label: "Assigned To",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-800 dark:text-slate-200">{val || "Unknown"}</span>,
    },
    {
      key: "actions",
      label: "Deallocate",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleDeallocate(row.asset_id)}
          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
          title="Deallocate Asset"
        >
          <FaTrash size={14} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Asset Allocation</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Assign hardware resources to staff members or process device returns.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Allocation Form */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider pb-3 border-b border-slate-100 dark:border-slate-800">
            Allocate Resource
          </h3>
          <form onSubmit={handleAllocate} className="space-y-4">
            <FormSelect
              label="Select Available Asset"
              name="asset_id"
              value={formData.asset_id}
              onChange={(e) => setFormData({ ...formData, asset_id: e.target.value })}
              options={assetOptions}
              placeholder="Choose hardware..."
              error={errors.asset_id}
              required
            />
            <FormSelect
              label="Select Employee"
              name="employee_id"
              value={formData.employee_id}
              onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
              options={employeeOptions}
              placeholder="Choose organization staff..."
              error={errors.employee_id}
              required
            />
            <button
              type="submit"
              className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold tracking-wide rounded-lg shadow-sm transition duration-200 cursor-pointer mt-2"
            >
              Allocate Asset
            </button>
          </form>
        </div>

        {/* Active Allocations Audit */}
        <div className="lg:col-span-2 space-y-3">
          <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
            Active Allocations Audit
          </h3>
          {assetLoading && assets.length === 0 ? (
            <div className="text-slate-500 py-4 dark:text-slate-400">Loading audit records...</div>
          ) : (
            <DataTable
              columns={columns}
              data={assignedAssets}
              searchPlaceholder="Search active allocations..."
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default AssetAllocation;
