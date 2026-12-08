import type {
    ReviewRequest,
    ReviewDecision,
    ReviewDecisionInput,
} from '../types/review';

import type { Exam } from '../types/exam';
import type { User } from '../types/user';

const STORAGE_KEY = 'evalia-review-requests';
const CHANGE_EVENT = 'evalia-reviews-changed';

export function getReviewSnapshot(): string | null {
    try {
        return localStorage.getItem(STORAGE_KEY);
    } catch {
        return null;
    }
}

export function subscribeToReviews(
    listener: () => void
): () => void {
    function handleStorage(event: StorageEvent) {
        if (
            event.key === STORAGE_KEY ||
            event.key === null
        ) {
            listener();
        }
    }

    window.addEventListener(
        CHANGE_EVENT,
        listener
    );

    window.addEventListener(
        'storage',
        handleStorage
    );

    return () => {
        window.removeEventListener(
            CHANGE_EVENT,
            listener
        );

        window.removeEventListener(
            'storage',
            handleStorage
        );
    };
}

function parseReviews(
    stored: string | null
): ReviewRequest[] {
    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
        throw new Error('Invalid review data.');
    }

    return parsed as ReviewRequest[];
}

export function getReviewRequests(): ReviewRequest[] {
    return parseReviews(
        localStorage.getItem(STORAGE_KEY)
    );
}

function saveReviews(reviews: ReviewRequest[]): void {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(reviews)
    );

    window.dispatchEvent(
        new Event(CHANGE_EVENT)
    );
}

export function getStudentReview(
    examId: number,
    studentId: number
): ReviewRequest | null {
    return getReviewRequests().find(review =>
        review.examId === examId &&
        review.studentId === studentId
    ) ?? null;
}

function validateStudentReview(
    exam: Exam,
    user: User,
    questionIds: number[],
    justification: string
) {
    if (
        user.role !== 'student' ||
        !exam.resultsPublished
    ) {
        throw new Error(
            'This exam is not available for review.'
        );
    }

    const uniqueQuestionIds = [
        ...new Set(questionIds),
    ];

    const availableQuestions = exam.questions.filter(
        question =>
            question.answers.some(answer =>
                answer.studentId === user.id &&
                answer.correction !== null
            )
    );

    if (
        uniqueQuestionIds.length === 0 ||
        uniqueQuestionIds.some(id =>
            !availableQuestions.some(
                question => question.id === id
            )
        )
    ) {
        throw new Error(
            'Please select valid questions to review.'
        );
    }

    const reason = justification.trim();

    if (!reason || reason.length > 2000) {
        throw new Error(
            'Provide a justification of up to 2000 characters.'
        );
    }

    return {
        questionIds: uniqueQuestionIds,
        justification: reason,
    };
}

export function createReviewRequest(
    exam: Exam,
    user: User,
    questionIds: number[],
    justification: string
): ReviewRequest {
    const validated = validateStudentReview(
        exam,
        user,
        questionIds,
        justification
    );

    const reviews = getReviewRequests();

    if (
        reviews.some(review =>
            review.examId === exam.id &&
            review.studentId === user.id
        )
    ) {
        throw new Error(
            'A review request already exists for this exam.'
        );
    }

    const review: ReviewRequest = {
        id: crypto.randomUUID(),
        examId: exam.id,
        studentId: user.id,
        questionIds: validated.questionIds,
        justification: validated.justification,
        status: 'pending',
        submittedAt: new Date().toISOString(),
    };

    saveReviews([...reviews, review]);

    return review;
}

function getEditableReview(
    reviews: ReviewRequest[],
    reviewId: string,
    exam: Exam,
    user: User
): ReviewRequest {
    const review = reviews.find(
        item => item.id === reviewId
    );

    if (
        !review ||
        user.role !== 'student' ||
        review.studentId !== user.id ||
        review.examId !== exam.id ||
        !exam.resultsPublished
    ) {
        throw new Error(
            'You cannot modify this review request.'
        );
    }

    if (review.status !== 'pending') {
        throw new Error(
            'This review has already started and can no longer be modified.'
        );
    }

    return review;
}

export function updateReviewRequest(
    reviewId: string,
    exam: Exam,
    user: User,
    questionIds: number[],
    justification: string
): ReviewRequest {
    const reviews = getReviewRequests();

    const review = getEditableReview(
        reviews,
        reviewId,
        exam,
        user
    );

    const validated = validateStudentReview(
        exam,
        user,
        questionIds,
        justification
    );

    const updated: ReviewRequest = {
        ...review,
        questionIds: validated.questionIds,
        justification: validated.justification,
    };

    saveReviews(
        reviews.map(item =>
            item.id === review.id
                ? updated
                : item
        )
    );

    return updated;
}

export function cancelReviewRequest(
    reviewId: string,
    exam: Exam,
    user: User
): void {
    const reviews = getReviewRequests();

    const review = getEditableReview(
        reviews,
        reviewId,
        exam,
        user
    );

    saveReviews(
        reviews.filter(item =>
            item.id !== review.id
        )
    );
}

