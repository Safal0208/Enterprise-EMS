import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api";

const EmployeeProfile = () => {
  const { id } = useParams();

  const [employee, setEmployee] = useState(null);

  useEffect(() => {
    fetchEmployee();
  }, []);

  const fetchEmployee = async () => {
    const res = await api.get(`/employees/${id}`);
    setEmployee(res.data);
  };

  if (!employee) return <p>Loading...</p>;

  return (
    <div className="p-6">

      <div className="bg-white rounded-2xl shadow p-8">

        <div className="flex items-center gap-6 mb-8">

          <img
            src="https://i.pravatar.cc/150"
            alt=""
            className="w-28 h-28 rounded-full"
          />

          <div>
            <h1 className="text-3xl font-bold">
              {employee.first_name}{" "}
              {employee.last_name}
            </h1>

            <p className="text-gray-500">
              {employee.designation}
            </p>
          </div>

        </div>

        <div className="grid grid-cols-2 gap-6">

          <div>
            <h3 className="font-bold mb-2">
              Email
            </h3>
            <p>{employee.email}</p>
          </div>

          <div>
            <h3 className="font-bold mb-2">
              Phone
            </h3>
            <p>{employee.phone}</p>
          </div>

          <div>
            <h3 className="font-bold mb-2">
              Department
            </h3>
            <p>{employee.department_name}</p>
          </div>

          <div>
            <h3 className="font-bold mb-2">
              Salary
            </h3>
            <p>₹{employee.salary}</p>
          </div>

        </div>

      </div>

    </div>
  );
};

export default EmployeeProfile;