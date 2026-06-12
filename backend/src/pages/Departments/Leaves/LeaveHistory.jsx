import React, { useEffect, useState } from "react";
import api from "../../services/api";

const LeaveHistory = () => {
  const [leaves, setLeaves] = useState([]);

  useEffect(() => {
    fetchLeaves();
  }, []);

  const fetchLeaves = async () => {
    const res = await api.get("/leaves/history");
    setLeaves(res.data);
  };

  return (
    <div className="p-6 bg-white rounded-2xl shadow">
      <h1 className="text-2xl font-bold mb-6">
        Leave History
      </h1>

      <table className="w-full">
        <thead>
          <tr>
            <th>Type</th>
            <th>From</th>
            <th>To</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {leaves.map((leave) => (
            <tr key={leave.leave_id}>
              <td>{leave.leave_type}</td>
              <td>{leave.start_date}</td>
              <td>{leave.end_date}</td>
              <td>{leave.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LeaveHistory;