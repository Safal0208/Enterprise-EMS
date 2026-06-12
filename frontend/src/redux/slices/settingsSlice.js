import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../services/api";

export const fetchOrgSettings = createAsyncThunk(
  "settings/fetchOrgSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/settings/organization");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateOrgSettings = createAsyncThunk(
  "settings/updateOrgSettings",
  async (settingsData, { rejectWithValue }) => {
    try {
      const response = await api.put("/settings/organization", settingsData);
      return response.data.settings;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchUserSettings = createAsyncThunk(
  "settings/fetchUserSettings",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/settings/user");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const updateUserSettings = createAsyncThunk(
  "settings/updateUserSettings",
  async (preferencesData, { rejectWithValue }) => {
    try {
      const response = await api.put("/settings/user", preferencesData);
      return response.data.settings;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const changePassword = createAsyncThunk(
  "settings/changePassword",
  async (passwordData, { rejectWithValue }) => {
    try {
      const response = await api.post("/settings/change-password", passwordData);
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchActiveSessions = createAsyncThunk(
  "settings/fetchActiveSessions",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/settings/sessions");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const deleteSession = createAsyncThunk(
  "settings/deleteSession",
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/settings/sessions/${id}`);
      return id;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

export const fetchLoginActivity = createAsyncThunk(
  "settings/fetchLoginActivity",
  async (_, { rejectWithValue }) => {
    try {
      const response = await api.get("/settings/login-activity");
      return response.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || err.message);
    }
  }
);

const settingsSlice = createSlice({
  name: "settings",
  initialState: {
    orgSettings: {
      org_name: "Enterprise EAMS",
      org_logo: "/uploads/logo/default-logo.png",
      time_zone: "UTC",
      currency: "USD",
      date_format: "YYYY-MM-DD",
      language: "en"
    },
    userSettings: {
      theme: localStorage.getItem("theme") || "system",
      notification_preferences: { email: true, push: true, digest: false },
      table_density: "normal",
      default_dashboard_view: "standard"
    },
    sessions: [],
    loginActivity: [],
    loading: false,
    error: null
  },
  reducers: {
    setLocalTheme: (state, action) => {
      state.userSettings.theme = action.payload;
      localStorage.setItem("theme", action.payload);
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Org Settings
      .addCase(fetchOrgSettings.fulfilled, (state, action) => {
        if (action.payload) {
          state.orgSettings = action.payload;
        }
      })
      // Update Org Settings
      .addCase(updateOrgSettings.fulfilled, (state, action) => {
        state.orgSettings = action.payload;
      })
      // Fetch User Settings
      .addCase(fetchUserSettings.fulfilled, (state, action) => {
        if (action.payload) {
          state.userSettings = action.payload;
          localStorage.setItem("theme", action.payload.theme || "system");
        }
      })
      // Update User Settings
      .addCase(updateUserSettings.fulfilled, (state, action) => {
        state.userSettings = action.payload;
        localStorage.setItem("theme", action.payload.theme || "system");
      })
      // Fetch Active Sessions
      .addCase(fetchActiveSessions.fulfilled, (state, action) => {
        state.sessions = Array.isArray(action.payload) ? action.payload : [];
      })
      // Delete Session
      .addCase(deleteSession.fulfilled, (state, action) => {
        state.sessions = state.sessions.filter(s => s.id !== action.payload);
      })
      // Fetch Login Activity
      .addCase(fetchLoginActivity.fulfilled, (state, action) => {
        state.loginActivity = Array.isArray(action.payload) ? action.payload : [];
      });
  }
});

export const { setLocalTheme } = settingsSlice.actions;
export default settingsSlice.reducer;
