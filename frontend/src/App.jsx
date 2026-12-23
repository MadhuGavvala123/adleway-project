import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import BusinessFormPage from './pages/BusinessFormPage';
import TemplatesPage from './pages/TemplatesPage';
import PublicSitePage from './pages/PublicSitePage';

function BuilderShell({ children }) {
  return (
    <>
      <Navbar />
      {children}
    </>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/site/:slug" element={<PublicSitePage />} />

          <Route
            path="/"
            element={
              <BuilderShell>
                <LandingPage />
              </BuilderShell>
            }
          />
          <Route
            path="/login"
            element={
              <BuilderShell>
                <LoginPage />
              </BuilderShell>
            }
          />
          <Route
            path="/register"
            element={
              <BuilderShell>
                <RegisterPage />
              </BuilderShell>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <BuilderShell>
                  <DashboardPage />
                </BuilderShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/business-form"
            element={
              <ProtectedRoute>
                <BuilderShell>
                  <BusinessFormPage />
                </BuilderShell>
              </ProtectedRoute>
            }
          />
          <Route
            path="/templates"
            element={
              <ProtectedRoute>
                <BuilderShell>
                  <TemplatesPage />
                </BuilderShell>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
