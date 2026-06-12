import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import FormInput from "../../components/forms/FormInput";
import FormSelect from "../../components/forms/FormSelect";
import { fetchEmployeeById, updateEmployee, clearCurrentEmployee } from "../../redux/slices/employeeSlice";
import { fetchDepartments } from "../../redux/slices/departmentSlice";

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { currentEmployee, loading, error } = useSelector((state) => state.employees);
  const { departments } = useSelector((state) => state.departments);

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    designation: "",
    department_id: "",
    salary: "",
    joining_date: "",
    status: "Active",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    dispatch(fetchDepartments());
    dispatch(fetchEmployeeById(id));
    return () => {
      dispatch(clearCurrentEmployee());
    };
  }, [id, dispatch]);

  useEffect(() => {
    if (currentEmployee) {
      // Format joining date to YYYY-MM-DD for date input field
      let formattedDate = "";
      if (currentEmployee.joining_date) {
        formattedDate = new Date(currentEmployee.joining_date).toISOString().split("T")[0];
      }
      setFormData({
        first_name: currentEmployee.first_name || "",
        last_name: currentEmployee.last_name || "",
        email: currentEmployee.email || "",
        phone: currentEmployee.phone || "",
        designation: currentEmployee.designation || "",
        department_id: currentEmployee.department_id || "",
        salary: currentEmployee.salary || "",
        joining_date: formattedDate,
        status: currentEmployee.status || "Active",
      });
    }
  }, [currentEmployee]);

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
    if (!formData.first_name) newErrors.first_name = "First name is required";
    if (!formData.last_name) newErrors.last_name = "Last name is required";
    if (!formData.email) newErrors.email = "Email is required";
    if (!formData.department_id) newErrors.department_id = "Department is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    dispatch(
      updateEmployee({
        id: parseInt(id),
        employeeData: {
          ...formData,
          department_id: parseInt(formData.department_id),
          salary: formData.salary ? parseFloat(formData.salary) : 0,
        },
      })
    ).unwrap()
    .then(() => {
      alert("Employee profile updated successfully");
      navigate("/employees");
    })
    .catch((err) => {
      alert("Failed to update employee: " + err);
    });
  };

  const departmentOptions = departments.map((d) => ({
    value: d.department_id,
    label: d.department_name || d.name,
  }));

  const statusOptions = ["Active", "Inactive"];

  if (loading && !currentEmployee) {
    return <div className="text-center py-10 dark:text-slate-400">Loading employee details...</div>;
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Edit Employee</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 font-medium">Modify profile fields or department assignment.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <FormInput
              label="First Name"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              placeholder="Sarah"
              error={errors.first_name}
              required
            />
            <FormInput
              label="Last Name"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              placeholder="Connor"
              error={errors.last_name}
              required
            />
            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="sarah.connor@enterprise.com"
              error={errors.email}
              required
            />
            <FormInput
              label="Phone Number"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+1 555-0199"
            />
            <FormInput
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={handleChange}
              placeholder="Principal Engineer"
            />
            <FormSelect
              label="Department"
              name="department_id"
              value={formData.department_id}
              onChange={handleChange}
              options={departmentOptions}
              placeholder="Select Organization Department"
              error={errors.department_id}
              required
            />
            <FormInput
              label="Salary (USD)"
              name="salary"
              type="number"
              value={formData.salary}
              onChange={handleChange}
              placeholder="85000"
            />
            <FormInput
              label="Joining Date"
              name="joining_date"
              type="date"
              value={formData.joining_date}
              onChange={handleChange}
            />
            <FormSelect
              label="Employment Status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              options={statusOptions}
              placeholder="Select Status"
            />
          </div>

          <div className="flex items-center justify-end gap-3.5 pt-4 border-t border-slate-100 dark:border-slate-800">
            <button
              type="button"
              onClick={() => navigate("/employees")}
              className="px-5 py-2.5 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer"
            >
              Update Employee Profile
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployee;