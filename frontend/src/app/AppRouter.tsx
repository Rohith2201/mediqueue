import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { PatientDashboard } from '../pages/PatientDashboard';
import { DoctorDashboard } from '../pages/DoctorDashboard';
import { DoctorProfilePage } from '../pages/DoctorProfilePage';
import { DoctorDailyAppointmentsPage } from '../pages/DoctorDailyAppointmentsPage';
import { DoctorAvailabilityPage } from '../pages/DoctorAvailabilityPage';
import { DoctorLiveQueuePage } from '../pages/DoctorLiveQueuePage';
import { AdminDashboard } from '../pages/AdminDashboard';
import { DoctorApprovalPage } from '../pages/DoctorApprovalPage';
import { DoctorManagementPage } from '../pages/DoctorManagementPage';
import { AdminAnalyticsPage } from '../pages/AdminAnalyticsPage';
import { AdminAppointmentManagementPage } from '../pages/AdminAppointmentManagementPage';
import { PatientBookingPage } from '../pages/PatientBookingPage';
import { SupportPage } from '../pages/SupportPage';
import { DoctorDirectoryPage } from '../pages/DoctorDirectoryPage';

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/dashboard" element={<AppShell />}>
        <Route
          path="patient"
          element={
            <ProtectedRoute allowed={['PATIENT']}>
              <PatientDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/booking"
          element={
            <ProtectedRoute allowed={['PATIENT']}>
              <PatientBookingPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="patient/doctors"
          element={
            <ProtectedRoute allowed={['PATIENT']}>
              <DoctorDirectoryPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor"
          element={
            <ProtectedRoute allowed={['DOCTOR']}>
              <DoctorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/appointments"
          element={
            <ProtectedRoute allowed={['DOCTOR']}>
              <DoctorDailyAppointmentsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/availability"
          element={
            <ProtectedRoute allowed={['DOCTOR']}>
              <DoctorAvailabilityPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/queue"
          element={
            <ProtectedRoute allowed={['DOCTOR']}>
              <DoctorLiveQueuePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="doctor/profile"
          element={
            <ProtectedRoute allowed={['DOCTOR']}>
              <DoctorProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin"
          element={
            <ProtectedRoute allowed={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/approvals"
          element={
            <ProtectedRoute allowed={['ADMIN']}>
              <DoctorApprovalPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/doctors"
          element={
            <ProtectedRoute allowed={['ADMIN']}>
              <DoctorManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/analytics"
          element={
            <ProtectedRoute allowed={['ADMIN']}>
              <AdminAnalyticsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="admin/appointments"
          element={
            <ProtectedRoute allowed={['ADMIN']}>
              <AdminAppointmentManagementPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="support"
          element={
            <ProtectedRoute allowed={['PATIENT', 'DOCTOR', 'ADMIN']}>
              <SupportPage />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
