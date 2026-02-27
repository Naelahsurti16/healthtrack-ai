import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import HealthTracking from './pages/HealthTracking';
import Analytics from './pages/Analytics';
import Goals from './pages/Goals';
import Leaderboards from './pages/Leaderboards';
import Community from './pages/Community';
import ClubActivities from './pages/ClubActivities';
import Medical from './pages/Medical';
import DietExercise from './pages/DietExercise';
import Profile from './pages/Profile';
import Layout from './components/Layout';

const PrivateRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return user ? <>{children}</> : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <PrivateRoute>
                <Layout>
                  <Dashboard />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/track"
            element={
              <PrivateRoute>
                <Layout>
                  <HealthTracking />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <PrivateRoute>
                <Layout>
                  <Analytics />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/goals"
            element={
              <PrivateRoute>
                <Layout>
                  <Goals />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/leaderboards"
            element={
              <PrivateRoute>
                <Layout>
                  <Leaderboards />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/community"
            element={
              <PrivateRoute>
                <Layout>
                  <Community />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/club-activities"
            element={
              <PrivateRoute>
                <Layout>
                  <ClubActivities />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/medical"
            element={
              <PrivateRoute>
                <Layout>
                  <Medical />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/diet-exercise"
            element={
              <PrivateRoute>
                <Layout>
                  <DietExercise />
                </Layout>
              </PrivateRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Layout>
                  <Profile />
                </Layout>
              </PrivateRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
