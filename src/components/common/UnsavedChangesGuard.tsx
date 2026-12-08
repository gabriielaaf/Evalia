import { useCallback, useEffect } from 'react';
import type { RefObject } from 'react';

import { useBlocker } from 'react-router-dom';

import ConfirmModal from './ConfirmModal/ConfirmModal';

interface UnsavedChangesGuardProps {
    when: boolean;
    message?: string;
    title?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: 'primary' | 'danger';
    allowNavigationRef?: RefObject<boolean>;
}

function UnsavedChangesGuard({
    when,
    message = 'You have unsaved changes. If you leave this page, those changes will be lost.',
    title = 'Leave without saving?',
    confirmLabel = 'Leave page',
    cancelLabel = 'Continue editing',
    variant = 'danger',
    allowNavigationRef,
}: UnsavedChangesGuardProps) {
    const shouldBlock = useCallback(
        () => when && !allowNavigationRef?.current,
        [when, allowNavigationRef]
    );

    const blocker = useBlocker(shouldBlock);

    useEffect(() => {
        if (!when) return;

        function handleBeforeUnload(event: BeforeUnloadEvent) {
            if (allowNavigationRef?.current) return;

            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener(
            'beforeunload',
            handleBeforeUnload
        );

        return () => {
            window.removeEventListener(
                'beforeunload',
                handleBeforeUnload
            );
        };
    }, [when, allowNavigationRef]);

    if (blocker.state !== 'blocked') return null;

    return (
        <ConfirmModal
            options={{
                title,
                message,
                confirmLabel,
                cancelLabel,
                variant,
            }}
            onConfirm={() => blocker.proceed()}
            onCancel={() => blocker.reset()}
        />
    );
}

export default UnsavedChangesGuard;