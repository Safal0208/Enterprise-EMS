import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import FormSelect from "../../components/forms/FormSelect";
import FormTextarea from "../../components/forms/FormTextarea";
import { applyLeave } from "../../redux/slices/leaveSlice";
import { fetchEmployees } from "../../redux/slices/employeeSlice";

const ApplyLeave = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user } = useSelector((state) => state.auth);
  const { employees } = useSelector((state) => state.employees);

  const [formData, setFormData] = useState({
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchEmployees({ limit: 1000 }));
  }, [dispatch]);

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
    if (!formData.leave_type) newErrors.leave_type = "Please select a leave category";
    if (!formData.start_date) newErrors.start_date = "Start date is required";
    if (!formData.end_date) newErrors.end_date = "End date is required";
    if (!formData.reason) newErrors.reason = "Please supply a reason for your leave";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    // Calculate days duration
    const start = new Date(formData.start_date);
    const end = new Date(formData.end_date);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    // Resolve matching employee record by email
    const matchingEmp = employees.find(emp => emp.email === user?.email);
    const resolvedEmployeeId = matchingEmp ? parseInt(matchingEmp.employee_id) : 1; // default fallback

    dispatch(
      applyLeave({
        ...formData,
        employee_id: resolvedEmployeeId,
        days: diffDays,
      })
    ).unwrap()
    .then(() => {
      alert("Leave request submitted successfully");
      navigate("/leave/history");
    })
    .catch((err) => {
      alert("Failed to submit leave request: " + err);
    });
  };

  const leaveCategories = ["Annual Leave", "Sick Leave", "Casual Leave", "Maternity/Paternity Leave", "Unpaid Leave"];

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Apply for Leave</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Request paid or unpaid time off from your department supervisor.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-5">
          <FormSelect
            label="Leave Category"
            name="leave_type"
            value={formData.leave_type}
            onChange={handleChange}
            options={leaveCategories}
            placeholder="Select leave type"
            error={errors.leave_type}
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput
              label="Start Date"
              name="start_date"
              type="date"
              value={formData.start_date}
              onChange={handleChange}
              error={errors.start_date}
              required
            />
            <FormInput
              label="End Date"
              name="end_date"
              type="date"
              value={formData.end_date}
              onChange={handleChange}
              error={errors.end_date}
              required
            />
          </div>

          <FormTextarea
            label="Reason / Comments"
            name="reason"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Outline your reason for time off request..."
            error={errors.reason}
            rows={3}
            required
          />

          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate("/leave/history")}
              className="px-5 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;