import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePageAccessibility } from '../../hooks/usePageAccessibility';
import { getDashboardPath } from '../../utils/auth';
import Logo from '../../components/common/Logo/Logo';
import styles from './ErrorPage.module.css';

function NotFound() {
    const { user } = useAuth();
    const mainRef = usePageAccessibility();

    const destination = user
        ? getDashboardPath(user.role)
        : '/login';

    return (
        <main
            ref={mainRef}
            tabIndex={-1}
            className={styles.page}
        >
            <header className={styles.header}>
                <Link to={destination} aria-label="Evalia home">
                    <Logo size="medium" />
                </Link>
            </header>

            <div className={styles.container}>
                <span className={styles.code}>
                    Error 404
                </span>

                <h1>Page not found</h1>

                <p className={styles.description}>
                    The page you are looking for does not exist,
                    may have been moved or is no longer available.
                </p>

                <div className={styles.actions}>
                    <Link
                        to={destination}
                        className={styles.primaryAction}
                    >
                        <ArrowLeft size={18} aria-hidden="true" />

                        {user ? 'Back to my exams' : 'Back to sign in'}
                    </Link>
                </div>
            </div>

            <footer className={styles.footer}>
                National Exam Assessment Platform
            </footer>
        </main>
    );
}

export default NotFound;