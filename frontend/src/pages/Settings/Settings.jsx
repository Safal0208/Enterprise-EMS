import React, { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import {
  FaBuilding,
  FaPalette,
  FaSlidersH,
  FaShieldAlt,
  FaDatabase,
  FaKey,
  FaTrash,
  FaCloudDownloadAlt,
  FaCloudUploadAlt,
  FaDesktop,
  FaSun,
  FaMoon,
  FaSpinner,
} from "react-icons/fa";
import api from "../../services/api";
import {
  fetchOrgSettings,
  updateOrgSettings,
  fetchUserSettings,
  updateUserSettings,
  changePassword,
  fetchActiveSessions,
  deleteSession,
  fetchLoginActivity,
} from "../../redux/slices/settingsSlice";

const Settings = () => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { orgSettings, userSettings, sessions, loginActivity } = useSelector(
    (state) => state.settings
  );

  const isAdmin = user?.role === "Admin";
  const [activeTab, setActiveTab] = useState("appearance");

  // Tab 1: General (Admin only)
  const [orgForm, setOrgForm] = useState({
    org_name: "",
    time_zone: "UTC",
    currency: "USD",
    date_format: "YYYY-MM-DD",
    language: "en",
  });
  const [logoPreview, setLogoPreview] = useState("");
  const [logoUploading, setLogoUploading] = useState(false);

  // Tab 2: Appearance
  const [selectedTheme, setSelectedTheme] = useState("system");

  // Tab 3: Preferences
  const [prefForm, setPrefForm] = useState({
    email: true,
    push: true,
    digest: false,
    table_density: "normal",
    default_dashboard_view: "standard",
  });

  // Tab 4: Security
  const [pwdForm, setPwdForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Sync state with redux values when loaded
  useEffect(() => {
    dispatch(fetchOrgSettings());
    dispatch(fetchUserSettings());
    dispatch(fetchActiveSessions());
    dispatch(fetchLoginActivity());
  }, [dispatch]);

  useEffect(() => {
    if (orgSettings) {
      setOrgForm({
        org_name: orgSettings.org_name || "Enterprise EAMS",
        time_zone: orgSettings.time_zone || "UTC",
        currency: orgSettings.currency || "USD",
        date_format: orgSettings.date_format || "YYYY-MM-DD",
        language: orgSettings.language || "en",
      });
      setLogoPreview(orgSettings.org_logo || "");
    }
  }, [orgSettings]);

  useEffect(() => {
    if (userSettings) {
      setSelectedTheme(userSettings.theme || "system");
      setPrefForm({
        email: userSettings.notification_preferences?.email ?? true,
        push: userSettings.notification_preferences?.push ?? true,
        digest: userSettings.notification_preferences?.digest ?? false,
        table_density: userSettings.table_density || "normal",
        default_dashboard_view: userSettings.default_dashboard_view || "standard",
      });
    }
  }, [userSettings]);

  // Logo upload handler
  const handleLogoChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setLogoUploading(true);
    try {
      const res = await api.post("/upload/logo", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (res.data && res.data.success) {
        setLogoPreview(res.data.filePath);
        alert("Logo uploaded successfully. Save General settings to apply changes.");
      }
    } catch (err) {
      alert("Failed to upload logo: " + (err.response?.data?.message || err.message));
    } finally {
      setLogoUploading(false);
    }
  };

  // Submit General Settings
  const handleOrgSubmit = (e) => {
    e.preventDefault();
    if (!isAdmin) return;
    dispatch(
      updateOrgSettings({
        ...orgForm,
        org_logo: logoPreview,
      })
    )
      .unwrap()
      .then(() => alert("Organization settings saved successfully"))
      .catch((err) => alert("Failed to save organization settings: " + err));
  };

  // Save Theme Preference
  const handleThemeChange = (newTheme) => {
    setSelectedTheme(newTheme);
    dispatch(
      updateUserSettings({
        theme: newTheme,
        notification_preferences: {
          email: prefForm.email,
          push: prefForm.push,
          digest: prefForm.digest,
        },
        table_density: prefForm.table_density,
        default_dashboard_view: prefForm.default_dashboard_view,
      })
    )
      .unwrap()
      .then(() => {})
      .catch((err) => alert("Failed to save theme setting: " + err));
  };

  // Submit Preferences
  const handlePrefSubmit = (e) => {
    e.preventDefault();
    dispatch(
      updateUserSettings({
        theme: selectedTheme,
        notification_preferences: {
          email: prefForm.email,
          push: prefForm.push,
          digest: prefForm.digest,
        },
        table_density: prefForm.table_density,
        default_dashboard_view: prefForm.default_dashboard_view,
      })
    )
      .unwrap()
      .then(() => alert("User preferences saved successfully"))
      .catch((err) => alert("Failed to save preferences: " + err));
  };

  // Submit Password Change
  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      alert("Passwords do not match");
      return;
    }
    dispatch(
      changePassword({
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      })
    )
      .unwrap()
      .then(() => {
        alert("Password updated successfully");
        setPwdForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      })
      .catch((err) => alert("Failed to update password: " + err));
  };

  // Session revoke
  const handleRevokeSession = (sessionId) => {
    if (confirm("Are you sure you want to terminate this login session?")) {
      dispatch(deleteSession(sessionId))
        .unwrap()
        .then(() => alert("Session terminated"))
        .catch((err) => alert("Failed to terminate session: " + err));
    }
  };

  // Export JSON Backup
  const handleExportBackup = async () => {
    try {
      const res = await api.get("/settings/export", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `eams-backup-${new Date().toISOString().slice(0,10)}.json`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      alert("Export failed: " + (err.response?.data?.message || err.message));
    }
  };

  // Import JSON Backup
  const handleImportBackup = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (confirm("Warning: Importing backup will update existing employee and department records. Proceed?")) {
          const res = await api.post("/settings/import", { data: parsed.data || parsed });
          if (res.data && res.data.success) {
            alert("Backup imported successfully");
            // Refresh settings
            dispatch(fetchOrgSettings());
          }
        }
      } catch (err) {
        alert("Failed to import backup: " + (err.response?.data?.message || err.message));
      }
    };
    reader.readAsText(file);
  };

  const tabs = [
    { id: "general", label: "General", icon: <FaBuilding />, adminOnly: true },
    { id: "appearance", label: "Appearance", icon: <FaPalette />, adminOnly: false },
    { id: "preferences", label: "Preferences", icon: <FaSlidersH />, adminOnly: false },
    { id: "security", label: "Security", icon: <FaShieldAlt />, adminOnly: false },
    { id: "application", label: "Application", icon: <FaDatabase />, adminOnly: true },
  ];

  const activeTabsList = tabs.filter((t) => !t.adminOnly || isAdmin);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">System Settings</h1>
        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
          Configure organization profiles, appearances, security options, and database backups.
        </p>
      </div>

      {/* Settings Layout */}
      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar Tabs */}
        <div className="w-full lg:w-64 shrink-0">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 shadow-sm space-y-1">
            {tabs.map((tab) => {
              const locked = tab.adminOnly && !isAdmin;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  disabled={locked}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-sm font-semibold transition-all text-left ${
                    locked
                      ? "opacity-40 cursor-not-allowed text-slate-400"
                      : active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-500/10"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {tab.icon}
                    <span>{tab.label}</span>
                  </div>
                  {locked && <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-bold text-slate-400">Locked</span>}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Pane */}
        <div className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm overflow-hidden p-6 sm:p-8 transition-colors">
          {/* General Tab */}
          {activeTab === "general" && isAdmin && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">General Settings</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Update company identification details and defaults.</p>
              </div>

              <form onSubmit={handleOrgSubmit} className="space-y-5">
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  <div className="w-24 h-24 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-800 overflow-hidden shrink-0">
                    {logoPreview ? (
                      <img src={logoPreview} alt="Logo Preview" className="max-w-full max-h-full object-contain" />
                    ) : (
                      <span className="text-xs font-bold text-slate-400">No Logo</span>
                    )}
                  </div>
                  <div className="space-y-2 flex-1">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Company Logo</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoChange}
                      className="text-xs text-slate-500 dark:text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-blue-50 dark:file:bg-slate-800 file:text-blue-600 dark:file:text-blue-400 hover:file:bg-blue-100 cursor-pointer"
                    />
                    {logoUploading && <FaSpinner className="animate-spin text-blue-600 mt-1" size={16} />}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Organization Name</label>
                    <input
                      type="text"
                      value={orgForm.org_name}
                      onChange={(e) => setOrgForm({ ...orgForm, org_name: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Time Zone</label>
                    <select
                      value={orgForm.time_zone}
                      onChange={(e) => setOrgForm({ ...orgForm, time_zone: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                    >
                      <option value="UTC">UTC</option>
                      <option value="GMT">GMT</option>
                      <option value="EST">EST</option>
                      <option value="PST">PST</option>
                      <option value="IST">IST (India)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Currency</label>
                    <select
                      value={orgForm.currency}
                      onChange={(e) => setOrgForm({ ...orgForm, currency: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="GBP">GBP (£)</option>
                      <option value="INR">INR (₹)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Date Format</label>
                    <select
                      value={orgForm.date_format}
                      onChange={(e) => setOrgForm({ ...orgForm, date_format: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                    >
                      <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-06-12)</option>
                      <option value="DD-MM-YYYY">DD-MM-YYYY (e.g. 12-06-2026)</option>
                      <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 06/12/2026)</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    Save General Settings
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Appearance Tab */}
          {activeTab === "appearance" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Appearance Theme</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Select how the user interface displays on your screen.</p>
              </div>

              {/* Theme Grid Selection cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                {/* Light Theme card */}
                <div
                  onClick={() => handleThemeChange("light")}
                  className={`cursor-pointer rounded-xl border p-4 space-y-3 transition-all ${
                    selectedTheme === "light"
                      ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/10 ring-2 ring-blue-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="h-28 rounded-lg bg-slate-100 border border-slate-200 flex flex-col p-2 space-y-1">
                    <div className="h-4 bg-white rounded border border-slate-200" />
                    <div className="flex gap-1.5 flex-1">
                      <div className="w-8 bg-white rounded border border-slate-200" />
                      <div className="flex-1 bg-white rounded border border-slate-200" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaSun className="text-amber-500" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Light Mode</span>
                  </div>
                </div>

                {/* Dark Theme card */}
                <div
                  onClick={() => handleThemeChange("dark")}
                  className={`cursor-pointer rounded-xl border p-4 space-y-3 transition-all ${
                    selectedTheme === "dark"
                      ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/10 ring-2 ring-blue-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="h-28 rounded-lg bg-slate-900 border border-slate-800 flex flex-col p-2 space-y-1">
                    <div className="h-4 bg-slate-850 rounded border border-slate-800" />
                    <div className="flex gap-1.5 flex-1">
                      <div className="w-8 bg-slate-850 rounded border border-slate-800" />
                      <div className="flex-1 bg-slate-850 rounded border border-slate-800" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaMoon className="text-indigo-400" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">Dark Mode</span>
                  </div>
                </div>

                {/* System Theme card */}
                <div
                  onClick={() => handleThemeChange("system")}
                  className={`cursor-pointer rounded-xl border p-4 space-y-3 transition-all ${
                    selectedTheme === "system"
                      ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/10 ring-2 ring-blue-500/10"
                      : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                  }`}
                >
                  <div className="h-28 rounded-lg bg-gradient-to-r from-slate-100 to-slate-900 border border-slate-300 dark:border-slate-700 flex flex-col p-2 space-y-1">
                    <div className="h-4 bg-white/50 rounded" />
                    <div className="flex gap-1.5 flex-1">
                      <div className="w-8 bg-white/50 rounded" />
                      <div className="flex-1 bg-white/50 rounded" />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <FaDesktop className="text-slate-500 dark:text-slate-400" />
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200">System Preferences</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Preferences Tab */}
          {activeTab === "preferences" && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">User Preferences</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Tailor notifications and display properties to your requirements.</p>
              </div>

              <form onSubmit={handlePrefSubmit} className="space-y-6">
                {/* Table Spacing Density */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Table Density</label>
                  <div className="grid grid-cols-3 gap-3">
                    {["compact", "normal", "relaxed"].map((density) => (
                      <button
                        key={density}
                        type="button"
                        onClick={() => setPrefForm({ ...prefForm, table_density: density })}
                        className={`py-2 px-3 border rounded-lg text-xs font-bold capitalize transition-colors ${
                          prefForm.table_density === density
                            ? "border-blue-600 bg-blue-50/20 dark:bg-blue-950/20 text-blue-600 dark:text-blue-400"
                            : "border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/40 text-slate-600 dark:text-slate-400"
                        }`}
                      >
                        {density}
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="border-slate-100 dark:border-slate-800" />

                {/* Notifications Toggles */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Notifications Subscriptions</label>
                  <div className="space-y-3">
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prefForm.email}
                        onChange={(e) => setPrefForm({ ...prefForm, email: e.target.checked })}
                        className="mt-1 rounded text-blue-600 focus:ring-blue-500 h-4 w-4 bg-white dark:bg-slate-900 border-slate-350 dark:border-slate-700"
                      />
                      <div>
                        <span className="text-sm font-semibold text-slate-850 dark:text-slate-200">Email Notifications</span>
                        <p className="text-[11px] text-slate-450 dark:text-slate-500">Receive system activity alerts and reports directly in your inbox.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prefForm.push}
                        onChange={(e) => setPrefForm({ ...prefForm, push: e.target.checked })}
                        className="mt-1 rounded text-blue-600 focus:ring-blue-500 h-4 w-4 bg-white dark:bg-slate-900 border-slate-350 dark:border-slate-700"
                      />
                      <div>
                        <span className="text-sm font-semibold text-slate-850 dark:text-slate-200">Web Push Notifications</span>
                        <p className="text-[11px] text-slate-450 dark:text-slate-500">Trigger browser notification popups for real-time leave updates.</p>
                      </div>
                    </label>

                    <label className="flex items-start gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={prefForm.digest}
                        onChange={(e) => setPrefForm({ ...prefForm, digest: e.target.checked })}
                        className="mt-1 rounded text-blue-600 focus:ring-blue-500 h-4 w-4 bg-white dark:bg-slate-900 border-slate-350 dark:border-slate-700"
                      />
                      <div>
                        <span className="text-sm font-semibold text-slate-850 dark:text-slate-200">Weekly Summary Email Digest</span>
                        <p className="text-[11px] text-slate-450 dark:text-slate-500">Receive a unified summary report of leaves, additions, and operations once per week.</p>
                      </div>
                    </label>
                  </div>
                </div>

                <div className="flex items-center justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
                  <button
                    type="submit"
                    className="px-5 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    Save Preferences
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === "security" && (
            <div className="space-y-8">
              {/* Password change form */}
              <div className="space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Change Account Password</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Regularly update your credentials to safeguard your profile.</p>
                </div>

                <form onSubmit={handlePasswordSubmit} className="space-y-4 max-w-md">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Current Password</label>
                    <input
                      type="password"
                      value={pwdForm.currentPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">New Password</label>
                    <input
                      type="password"
                      value={pwdForm.newPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider block">Confirm New Password</label>
                    <input
                      type="password"
                      value={pwdForm.confirmPassword}
                      onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm font-medium text-slate-800 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    <FaKey size={12} />
                    Update Password
                  </button>
                </form>
              </div>

              <hr className="border-slate-100 dark:border-slate-800" />

              {/* Active Sessions */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Active Login Sessions</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Manage and terminate other active web client sessions.</p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-800/25 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                        <th className="p-3.5 pl-5">IP Address</th>
                        <th className="p-3.5">User Agent</th>
                        <th className="p-3.5">Sign In Date</th>
                        <th className="p-3.5 pr-5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-semibold text-slate-700 dark:text-slate-350">
                      {sessions && sessions.length > 0 ? (
                        sessions.map((sess) => (
                          <tr key={sess.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10">
                            <td className="p-3.5 pl-5 font-mono text-slate-800 dark:text-slate-300">{sess.ip_address || "Unknown"}</td>
                            <td className="p-3.5 truncate max-w-[200px]" title={sess.user_agent}>{sess.user_agent || "Web Portal Session"}</td>
                            <td className="p-3.5">{new Date(sess.created_at || sess.timestamp).toLocaleString()}</td>
                            <td className="p-3.5 pr-5 text-right">
                              <button
                                onClick={() => handleRevokeSession(sess.id)}
                                className="p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg cursor-pointer transition-colors"
                                title="Revoke Login Token"
                              >
                                <FaTrash size={12} />
                              </button>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="p-6 text-center text-slate-400 dark:text-slate-500">No other active sessions detected.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <hr className="border-slate-100 dark:border-slate-800" />

              {/* Login history */}
              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-bold text-slate-800 dark:text-white">Recent Login Activity</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Security audit history tracking authentication operations.</p>
                </div>

                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden max-h-64 overflow-y-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/50 dark:bg-slate-800/25 border-b border-slate-200 dark:border-slate-800 text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 tracking-wider">
                        <th className="p-3.5 pl-5">Status</th>
                        <th className="p-3.5">Details</th>
                        <th className="p-3.5">IP Address</th>
                        <th className="p-3.5 pr-5">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs font-medium text-slate-600 dark:text-slate-350">
                      {loginActivity && loginActivity.length > 0 ? (
                        loginActivity.map((activity) => (
                          <tr key={activity.id} className="hover:bg-slate-50/30 dark:hover:bg-slate-800/10">
                            <td className="p-3.5 pl-5">
                              <span
                                className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                                  activity.action === "USER_LOGIN_SUCCESS"
                                    ? "bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-400"
                                    : "bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-400"
                                }`}
                              >
                                {activity.action === "USER_LOGIN_SUCCESS" ? "Success" : "Failed"}
                              </span>
                            </td>
                            <td className="p-3.5 font-semibold text-slate-850 dark:text-slate-200">{activity.details}</td>
                            <td className="p-3.5 font-mono">{activity.ip_address || "127.0.0.1"}</td>
                            <td className="p-3.5 pr-5 text-slate-400 dark:text-slate-500">{new Date(activity.timestamp || activity.time).toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="p-6 text-center text-slate-400 dark:text-slate-500">No login activity logs available.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Application Tab */}
          {activeTab === "application" && isAdmin && (
            <div className="space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-800 dark:text-white">Database Backup & Restores</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">Perform manual full backup actions or import legacy databases.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Export Card */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">Export Backup</h4>
                    <p className="text-xs text-slate-450 dark:text-slate-500">
                      Download a structured JSON dump of all core database tables, including employees, departments, assets, and leaves.
                    </p>
                  </div>
                  <button
                    onClick={handleExportBackup}
                    className="flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm cursor-pointer transition-colors"
                  >
                    <FaCloudDownloadAlt size={14} />
                    Download System JSON Backup
                  </button>
                </div>

                {/* Import Card */}
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-850 dark:text-slate-200">Import Restore File</h4>
                    <p className="text-xs text-slate-450 dark:text-slate-500">
                      Select a valid EAMS backup JSON file to import records.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="flex items-center justify-center gap-2 border border-dashed border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850 py-3 rounded-lg cursor-pointer text-xs font-bold text-slate-650 dark:text-slate-400">
                      <FaCloudUploadAlt size={14} />
                      Select JSON Backup File
                      <input
                        type="file"
                        accept=".json"
                        onChange={handleImportBackup}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Settings;
