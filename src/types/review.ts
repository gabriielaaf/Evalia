import type { Correction } from './exam';

export type ReviewStatus = 'pending' | 'in-review' | 'resolved';

export interface ReviewDecisionInput {
    questionId: number;
    selectedCriterionIds: number[];
    deductions: number;
    justification: string;
}

export interface ReviewDecision {
    questionId: number;
    original: Correction;
    revised: Correction;
    justification: string;
}

export interface ReviewRequest {
    id: string;
    examId: number;
    studentId: number;
    questionIds: number[];
    justification: string;
    status: ReviewStatus;
    submittedAt: string;
    resolvedAt?: string;
    response?: string;
    decisions?: ReviewDecision[];
}