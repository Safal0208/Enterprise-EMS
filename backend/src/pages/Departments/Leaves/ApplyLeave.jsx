import React, { useState } from "react";
import api from "../../services/api";

const ApplyLeave = () => {
  const [formData, setFormData] = useState({
    leave_type: "",
    start_date: "",
    end_date: "",
    reason: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitLeave = async (e) => {
    e.preventDefault();

    await api.post("/leaves", formData);

    alert("Leave Applied");
  };

  return (
    <div className="p-6">
      <div className="bg-white rounded-2xl shadow p-8">
        <h2 className="text-2xl font-bold mb-6">
          Apply Leave
        </h2>

        <form
          onSubmit={submitLeave}
          className="space-y-4"
        >
          <select
            name="leave_type"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
          >
            <option>Sick Leave</option>
            <option>Casual Leave</option>
            <option>Annual Leave</option>
          </select>

          <input
            type="date"
            name="start_date"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
          />

          <input
            type="date"
            name="end_date"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
          />

          <textarea
            rows="4"
            name="reason"
            placeholder="Reason"
            onChange={handleChange}
            className="w-full border p-3 rounded-xl"
          />

          <button className="bg-blue-600 text-white px-6 py-3 rounded-xl">
            Apply Leave
          </button>
        </form>
      </div>
    </div>
  );
};

export default ApplyLeave;
