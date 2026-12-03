export interface MarkingCriterion {
    id: number;
    description: string;
    points: number;
}

export interface Correction {
    score: number;
    deductions?: number;
    feedback: string;
    selectedCriterionIds: number[];
    correctedAt: string;
}

export interface StudentAnswer {
    studentId: number;
    candidateCode: string;
    answer: string;
    correction: Correction | null;
}

export interface Question {
    id: number;
    title: string;
    statement: string;
    maxScore: number;
    criteria: MarkingCriterion[];
    answers: StudentAnswer[];
}

export interface Exam {
    id: number;
    code: string;
    subject: string;
    year: number;
    phase: string;
    date: string;
    deadline: string;
    teacherId: number;
    resultsPublished: boolean;
    questions: Question[];
}

export type ExamStatus = 'pending' | 'in-progress' | 'completed';