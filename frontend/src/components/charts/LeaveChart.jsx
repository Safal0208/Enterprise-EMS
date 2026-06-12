import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";

const data = [
  { month: "Jan", approved: 20, rejected: 4, pending: 2 },
  { month: "Feb", approved: 15, rejected: 2, pending: 1 },
  { month: "Mar", approved: 25, rejected: 5, pending: 3 },
  { month: "Apr", approved: 18, rejected: 1, pending: 4 },
  { month: "May", approved: 30, rejected: 8, pending: 6 },
  { month: "Jun", approved: 22, rejected: 3, pending: 10 },
];

const LeaveChart = () => {
  return (
    <div className="w-full h-80">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#64748B", fontSize: 12, fontWeight: 500 }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#FFFFFF",
              border: "1px solid #E2E8F0",
              borderRadius: "8px",
            }}
          />
          <Bar dataKey="approved" name="Approved" fill="#10B981" radius={[4, 4, 0, 0]} />
          <Bar dataKey="pending" name="Pending" fill="#F59E0B" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default LeaveChart;
