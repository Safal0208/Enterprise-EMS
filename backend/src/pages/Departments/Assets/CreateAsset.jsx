import React, { useState } from "react";
import api from "../../services/api";

const CreateAsset = () => {
  const [formData, setFormData] = useState({
    asset_name: "",
    asset_type: "",
    serial_number: "",
    purchase_date: "",
    asset_value: "",
    status: "AVAILABLE",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    await api.post("/assets", formData);

    alert("Asset Created");
  };

  return (
    <div className="p-6">
      <div className="bg-white p-8 rounded-2xl shadow">
        <h2 className="text-2xl font-bold mb-6">
          Create Asset
        </h2>

        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-2 gap-6"
        >
          <input
            name="asset_name"
            placeholder="Asset Name"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="asset_type"
            placeholder="Asset Type"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            name="serial_number"
            placeholder="Serial Number"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            type="date"
            name="purchase_date"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <input
            type="number"
            name="asset_value"
            placeholder="Asset Value"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          />

          <select
            name="status"
            onChange={handleChange}
            className="border p-3 rounded-xl"
          >
            <option>AVAILABLE</option>
            <option>ALLOCATED</option>
            <option>MAINTENANCE</option>
          </select>

          <button className="col-span-2 bg-blue-600 text-white p-3 rounded-xl">
            Create Asset
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateAsset;