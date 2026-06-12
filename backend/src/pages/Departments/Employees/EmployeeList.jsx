import React, { useEffect, useState } from "react";
import api from "../../services/api";

const EmployeeList = () => {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    const res = await api.get("/employees");
    setEmployees(res.data);
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow border overflow-hidden">
        <div className="p-6 border-b">
          <h2 className="text-2xl font-bold">
            Employees
          </h2>
        </div>

        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4">Code</th>
              <th className="p-4">Name</th>
              <th className="p-4">Email</th>
              <th className="p-4">Department</th>
              <th className="p-4">Designation</th>
            </tr>
          </thead>

          <tbody>
            {employees.map((emp) => (
              <tr
                key={emp.employee_id}
                className="border-b"
              >
                <td className="p-4">
                  {emp.employee_code}
                </td>

                <td className="p-4">
                  {emp.first_name} {emp.last_name}
                </td>

                <td className="p-4">
                  {emp.email}
                </td>

                <td className="p-4">
                  {emp.department_name}
                </td>

                <td className="p-4">
                  {emp.designation}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default EmployeeList;