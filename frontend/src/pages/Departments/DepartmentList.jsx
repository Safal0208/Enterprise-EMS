import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FaPlus, FaTrash } from "react-icons/fa";
import { fetchDepartments, deleteDepartment } from "../../redux/slices/departmentSlice";
import DataTable from "../../components/tables/DataTable";

const DepartmentList = () => {
  const dispatch = useDispatch();
  const { departments, loading, error } = useSelector((state) => state.departments);

  useEffect(() => {
    dispatch(fetchDepartments());
  }, [dispatch]);

  const handleDelete = (id) => {
    if (window.confirm("Delete this department? This cannot be undone.")) {
      dispatch(deleteDepartment(id)).then(() => {
        dispatch(fetchDepartments());
      });
    }
  };

  const columns = [
    {
      key: "code",
      label: "Code",
      sortable: true,
      render: (val) => <span className="font-mono font-bold text-slate-800 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded">{val || "DEPT"}</span>,
    },
    {
      key: "department_name",
      label: "Department Name",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-900 dark:text-slate-100">{val}</span>,
    },
    {
      key: "head",
      label: "Department Head",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val || "None"}</span>,
    },
    {
      key: "location",
      label: "Office Location",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val || "None"}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleDelete(row.department_id)}
          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
          title="Delete Department"
        >
          <FaTrash size={14} />
        </button>
      ),
    },
  ];

  const headerActions = (
    <Link
      to="/departments/create"
      className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all"
    >
      <FaPlus size={11} />
      Create Department
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Departments</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">View and manage corporate departments and heads of departments.</p>
        </div>
      </div>

      {loading && departments.length === 0 ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400 font-semibold">Loading departments...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-500 font-semibold">Error: {error}</div>
      ) : (
        <DataTable
          columns={columns}
          data={departments}
          searchPlaceholder="Search departments by name, code, head..."
          actions={headerActions}
        />
      )}
    </div>
  );
};

export default DepartmentList;