import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box, CircularProgress } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

import { useAppDispatch, useAppSelector } from '@hooks/redux';
import { loadStoredAuth } from '@store/slices/authSlice';
import { initializeUI } from '@store/slices/uiSlice';

// Layout Components
import Layout from '@components/layout/Layout';
import AuthLayout from '@components/layout/AuthLayout';

// Page Components
import LoginPage from '@pages/LoginPage';
import RegisterPage from '@pages/RegisterPage';
import DashboardPage from '@pages/DashboardPage';
import OnboardingPage from '@pages/OnboardingPage';
import CVDAssessmentPage from '@pages/CVDAssessmentPage';
import ASCVDAssessmentPage from '@pages/ASCVDAssessmentPage';
import ASCVDResultsPage from '@pages/ASCVDResultsPage';
import ASCVDHistoryPage from '@pages/ASCVDHistoryPage';
import HealthTrackingPage from '@pages/HealthTrackingPage';
import MedicationsPage from '@pages/MedicationsPage';
import BusinessDirectoryPage from '@pages/BusinessDirectoryPage';
import ProfilePage from '@pages/ProfilePage';
import NotFoundPage from '@pages/NotFoundPage';

// Route protection component
interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresAuth?: boolean;
  requiresOnboarding?: boolean;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiresAuth = true,
  requiresOnboarding = false,
}) => {
  const { isAuthenticated, hasCompletedOnboarding } = useAppSelector((state) => state.auth);

  if (requiresAuth && !isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiresOnboarding && !hasCompletedOnboarding) {
    return <Navigate to="/onboarding" replace />;
  }

  if (!requiresAuth && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

// Loading component
const AppLoading: React.FC = () => (
  <Box
    display="flex"
    justifyContent="center"
    alignItems="center"
    minHeight="100vh"
    bgcolor="background.default"
  >
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5 }}
    >
      <CircularProgress size={40} thickness={4} />
    </motion.div>
  </Box>
);

const App: React.FC = () => {
  const dispatch = useAppDispatch();
  const { isAuthenticated, hasCompletedOnboarding } = useAppSelector((state) => state.auth);
  const { loading } = useAppSelector((state) => state.ui);
  
  const [isInitialized, setIsInitialized] = React.useState(false);

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize UI state (theme, etc.)
        dispatch(initializeUI());
        
        // Try to load stored authentication
        await dispatch(loadStoredAuth()).unwrap();
      } catch (error) {
        // User is not authenticated - this is fine
        console.log('No stored authentication found');
      } finally {
        setIsInitialized(true);
      }
    };

    initializeApp();
  }, [dispatch]);

  // Show loading screen while app is initializing
  if (!isInitialized || loading.global) {
    return <AppLoading />;
  }

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public routes */}
        <Route
          path="/login"
          element={
            <ProtectedRoute requiresAuth={false}>
              <AuthLayout>
                <LoginPage />
              </AuthLayout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/register"
          element={
            <ProtectedRoute requiresAuth={false}>
              <AuthLayout>
                <RegisterPage />
              </AuthLayout>
            </ProtectedRoute>
          }
        />

        {/* Onboarding route */}
        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requiresAuth={true} requiresOnboarding={false}>
              {!hasCompletedOnboarding ? (
                <OnboardingPage />
              ) : (
                <Navigate to="/dashboard" replace />
              )}
            </ProtectedRoute>
          }
        />

        {/* Protected routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <DashboardPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/cvd-assessment"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <CVDAssessmentPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ascvd-assessment"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <ASCVDAssessmentPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ascvd-results"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <ASCVDResultsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/ascvd-history"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <ASCVDHistoryPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/health-tracking"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <HealthTrackingPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/medications"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <MedicationsPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/business-directory"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <BusinessDirectoryPage />
              </Layout>
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute requiresOnboarding={true}>
              <Layout>
                <ProfilePage />
              </Layout>
            </ProtectedRoute>
          }
        />

        {/* Default redirects */}
        <Route
          path="/"
          element={
            <Navigate
              to={
                isAuthenticated
                  ? hasCompletedOnboarding
                    ? "/dashboard"
                    : "/onboarding"
                  : "/login"
              }
              replace
            />
          }
        />

        {/* 404 Page */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AnimatePresence>
  );
};

export default App;