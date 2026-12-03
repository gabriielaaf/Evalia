import { users } from '../data/users';
import type { User, UserRole } from '../types/user';
import { getAccountPassword } from './recovery';

const SESSION_KEY = 'evalia-session';

export function authenticate(email: string, password: string): User | null {
    const account = users.find(
        user =>
            user.email.toLowerCase() === email.trim().toLowerCase() &&
            getAccountPassword(user.id, user.password) === password
    );

    if (!account) {
        return null;
    }

    return {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
    };
}

export function saveSession(user: User): void {
    localStorage.setItem(SESSION_KEY, String(user.id));
}

export function getSession(): User | null {
    const userId = localStorage.getItem(SESSION_KEY);

    if (!userId) {
        return null;
    }

    const account = users.find(user => String(user.id) === userId);

    if (!account) {
        clearSession();
        return null;
    }

    return {
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
    };
}

export function clearSession(): void {
    localStorage.removeItem(SESSION_KEY);
}

export function getDashboardPath(role: UserRole): string {
    return role === 'teacher'
        ? '/teacher/exams'
        : '/student/exams';
}