import type { ReactNode } from 'react';
import { CircleCheck, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import styles from './Alert.module.css';

type AlertVariant =
    | 'success'
    | 'warning'
    | 'error'
    | 'info';

interface AlertProps {
    variant?: AlertVariant;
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
            aria-atomic="true"
        >
            <Icon
                size={20}
                className={styles.icon}
                aria-hidden="true"
            />

            <div className={styles.content}>
                <span className="sr-only">
                    {variant === 'error'
                        ? 'Error: '
                        : variant === 'warning'
                            ? 'Warning: '
                            : variant === 'success'
                                ? 'Success: '
                                : 'Information: '}
                </span>

                {title && (
                    <strong className={styles.title}>
                        {title}
                    </strong>
                )}

                <div className={styles.message}>
                    {children}
                </div>
            </div>

            {onClose && (
                <button
                    type="button"
                    className={styles.closeButton}
                    aria-label="Dismiss message"
                    onClick={onClose}
                >
                    <X size={18} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export default Alert;