import React, { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FaPlus, FaEye, FaEdit, FaTrash } from "react-icons/fa";
import { fetchEmployees, deleteEmployee } from "../../redux/slices/employeeSlice";
import DataTable from "../../components/tables/DataTable";

const EmployeeList = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { employees, loading, error } = useSelector((state) => state.employees);

  useEffect(() => {
    dispatch(fetchEmployees({ limit: 1000 }));
  }, [dispatch]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      dispatch(deleteEmployee(id)).then(() => {
        dispatch(fetchEmployees({ limit: 1000 }));
      });
    }
  };

  const columns = [
    {
      key: "employee_code",
      label: "Code",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-900 dark:text-slate-100">{val}</span>,
    },
    {
      key: "first_name",
      label: "Name",
      sortable: true,
      render: (val, row) => (
        <span className="font-bold text-slate-800 dark:text-slate-200">
          {row.first_name} {row.last_name}
        </span>
      ),
    },
    {
      key: "email",
      label: "Email",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val}</span>
    },
    {
      key: "department_name",
      label: "Department",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-600 dark:text-slate-400">{val || "Unassigned"}</span>,
    },
    {
      key: "designation",
      label: "Designation",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val}</span>
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <Link
            to={`/employees/${row.employee_id}`}
            className="p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 rounded transition-colors"
            title="View Profile"
          >
            <FaEye size={14} />
          </Link>
          <Link
            to={`/employees/edit/${row.employee_id}`}
            className="p-1.5 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30 rounded transition-colors"
            title="Edit Employee"
          >
            <FaEdit size={14} />
          </Link>
          <button
            onClick={() => handleDelete(row.employee_id)}
            className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
            title="Delete Employee"
          >
            <FaTrash size={14} />
          </button>
        </div>
      ),
    },
  ];

  const headerActions = (
    <Link
      to="/employees/create"
      className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all"
    >
      <FaPlus size={11} />
      Add Employee
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Employees</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Manage all organization staff members and credentials.</p>
        </div>
      </div>

      {loading && employees.length === 0 ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400 font-semibold">Loading employees data...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-500 font-semibold">Error: {error}</div>
      ) : (
        <DataTable
          columns={columns}
          data={employees}
          searchPlaceholder="Search employees by name, email, code..."
          actions={headerActions}
        />
      )}
    </div>
  );
};

export default EmployeeList;