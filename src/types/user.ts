export type UserRole = 'teacher' | 'student';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
}

export interface MockUser extends User {
    password: string;
}