export function getReviewStatusLabel(
    status: ReviewRequest['status']
): string {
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
        .sort(
            (a, b) =>
                b.submittedAt.localeCompare(a.submittedAt)
        );
}

export function startReview(
    reviewId: string,
    exams: Exam[],
    user: User
): ReviewRequest {
    const review = getTeacherReviewRequests(
        exams,
        user
    ).find(item => item.id === reviewId);

    if (!review) {
        throw new Error('Review request not found.');
    }

    if (review.status !== 'pending') {
        throw new Error(
            'This review has already been started.'
        );
    }

    const updatedReview: ReviewRequest = {
        ...review,
        status: 'in-review',
    };

    saveReviews(
        getReviewRequests().map(item =>
            item.id === reviewId
                ? updatedReview
                : item
        )
    );

    return updatedReview;
}

export function resolveReview(
    reviewId: string,
    exams: Exam[],
    user: User,
    inputs: ReviewDecisionInput[],
    response = ''
): ReviewRequest {
    const reviews = getReviewRequests();

    const review = reviews.find(
        item => item.id === reviewId
    );

    const exam = exams.find(
        item => item.id === review?.examId
    );

    if (
        !review ||
        !exam ||
        user.role !== 'teacher' ||
        exam.teacherId !== user.id ||
        !exam.resultsPublished
    ) {
        throw new Error(
            'You cannot resolve this review request.'
        );
    }

    if (review.status !== 'in-review') {
        throw new Error(
            'This review is not in progress.'
        );
    }

    if (
        inputs.length !== review.questionIds.length ||
        new Set(inputs.map(input => input.questionId)).size !== inputs.length ||
        inputs.some(input =>
            !review.questionIds.includes(input.questionId)
        )
    ) {
        throw new Error(
            'Complete the review for every requested question.'
        );
    }

    const resolvedAt = new Date().toISOString();

    const decisions: ReviewDecision[] =
        review.questionIds.map(questionId => {
            const input = inputs.find(
                item => item.questionId === questionId
            );

            const question = exam.questions.find(
                item => item.id === questionId
            );

            const original = question?.answers.find(
                answer =>
                    answer.studentId === review.studentId
            )?.correction;

            if (!input || !question || !original) {
                throw new Error(
                    'Original correction unavailable.'
                );
            }

            const justification = input.justification.trim();

            if (
                !justification ||
                justification.length > 2000
            ) {
                throw new Error(
                    'Provide a justification of up to 2000 characters for every question.'
                );
            }

            const selectedCriterionIds = [
                ...new Set(input.selectedCriterionIds),
            ];

            if (
                selectedCriterionIds.some(id =>
                    !question.criteria.some(
                        criterion => criterion.id === id
                    )
                )
            ) {
                throw new Error(
                    'Invalid marking criteria.'
                );
            }

            const awarded = question.criteria
                .filter(criterion =>
                    selectedCriterionIds.includes(criterion.id)
                )
                .reduce(
                    (sum, criterion) =>
                        sum + criterion.points,
                    0
                );

            if (
                !Number.isInteger(input.deductions) ||
                input.deductions < 0 ||
                input.deductions > awarded ||
                awarded - input.deductions > question.maxScore
            ) {
                throw new Error(
                    'Invalid point deductions or score.'
                );
            }

            return {
                questionId,
                original: structuredClone(original),

                revised: {
                    score: awarded - input.deductions,
                    deductions: input.deductions,
                    selectedCriterionIds,
                    feedback: justification,
                    correctedAt: resolvedAt,
                },

                justification,
            };
        });

    if (response.trim().length > 2000) {
        throw new Error(
            'The review note cannot exceed 2000 characters.'
        );
    }

    const resolved: ReviewRequest = {
        ...review,
        status: 'resolved',
        resolvedAt,
        response: response.trim() || undefined,
        decisions,
    };

    saveReviews(
        reviews.map(item =>
            item.id === reviewId
                ? resolved
                : item
        )
    );

    return resolved;
}

export function applyResolvedReviews(
    exams: Exam[],
    snapshot: string | null
): Exam[] {
    try {
        const reviews = parseReviews(snapshot).filter(
            review =>
                review.status === 'resolved' &&
                Array.isArray(review.decisions)
        );

        if (reviews.length === 0) return exams;

        return exams.map(exam => {
            if (!exam.resultsPublished) return exam;

            const examReviews = reviews.filter(
                review => review.examId === exam.id
            );

            if (!examReviews.length) return exam;

            return {
                ...exam,

                questions: exam.questions.map(question => ({
                    ...question,

                    answers: question.answers.map(answer => {
                        const review = examReviews.find(
                            item =>
                                item.studentId === answer.studentId
                        );

                        const decision = review?.decisions?.find(
                            item =>
                                item.questionId === question.id
                        );

                        if (
                            !decision ||
                            !answer.correction ||
                            decision.original.correctedAt !==
                                answer.correction.correctedAt
                        ) {
                            return answer;
                        }

                        return {
                            ...answer,
                            correction: decision.revised,
                        };
                    }),
                })),
            };
        });
    } catch {
        return exams;
    }
}