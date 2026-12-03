export type ReviewStatus = 'pending' | 'in-review' | 'resolved';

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
}