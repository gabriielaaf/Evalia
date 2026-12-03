import { users } from '../data/users';

const EMAIL_KEY = 'evalia-recovery-email';
const VERIFIED_KEY = 'evalia-recovery-verified';

export const RECOVERY_CODE = '123456';

export function getAccountPassword(userId: number, defaultPassword: string): string {
    return localStorage.getItem(`evalia-password-${userId}`) ?? defaultPassword;
}

export function requestPasswordReset(email: string): boolean {
    const account = users.find(
        user => user.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (!account) {
        return false;
    }

    sessionStorage.setItem(EMAIL_KEY, account.email);
    sessionStorage.removeItem(VERIFIED_KEY);

    return true;
}

export function getRecoveryEmail(): string | null {
    return sessionStorage.getItem(EMAIL_KEY);
}

export function verifyRecoveryCode(code: string): boolean {
    if (!getRecoveryEmail() || code !== RECOVERY_CODE) {
        return false;
    }

    sessionStorage.setItem(VERIFIED_KEY, 'true');

    return true;
}

export function isRecoveryVerified(): boolean {
    return Boolean(getRecoveryEmail()) &&
        sessionStorage.getItem(VERIFIED_KEY) === 'true';
}

export function clearRecovery(): void {
    sessionStorage.removeItem(EMAIL_KEY);
    sessionStorage.removeItem(VERIFIED_KEY);
}

export function resetPassword(password: string): boolean {
    if (!isRecoveryVerified() || password.length < 8) {
        return false;
    }

    const account = users.find(user => user.email === getRecoveryEmail());

    if (!account) {
        return false;
    }

    localStorage.setItem(`evalia-password-${account.id}`, password);
    clearRecovery();

    return true;
}