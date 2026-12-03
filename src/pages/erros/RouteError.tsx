import { Link, useRouteError, isRouteErrorResponse } from 'react-router-dom';
import { RefreshCw, ArrowLeft } from 'lucide-react';
import { usePageAccessibility } from '../../hooks/usePageAccessibility';
import Logo from '../../components/common/Logo/Logo';
import Button from '../../components/common/Button/Button';
import styles from './ErrorPage.module.css';

function RouteError() {
    const error = useRouteError();
    const mainRef = usePageAccessibility();

    const status = isRouteErrorResponse(error)
        ? error.status
        : null;

    const notFound = status === 404;
    const forbidden = status === 403;

    const title = notFound
        ? 'Page not found'
        : forbidden
            ? 'Access unavailable'
            : 'Something went wrong';

    const description = notFound
        ? 'The requested page is no longer available.'
        : forbidden
            ? 'You do not have permission to access this resource.'
            : 'An unexpected error occurred. Try refreshing the page or returning to the home page.';

    return (
        <main
            ref={mainRef}
            tabIndex={-1}
            className={styles.page}
        >
            <header className={styles.header}>
                <Link to="/" aria-label="Evalia home">
                    <Logo size="medium" />
                </Link>
            </header>

            <div className={styles.container}>
                <span className={styles.code}>
                    {status ? `Error ${status}` : 'Unexpected error'}
                </span>

                <h1>{title}</h1>

                <p className={styles.description}>
                    {description}
                </p>

                <div className={styles.actions}>
                    <Link
                        to="/"
                        className={styles.secondaryAction}
                    >
                        <ArrowLeft size={18} aria-hidden="true" />
                        Back to home
                    </Link>

                    {!notFound && !forbidden && (
                        <Button
                            size="large"
                            onClick={() => window.location.reload()}
                        >
                            <RefreshCw size={18} aria-hidden="true" />
                            Refresh page
                        </Button>
                    )}
                </div>
            </div>

            <footer className={styles.footer}>
                National Exam Assessment Platform
            </footer>
        </main>
    );
}

export default RouteError;