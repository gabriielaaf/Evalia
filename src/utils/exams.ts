import type { Exam, ExamStatus, Question } from '../types/exam';

export function getTotalAnswers(exam: Exam): number {
    return exam.questions.reduce(
        (total, question) => total + question.answers.length,
        0
    );
}

export function getCorrectedAnswers(exam: Exam): number {
    return exam.questions.reduce(
        (total, question) =>
            total + question.answers.filter(answer => answer.correction !== null).length,
        0
    );
}

export function getExamProgress(exam: Exam): number {
    const total = getTotalAnswers(exam);

    if (total === 0) return 0;

    return Math.round((getCorrectedAnswers(exam) / total) * 100);
}

export function getQuestionProgress(question: Question): number {
    if (question.answers.length === 0) return 0;

    const corrected = question.answers.filter(
        answer => answer.correction !== null
    ).length;

    return Math.round((corrected / question.answers.length) * 100);
}

export function getExamStatus(exam: Exam): ExamStatus {
    const corrected = getCorrectedAnswers(exam);
    const total = getTotalAnswers(exam);

    if (corrected === 0) return 'pending';
    if (corrected === total) return 'completed';

    return 'in-progress';
}

export function getStudentCount(exam: Exam): number {
    const studentIds = new Set(
        exam.questions.flatMap(question =>
            question.answers.map(answer => answer.studentId)
        )
    );

    return studentIds.size;
}

export function getExamMaxScore(exam: Exam): number {
    return exam.questions.reduce(
        (total, question) => total + question.maxScore,
        0
    );
}

export function getExamStatusLabel(status: ExamStatus): string {
    switch (status) {
        case 'pending':
            return 'Not started';

        case 'in-progress':
            return 'In progress';

        case 'completed':
            return 'Completed';
    }
}