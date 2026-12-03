import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import type { UserRole } from '../../types/user';

interface ProtectedRouteProps {
    role: UserRole;
}

function ProtectedRoute({ role }: ProtectedRouteProps) {
    const { user } = useAuth();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (user.role !== role) {
        return <Navigate to={getDashboardPath(user.role)} replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;