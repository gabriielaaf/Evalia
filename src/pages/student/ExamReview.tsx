import { useState, useSyncExternalStore } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Check, Clock } from 'lucide-react';

import type { Exam } from '../../types/exam';
import type { User } from '../../types/user';
import type { ReviewRequest } from '../../types/review';

import { useConfirm } from '../../hooks/useConfirm';

import {
    createReviewRequest,
    getStudentReview,
    getReviewStatusLabel,
    getReviewSnapshot,
    subscribeToReviews,
} from '../../utils/reviews';

import Button from '../../components/common/Button/Button';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import UnsavedChangesGuard from '../../components/common/UnsavedChangesGuard';
import ReviewComparison from '../../components/common/ReviewComparison/ReviewComparison';

import styles from './ExamReview.module.css';

interface ExamReviewProps {
    exam: Exam;
    user: User;
}

const statusVariants = {
    pending: 'warning',
    'in-review': 'info',
    resolved: 'success',
} as const;

const statusMessages = {
    pending: 'Your request has been submitted and is awaiting review.',
    'in-review': 'Your request is currently being reviewed.',
    resolved: 'Your exam review has been completed.',
};

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

function formatChange(value: number): string {
    if (value === 0) return '0 pts';

    return `${value > 0 ? '+' : '−'}${Math.abs(value)} pts`;
}

function ReviewProgress({
    status,
}: {
    status: ReviewRequest['status'];
}) {
    const currentStep =
        status === 'pending'
            ? 0
            : status === 'in-review'
                ? 1
                : 2;

    const steps = [
        'Submitted',
        'In review',
        'Completed',
    ];

    return (
        <ol
            className={styles.timeline}
            aria-label="Review request progress"
        >
            {steps.map((step, index) => {
                const complete =
                    index < currentStep ||
                    status === 'resolved';

                const current = index === currentStep;

                return (
                    <li
                        key={step}
                        className={[
                            styles.step,
                            complete ? styles.completed : '',
                            current ? styles.current : '',
                        ].join(' ')}
                        aria-current={current ? 'step' : undefined}
                    >
                        <span
                            className={styles.stepMarker}
                            aria-hidden="true"
                        >
                            {complete
                                ? <Check size={17} />
                                : index + 1}
                        </span>

                        <span className={styles.stepLabel}>
                            {step}
                        </span>
                    </li>
                );
            })}
        </ol>
    );
}

interface ReviewOutcomeProps {
    exam: Exam;
    user: User;
    review: ReviewRequest;
}

