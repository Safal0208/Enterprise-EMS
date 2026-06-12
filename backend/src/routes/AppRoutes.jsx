import React from "react";
import {
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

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

/* Auth */
import Login from "../pages/Auth/Login";
import Signup from "../pages/Auth/Signup";
import ForgetPassword from "../pages/Auth/ForgetPassword";
import ResetPassword from "../pages/Auth/ResetPassword";

const AppRoutes = () => {
  return (
    <Routes>

      {/* Auth */}

      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/signup"
        element={<Signup />}
      />

      <Route
        path="/forgot-password"
        element={<ForgetPassword />}
      />

      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      {/* Main Layout */}

      <Route
        path="/"
        element={<MainLayout />}
      >
        <Route
          index
          element={<Dashboard />}
        />

        {/* Employees */}

        <Route
          path="employees"
          element={<EmployeeList />}
        />

        <Route
          path="employees/create"
          element={<CreateEmployee />}
        />

        <Route
          path="employees/edit/:id"
          element={<EditEmployee />}
        />

        <Route
          path="employees/:id"
          element={<EmployeeProfile />}
        />

        {/* Departments */}

        <Route
          path="departments"
          element={<DepartmentList />}
        />

        <Route
          path="departments/create"
          element={<CreateDepartment />}
        />

        {/* Assets */}

        <Route
          path="assets"
          element={<AssetList />}
        />

        <Route
          path="assets/create"
          element={<CreateAsset />}
        />

        <Route
          path="assets/allocation"
          element={<AssetAllocation />}
        />

        {/* Leaves */}

        <Route
          path="leave/apply"
          element={<ApplyLeave />}
        />

        <Route
          path="leave/history"
          element={<LeaveHistory />}
        />

        <Route
          path="leave/approval"
          element={<LeaveApproval />}
        />

        {/* Reports */}

        <Route
          path="reports"
          element={<Reports />}
        />

        {/* Notifications */}

        <Route
          path="notifications"
          element={<Notifications />}
        />
      </Route>

      <Route
        path="*"
        element={<Navigate to="/" />}
      />

    </Routes>
  );
};

export default AppRoutes;