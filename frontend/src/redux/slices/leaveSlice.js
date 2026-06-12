import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchLeaves = createAsyncThunk(
  "leaves/fetchLeaves",
  async (params, { rejectWithValue }) => {
    try {
      const response = await api.get("/leaves", { params });
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const applyLeave = createAsyncThunk(
  "leaves/applyLeave",
  async (leaveData, { rejectWithValue }) => {
    try {
      const response = await api.post("/leaves/apply", leaveData);
      return response.data.leave || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateLeaveStatus = createAsyncThunk(
  "leaves/updateLeaveStatus",
  async ({ id, status, comments = "" }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/leaves/${id}/status`, { status, comments });
      return response.data.leave || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteLeave = createAsyncThunk(
  "leaves/deleteLeave",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/leaves/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const leaveSlice = createSlice({
  name: "leaves",
  initialState: {
    leaves: [],
    loading: false,
    error: null,
    totalPages: 1,
    currentPage: 1,
    totalRecords: 0
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Leaves
      .addCase(fetchLeaves.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchLeaves.fulfilled, (state, action) => {
        state.loading = false;
        if (action.payload && action.payload.data) {
          state.leaves = action.payload.data;
          state.totalPages = action.payload.totalPages || 1;
          state.currentPage = action.payload.currentPage || 1;
          state.totalRecords = action.payload.totalRecords || action.payload.data.length;
        } else {
          state.leaves = Array.isArray(action.payload) ? action.payload : [];
          state.totalPages = 1;
          state.currentPage = 1;
          state.totalRecords = state.leaves.length;
        }
      })
      .addCase(fetchLeaves.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Apply Leave
      .addCase(applyLeave.pending, (state) => {
        state.loading = true;
      })
      .addCase(applyLeave.fulfilled, (state, action) => {
        state.loading = false;
        state.leaves.unshift(action.payload);
      })
      .addCase(applyLeave.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Leave Status
      .addCase(updateLeaveStatus.fulfilled, (state, action) => {
        const idx = state.leaves.findIndex(l => String(l.leave_id) === String(action.payload.leave_id));
        if (idx !== -1) {
          state.leaves[idx] = action.payload;
        }
      })
      // Delete Leave
      .addCase(deleteLeave.fulfilled, (state, action) => {
        state.leaves = state.leaves.filter(l => String(l.leave_id) !== String(action.payload));
      });
  }
});

export default leaveSlice.reducer;
