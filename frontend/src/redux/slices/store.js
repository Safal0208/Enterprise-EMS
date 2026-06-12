import { configureStore } from "@reduxjs/toolkit";

import authReducer from "./authSlice";
import employeeReducer from "./employeeSlice";
import departmentReducer from "./departmentSlice";
import assetReducer from "./assetSlice";
import leaveReducer from "./leaveSlice";
import notificationReducer from "./notificationSlice";
import skillReducer from "./skillSlice";
import settingsReducer from "./settingsSlice";
import payrollReducer from "./payrollSlice";

export const store = configureStore({
    reducer: {
        auth: authReducer,
        employees: employeeReducer,
        departments: departmentReducer,
        assets: assetReducer,
        leaves: leaveReducer,
        notifications: notificationReducer,
        skills: skillReducer,
        settings: settingsReducer,
        payroll: payrollReducer,
    },
});