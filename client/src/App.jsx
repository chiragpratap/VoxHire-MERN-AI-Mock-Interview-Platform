 import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Protected from './components/Protected';
import Dashboard from './pages/Dashboard';
import Auth from './pages/Auth';
import Interview from './pages/Interview';
import Report from './pages/Report';

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route
            path="/"
            element={<Protected><Dashboard /></Protected>}
          />

          <Route
            path="/login"
            element={<Auth mode="login" />}
          />

          <Route
            path="/signup"
            element={<Auth mode="signup" />}
          />

          <Route
            path="/interview/:id"
            element={<Protected><Interview /></Protected>}
          />

          <Route
            path="/report/:id"
            element={<Protected><Report /></Protected>}
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
