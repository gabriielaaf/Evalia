import { useEffect } from 'react';
import { useBlocker } from 'react-router-dom';
import ConfirmModal from './ConfirmModal/ConfirmModal';

interface UnsavedChangesGuardProps {
    when: boolean;
    message?: string;
}

function UnsavedChangesGuard({
    when,
    message = 'You have unsaved changes. If you leave this page, those changes will be lost.',
}: UnsavedChangesGuardProps) {
    const blocker = useBlocker(when);

    useEffect(() => {
        if (!when) return;

        function handleBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [when]);

    if (blocker.state !== 'blocked') return null;

    return (
        <ConfirmModal
            options={{
                title: 'Leave without saving?',
                message,
                confirmLabel: 'Leave page',
                cancelLabel: 'Continue editing',
                variant: 'danger',
            }}
            onConfirm={() => blocker.proceed()}
            onCancel={() => blocker.reset()}
        />
    );
}

export default UnsavedChangesGuard;