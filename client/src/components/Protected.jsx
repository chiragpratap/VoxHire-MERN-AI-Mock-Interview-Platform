 
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

export default function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="shell muted">
        Loading your workspace…
      </div>
    );
  }

  return user
    ? children
    : <Navigate to="/login" replace />;
}
