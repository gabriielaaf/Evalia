import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

import { useAuth } from '../../../hooks/useAuth';
import { getDashboardPath } from '../../../utils/auth';

import styles from './BackButton.module.css';

interface BackButtonProps {
    /** Fixed destination. When omitted, returns to the previous page. */
    to?: string;
    label?: string;
}

function BackButton({ to, label = 'Back' }: BackButtonProps) {
    const { user } = useAuth();

    const navigate = useNavigate();
    const location = useLocation();

    const content = (
        <>
            <ArrowLeft size={17} aria-hidden="true" />
            {label}
        </>
    );

    if (to) {
        return (
            <Link to={to} className={styles.back}>
                {content}
            </Link>
        );
    }

    function handleBack() {
        // The key is "default" when the page was opened directly,
        // so there is no previous page inside the app.
        if (location.key === 'default') {
            navigate(user ? getDashboardPath(user.role) : '/');
        } else {
            navigate(-1);
        }
    }

    return (
        <button
            type="button"
            className={styles.back}
            onClick={handleBack}
        >
            {content}
        </button>
    );
}

export default BackButton;
