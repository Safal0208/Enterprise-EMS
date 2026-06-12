import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

/* Dashboard */
import Dashboard from "../pages/Dashboard/Dashboard";

/* Employees */
import EmployeeList from "../pages/Employees/EmployeeList";
import CreateEmployee from "../pages/Employees/CreateEmployee";
import EditEmployee from "../pages/Employees/EditEmployee";
import EmployeeProfile from "../pages/Employees/EmployeeProfile";

/* Departments */
import DepartmentList from "../pages/Departments/DepartmentList";
import CreateDepartment from "../pages/Departments/CreateDepartment";

/* Assets */
import AssetList from "../pages/Assets/AssetList";
import CreateAsset from "../pages/Assets/CreateAsset";
import AssetAllocation from "../pages/Assets/AssetAllocation";

/* Leaves */
import ApplyLeave from "../pages/Leaves/ApplyLeave";
import LeaveHistory from "../pages/Leaves/LeaveHistory";
import LeaveApproval from "../pages/Leaves/LeaveApproval";

/* Reports */
import Reports from "../pages/Reports/Reports";

/* Notifications */
import Notifications from "../pages/Notifications/Notifications";

/* Skills */
import SkillsList from "../pages/Skills/SkillsList";

/* Settings */
import Settings from "../pages/Settings/Settings";

/* Payroll */
import PayrollDashboard from "../pages/Payroll/PayrollDashboard";
import SalaryStructure from "../pages/Payroll/SalaryStructure";
import PayrollProcessing from "../pages/Payroll/PayrollProcessing";
import EmployeePayroll from "../pages/Payroll/EmployeePayroll";
import Payslips from "../pages/Payroll/Payslips";
import PayrollReports from "../pages/Payroll/PayrollReports";

/* Auth */
import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/Signup";
import ForgetPassword from "../pages/Auth/ForgetPassword";
import ResetPassword from "../pages/Auth/ResetPassword";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Authentication Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgetPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      {/* Main Layout Routes */}
      <Route path="/" element={<MainLayout />}>
        {/* Dashboard */}
        <Route index element={<Dashboard />} />

        {/* Employees */}
        <Route path="employees" element={<EmployeeList />} />
        <Route path="employees/create" element={<CreateEmployee />} />
        <Route path="employees/edit/:id" element={<EditEmployee />} />
        <Route path="employees/:id" element={<EmployeeProfile />} />

        {/* Departments */}
        <Route path="departments" element={<DepartmentList />} />
        <Route
          path="departments/create"
          element={<CreateDepartment />}
        />

        {/* Assets */}
        <Route path="assets" element={<AssetList />} />
        <Route path="assets/create" element={<CreateAsset />} />
        <Route
          path="assets/allocation"
          element={<AssetAllocation />}
        />

        {/* Leaves */}
        <Route path="leave/apply" element={<ApplyLeave />} />
        <Route path="leave/history" element={<LeaveHistory />} />
        <Route path="leave/approval" element={<LeaveApproval />} />

        {/* Skills */}
        <Route path="skills" element={<SkillsList />} />

        {/* Reports */}
        <Route path="reports" element={<Reports />} />

        {/* Notifications */}
        <Route
          path="notifications"
          element={<Notifications />}
        />

        {/* Settings */}
        <Route path="settings" element={<Settings />} />

        {/* Payroll */}
        <Route path="payroll" element={<PayrollDashboard />} />
        <Route path="payroll/salary-structure" element={<SalaryStructure />} />
        <Route path="payroll/processing" element={<PayrollProcessing />} />
        <Route path="payroll/employees" element={<EmployeePayroll />} />
        <Route path="payroll/payslips" element={<Payslips />} />
        <Route path="payroll/reports" element={<PayrollReports />} />
      </Route>

      {/* Catch All */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;