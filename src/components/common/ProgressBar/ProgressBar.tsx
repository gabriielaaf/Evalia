import styles from './ProgressBar.module.css';

interface ProgressBarProps {
    value: number;
    max?: number;
    label?: string;
    showPercentage?: boolean;
    variant?: 'primary' | 'success' | 'warning';
    size?: 'small' | 'medium' | 'large';
}

function ProgressBar({
    value,
    max = 100,
    label,
    showPercentage = true,
    variant = 'primary',
    size = 'medium',
}: ProgressBarProps) {
    const safeMax = Math.max(1, max);
    const safeValue = Math.min(Math.max(value, 0), safeMax);
    const percentage = Math.round((safeValue / safeMax) * 100);

    return (
        <div className={styles.container}>
            {(label || showPercentage) && (
                <div className={styles.header}>
                    {label && (
                        <span className={styles.label}>{label}</span>
                    )}

                    {showPercentage && (
                        <span className={styles.percentage}>
                            {percentage}%
                        </span>
                    )}
                </div>
            )}

            <div
                className={`${styles.track} ${styles[size]}`}
                role="progressbar"
                aria-label={label || 'Progress'}
                aria-valuemin={0}
                aria-valuemax={safeMax}
                aria-valuenow={safeValue}
            >
                <div
                    className={`${styles.fill} ${styles[variant]}`}
                    style={{ width: `${percentage}%` }}
                />
            </div>
        </div>
    );
}

export default ProgressBar;