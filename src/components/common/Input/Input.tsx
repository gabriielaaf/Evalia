import { useId } from 'react';
import type { InputHTMLAttributes, ReactNode } from 'react';
import styles from './Input.module.css';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
    hint?: string;
    icon?: ReactNode;
    trailingElement?: ReactNode;
}

function Input({
    label,
    error,
    hint,
    icon,
    trailingElement,
    id,
    className = '',
    required,
    ...props
}: InputProps) {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const messageId = `${inputId}-message`;

    return (
        <div className={styles.container}>
            {label && (
                <label htmlFor={inputId} className={styles.label}>
                    {label}

                    {required && (
                        <span className={styles.required}> *</span>
                    )}
                </label>
            )}

            <div className={`${styles.wrapper} ${error ? styles.invalid : ''}`}>
                {icon && (
                    <span className={styles.icon} aria-hidden="true">
                        {icon}
                    </span>
                )}

                <input
                    {...props}
                    id={inputId}
                    required={required}
                    aria-invalid={Boolean(error)}
                    aria-describedby={
                        [
                            props['aria-describedby'],
                            error || hint ? messageId : '',
                        ].filter(Boolean).join(' ') || undefined
                    }
                    className={`${styles.input} ${className}`}
                />

                {trailingElement && (
                    <div className={styles.trailing}>
                        {trailingElement}
                    </div>
                )}
            </div>

            {error ? (
                <span id={messageId} className={styles.error} role="alert">
                    {error}
                </span>
            ) : hint ? (
                <span id={messageId} className={styles.hint}>
                    {hint}
                </span>
            ) : null}
        </div>
    );
}

export default Input;