import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";

const CreateEmployee = () => {
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);

  const [formData, setFormData] = useState({
    employee_code: "",
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    gender: "Male",
    joining_date: "",
    designation: "",
    salary: "",
    department_id: "",
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const res = await api.get("/departments");
      setDepartments(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await api.post("/employees", formData);

      alert("Employee Created Successfully");

      navigate("/employees");
    } catch (err) {
      console.log(err);
      alert("Failed to create employee");
    }
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow border p-8">

        <h1 className="text-3xl font-bold mb-8">
          Create Employee
        </h1>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          <input
            type="text"
            name="employee_code"
            placeholder="Employee Code"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="text"
            name="first_name"
            placeholder="First Name"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="text"
            name="last_name"
            placeholder="Last Name"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="email"
            name="email"
            placeholder="Email"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="text"
            name="phone"
            placeholder="Phone"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <select
            name="gender"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          >
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </select>

          <input
            type="date"
            name="joining_date"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="text"
            name="designation"
            placeholder="Designation"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <input
            type="number"
            name="salary"
            placeholder="Salary"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          />

          <select
            name="department_id"
            className="border p-3 rounded-xl"
            onChange={handleChange}
          >
            <option value="">
              Select Department
            </option>

            {departments.map((dept) => (
              <option
                key={dept.department_id}
                value={dept.department_id}
              >
                {dept.department_name}
              </option>
            ))}
          </select>

          <button
            className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl"
          >
            Create Employee
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEmployee;