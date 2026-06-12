import React, { useState, useMemo } from "react";
import { useSelector } from "react-redux";
import { FaSort, FaSortUp, FaSortDown, FaChevronLeft, FaChevronRight, FaSearch } from "react-icons/fa";

const DataTable = ({
  columns = [],
  data = [],
  searchPlaceholder = "Search records...",
  searchKey = "", // Key in data to search by, or empty to search all string fields
  filterComponent = null, // Custom filters container
  actions = null, // Header actions (like Add button)
  itemsPerPage = 10,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortConfig, setSortConfig] = useState({ key: null, direction: "asc" });
  const [currentPage, setCurrentPage] = useState(1);

  // Retrieve table density settings from Redux
  const density = useSelector((state) => state.settings?.userSettings?.table_density) || "normal";

  // Calculate dynamic padding based on table density
  const paddingClass = useMemo(() => {
    switch (density) {
      case "compact":
        return "px-3 py-1.5 text-xs";
      case "relaxed":
        return "px-6 py-5 text-base";
      case "normal":
      default:
        return "px-4 py-3.5 text-sm";
    }
  }, [density]);

  // 1. Search Logic
  const searchedData = useMemo(() => {
    if (!searchTerm) return data;
    const lowerSearch = searchTerm.toLowerCase();

    return data.filter((row) => {
      if (searchKey) {
        const val = row[searchKey];
        return val && String(val).toLowerCase().includes(lowerSearch);
      }
      // Search all keys if no specific searchKey
      return Object.values(row).some(
        (val) => val && String(val).toLowerCase().includes(lowerSearch)
      );
    });
  }, [data, searchTerm, searchKey]);

  // 2. Sorting Logic
  const handleSort = (key) => {
    let direction = "asc";
    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return searchedData;

    const sorted = [...searchedData].sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];

      if (valA === undefined || valA === null) return 1;
      if (valB === undefined || valB === null) return -1;

      if (typeof valA === "number" && typeof valB === "number") {
        return sortConfig.direction === "asc" ? valA - valB : valB - valA;
      }

      const strA = String(valA).toLowerCase();
      const strB = String(valB).toLowerCase();

      if (strA < strB) return sortConfig.direction === "asc" ? -1 : 1;
      if (strA > strB) return sortConfig.direction === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  }, [searchedData, sortConfig]);

  // 3. Pagination Logic
  const totalPages = Math.ceil(sortedData.length / itemsPerPage);
  const paginatedData = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return sortedData.slice(startIdx, startIdx + itemsPerPage);
  }, [sortedData, currentPage, itemsPerPage]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
    }
  };

  // Helper for status badge styling
  const renderStatusBadge = (status) => {
    const normalized = String(status).toLowerCase();
    let badgeClass = "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"; // default

    if (["active", "approved", "success", "available"].includes(normalized)) {
      badgeClass = "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/30";
    } else if (["pending", "warning"].includes(normalized)) {
      badgeClass = "bg-amber-50 dark:bg-amber-950/20 text-amber-700 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/30";
    } else if (["inactive", "rejected", "danger", "critical"].includes(normalized)) {
      badgeClass = "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400 border border-rose-200/50 dark:border-rose-800/30";
    } else if (["assigned", "info"].includes(normalized)) {
      badgeClass = "bg-blue-50 dark:bg-blue-950/20 text-blue-700 dark:text-blue-400 border border-blue-200/50 dark:border-blue-800/30";
    }

    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide ${badgeClass}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col transition-colors duration-200">
      {/* Search & Actions Panel */}
      <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-slate-50/50 dark:bg-slate-800/10">
        <div className="flex items-center flex-1 max-w-md gap-3">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
              <FaSearch size={14} />
            </span>
            <input
              type="text"
              placeholder={searchPlaceholder}
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all duration-200"
            />
          </div>
          {filterComponent}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>

      {/* Table Section */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
              {columns.map((col) => (
                <th
                  key={col.key}
                  onClick={() => col.sortable !== false && handleSort(col.key)}
                  className={`${paddingClass} font-bold text-slate-500 dark:text-slate-400 tracking-wider select-none ${
                    col.sortable !== false ? "cursor-pointer hover:bg-slate-100/50 dark:hover:bg-slate-800/30" : ""
                  }`}
                  style={{ width: col.width || "auto" }}
                >
                  <div className="flex items-center gap-1.5">
                    {col.label}
                    {col.sortable !== false && (
                      <span className="text-slate-400 dark:text-slate-500">
                        {sortConfig.key === col.key ? (
                          sortConfig.direction === "asc" ? (
                            <FaSortUp size={10} />
                          ) : (
                            <FaSortDown size={10} />
                          )
                        ) : (
                          <FaSort size={10} />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {paginatedData.length > 0 ? (
              paginatedData.map((row, rowIdx) => (
                <tr key={row.id || row.employee_id || row.asset_id || row.leave_id || rowIdx} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/10 transition-colors">
                  {columns.map((col) => (
                    <td key={col.key} className={`${paddingClass} font-medium text-slate-700 dark:text-slate-300`}>
                      {col.render
                        ? col.render(row[col.key], row)
                        : col.key === "status"
                        ? renderStatusBadge(row[col.key])
                        : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="p-8 text-center text-slate-400 dark:text-slate-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">No records found</p>
                    <p className="text-xs text-slate-400 dark:text-slate-500">Try adjusting your search terms or filters.</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/10">
          <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Showing <span className="font-bold text-slate-700 dark:text-slate-200">{(currentPage - 1) * itemsPerPage + 1}</span> to{" "}
            <span className="font-bold text-slate-700 dark:text-slate-200">
              {Math.min(currentPage * itemsPerPage, sortedData.length)}
            </span>{" "}
            of <span className="font-bold text-slate-700 dark:text-slate-200">{sortedData.length}</span> entries
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
            >
              <FaChevronLeft size={12} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-3.5 py-1.5 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                  currentPage === page
                    ? "bg-blue-600 border-blue-600 text-white shadow-sm shadow-blue-500/20"
                    : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-white"
                }`}
              >
                {page}
              </button>
            ))}
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="p-2 border border-slate-200 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 disabled:cursor-not-allowed hover:text-slate-800 dark:hover:text-white transition-all cursor-pointer"
            >
              <FaChevronRight size={12} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
