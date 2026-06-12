import React, { useEffect, useState } from "react";
import api from "../../services/api";
import {
  FaEdit,
  FaTrash,
  FaPlus,
  FaSearch,
} from "react-icons/fa";

const DepartmentList = () => {
  const [departments, setDepartments] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

  const fetchDepartments = async () => {
    try {
      setLoading(true);

      const response = await api.get("/departments");

      setDepartments(response.data);
      setFilteredDepartments(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    const filtered = departments.filter(
      (department) =>
        department.department_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        department.department_code
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ||
        department.manager_name
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase())
    );

    setFilteredDepartments(filtered);
  }, [searchTerm, departments]);

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this department?"
    );

    if (!confirmDelete) return;

    try {
      await api.delete(`/departments/${id}`);

      fetchDepartments();
    } catch (error) {
      console.error(error);
      alert("Failed to delete department");
    }
  };

  return (
    <div className="p-6">
      {/* Header */}

      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">
            Departments
          </h1>

          <p className="text-slate-500">
            Manage all company departments
          </p>
        </div>

        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl transition">
          <FaPlus />
          Add Department
        </button>
      </div>

      {/* Search */}

      <div className="bg-white rounded-2xl p-4 border shadow-sm mb-6">
        <div className="flex items-center gap-3">
          <FaSearch className="text-gray-400" />

          <input
            type="text"
            placeholder="Search departments..."
            value={searchTerm}
            onChange={(e) =>
              setSearchTerm(e.target.value)
            }
            className="w-full outline-none"
          />
        </div>
      </div>

      {/* Table */}

      <div className="bg-white rounded-2xl shadow-sm border overflow-hidden">

        <div className="p-5 border-b">
          <h2 className="font-semibold text-lg">
            Department List
          </h2>
        </div>

        {loading ? (
          <div className="p-10 text-center">
            Loading departments...
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full">

              <thead className="bg-slate-50">

                <tr>
                  <th className="p-4 text-left">
                    ID
                  </th>

                  <th className="p-4 text-left">
                    Department
                  </th>

                  <th className="p-4 text-left">
                    Code
                  </th>

                  <th className="p-4 text-left">
                    Manager
                  </th>

                  <th className="p-4 text-left">
                    Status
                  </th>

                  <th className="p-4 text-center">
                    Actions
                  </th>
                </tr>

              </thead>

              <tbody>

                {filteredDepartments.length > 0 ? (
                  filteredDepartments.map(
                    (department) => (
                      <tr
                        key={department.department_id}
                        className="border-b hover:bg-slate-50"
                      >
                        <td className="p-4">
                          {department.department_id}
                        </td>

                        <td className="p-4 font-medium">
                          {
                            department.department_name
                          }
                        </td>

                        <td className="p-4">
                          {
                            department.department_code
                          }
                        </td>

                        <td className="p-4">
                          {department.manager_name}
                        </td>

                        <td className="p-4">
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-semibold ${
                              department.status ===
                              "ACTIVE"
                                ? "bg-green-100 text-green-700"
                                : "bg-red-100 text-red-700"
                            }`}
                          >
                            {department.status}
                          </span>
                        </td>

                        <td className="p-4">
                          <div className="flex justify-center gap-3">

                            <button
                              className="bg-yellow-100 text-yellow-700 p-2 rounded-lg hover:bg-yellow-200"
                            >
                              <FaEdit />
                            </button>

                            <button
                              onClick={() =>
                                handleDelete(
                                  department.department_id
                                )
                              }
                              className="bg-red-100 text-red-700 p-2 rounded-lg hover:bg-red-200"
                            >
                              <FaTrash />
                            </button>

                          </div>
                        </td>
                      </tr>
                    )
                  )
                ) : (
                  <tr>
                    <td
                      colSpan="6"
                      className="text-center p-8 text-gray-500"
                    >
                      No Departments Found
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        )}
      </div>
    </div>
  );
};

export default DepartmentList;