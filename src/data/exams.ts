import type { Exam } from '../types/exam';

import { TEACHER_IDS } from './users';
import { demoExams } from './demoExams';

const originalExams: Exam[] = [
    {
        id: 1,
        code: 'MAT-A',
        subject: 'Mathematics A',
        year: 2026,
        phase: 'First phase',
        date: '2026-06-22',
        deadline: '2026-07-10',
        teacherId: TEACHER_IDS.mathematics,
        resultsPublished: false,

        questions: [
            {
                id: 1,
                title: 'Functions and derivatives',
                statement:
                    'Consider the function f(x) = x² + 3x − 2. Determine its derivative.',

                maxScore: 10,

                criteria: [
                    {
                        id: 1,
                        description:
                            'Correctly applies the differentiation rules.',
                        points: 6,
                    },
                    {
                        id: 2,
                        description:
                            'Presents the correct final expression.',
                        points: 4,
                    },
                ],

                answers: [
                    {
                        studentId: 2,
                        candidateCode: '2026001',
                        answer: "f'(x) = 2x + 3",

                        correction: {
                            score: 10,
                            deductions: 0,
                            feedback:
                                'Correct differentiation and final expression.',
                            selectedCriterionIds: [1, 2],
                            correctedAt: '2026-06-25T10:30:00',
                        },
                    },
                    {
                        studentId: 3,
                        candidateCode: '2026002',
                        answer: "f'(x) = 2x",
                        correction: null,
                    },
                    {
                        studentId: 4,
                        candidateCode: '2026003',
                        answer: "f'(x) = 2x + 3",
                        correction: null,
                    },
                ],
            },
            {
                id: 2,
                title: 'Probability',
                statement:
                    'A fair six-sided die is rolled. Calculate the probability of obtaining an even number.',

                maxScore: 10,

                criteria: [
                    {
                        id: 1,
                        description:
                            'Identifies the favourable outcomes.',
                        points: 4,
                    },
                    {
                        id: 2,
                        description:
                            'Calculates the correct probability.',
                        points: 6,
                    },
                ],

                answers: [
                    {
                        studentId: 2,
                        candidateCode: '2026001',
                        answer:
                            'The even outcomes are 2, 4 and 6. P = 3/6 = 1/2.',

                        correction: {
                            score: 10,
                            deductions: 0,
                            feedback: 'Correct reasoning and result.',
                            selectedCriterionIds: [1, 2],
                            correctedAt: '2026-06-25T11:00:00',
                        },
                    },
                    {
                        studentId: 3,
                        candidateCode: '2026002',
                        answer:
                            'The probability is 1/2 because three outcomes are even.',

                        correction: {
                            score: 10,
                            deductions: 0,
                            feedback: 'Correct answer.',
                            selectedCriterionIds: [1, 2],
                            correctedAt: '2026-06-25T11:15:00',
                        },
                    },
                    {
                        studentId: 4,
                        candidateCode: '2026003',
                        answer: 'P = 2/6.',
                        correction: null,
                    },
                ],
            },
        ],
    },

    {
        id: 2,
        code: 'MAT-A',
        subject: 'Mathematics A',
        year: 2026,
        phase: 'Second phase',
        date: '2026-07-20',
        deadline: '2026-07-30',
        teacherId: TEACHER_IDS.mathematics,
        resultsPublished: false,

        questions: [
            {
                id: 1,
                title: 'Sequences',
                statement:
                    'Determine the fifth term of the sequence defined by u(n) = 3n + 2.',

                maxScore: 20,

                criteria: [
                    {
                        id: 1,
                        description:
                            'Correctly substitutes the value of n.',
                        points: 10,
                    },
                    {
                        id: 2,
                        description:
                            'Calculates the correct result.',
                        points: 10,
                    },
                ],

                answers: [
                    {
                        studentId: 2,
                        candidateCode: '2026001',
                        answer: 'u(5) = 3 × 5 + 2 = 17.',
                        correction: null,
                    },
                    {
                        studentId: 3,
                        candidateCode: '2026002',
                        answer: 'u(5) = 15.',
                        correction: null,
                    },
                ],
            },
        ],
    },

    {
        id: 3,
        code: 'MAT-A',
        subject: 'Mathematics A',
        year: 2025,
        phase: 'First phase',
        date: '2025-06-23',
        deadline: '2025-07-10',
        teacherId: TEACHER_IDS.mathematics,
        resultsPublished: true,

        questions: [
            {
                id: 1,
                title: 'Equations',
                statement: 'Solve the equation 2x + 4 = 10.',

                maxScore: 20,

                criteria: [
                    {
                        id: 1,
                        description:
                            'Correctly isolates the unknown.',
                        points: 10,
                    },
                    {
                        id: 2,
                        description:
                            'Determines the correct solution.',
                        points: 10,
                    },
                ],

                answers: [
                    {
                        studentId: 2,
                        candidateCode: '2025001',
                        answer: '2x = 6, therefore x = 3.',

                        correction: {
                            score: 20,
                            deductions: 0,
                            feedback: 'Correct resolution.',
                            selectedCriterionIds: [1, 2],
                            correctedAt: '2025-06-26T14:00:00',
                        },
                    },
                    {
                        studentId: 3,
                        candidateCode: '2025002',
                        answer: '2x = 6, therefore x = 6.',

                        correction: {
                            score: 10,
                            deductions: 0,
                            feedback:
                                'Correct isolation, but incorrect final solution.',
                            selectedCriterionIds: [1],
                            correctedAt: '2025-06-26T14:20:00',
                        },
                    },
                ],
            },
        ],
    },
];

export const exams: Exam[] = [
    ...originalExams,
    ...demoExams,
];