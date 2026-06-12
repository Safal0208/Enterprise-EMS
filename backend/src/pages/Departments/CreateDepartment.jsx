import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import {
  FaBuilding,
  FaUserTie,
  FaSave,
  FaArrowLeft,
} from "react-icons/fa";

const CreateDepartment = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    department_name: "",
    department_code: "",
    manager_name: "",
    description: "",
    status: "ACTIVE",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const validateForm = () => {
    if (!formData.department_name.trim()) {
      alert("Department Name is required");
      return false;
    }

    if (!formData.department_code.trim()) {
      alert("Department Code is required");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      setLoading(true);

      await api.post(
        "/departments",
        formData
      );

      alert(
        "Department created successfully"
      );

      navigate("/departments");
    } catch (error) {
      console.error(error);

      alert(
        error?.response?.data?.message ||
          "Failed to create department"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">

      {/* Header */}

      <div className="flex justify-between items-center mb-8">

        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Create Department
          </h1>

          <p className="text-slate-500 mt-1">
            Add a new department to the
            organization
          </p>
        </div>

        <button
          onClick={() =>
            navigate("/departments")
          }
          className="flex items-center gap-2 px-4 py-2 border rounded-xl hover:bg-slate-100"
        >
          <FaArrowLeft />
          Back
        </button>

      </div>

      {/* Form */}

      <div className="bg-white rounded-2xl shadow-sm border p-8">

        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          {/* Department Name */}

          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Department Name
            </label>

            <div className="relative">
              <FaBuilding className="absolute left-4 top-4 text-gray-400" />

              <input
                type="text"
                name="department_name"
                value={
                  formData.department_name
                }
                onChange={handleChange}
                placeholder="Information Technology"
                className="w-full pl-12 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Department Code */}

          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Department Code
            </label>

            <input
              type="text"
              name="department_code"
              value={
                formData.department_code
              }
              onChange={handleChange}
              placeholder="IT001"
              className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Manager */}

          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Manager Name
            </label>

            <div className="relative">
              <FaUserTie className="absolute left-4 top-4 text-gray-400" />

              <input
                type="text"
                name="manager_name"
                value={
                  formData.manager_name
                }
                onChange={handleChange}
                placeholder="John Smith"
                className="w-full pl-12 pr-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Description */}

          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Description
            </label>

            <textarea
              rows="4"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Department description..."
              className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status */}

          <div>
            <label className="block mb-2 font-medium text-slate-700">
              Status
            </label>

            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-3 border rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ACTIVE">
                Active
              </option>

              <option value="INACTIVE">
                Inactive
              </option>
            </select>
          </div>

          {/* Buttons */}

          <div className="flex gap-4 pt-4">

            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-xl transition disabled:opacity-50"
            >
              <FaSave />

              {loading
                ? "Creating..."
                : "Create Department"}
            </button>

            <button
              type="button"
              onClick={() =>
                navigate("/departments")
              }
              className="px-6 py-3 border rounded-xl hover:bg-slate-100"
            >
              Cancel
            </button>

          </div>

        </form>

      </div>

    </div>
  );
};

export default CreateDepartment;