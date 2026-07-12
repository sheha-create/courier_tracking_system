import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import AIChatWidget from './components/AIChatWidget';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Track from './pages/Track';
import Couriers from './pages/Couriers';
import Agents from './pages/Agents';
import Profile from './pages/Profile';
import { Toaster } from 'react-hot-toast';

// Route helper to protect pages
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();

  if (loading) return <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh' }}>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/track" replace />;

  return children;
};

function MainApp() {
  const { user } = useAuth();

  return (
    <>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: 'var(--bg-secondary)',
          color: 'var(--text-primary)',
          border: '1px solid var(--border-color)',
          fontFamily: 'var(--font-sans)',
        }
      }} />
      <Navbar />
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/login" element={!user ? <Login /> : <Navigate to="/track" />} />
          <Route path="/register" element={!user ? <Register /> : <Navigate to="/track" />} />
          
          <Route path="/track" element={<Track />} />
          <Route path="/track/:id" element={<Track />} />

          <Route path="/couriers" element={
            <ProtectedRoute>
              <Couriers />
            </ProtectedRoute>
          } />

          <Route path="/profile" element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Dashboard />
            </ProtectedRoute>
          } />

          <Route path="/agents" element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <Agents />
            </ProtectedRoute>
          } />

          {/* Fallback routing */}
          <Route path="*" element={<Navigate to="/track" replace />} />
        </Routes>
      </div>
      <AIChatWidget />
    </>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <MainApp />
      </AuthProvider>
    </Router>
  );
}

export default App;
