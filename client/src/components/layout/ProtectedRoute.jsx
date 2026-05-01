import { Navigate } from 'react-router-dom';
import { Skeleton } from '../ui/Skeleton';
import { useAuth } from '../../state/AuthContext';

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-background p-6">
        <div className="w-full max-w-sm space-y-4">
          <Skeleton className="h-12" />
          <Skeleton className="h-32" />
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  return children;
}
