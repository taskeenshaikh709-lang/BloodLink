import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { DemoBanner } from './components/DemoBanner';
import { Toast } from './components/Toast';
import { ProtectedRoute } from './components/ProtectedRoute';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { HospitalDashboard } from './pages/HospitalDashboard';
import { NewHospitalRequest } from './pages/NewHospitalRequest';
import { RequestTrackingDetails } from './pages/RequestTrackingDetails';
import { BloodBankDashboard } from './pages/BloodBankDashboard';
import { CaregiverDashboard } from './pages/CaregiverDashboard';
import { DonorDashboard } from './pages/DonorDashboard';
import { AdminDashboard } from './pages/AdminDashboard';
import { VerifiedDirectory } from './pages/VerifiedDirectory';
import { HowItWorks } from './pages/HowItWorks';
import { SafetyTransfusion } from './pages/SafetyTransfusion';
import { UserProfile } from './pages/UserProfile';
import { PrivacyTerms } from './pages/PrivacyTerms';
import { DemoPage } from './pages/DemoPage';

function App() {
  return (
    <div className="flex flex-col min-h-screen bg-slate-50 font-sans antialiased text-slate-900">
      <DemoBanner />
      <Navbar />

      <main className="flex-1">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/how-it-works" element={<HowItWorks />} />
          <Route path="/verified-directory" element={<VerifiedDirectory />} />
          <Route path="/safety-transfusion" element={<SafetyTransfusion />} />
          <Route path="/demo" element={<DemoPage />} />

          {/* Role Protected Dashboards */}
          <Route
            path="/hospital"
            element={
              <ProtectedRoute allowedRoles={['hospital', 'admin']}>
                <HospitalDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/hospital/new-request"
            element={
              <ProtectedRoute allowedRoles={['hospital', 'admin']}>
                <NewHospitalRequest />
              </ProtectedRoute>
            }
          />
          <Route
            path="/requests/:id"
            element={
              <ProtectedRoute allowedRoles={['hospital', 'blood_bank', 'public', 'admin']}>
                <RequestTrackingDetails />
              </ProtectedRoute>
            }
          />
          <Route
            path="/blood-bank"
            element={
              <ProtectedRoute allowedRoles={['blood_bank', 'admin']}>
                <BloodBankDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/caregiver"
            element={
              <ProtectedRoute allowedRoles={['public', 'admin']}>
                <CaregiverDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/donor"
            element={
              <ProtectedRoute allowedRoles={['donor', 'admin']}>
                <DonorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* Common Authenticated Routes */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <UserProfile />
              </ProtectedRoute>
            }
          />
          <Route path="/privacy" element={<PrivacyTerms />} />
          <Route path="/terms" element={<PrivacyTerms />} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <Footer />
      <Toast />
    </div>
  );
}

export default App;
