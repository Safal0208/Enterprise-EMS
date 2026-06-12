import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchAssets = createAsyncThunk(
  "assets/fetchAssets",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get("/assets", { params });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createAsset = createAsyncThunk(
  "assets/createAsset",
  async (assetData, { rejectWithValue }) => {
    try {
      const response = await api.post("/assets", assetData);
      return response.data.asset || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateAsset = createAsyncThunk(
  "assets/updateAsset",
  async ({ id, assetData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/assets/${id}`, assetData);
      return response.data.asset || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteAsset = createAsyncThunk(
  "assets/deleteAsset",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/assets/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const allocateAsset = createAsyncThunk(
  "assets/allocateAsset",
  async ({ asset_id, employee_id }, { rejectWithValue }) => {
    try {
      const response = await api.post("/assets/allocate", { asset_id: parseInt(asset_id), employee_id: parseInt(employee_id) });
      return response.data.asset || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deallocateAsset = createAsyncThunk(
  "assets/deallocateAsset",
  async (asset_id, { rejectWithValue }) => {
    try {
      const response = await api.post("/assets/deallocate", { asset_id: parseInt(asset_id) });
      return response.data.asset || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const assetSlice = createSlice({
  name: "assets",
  initialState: {
    assets: [],
    loading: false,
    error: null,
    totalPages: 1,
    currentPage: 1,
    totalRecords: 0
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Assets
      .addCase(fetchAssets.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAssets.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.assets = action.payload.data;
          state.totalPages = action.payload.totalPages || 1;
          state.currentPage = action.payload.currentPage || 1;
          state.totalRecords = action.payload.totalRecords || action.payload.data.length;
        } else {
          state.assets = Array.isArray(action.payload) ? action.payload : [];
          state.totalPages = 1;
          state.currentPage = 1;
          state.totalRecords = state.assets.length;
        }
      })
      .addCase(fetchAssets.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Asset
      .addCase(createAsset.pending, (state) => {
        state.loading = true;
      })
      .addCase(createAsset.fulfilled, (state, action) => {
        state.loading = false;
        state.assets.unshift(action.payload);
      })
      .addCase(createAsset.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Asset
      .addCase(updateAsset.fulfilled, (state, action) => {
        const idx = state.assets.findIndex(a => String(a.asset_id) === String(action.payload.asset_id));
        if (idx !== -1) {
          state.assets[idx] = action.payload;
        }
      })
      // Allocate Asset
      .addCase(allocateAsset.fulfilled, (state, action) => {
        const idx = state.assets.findIndex(a => String(a.asset_id) === String(action.payload.asset_id));
        if (idx !== -1) {
          state.assets[idx] = action.payload;
        }
      })
      // Deallocate Asset
      .addCase(deallocateAsset.fulfilled, (state, action) => {
        const idx = state.assets.findIndex(a => String(a.asset_id) === String(action.payload.asset_id));
        if (idx !== -1) {
          state.assets[idx] = action.payload;
        }
      })
      // Delete Asset
      .addCase(deleteAsset.fulfilled, (state, action) => {
        state.assets = state.assets.filter(a => String(a.asset_id) !== String(action.payload));
      });
  }
});

export default assetSlice.reducer;
