import type { MockUser } from '../types/user';

export const users: MockUser[] = [
    {
        id: 1,
        name: 'Helena Silva',
        email: 'helena@school.pt',
        password: 'Teacher123',
        role: 'teacher',
    },
    {
        id: 2,
        name: 'João Santos',
        email: 'joao@school.pt',
        password: 'Student123',
        role: 'student',
    },
];