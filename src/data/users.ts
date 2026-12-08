import type { MockUser } from '../types/user';

export const TEACHER_IDS = {
    mathematics: 1,
    physics: 101,
    portuguese: 102,
    biology: 103,
} as const;

export const users: MockUser[] = [
    // Teachers
    {
        id: TEACHER_IDS.mathematics,
        name: 'Helena Silva',
        email: 'helena@school.pt',
        password: 'Teacher123',
        role: 'teacher',
    },
    {
        id: TEACHER_IDS.physics,
        name: 'Ricardo Almeida',
        email: 'ricardo@school.pt',
        password: 'Teacher123',
        role: 'teacher',
    },
    {
        id: TEACHER_IDS.portuguese,
        name: 'Marta Ferreira',
        email: 'marta@school.pt',
        password: 'Teacher123',
        role: 'teacher',
    },
    {
        id: TEACHER_IDS.biology,
        name: 'António Costa',
        email: 'antonio@school.pt',
        password: 'Teacher123',
        role: 'teacher',
    },

    // Students
    {
        id: 2,
        name: 'João Santos',
        email: 'joao@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 3,
        name: 'Mariana Rodrigues',
        email: 'mariana@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 4,
        name: 'Pedro Martins',
        email: 'pedro@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 5,
        name: 'Beatriz Oliveira',
        email: 'beatriz@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 6,
        name: 'Francisco Lopes',
        email: 'francisco@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 7,
        name: 'Inês Pereira',
        email: 'ines@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 8,
        name: 'Miguel Ribeiro',
        email: 'miguel@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 9,
        name: 'Catarina Sousa',
        email: 'catarina@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 10,
        name: 'Tomás Carvalho',
        email: 'tomas@school.pt',
        password: 'Student123',
        role: 'student',
    },
    {
        id: 11,
        name: 'Sofia Fernandes',
        email: 'sofia@school.pt',
        password: 'Student123',
        role: 'student',
    },
];