import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchSalaryStructures = createAsyncThunk(
  "payroll/fetchSalaryStructures",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/payroll/salary-structures");
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchSalaryStructureByEmpId = createAsyncThunk(
  "payroll/fetchSalaryStructureByEmpId",
  async (empId, { rejectWithValue }) => {
    try {
      const response = await api.get(`/payroll/salary-structures/${empId}`);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const saveSalaryStructure = createAsyncThunk(
  "payroll/saveSalaryStructure",
  async (structureData, { rejectWithValue }) => {
    try {
      const response = await api.post("/payroll/salary-structures", structureData);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteSalaryStructure = createAsyncThunk(
  "payroll/deleteSalaryStructure",
  async (empId, { rejectWithValue }) => {
    try {
      await api.delete(`/payroll/salary-structures/${empId}`);
      return empId;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPayrolls = createAsyncThunk(
  "payroll/fetchPayrolls",
  async (params, { rejectWithValue }) => {
    try {
      const month = params?.month ? `?month=${params.month}` : "";
      const response = await api.get(`/payroll/runs${month}`);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const generatePayrolls = createAsyncThunk(
  "payroll/generatePayrolls",
  async ({ month }, { rejectWithValue }) => {
    try {
      const response = await api.post("/payroll/runs/generate", { month });
      return response.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updatePayrollRecord = createAsyncThunk(
  "payroll/updatePayrollRecord",
  async ({ id, bonus, incentives, status }, { rejectWithValue }) => {
    try {
      const response = await api.put(`/payroll/runs/${id}`, { bonus, incentives, status });
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const processPayrollForMonth = createAsyncThunk(
  "payroll/processPayrollForMonth",
  async ({ month }, { rejectWithValue }) => {
    try {
      const response = await api.post("/payroll/runs/process", { month });
      return response.data.message;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPayrollSummary = createAsyncThunk(
  "payroll/fetchPayrollSummary",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/payroll/summary");
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPayrollAuditLogs = createAsyncThunk(
  "payroll/fetchPayrollAuditLogs",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/payroll/audit-logs");
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchPayslip = createAsyncThunk(
  "payroll/fetchPayslip",
  async ({ empId, month }, { rejectWithValue }) => {
    try {
      const response = await api.get(`/payroll/payslip/${empId}/${month}`);
      return response.data.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const payrollSlice = createSlice({
  name: "payroll",
  initialState: {
    salaryStructures: [],
    currentStructure: null,
    payrolls: [],
    payslip: null,
    summary: null,
    auditLogs: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearCurrentStructure: (state) => {
      state.currentStructure = null;
    },
    clearPayslip: (state) => {
      state.payslip = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fulfilled matchers
      .addCase(fetchSalaryStructures.fulfilled, (state, action) => {
        state.loading = false;
        state.salaryStructures = action.payload;
      })
      .addCase(fetchSalaryStructureByEmpId.fulfilled, (state, action) => {
        state.loading = false;
        state.currentStructure = action.payload;
      })
      .addCase(saveSalaryStructure.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.salaryStructures.findIndex((s) => s.employee_id === action.payload.employee_id);
        if (idx !== -1) {
          state.salaryStructures[idx] = action.payload;
        } else {
          state.salaryStructures.push(action.payload);
        }
      })
      .addCase(deleteSalaryStructure.fulfilled, (state, action) => {
        state.loading = false;
        state.salaryStructures = state.salaryStructures.filter((s) => s.employee_id !== action.payload);
      })
      .addCase(fetchPayrolls.fulfilled, (state, action) => {
        state.loading = false;
        state.payrolls = action.payload;
      })
      .addCase(generatePayrolls.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(updatePayrollRecord.fulfilled, (state, action) => {
        state.loading = false;
        const idx = state.payrolls.findIndex((p) => p.id === action.payload.id);
        if (idx !== -1) {
          state.payrolls[idx] = action.payload;
        }
      })
      .addCase(processPayrollForMonth.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(fetchPayrollSummary.fulfilled, (state, action) => {
        state.loading = false;
        state.summary = action.payload;
      })
      .addCase(fetchPayrollAuditLogs.fulfilled, (state, action) => {
        state.loading = false;
        state.auditLogs = action.payload;
      })
      .addCase(fetchPayslip.fulfilled, (state, action) => {
        state.loading = false;
        state.payslip = action.payload;
      })
      // Pending
      .addMatcher(
        (action) => action.type.startsWith("payroll/") && action.type.endsWith("/pending"),
        (state) => {
          state.loading = true;
          state.error = null;
        }
      )
      // Rejected
      .addMatcher(
        (action) => action.type.startsWith("payroll/") && action.type.endsWith("/rejected"),
        (state, action) => {
          state.loading = false;
          state.error = action.payload;
        }
      );
  },
});

export const { clearCurrentStructure, clearPayslip } = payrollSlice.actions;
export default payrollSlice.reducer;
