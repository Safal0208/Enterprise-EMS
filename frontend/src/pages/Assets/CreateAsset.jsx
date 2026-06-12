import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import FormSelect from "../../components/forms/FormSelect";
import { createAsset } from "../../redux/slices/assetSlice";

const CreateAsset = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    type: "",
    serial_number: "",
    value: "",
    purchase_date: "",
    status: "Available",
  });

  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    if (errors[e.target.name]) {
      setErrors({ ...errors, [e.target.name]: "" });
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!formData.name) newErrors.name = "Asset Name is required";
    if (!formData.type) newErrors.type = "Asset Type is required";
    if (!formData.serial_number) newErrors.serial_number = "Serial Number is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      createAsset({
        ...formData,
        value: formData.value ? parseFloat(formData.value) : 0,
      })
    ).unwrap()
    .then(() => {
      alert("Hardware asset logged successfully");
      navigate("/assets");
    })
    .catch((err) => {
      alert("Failed to create asset: " + err);
    });
  };

  const typeOptions = ["Laptop", "Monitor", "Mobile", "Keyboard", "Accessories", "Other"];
  const statusOptions = ["Available", "Assigned", "Under Maintenance"];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Create Asset</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Log new organizational hardware or IT infrastructure.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormInput
            label="Asset / Hardware Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="MacBook Pro M3 Max"
            error={errors.name}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormSelect
              label="Asset Type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              options={typeOptions}
              placeholder="Select Type"
              error={errors.type}
              required
            />
            <FormInput
              label="Serial Number"
              name="serial_number"
              value={formData.serial_number}
              onChange={handleChange}
              placeholder="SN-MBP-9876"
              error={errors.serial_number}
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput
              label="Purchase Value (USD)"
              name="value"
              type="number"
              value={formData.value}
              onChange={handleChange}
              placeholder="1999"
            />
            <FormInput
              label="Purchase Date"
              name="purchase_date"
              type="date"
              value={formData.purchase_date}
              onChange={handleChange}
            />
          </div>
          <FormSelect
            label="Initial Status"
            name="status"
            value={formData.status}
            onChange={handleChange}
            options={statusOptions}
            placeholder="Select status"
          />

          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate("/assets")}
              className="px-5 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
            >
              Save Asset
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateAsset;
