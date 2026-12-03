import { useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

function Logout() {
    const { user, logout } = useAuth();

    useEffect(() => {
        if (user) {
            logout();
        }
    }, [user, logout]);

    if (user) return null;

    return <Navigate to="/login" replace />;
}

export default Logout;