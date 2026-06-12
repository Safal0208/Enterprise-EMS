import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";

const EditEmployee = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [formData, setFormData] = useState({});

  useEffect(() => {
    fetchEmployee();
    fetchDepartments();
  }, []);

  const fetchEmployee = async () => {
    const res = await api.get(`/employees/${id}`);
    setFormData(res.data);
  };

  const fetchDepartments = async () => {
    const res = await api.get("/departments");
    setDepartments(res.data);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const updateEmployee = async (e) => {
    e.preventDefault();

    await api.put(`/employees/${id}`, formData);

    alert("Employee Updated");
    navigate("/employees");
  };

  return (
    <div className="p-6">
      <div className="bg-white p-8 rounded-2xl shadow">
        <h1 className="text-3xl font-bold mb-6">
          Edit Employee
        </h1>

        <form
          onSubmit={updateEmployee}
          className="grid grid-cols-2 gap-5"
        >
          <input
            name="first_name"
            value={formData.first_name || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="last_name"
            value={formData.last_name || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="email"
            value={formData.email || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="phone"
            value={formData.phone || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="designation"
            value={formData.designation || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="salary"
            value={formData.salary || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <select
            name="department_id"
            value={formData.department_id || ""}
            onChange={handleChange}
            className="border p-3 rounded-xl"
          >
            {departments.map((dept) => (
              <option
                key={dept.department_id}
                value={dept.department_id}
              >
                {dept.department_name}
              </option>
            ))}
          </select>

          <button className="bg-blue-600 text-white p-3 rounded-xl">
            Update Employee
          </button>
        </form>
      </div>
    </div>
  );
};

export default EditEmployee;