import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { useAuthStore } from './stores/authStore';

// Public Pages
import { LandingPage } from './pages/public/LandingPage';
import { MedicinesPage } from './pages/public/MedicinesPage';
import { PathologyPage } from './pages/public/PathologyPage';
import { LoginPage } from './pages/public/LoginPage';
import { RegisterPage } from './pages/public/RegisterPage';
import Logout from './pages/public/Logout';
import { UnauthorizedPage } from './pages/public/UnauthorizedPage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { AboutPage } from './pages/public/AboutPage';
import { ContactPage } from './pages/public/ContactPage';
import { FaqPage } from './pages/public/FaqPage';
import { PrivacyPolicyPage } from './pages/public/PrivacyPolicyPage';
import { TermsPage } from './pages/public/TermsPage';

// Patient Portal
import { PatientDashboard } from './pages/patient/PatientDashboard';

// Admin / Staff / Pharmacist / Pathologist Portal
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import { AdminUsersPage } from './pages/admin/AdminUsersPage';
import { AdminPatientsPage } from './pages/admin/AdminPatientsPage';
import { AdminMedicinesPage } from './pages/admin/AdminMedicinesPage';
import { AdminCategoriesPage } from './pages/admin/AdminCategoriesPage';
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage';
import { AdminOrdersPage } from './pages/admin/AdminOrdersPage';
import { AdminPathologyPage } from './pages/admin/AdminPathologyPage';
import { AdminReportsPage } from './pages/admin/AdminReportsPage';
import { AdminOffersPage } from './pages/admin/AdminOffersPage';
import { AdminAuditLogsPage } from './pages/admin/AdminAuditLogsPage';

const STAFF_ROLES = ['SUPER_ADMIN', 'ADMIN', 'PHARMACIST', 'PATHOLOGIST', 'STAFF'] as const;

const App: React.FC = () => {
  const { checkAuth } = useAuthStore();

  useEffect(() => {
    checkAuth().catch(() => {
      // Unauthenticated visitor on public page
    });
  }, [checkAuth]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/medicines" element={<MedicinesPage />} />
      <Route path="/catalog" element={<Navigate to="/medicines" replace />} />
      <Route path="/pathology" element={<PathologyPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/faq" element={<FaqPage />} />
      <Route path="/privacy-policy" element={<PrivacyPolicyPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/logout" element={<Logout />} />
      <Route path="/unauthorized" element={<UnauthorizedPage />} />

      {/* Patient Portal */}
      <Route element={<ProtectedRoute allowedRoles={['PATIENT', 'ADMIN', 'SUPER_ADMIN']} />}>
        <Route path="/patient" element={<Navigate to="/patient/dashboard" replace />} />
        <Route path="/patient/dashboard" element={<PatientDashboard />} />
      </Route>

      {/* Admin / Pharmacist / Pathologist / Staff Portal */}
      <Route element={<ProtectedRoute allowedRoles={[...STAFF_ROLES]} />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/patients" element={<AdminPatientsPage />} />
        <Route path="/admin/medicines" element={<AdminMedicinesPage />} />
        <Route path="/admin/categories" element={<AdminCategoriesPage />} />
        <Route path="/admin/inventory" element={<AdminInventoryPage />} />
        <Route path="/admin/orders" element={<AdminOrdersPage />} />
        <Route path="/admin/pathology" element={<AdminPathologyPage />} />
        <Route path="/admin/reports" element={<AdminReportsPage />} />
        <Route path="/admin/offers" element={<AdminOffersPage />} />
        <Route path="/admin/audit" element={<AdminAuditLogsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};

export default App;
