import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Income from './pages/Income';
import Expense from './pages/Expense';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ProtectedRoute from './components/ProtectedRoute';
import api from './utils/api';

const App = () => {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [checkingAuth, setCheckingAuth] = useState(!!localStorage.getItem('token'));

  const clearAuth = () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    setUser(null);
    setToken(null);
  };

  const handleLogin = (userData, tokenValue) => {
    setUser(userData);
    setToken(tokenValue);
  };

  const handleLogout = () => {
    clearAuth();
  };

  // Verify the token on first load / refresh, and keep user data fresh
  useEffect(() => {
    const verify = async () => {
      if (!token) {
        setCheckingAuth(false);
        return;
      }
      try {
        const { data } = await api.get('/user/me');
        if (data.success) {
          setUser(data.user);
          localStorage.setItem('user', JSON.stringify(data.user));
        }
      } catch {
        clearAuth();
      } finally {
        setCheckingAuth(false);
      }
    };
    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <Routes>
      <Route
        path="/login"
        element={
          token ? <Navigate to="/" replace /> : <Login onLogin={handleLogin} />
        }
      />
      <Route
        path="/signup"
        element={
          token ? <Navigate to="/" replace /> : <Signup onLogin={handleLogin} />
        }
      />

      <Route
        element={
          <ProtectedRoute token={token}>
            <Layout onLogout={handleLogout} user={user} setUser={setUser} />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/profile" element={<Profile />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App
