import type { ReactNode } from 'react';
import styles from './Badge.module.css';

interface BadgeProps {
    children: ReactNode;
    variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
}

function Badge({ children, variant = 'neutral' }: BadgeProps) {
    return (
        <span className={`${styles.badge} ${styles[variant]}`}>
            <span className={styles.dot} aria-hidden="true" />
            {children}
        </span>
    );
}

export default Badge;