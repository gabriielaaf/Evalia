import { CircleCheck, CircleAlert, TriangleAlert, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';
import styles from './Alert.module.css';

interface AlertProps {
    variant?: 'success' | 'warning' | 'error' | 'info';
    title?: string;
    children: ReactNode;
    onClose?: () => void;
}

const icons = {
    success: CircleCheck,
    warning: TriangleAlert,
    error: CircleAlert,
    info: Info,
};

function Alert({
    variant = 'info',
    title,
    children,
    onClose,
}: AlertProps) {
    const Icon = icons[variant];

    return (
        <div
            className={`${styles.alert} ${styles[variant]}`}
            role={variant === 'error' ? 'alert' : 'status'}
        >
            <Icon size={20} className={styles.icon} aria-hidden="true" />

            <div className={styles.content}>
                {title && (
                    <span className={styles.title}>{title}</span>
                )}

                <div className={styles.message}>{children}</div>
            </div>

            {onClose && (
                <button
                    type="button"
                    className={styles.close}
                    onClick={onClose}
                    aria-label="Dismiss notification"
                >
                    <X size={18} />
                </button>
            )}
        </div>
    );
}

export default Alert;