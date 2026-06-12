import React, { useEffect, useState } from "react";
import api from "../../services/api";

const AssetAllocation = () => {
  const [employees, setEmployees] = useState([]);
  const [assets, setAssets] = useState([]);

  const [formData, setFormData] = useState({
    employee_id: "",
    asset_id: "",
    allocation_date: "",
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const emp = await api.get("/employees");
    const ast = await api.get("/assets");

    setEmployees(emp.data);
    setAssets(ast.data);
  };

  const submit = async (e) => {
    e.preventDefault();

    await api.post(
      "/assets/allocate",
      formData
    );

    alert("Asset Allocated");
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow">

      <h1 className="text-2xl font-bold mb-6">
        Asset Allocation
      </h1>

      <form
        onSubmit={submit}
        className="space-y-4"
      >
        <select
          onChange={(e) =>
            setFormData({
              ...formData,
              employee_id: e.target.value,
            })
          }
          className="w-full border p-3 rounded"
        >
          <option>Select Employee</option>

          {employees.map((emp) => (
            <option
              key={emp.employee_id}
              value={emp.employee_id}
            >
              {emp.first_name}
            </option>
          ))}
        </select>

        <select
          onChange={(e) =>
            setFormData({
              ...formData,
              asset_id: e.target.value,
            })
          }
          className="w-full border p-3 rounded"
        >
          <option>Select Asset</option>

          {assets.map((asset) => (
            <option
              key={asset.asset_id}
              value={asset.asset_id}
            >
              {asset.asset_name}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="w-full border p-3 rounded"
          onChange={(e) =>
            setFormData({
              ...formData,
              allocation_date:
                e.target.value,
            })
          }
        />

        <button className="bg-blue-600 text-white px-6 py-3 rounded">
          Allocate Asset
        </button>
      </form>
    </div>
  );
};

export default AssetAllocation;