import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchDepartments = createAsyncThunk(
  "departments/fetchDepartments",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/departments");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const createDepartment = createAsyncThunk(
  "departments/createDepartment",
  async (deptData, { rejectWithValue }) => {
    try {
      const response = await api.post("/departments", deptData);
      return response.data.department || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateDepartment = createAsyncThunk(
  "departments/updateDepartment",
  async ({ id, deptData }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/departments/${id}`, deptData);
      return response.data.department || response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteDepartment = createAsyncThunk(
  "departments/deleteDepartment",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/departments/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchRoles = createAsyncThunk(
  "departments/fetchRoles",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/departments/roles");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchAssetCategories = createAsyncThunk(
  "departments/fetchAssetCategories",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/departments/asset-categories");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const departmentSlice = createSlice({
  name: "departments",
  initialState: {
    departments: [],
    roles: [],
    categories: [],
    loading: false,
    error: null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Departments
      .addCase(fetchDepartments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDepartments.fulfilled, (state, action) => {
        state.loading = false;
        state.departments = Array.isArray(action.payload) ? action.payload : [];
      })
      .addCase(fetchDepartments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create Department
      .addCase(createDepartment.pending, (state) => {
        state.loading = true;
      })
      .addCase(createDepartment.fulfilled, (state, action) => {
        state.loading = false;
        state.departments.push(action.payload);
      })
      .addCase(createDepartment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Department
      .addCase(updateDepartment.fulfilled, (state, action) => {
        const idx = state.departments.findIndex(d => String(d.department_id) === String(action.payload.department_id));
        if (idx !== -1) {
          state.departments[idx] = action.payload;
        }
      })
      // Delete Department
      .addCase(deleteDepartment.fulfilled, (state, action) => {
        state.departments = state.departments.filter(d => String(d.department_id) !== String(action.payload));
      })
      // Fetch Roles
      .addCase(fetchRoles.fulfilled, (state, action) => {
        state.roles = Array.isArray(action.payload) ? action.payload : [];
      })
      // Fetch Categories
      .addCase(fetchAssetCategories.fulfilled, (state, action) => {
        state.categories = Array.isArray(action.payload) ? action.payload : [];
      });
  }
});

export default departmentSlice.reducer;
