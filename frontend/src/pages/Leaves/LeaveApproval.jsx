import React, { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { fetchLeaves, updateLeaveStatus } from "../../redux/slices/leaveSlice";
import DataTable from "../../components/tables/DataTable";
import { FaCheck, FaTimes, FaCalendarAlt } from "react-icons/fa";

const LeaveApproval = () => {
  const dispatch = useDispatch();
  const { leaves, loading } = useSelector((state) => state.leaves);

  useEffect(() => {
    dispatch(fetchLeaves({ limit: 1000 }));
  }, [dispatch]);

  // Filter only pending requests
  const pendingLeaves = leaves.filter((l) => l.status === "Pending");

  const handleStatusUpdate = (leave_id, status) => {
    const comments = window.prompt(`Add any comments for this ${status.toLowerCase()} request (optional):`);
    if (comments === null) return; // cancel click

    dispatch(updateLeaveStatus({ id: parseInt(leave_id), status, comments })).unwrap()
    .then(() => {
      alert(`Leave request has been ${status.toLowerCase()}`);
      dispatch(fetchLeaves({ limit: 1000 }));
    })
    .catch((err) => {
      alert("Failed to update status: " + err);
    });
  };

  const columns = [
    {
      key: "employee_name",
      label: "Employee",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-900 dark:text-slate-100">{val || "Unknown"}</span>,
    },
    {
      key: "leave_type",
      label: "Leave Type",
      sortable: true,
      render: (val) => (
        <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
          <FaCalendarAlt className="text-slate-400 dark:text-slate-500 shrink-0" size={13} />
          {val}
        </span>
      ),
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
      key: "reason",
      label: "Reason",
      sortable: false,
      render: (val) => <span className="text-slate-500 dark:text-slate-400 italic block max-w-xs truncate" title={val}>{val}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (_, row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleStatusUpdate(row.leave_id, "Approved")}
            className="flex items-center gap-1 py-1 px-2.5 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/30 dark:hover:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200/50 dark:border-emerald-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <FaCheck size={10} />
            Approve
          </button>
          <button
            onClick={() => handleStatusUpdate(row.leave_id, "Rejected")}
            className="flex items-center gap-1 py-1 px-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-950/30 dark:hover:bg-rose-900/40 text-rose-700 dark:text-rose-300 border border-rose-200/50 dark:border-rose-800 rounded-lg text-xs font-bold transition-all cursor-pointer"
          >
            <FaTimes size={10} />
            Reject
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Leave Approvals</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Review, approve, or decline pending leave requests from corporate employees.</p>
      </div>

      {/* Approvals Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
          Awaiting Decision ({pendingLeaves.length})
        </h3>
        {loading && leaves.length === 0 ? (
          <div className="text-center py-4 dark:text-slate-400">Loading leave requests...</div>
        ) : (
          <DataTable
            columns={columns}
            data={pendingLeaves}
            searchPlaceholder="Filter requests..."
          />
        )}
      </div>
    </div>
  );
};

export default LeaveApproval;