import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { fetchLeaves } from "../../redux/slices/leaveSlice";
import { FaPlus, FaCalendarAlt } from "react-icons/fa";
import DataTable from "../../components/tables/DataTable";

const LeaveHistory = () => {
  const dispatch = useDispatch();
  const { leaves, loading, error } = useSelector((state) => state.leaves);

  useEffect(() => {
    dispatch(fetchLeaves({ limit: 1000 }));
  }, [dispatch]);

  const columns = [
    {
      key: "leave_type",
      label: "Leave Category",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <FaCalendarAlt className="text-slate-400 dark:text-slate-500 shrink-0" size={14} />
          {val}
        </span>
      ),
    },
    {
      key: "employee_name",
      label: "Requesting Employee",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-800 dark:text-slate-200">{val || "Unknown"}</span>,
    },
    {
      key: "start_date",
      label: "Start Date",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val ? new Date(val).toLocaleDateString() : ""}</span>,
    },
    {
      key: "end_date",
      label: "End Date",
      sortable: true,
      render: (val) => <span className="dark:text-slate-300">{val ? new Date(val).toLocaleDateString() : ""}</span>,
    },
    {
      key: "days",
      label: "Duration",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-700 dark:text-slate-300">{val} {val === 1 ? "day" : "days"}</span>,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
    },
    {
      key: "reason",
      label: "Reason",
      sortable: false,
      render: (val) => <span className="text-slate-500 dark:text-slate-400 italic max-w-xs block truncate" title={val}>{val}</span>,
    },
  ];

  const headerActions = (
    <Link
      to="/leave/apply"
      className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all"
    >
      <FaPlus size={11} />
      Apply Leave
    </Link>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Leave History</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">View logs and details of your previous time off request submissions.</p>
        </div>
      </div>

      {loading && leaves.length === 0 ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400 font-semibold">Loading leaves directory...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-500 font-semibold">Error: {error}</div>
      ) : (
        <DataTable
          columns={columns}
          data={leaves}
          searchPlaceholder="Search leave logs..."
          actions={headerActions}
        />
      )}
    </div>
  );
};

export default LeaveHistory;