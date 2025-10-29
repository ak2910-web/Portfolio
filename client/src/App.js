import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import Layout from './components/Layout';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Candidates from './pages/Candidates';
import Jobs from './pages/Jobs';
import Shortlist from './pages/Shortlist';
import Profile from './pages/Profile';
import LoadingSpinner from './components/LoadingSpinner';

function App() {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      {/* Public home route */}
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        
        {/* Protected routes - redirect to login if not authenticated */}
        <Route
          path="dashboard"
          element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" state={{ from: '/dashboard' }} />}
        />
        <Route
          path="candidates"
          element={isAuthenticated ? <Candidates /> : <Navigate to="/login" state={{ from: '/candidates' }} />}
        />
        <Route
          path="jobs"
          element={isAuthenticated ? <Jobs /> : <Navigate to="/login" state={{ from: '/jobs' }} />}
        />
        <Route
          path="shortlist"
          element={isAuthenticated ? <Shortlist /> : <Navigate to="/login" state={{ from: '/shortlist' }} />}
        />
        <Route
          path="profile"
          element={isAuthenticated ? <Profile /> : <Navigate to="/login" state={{ from: '/profile' }} />}
        />
      </Route>
    </Routes>
  );
}

export default App;