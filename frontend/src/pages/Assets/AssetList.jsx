import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { FaPlus, FaTrash, FaLaptop } from "react-icons/fa";
import { fetchAssets, deleteAsset } from "../../redux/slices/assetSlice";
import DataTable from "../../components/tables/DataTable";

const AssetList = () => {
  const dispatch = useDispatch();
  const { assets, loading, error } = useSelector((state) => state.assets);

  useEffect(() => {
    dispatch(fetchAssets({ limit: 1000 }));
  }, [dispatch]);

  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this hardware asset?")) {
      dispatch(deleteAsset(id)).then(() => {
        dispatch(fetchAssets({ limit: 1000 }));
      });
    }
  };

  const columns = [
    {
      key: "name",
      label: "Asset Name",
      sortable: true,
      render: (val) => (
        <span className="font-bold text-slate-900 dark:text-slate-100 flex items-center gap-2">
          <FaLaptop className="text-slate-400 dark:text-slate-500 shrink-0" size={14} />
          {val}
        </span>
      ),
    },
    {
      key: "type",
      label: "Type",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-600 dark:text-slate-400">{val}</span>,
    },
    {
      key: "serial_number",
      label: "Serial Number",
      sortable: true,
      render: (val) => <span className="font-mono text-slate-500 dark:text-slate-400">{val}</span>,
    },
    {
      key: "status",
      label: "Status",
      sortable: true,
    },
    {
      key: "assigned_to",
      label: "Assigned To",
      sortable: true,
      render: (val) => <span className="font-bold text-slate-700 dark:text-slate-300">{val || "Unassigned"}</span>,
    },
    {
      key: "value",
      label: "Cost (USD)",
      sortable: true,
      render: (val) => <span className="font-semibold text-slate-800 dark:text-slate-200">${Number(val || 0).toLocaleString()}</span>,
    },
    {
      key: "actions",
      label: "Actions",
      sortable: false,
      render: (_, row) => (
        <button
          onClick={() => handleDelete(row.asset_id)}
          className="p-1.5 text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded transition-colors cursor-pointer"
          title="Delete Asset"
        >
          <FaTrash size={14} />
        </button>
      ),
    },
  ];

  const headerActions = (
    <div className="flex gap-2">
      <Link
        to="/assets/allocation"
        className="flex items-center gap-2 px-4 py-2 text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg shadow-sm transition-all"
      >
        Allocate Asset
      </Link>
      <Link
        to="/assets/create"
        className="flex items-center gap-2 px-4 py-2 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all"
      >
        <FaPlus size={11} />
        Create Asset
      </Link>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Assets</h1>
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">Track company hardware inventory, status, allocations, and purchase logs.</p>
        </div>
      </div>

      {loading && assets.length === 0 ? (
        <div className="text-center py-10 text-slate-500 dark:text-slate-400 font-semibold">Loading assets directory...</div>
      ) : error ? (
        <div className="text-center py-10 text-red-500 font-semibold">Error: {error}</div>
      ) : (
        <DataTable
          columns={columns}
          data={assets}
          searchPlaceholder="Search assets by name, type, serial, employee..."
          actions={headerActions}
        />
      )}
    </div>
  );
};

export default AssetList;