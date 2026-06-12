import React, { useEffect, useState } from "react";
import api from "../../services/api";
import { FaEdit, FaTrash, FaPlus } from "react-icons/fa";

const AssetList = () => {
  const [assets, setAssets] = useState([]);

  const fetchAssets = async () => {
    try {
      const res = await api.get("/assets");
      setAssets(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchAssets();
  }, []);

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Asset Management
        </h1>

        <button className="bg-blue-600 text-white px-4 py-2 rounded-xl flex items-center gap-2">
          <FaPlus />
          Add Asset
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow border overflow-hidden">
        <table className="w-full">
          <thead className="bg-slate-100">
            <tr>
              <th className="p-4 text-left">Name</th>
              <th className="p-4 text-left">Type</th>
              <th className="p-4 text-left">Serial</th>
              <th className="p-4 text-left">Status</th>
              <th className="p-4 text-center">Actions</th>
            </tr>
          </thead>

          <tbody>
            {assets.map((asset) => (
              <tr key={asset.asset_id} className="border-b">
                <td className="p-4">
                  {asset.asset_name}
                </td>

                <td className="p-4">
                  {asset.asset_type}
                </td>

                <td className="p-4">
                  {asset.serial_number}
                </td>

                <td className="p-4">
                  {asset.status}
                </td>

                <td className="p-4 flex justify-center gap-3">
                  <FaEdit className="cursor-pointer text-yellow-600" />

                  <FaTrash className="cursor-pointer text-red-600" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AssetList;