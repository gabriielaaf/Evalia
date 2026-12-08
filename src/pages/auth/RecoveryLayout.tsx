import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import AuthLayout from './AuthLayout';
import styles from './Login.module.css';

interface RecoveryLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
}

function RecoveryLayout({
    title,
    description,
    children,
}: RecoveryLayoutProps) {
    return (
        <AuthLayout
            title={title}
            description={description}
        >
            {children}

            <div className={styles.support}>
                <Link
                    to="/login"
                    className={styles.backLink}
                >
                    <ArrowLeft size={16} aria-hidden="true" />
                    Back to sign in
                </Link>
            </div>
        </AuthLayout>
    );
}

export default RecoveryLayout;