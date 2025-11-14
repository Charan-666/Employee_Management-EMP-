import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import employeeSlice from './slices/employeeSlice';
import attendanceSlice from './slices/attendanceSlice';
import leaveSlice from './slices/leaveSlice';
import projectSlice from './slices/projectSlice';
import performanceSlice from './slices/performanceSlice';
import communicationSlice from './slices/communicationSlice';
import expenseSlice from './slices/expenseSlice';
import payrollSlice from './slices/payrollSlice';
import offboardingSlice from './slices/offboardingSlice';
import onboardingSlice from './slices/onboardingSlice';
import notificationSlice from './slices/notificationSlice';
import departmentSlice from './slices/departmentSlice';
import designationSlice from './slices/designationSlice';

export const store = configureStore({
  reducer: {
    auth: authSlice,
    employee: employeeSlice,
    attendance: attendanceSlice,
    leave: leaveSlice,
    project: projectSlice,
    performance: performanceSlice,
    communication: communicationSlice,
    expense: expenseSlice,
    payroll: payrollSlice,
    offboarding: offboardingSlice,
    onboarding: onboardingSlice,
    notification: notificationSlice,
    department: departmentSlice,
    designation: designationSlice,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;