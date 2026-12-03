import { useState } from 'react';
import type { ReactNode } from 'react';
import type { User } from '../types/user';
import { AuthContext } from './AuthContext';
import { authenticate, saveSession, getSession, clearSession } from '../utils/auth';

interface AuthProviderProps {
    children: ReactNode;
}

function AuthProvider({ children }: AuthProviderProps) {
    const [user, setUser] = useState<User | null>(getSession);

    function login(email: string, password: string): User | null {
        const authenticatedUser = authenticate(email, password);

        if (!authenticatedUser) {
            return null;
        }

        saveSession(authenticatedUser);
        setUser(authenticatedUser);

        return authenticatedUser;
    }

    function logout() {
        clearSession();
        setUser(null);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: user !== null,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export default AuthProvider;