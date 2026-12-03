import { LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { clearRecovery } from '../../utils/recovery';
import Button from './Button/Button';

function LogoutButton() {
    const { logout } = useAuth();
    const navigate = useNavigate();

    function handleLogout() {
        logout();
        clearRecovery();
        navigate('/login', { replace: true });
    }

    return (
        <Button variant="ghost" onClick={handleLogout}>
            <LogOut size={18} aria-hidden="true" />
            Sign out
        </Button>
    );
}

export default LogoutButton;