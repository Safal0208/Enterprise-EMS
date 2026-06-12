import React from "react";
import { FaFilePdf, FaFileExcel } from "react-icons/fa";

const Reports = () => {
  const reports = [
    {
      title: "Employee Report",
      description:
        "Employee information and statistics",
    },
    {
      title: "Department Report",
      description:
        "Department performance and counts",
    },
    {
      title: "Leave Report",
      description:
        "Leave requests and approvals",
    },
    {
      title: "Asset Report",
      description:
        "Asset allocation and utilization",
    },
  ];

  return (
    <div className="p-6">

      <h1 className="text-3xl font-bold mb-6">
        Reports Center
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {reports.map((report, index) => (
          <div
            key={index}
            className="bg-white rounded-2xl shadow border p-6"
          >
            <h3 className="text-xl font-semibold mb-2">
              {report.title}
            </h3>

            <p className="text-gray-500 mb-5">
              {report.description}
            </p>

            <div className="flex gap-3">

              <button className="bg-red-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
                <FaFilePdf />
                PDF
              </button>

              <button className="bg-green-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
                <FaFileExcel />
                Excel
              </button>

            </div>
          </div>
        ))}

      </div>

    </div>
  );
};

export default Reports;