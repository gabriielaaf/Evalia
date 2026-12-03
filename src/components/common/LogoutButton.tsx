import { useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import Button from './Button/Button';

function LogoutButton() {
    const navigate = useNavigate();

    return (
        <Button
            variant="outline"
            size="small"
            onClick={() => navigate('/logout', { replace: true })}
        >
            <LogOut size={16} aria-hidden="true" />
            Sign out
        </Button>
    );
}

export default LogoutButton;