import { useId, useLayoutEffect, useRef } from 'react';
import type { ConfirmationOptions } from '../../../types/confirmation';
import Button from '../Button/Button';
import styles from './ConfirmModal.module.css';

interface ConfirmModalProps {
    options: ConfirmationOptions;
    onConfirm: () => void;
    onCancel: () => void;
}

function ConfirmModal({
    options,
    onConfirm,
    onCancel,
}: ConfirmModalProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);

    const titleId = useId();
    const descriptionId = useId();

    useLayoutEffect(() => {
        const dialog = dialogRef.current;

        if (!dialog) return;

        const previousFocus = document.activeElement;

        dialog.showModal();

        dialog.querySelector<HTMLButtonElement>(
            '[data-cancel]'
        )?.focus();

        return () => {
            if (dialog.open) {
                dialog.close();
            }

            if (
                previousFocus instanceof HTMLElement &&
                previousFocus.isConnected
            ) {
                previousFocus.focus();
            }
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            className={styles.dialog}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            onCancel={event => {
                event.preventDefault();
                onCancel();
            }}
        >
            <div className={styles.content}>
                <header className={styles.header}>
                    <h2 id={titleId}>{options.title}</h2>
                </header>

                <p id={descriptionId} className={styles.message}>
                    {options.message}
                </p>

                <footer className={styles.actions}>
                    <Button
                        data-cancel
                        variant="outline"
                        onClick={onCancel}
                    >
                        {options.cancelLabel ?? 'Cancel'}
                    </Button>

                    <Button
                        variant={options.variant ?? 'primary'}
                        onClick={onConfirm}
                    >
                        {options.confirmLabel ?? 'Confirm'}
                    </Button>
                </footer>
            </div>
        </dialog>
    );
}

export default ConfirmModal;