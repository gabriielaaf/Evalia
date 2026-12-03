import type { ReviewRequest } from '../types/review';
import type { Exam } from '../types/exam';
import type { User } from '../types/user';

const STORAGE_KEY = 'evalia-review-requests';

export function getReviewRequests(): ReviewRequest[] {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
        throw new Error('Invalid review data.');
    }

    return parsed as ReviewRequest[];
}

export function getStudentReview(
    examId: number,
    studentId: number
): ReviewRequest | null {
    return getReviewRequests().find(
        review =>
            review.examId === examId &&
            review.studentId === studentId
    ) ?? null;
}

export function createReviewRequest(
    exam: Exam,
    user: User,
    questionIds: number[],
    justification: string
): ReviewRequest {
    if (user.role !== 'student' || !exam.resultsPublished) {
        throw new Error('This exam is not available for review.');
    }

    const uniqueQuestionIds = [...new Set(questionIds)];

    const availableQuestions = exam.questions.filter(question =>
        question.answers.some(answer =>
            answer.studentId === user.id &&
            answer.correction !== null
        )
    );

    if (
        uniqueQuestionIds.length === 0 ||
        uniqueQuestionIds.some(id =>
            !availableQuestions.some(question => question.id === id)
        )
    ) {
        throw new Error('Please select valid questions to review.');
    }

    if (!justification.trim()) {
        throw new Error('Please provide a justification.');
    }

    if (justification.trim().length > 2000) {
        throw new Error('The justification cannot exceed 2000 characters.');
    }

    const reviews = getReviewRequests();

    if (reviews.some(review =>
        review.examId === exam.id &&
        review.studentId === user.id
    )) {
        throw new Error('A review request already exists for this exam.');
    }

    const review: ReviewRequest = {
        id: crypto.randomUUID(),
        examId: exam.id,
        studentId: user.id,
        questionIds: uniqueQuestionIds,
        justification: justification.trim(),
        status: 'pending',
        submittedAt: new Date().toISOString(),
    };

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify([...reviews, review])
    );

    return review;
}

export function getReviewStatusLabel(status: ReviewRequest['status']): string {
    switch (status) {
        case 'pending':
            return 'Pending';

        case 'in-review':
            return 'In review';

        case 'resolved':
            return 'Resolved';
    }
}

export function getTeacherReviewRequests(
    exams: Exam[],
    user: User
): ReviewRequest[] {
    if (user.role !== 'teacher') return [];

    return getReviewRequests()
        .filter(review =>
            exams.some(exam =>
                exam.id === review.examId &&
                exam.teacherId === user.id &&
                exam.resultsPublished
            )
        )
        .sort((a, b) =>
            b.submittedAt.localeCompare(a.submittedAt)
        );
}

export function startReview(
    reviewId: string,
    exams: Exam[],
    user: User
): ReviewRequest {
    const review = getTeacherReviewRequests(exams, user).find(
        item => item.id === reviewId
    );

    if (!review) {
        throw new Error('Review request not found.');
    }

    if (review.status !== 'pending') {
        throw new Error('This review has already been started.');
    }

    const updatedReview: ReviewRequest = {
        ...review,
        status: 'in-review',
    };

    const updatedReviews = getReviewRequests().map(item =>
        item.id === reviewId ? updatedReview : item
    );

    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedReviews)
    );

    return updatedReview;
}