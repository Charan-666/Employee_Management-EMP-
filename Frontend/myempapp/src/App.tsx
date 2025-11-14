import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider } from 'react-redux';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { store } from './store/store';
import { responsiveTheme } from './theme/responsive';
import Layout from './components/Layout/Layout';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import TestConnection from './pages/TestConnection';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import LeaveRequests from './pages/LeaveRequests';
import Projects from './pages/Projects';
import Performance from './pages/Performance';
import Communications from './pages/Communications';
import ExpenseClaims from './pages/ExpenseClaims';
import Payroll from './pages/Payroll';
import Offboarding from './pages/Offboarding';
import OnboardingComplete from './pages/OnboardingComplete';
import OnboardingInitiate from './pages/OnboardingInitiate';
import ResendOnboarding from './pages/ResendOnboarding';
import Profile from './pages/Profile';
import Organization from './pages/Organization';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Provider store={store}>
      <ThemeProvider theme={responsiveTheme}>
        <CssBaseline />
        <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<Login />} />
            <Route path="/test" element={<TestConnection />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/onboarding/complete" element={<OnboardingComplete />} />
            <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<Navigate to="/app/dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="employees" element={<Employees />} />
              <Route path="organization" element={<Organization />} />
              <Route path="attendance" element={<Attendance />} />
              <Route path="leave-requests" element={<LeaveRequests />} />
              <Route path="projects" element={<Projects />} />
              <Route path="performance" element={<Performance />} />
              <Route path="communications" element={<Communications />} />
              <Route path="expense-claims" element={<ExpenseClaims />} />
              <Route path="payroll" element={<Payroll />} />
              <Route path="offboarding" element={<Offboarding />} />
              <Route path="onboarding" element={<OnboardingInitiate />} />
              <Route path="resend-onboarding" element={<ResendOnboarding />} />
              <Route path="profile" element={<Profile />} />
            </Route>
          </Routes>
        </Router>
        <ToastContainer
          position="top-right"
          autoClose={5000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
        />
      </ThemeProvider>
    </Provider>
  );
}

export default App;