function ReviewOutcome({
    exam,
    user,
    review,
}: ReviewOutcomeProps) {
    const decisions = review.decisions ?? [];

    const [selectedQuestion, setSelectedQuestion] = useState(
        decisions[0]?.questionId
    );

    const totalChange = decisions.reduce(
        (total, decision) =>
            total +
            decision.revised.score -
            decision.original.score,
        0
    );

    const studentQuestions = exam.questions.flatMap(question => {
        const answer = question.answers.find(
            item => item.studentId === user.id
        );

        return answer ? [{ question, answer }] : [];
    });

    const maxScore = studentQuestions.reduce(
        (total, { question }) =>
            total + question.maxScore,
        0
    );

    const scoresAvailable =
        studentQuestions.length > 0 &&
        studentQuestions.every(
            ({ answer }) => answer.correction !== null
        );

    const revisedScore = studentQuestions.reduce(
        (total, { question, answer }) => {
            const decision = decisions.find(
                item => item.questionId === question.id
            );

            return total + (
                decision?.revised.score ??
                answer.correction?.score ??
                0
            );
        },
        0
    );

    const originalScore = revisedScore - totalChange;

    const activeDecision =
        decisions.find(
            item => item.questionId === selectedQuestion
        ) ?? decisions[0];

    const activeQuestion = exam.questions.find(
        item => item.id === activeDecision?.questionId
    );

    const changeClass =
        totalChange > 0
            ? styles.positive
            : totalChange < 0
                ? styles.negative
                : styles.neutral;

    return (
        <section
            className={styles.outcome}
            aria-labelledby="outcome-title"
        >
            <header className={styles.panelHeading}>
                <div>
                    <h2 id="outcome-title">Review outcome</h2>

                    <p>
                        {totalChange === 0
                            ? 'Your overall score remains unchanged.'
                            : 'Your exam classification has been updated.'}
                    </p>
                </div>

                {review.resolvedAt && (
                    <span className={styles.date}>
                        Completed on {formatDate(review.resolvedAt)}
                    </span>
                )}
            </header>

            <div className={styles.scores}>
                <div className={styles.scoreItem}>
                    <span>Original score</span>

                    <div className={styles.scoreValue}>
                        <strong>
                            {scoresAvailable ? originalScore : '—'}
                        </strong>

                        <small>/ {maxScore} pts</small>
                    </div>
                </div>

                <div className={styles.scoreItem}>
                    <span>Revised score</span>

                    <div className={styles.scoreValue}>
                        <strong>
                            {scoresAvailable ? revisedScore : '—'}
                        </strong>

                        <small>/ {maxScore} pts</small>
                    </div>
                </div>

                <div className={`${styles.scoreItem} ${styles.changeItem}`}>
                    <span>Total score change</span>

                    <strong className={changeClass}>
                        {formatChange(totalChange)}
                    </strong>
                </div>
            </div>

            <div className={styles.comparisonWorkspace}>
                <aside className={styles.questionNavigation}>
                    <h3>Reviewed questions</h3>

                    <nav aria-label="Reviewed questions">
                        {decisions.map(decision => {
                            const question = exam.questions.find(
                                item => item.id === decision.questionId
                            );

                            if (!question) return null;

                            const number =
                                exam.questions.indexOf(question) + 1;

                            const active =
                                activeDecision?.questionId === question.id;

                            const difference =
                                decision.revised.score -
                                decision.original.score;

                            return (
                                <button
                                    key={question.id}
                                    type="button"
                                    className={
                                        `${styles.questionLink} ` +
                                        `${active ? styles.activeQuestion : ''}`
                                    }
                                    aria-current={
                                        active ? 'true' : undefined
                                    }
                                    onClick={() =>
                                        setSelectedQuestion(question.id)
                                    }
                                >
                                    <span className={styles.questionIdentity}>
                                        <strong>Question {number}</strong>

                                        <small>{question.title}</small>
                                    </span>

                                    <span
                                        className={
                                            difference > 0
                                                ? styles.positive
                                                : difference < 0
                                                    ? styles.negative
                                                    : styles.neutral
                                        }
                                    >
                                        {formatChange(difference)}
                                    </span>
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                <div className={styles.comparison}>
                    {activeQuestion && activeDecision ? (
                        <ReviewComparison
                            question={activeQuestion}
                            decision={activeDecision}
                            questionNumber={
                                exam.questions.indexOf(activeQuestion) + 1
                            }
                        />
                    ) : (
                        <Alert variant="info">
                            No detailed comparison is available.
                        </Alert>
                    )}
                </div>
            </div>

            {review.response && (
                <div className={styles.response}>
                    <h3>Additional comments from the teacher</h3>
                    <p>{review.response}</p>
                </div>
            )}
        </section>
    );
}

function ExamReview({ exam, user }: ExamReviewProps) {
    const { confirm } = useConfirm();

    useSyncExternalStore(
        subscribeToReviews,
        getReviewSnapshot,
        () => null
    );

    const [selectedQuestions, setSelectedQuestions] =
        useState<number[]>([]);

    const [justification, setJustification] = useState('');
    const [error, setError] = useState('');

    if (!exam.resultsPublished || user.role !== 'student') {
        return null;
    }

    let review: ReviewRequest | null;

    try {
        review = getStudentReview(exam.id, user.id);
    } catch {
        return (
            <Alert variant="error">
                Unable to load your review request.
                Please refresh the page.
            </Alert>
        );
    }

    const availableQuestions = exam.questions.filter(question =>
        question.answers.some(answer =>
            answer.studentId === user.id &&
            answer.correction !== null
        )
    );

    const hasUnsavedChanges =
        selectedQuestions.length > 0 ||
        justification.length > 0;

    const canSubmit =
        selectedQuestions.length > 0 &&
        justification.trim().length > 0 &&
        justification.length <= 2000;

    function toggleQuestion(questionId: number) {
        setSelectedQuestions(previous =>
            previous.includes(questionId)
                ? previous.filter(id => id !== questionId)
                : [...previous, questionId]
        );

        setError('');
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError('');

        if (!canSubmit) {
            setError(
                'Select at least one question and provide a justification.'
            );

            return;
        }

        const confirmed = await confirm({
            title: 'Submit review request?',
            message:
                `You are requesting a review of ${selectedQuestions.length} ` +
                `${selectedQuestions.length === 1 ? 'question' : 'questions'}.\n\n` +
                'Only one review request can be submitted for this exam. ' +
                'Make sure your selection and justification are correct.',
            confirmLabel: 'Submit request',
            cancelLabel: 'Continue editing',
        });

        if (!confirmed) return;

        try {
            createReviewRequest(
                exam,
                user,
                selectedQuestions,
                justification
            );

            setSelectedQuestions([]);
            setJustification('');
            setError('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to submit your review request.'
            );
        }
    }

    if (review) {
        return (
            <section
                className={styles.section}
                aria-labelledby="review-title"
            >
                <header className={styles.heading}>
                    <div>
                        <h2 id="review-title">Your review request</h2>

                        <p>
                            Track the progress of your exam reassessment.
                        </p>
                    </div>

                    <Badge variant={statusVariants[review.status]}>
                        {getReviewStatusLabel(review.status)}
                    </Badge>
                </header>

                <section className={styles.statusPanel}>
                    <ReviewProgress status={review.status} />

                    <div className={styles.statusMessage}>
                        <p>{statusMessages[review.status]}</p>

                        <span className={styles.date}>
                            <Clock size={15} aria-hidden="true" />

                            Submitted on {formatDate(review.submittedAt)}
                        </span>
                    </div>
                </section>

                {review.status === 'resolved' && (
                    <ReviewOutcome
                        key={review.id}
                        exam={exam}
                        user={user}
                        review={review}
                    />
                )}

                <section className={styles.requestDetails}>
                    <h2>Request details</h2>

                    <div className={styles.requestContent}>
                        <div>
                            <h3>Requested questions</h3>

                            <div className={styles.requestedQuestions}>
                                {review.questionIds.map(id => {
                                    const question = exam.questions.find(
                                        item => item.id === id
                                    );

                                    if (!question) return null;

                                    return (
                                        <div
                                            key={id}
                                            className={styles.requestedQuestion}
                                        >
                                            <Check
                                                size={17}
                                                aria-hidden="true"
                                            />

                                            <span>
                                                Question {
                                                    exam.questions.indexOf(question) + 1
                                                } — {question.title}
                                            </span>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div>
                            <h3>Your justification</h3>

                            <p className={styles.justification}>
                                {review.justification}
                            </p>
                        </div>
                    </div>
                </section>
            </section>
        );
    }

    if (availableQuestions.length === 0) {
        return (
            <Alert variant="info">
                There are no corrected answers available for review.
            </Alert>
        );
    }

    return (
        <section
            className={styles.section}
            aria-labelledby="review-title"
        >
            <UnsavedChangesGuard
                when={hasUnsavedChanges}
                message="Your review request has not been submitted. If you leave this page, your selected questions and justification will be lost."
            />

            <header className={styles.heading}>
                <div>
                    <h2 id="review-title">Request an exam review</h2>

                    <p>
                        Select the questions you would like to have
                        reassessed and explain your request.
                    </p>
                </div>
            </header>

            <form
                className={styles.form}
                onSubmit={handleSubmit}
            >
                <div className={styles.formGrid}>
                    <fieldset className={styles.panel}>
                        <legend className={styles.srOnly}>
                            Select questions
                        </legend>

                        <div className={styles.stepHeading}>
                            <span
                                className={styles.stepNumber}
                                aria-hidden="true"
                            >
                                01
                            </span>

                            <h3>Select questions</h3>
                        </div>

                        <p className={styles.description}>
                            Choose the classifications you would
                            like to contest.
                        </p>

                        <div className={styles.questions}>
                            {availableQuestions.map(question => {
                                const selected =
                                    selectedQuestions.includes(question.id);

                                const answer = question.answers.find(
                                    item => item.studentId === user.id
                                );

                                return (
                                    <label
                                        key={question.id}
                                        className={
                                            `${styles.question} ` +
                                            `${selected ? styles.selected : ''}`
                                        }
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() =>
                                                toggleQuestion(question.id)
                                            }
                                        />

                                        <span className={styles.questionIdentity}>
                                            <strong>
                                                Question {
                                                    exam.questions.indexOf(question) + 1
                                                }
                                            </strong>

                                            <small>{question.title}</small>
                                        </span>

                                        <strong className={styles.score}>
                                            {answer?.correction?.score ?? '—'}
                                            {' / '}
                                            {question.maxScore}
                                        </strong>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className={styles.panel}>
                        <div className={styles.stepHeading}>
                            <span
                                className={styles.stepNumber}
                                aria-hidden="true"
                            >
                                02
                            </span>

                            <h3>Explain your request</h3>
                        </div>

                        <p className={styles.description}>
                            Refer to specific answers, marking criteria
                            or point deductions.
                        </p>

                        <div className={styles.feedback}>
                            <label htmlFor="review-justification">
                                Reason for requesting a review

                                <span className={styles.required}>
                                    {' '}*
                                </span>
                            </label>

                            <textarea
                                id="review-justification"
                                rows={8}
                                maxLength={2000}
                                required
                                value={justification}
                                placeholder="Explain why you believe your classification should be reconsidered..."
                                aria-describedby="review-hint"
                                onChange={event => {
                                    setJustification(event.target.value);
                                    setError('');
                                }}
                            />

                            <div className={styles.feedbackFooter}>
                                <span id="review-hint">
                                    Provide a clear and specific justification.
                                </span>

                                <span>
                                    {justification.length}/2000
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                <Alert variant="info">
                    Submitting a review request does not automatically
                    change your classification. Only one request can
                    be submitted per exam.
                </Alert>

                {error && (
                    <Alert variant="error">{error}</Alert>
                )}

                <div className={styles.actions}>
                    <span
                        className={styles.selectionCount}
                        aria-live="polite"
                    >
                        <strong>{selectedQuestions.length}</strong>
                        {' '}
                        {selectedQuestions.length === 1
                            ? 'question selected'
                            : 'questions selected'}
                    </span>

                    <Button
                        type="submit"
                        disabled={!canSubmit}
                    >
                        Submit review request

                        <ArrowRight
                            size={18}
                            aria-hidden="true"
                        />
                    </Button>
                </div>
            </form>
        </section>
    );
}

export default ExamReview;