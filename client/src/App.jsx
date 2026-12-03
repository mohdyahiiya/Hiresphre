import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';

import { fetchCurrentUser } from './store/slices/authSlice';
import { fetchNotifications } from './store/slices/notificationSlice';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import ProtectedRoute from './components/common/ProtectedRoute';
import DashboardLayout from './components/common/DashboardLayout';

import HomePage from './pages/HomePage';
import JobsPage from './pages/JobsPage';
import JobDetailsPage from './pages/JobDetailsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import AccountSettingsPage from './pages/auth/AccountSettingsPage';
import NotificationsPage from './pages/shared/NotificationsPage';

import CandidateDashboard from './pages/candidate/CandidateDashboard';
import CandidateProfilePage from './pages/candidate/CandidateProfilePage';
import SavedJobsPage from './pages/candidate/SavedJobsPage';
import MyApplicationsPage from './pages/candidate/MyApplicationsPage';
import CandidateInterviewsPage from './pages/candidate/CandidateInterviewsPage';

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import CompanyProfilePage from './pages/recruiter/CompanyProfilePage';
import ManageJobsPage from './pages/recruiter/ManageJobsPage';
import JobApplicantsPage from './pages/recruiter/JobApplicantsPage';
import RecruiterInterviewsPage from './pages/recruiter/RecruiterInterviewsPage';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminCompaniesPage from './pages/admin/AdminCompaniesPage';
import AdminJobsPage from './pages/admin/AdminJobsPage';
import AdminReportsLogsPage from './pages/admin/AdminReportsLogsPage';

import './App.css';

export default function App() {
  const dispatch = useDispatch();
  const { token, user } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token && !user) {
      dispatch(fetchCurrentUser());
    }
  }, [token, user, dispatch]);

  useEffect(() => {
    if (user) {
      dispatch(fetchNotifications());
    }
  }, [user, dispatch]);

  return (
    <div className="app-wrapper">
      <Navbar />
      <main className="app-main">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobsPage />} />
          <Route path="/jobs/:id" element={<JobDetailsPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

          {/* Shared Authenticated Routes */}
          <Route element={<ProtectedRoute allowedRoles={['candidate', 'recruiter', 'admin']} />}>
            <Route element={<DashboardLayout />}>
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/account-settings" element={<AccountSettingsPage />} />
            </Route>
          </Route>

          {/* Candidate Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['candidate']} />}>
            <Route path="/candidate" element={<DashboardLayout />}>
              <Route index element={<CandidateDashboard />} />
              <Route path="profile" element={<CandidateProfilePage />} />
              <Route path="saved" element={<SavedJobsPage />} />
              <Route path="applications" element={<MyApplicationsPage />} />
              <Route path="interviews" element={<CandidateInterviewsPage />} />
            </Route>
          </Route>

          {/* Recruiter Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['recruiter']} />}>
            <Route path="/recruiter" element={<DashboardLayout />}>
              <Route index element={<RecruiterDashboard />} />
              <Route path="company" element={<CompanyProfilePage />} />
              <Route path="jobs" element={<ManageJobsPage />} />
              <Route path="jobs/:jobId/applicants" element={<JobApplicantsPage />} />
              <Route path="interviews" element={<RecruiterInterviewsPage />} />
            </Route>
          </Route>

          {/* Admin Protected Routes */}
          <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
            <Route path="/admin" element={<DashboardLayout />}>
              <Route index element={<AdminDashboard />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="companies" element={<AdminCompaniesPage />} />
              <Route path="jobs" element={<AdminJobsPage />} />
              <Route path="reports" element={<AdminReportsLogsPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
