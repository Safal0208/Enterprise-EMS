import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import FormTextarea from "../../components/forms/FormTextarea";
import { createDepartment } from "../../redux/slices/departmentSlice";

const CreateDepartment = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    head: "",
    location: "",
    description: "",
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
    if (!formData.name) newErrors.name = "Department Name is required";
    if (!formData.code) newErrors.code = "Department Code is required";
    if (!formData.head) newErrors.head = "Department Head is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      createDepartment({
        department_name: formData.name,
        code: formData.code,
        head: formData.head,
        location: formData.location,
        description: formData.description,
      })
    ).unwrap()
    .then(() => {
      alert("Department created successfully");
      navigate("/departments");
    })
    .catch((err) => {
      alert("Failed to create department: " + err);
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Create Department</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Configure a new department section inside EAMS.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormInput
            label="Department Name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Engineering, Sales, etc."
            error={errors.name}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput
              label="Department Code"
              name="code"
              value={formData.code}
              onChange={handleChange}
              placeholder="ENG, MKT, etc."
              error={errors.code}
              required
            />
            <FormInput
              label="Department Head (Manager)"
              name="head"
              value={formData.head}
              onChange={handleChange}
              placeholder="Sarah Connor"
              error={errors.head}
              required
            />
          </div>
          <FormInput
            label="Location / Floor"
            name="location"
            value={formData.location}
            onChange={handleChange}
            placeholder="Building A, Floor 3"
          />
          <FormTextarea
            label="Description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Brief scope of responsibilities..."
            rows={3}
          />

          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate("/departments")}
              className="px-5 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
            >
              Save Department
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateDepartment;