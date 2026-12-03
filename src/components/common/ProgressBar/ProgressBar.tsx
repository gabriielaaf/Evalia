import { useId } from 'react';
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
    const labelId = useId();

    const safeMax =
        Number.isFinite(max) && max > 0
            ? max
            : 100;

    const safeValue = Number.isFinite(value)
        ? Math.min(Math.max(value, 0), safeMax)
        : 0;

    const percentage = Math.round(
        (safeValue / safeMax) * 100
    );

    return (
        <div className={`${styles.container} ${styles[size]}`}>
            {(label || showPercentage) && (
                <div className={styles.header}>
                    {label && (
                        <span
                            id={labelId}
                            className={styles.label}
                        >
                            {label}
                        </span>
                    )}

                    {showPercentage && (
                        <span
                            className={styles.percentage}
                            aria-hidden="true"
                        >
                            {percentage}%
                        </span>
                    )}
                </div>
            )}

            <div
                className={styles.track}
                role="progressbar"
                aria-label={label ? undefined : 'Marking progress'}
                aria-labelledby={label ? labelId : undefined}
                aria-valuemin={0}
                aria-valuemax={safeMax}
                aria-valuenow={safeValue}
                aria-valuetext={`${percentage}% complete`}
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