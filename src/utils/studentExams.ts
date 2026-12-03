import type { Exam } from '../types/exam';

export function getStudentExams(exams: Exam[], studentId: number) {
    return exams.filter(exam =>
        exam.questions.some(question =>
            question.answers.some(answer => answer.studentId === studentId)
        )
    );
}

export function getStudentQuestions(exam: Exam, studentId: number) {
    return exam.questions.flatMap(question => {
        const answer = question.answers.find(
            answer => answer.studentId === studentId
        );

        return answer ? [{ question, answer }] : [];
    });
}

export function getStudentMaxScore(exam: Exam, studentId: number): number {
    return getStudentQuestions(exam, studentId).reduce(
        (total, { question }) => total + question.maxScore,
        0
    );
}

export function getStudentScore(exam: Exam, studentId: number): number | null {
    if (!exam.resultsPublished) return null;

    const questions = getStudentQuestions(exam, studentId);

    if (
        questions.length === 0 ||
        questions.some(({ answer }) => answer.correction === null)
    ) {
        return null;
    }

    return questions.reduce(
        (total, { answer }) => total + (answer.correction?.score ?? 0),
        0
    );
}

export function formatExamDate(date: string): string {
    return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}