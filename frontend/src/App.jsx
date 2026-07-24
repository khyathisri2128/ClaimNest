import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import FloatingAIBot from './components/FloatingAIBot';
import ProtectedRoute from './components/ProtectedRoute';

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.substring(1));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}

// Lazy-load pages for performance optimization
const LandingPage = lazy(() => import('./pages/LandingPage'));
const FeaturesPage = lazy(() => import('./pages/FeaturesPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const InsurancePage = lazy(() => import('./pages/InsurancePage'));
const Login = lazy(() => import('./pages/Login'));
const Signup = lazy(() => import('./pages/Signup'));
const CustomerDashboard = lazy(() => import('./pages/CustomerDashboard'));
const AgentDashboard = lazy(() => import('./pages/AgentDashboard'));
const AgentConsolePage = lazy(() => import('./pages/AgentConsolePage'));
const AgentStrategy = lazy(() => import('./pages/AgentStrategy'));
const AddAgent = lazy(() => import('./pages/AddAgent'));

// Page-level loading skeleton
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-[#0c2d57] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-400">Loading...</p>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen bg-slate-50">
        <Navbar />
        <main className="flex-1">
          <Suspense fallback={<PageLoader />}>
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/insurance/:type" element={<InsurancePage />} />
              <Route path="/insurance" element={<Navigate to="/insurance/health" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />

              {/* Customer Protected Routes */}
              <Route
                path="/customer/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/customer/file-claim"
                element={
                  <ProtectedRoute allowedRoles={['Customer']}>
                    <CustomerDashboard />
                  </ProtectedRoute>
                }
              />

              {/* Agent Protected Routes */}
              <Route
                path="/agent/dashboard"
                element={
                  <ProtectedRoute allowedRoles={['Agent']}>
                    <AgentConsolePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agent/console"
                element={
                  <ProtectedRoute allowedRoles={['Agent']}>
                    <AgentDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/agent/strategy"
                element={
                  <ProtectedRoute allowedRoles={['Agent']}>
                    <AgentStrategy />
                  </ProtectedRoute>
                }
              />

              {/* Admin Protected Routes */}
              <Route
                path="/admin/add-agent"
                element={
                  <ProtectedRoute allowedRoles={['Admin']}>
                    <AddAgent />
                  </ProtectedRoute>
                }
              />

              {/* Catch-all - redirect unknown routes to home */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
        <FloatingAIBot />
      </div>
    </Router>
  );
}

export default App;
