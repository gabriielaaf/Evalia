import { createContext } from 'react';
import type { Exam } from '../types/exam';

export interface ExamContextValue {
    exams: Exam[];

    submitCorrection: (
        examId: number,
        questionId: number,
        studentId: number,
        selectedCriterionIds: number[],
        feedback: string,
        deductions: number
    ) => boolean;

    publishResults: (examId: number) => boolean;
}

export const ExamContext = createContext<ExamContextValue | null>(null);