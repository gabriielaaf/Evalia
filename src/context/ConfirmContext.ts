import { createContext } from 'react';
import type { ConfirmationOptions } from '../types/confirmation';

export interface ConfirmContextValue {
    confirm: (options: ConfirmationOptions) => Promise<boolean>;
}

export const ConfirmContext = createContext<ConfirmContextValue | null>(null);