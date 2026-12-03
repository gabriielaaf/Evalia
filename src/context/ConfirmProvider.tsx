import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { ConfirmationOptions } from '../types/confirmation';
import { ConfirmContext } from './ConfirmContext';
import ConfirmModal from '../components/common/ConfirmModal/ConfirmModal';

interface ConfirmProviderProps {
    children: ReactNode;
}

function ConfirmProvider({ children }: ConfirmProviderProps) {
    const [options, setOptions] = useState<ConfirmationOptions | null>(null);

    const resolver = useRef<((result: boolean) => void) | null>(null);

    function confirm(
        confirmationOptions: ConfirmationOptions
    ): Promise<boolean> {
        if (resolver.current) {
            return Promise.resolve(false);
        }

        return new Promise<boolean>(resolve => {
            resolver.current = resolve;
            setOptions(confirmationOptions);
        });
    }

    function handleClose(result: boolean) {
        const resolve = resolver.current;

        resolver.current = null;

        setOptions(null);

        resolve?.(result);
    }

    return (
        <ConfirmContext.Provider value={{ confirm }}>
            {children}

            {options && (
                <ConfirmModal
                    options={options}
                    onConfirm={() => handleClose(true)}
                    onCancel={() => handleClose(false)}
                />
            )}
        </ConfirmContext.Provider>
    );
}

export default ConfirmProvider;