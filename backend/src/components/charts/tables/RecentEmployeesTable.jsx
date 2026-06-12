import React from "react";

const employees = [
  {
    id: "EMP001",
    name: "John Doe",
    department: "IT",
    designation: "Software Engineer",
    status: "Active",
  },
  {
    id: "EMP002",
    name: "Sarah Smith",
    department: "HR",
    designation: "HR Manager",
    status: "Active",
  },
  {
    id: "EMP003",
    name: "David Wilson",
    department: "Finance",
    designation: "Accountant",
    status: "Active",
  },
];

const RecentEmployeesTable = () => {
  return (
    <div className="bg-white rounded-2xl shadow border">
      <div className="p-6 border-b">
        <h3 className="text-xl font-bold">
          Recent Employees
        </h3>
      </div>

      <table className="w-full">
        <thead className="bg-slate-50">
          <tr>
            <th className="p-4 text-left">
              Employee ID
            </th>
            <th className="p-4 text-left">
              Name
            </th>
            <th className="p-4 text-left">
              Department
            </th>
            <th className="p-4 text-left">
              Designation
            </th>
            <th className="p-4 text-left">
              Status
            </th>
          </tr>
        </thead>

        <tbody>
          {employees.map((emp) => (
            <tr
              key={emp.id}
              className="border-b"
            >
              <td className="p-4">
                {emp.id}
              </td>
              <td className="p-4">
                {emp.name}
              </td>
              <td className="p-4">
                {emp.department}
              </td>
              <td className="p-4">
                {emp.designation}
              </td>
              <td className="p-4">
                <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs">
                  {emp.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentEmployeesTable;