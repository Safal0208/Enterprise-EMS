import React, { useEffect, useState } from "react";
import api from "../../services/api";

const LeaveApproval = () => {
  const [leaves, setLeaves] = useState([]);

  const fetchLeaves = async () => {
    const res = await api.get("/leaves");
    setLeaves(res.data);
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const approveLeave = async (id) => {
    await api.put(`/leaves/${id}/approve`);
    fetchLeaves();
  };

  const rejectLeave = async (id) => {
    await api.put(`/leaves/${id}/reject`);
    fetchLeaves();
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold mb-6">
        Leave Approval
      </h1>

      <table className="w-full">
        <tbody>
          {leaves.map((leave) => (
            <tr key={leave.leave_id}>
              <td>{leave.employee_name}</td>
              <td>{leave.leave_type}</td>

              <td>
                <button
                  onClick={() =>
                    approveLeave(leave.leave_id)
                  }
                  className="bg-green-600 text-white px-3 py-1 rounded"
                >
                  Approve
                </button>
              </td>

              <td>
                <button
                  onClick={() =>
                    rejectLeave(leave.leave_id)
                  }
                  className="bg-red-600 text-white px-3 py-1 rounded"
                >
                  Reject
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveApproval;