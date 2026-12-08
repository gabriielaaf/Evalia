import type { Exam, Question, StudentAnswer } from '../types/exam';
import { getCorrectionStatus } from './correctionDrafts';

interface MarkingTarget {
    question: Question;
    answer: StudentAnswer;
}

export function getNextMarkingTarget(exam: Exam): MarkingTarget | null {
    if (exam.resultsPublished) return null;

    let pending: MarkingTarget | null = null;

    for (const question of exam.questions) {
        for (const answer of question.answers) {
            const status = getCorrectionStatus(exam, question, answer);

            if (status === 'draft' || status === 'pending-changes') {
                return { question, answer };
            }

            if (status === 'pending' && !pending) {
                pending = { question, answer };
            }
        }
    }

    return pending;
}

export function getExamWorkspacePath(
    examId: number,
    section: 'overview' | 'marking' | 'publication' = 'marking',
    questionId?: number
): string {
    const params = new URLSearchParams({ tab: section });

    if (questionId !== undefined) {
        params.set('question', String(questionId));
    }

    return `/teacher/exams/${examId}?${params.toString()}`;
}

export function getCorrectionPath(
    examId: number,
    questionId: number,
    studentId: number
): string {
    return `/teacher/exams/${examId}/questions/${questionId}/students/${studentId}`;
}