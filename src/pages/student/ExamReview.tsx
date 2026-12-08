import { useState, useSyncExternalStore } from 'react';
import type { FormEvent } from 'react';

import {
    ArrowRight,
    ArrowLeft,
    Check,
    Clock,
    Pencil,
    X,
} from 'lucide-react';

import type { Exam } from '../../types/exam';
import type { User } from '../../types/user';
import type { ReviewRequest } from '../../types/review';

import {
    createReviewRequest,
    updateReviewRequest,
    cancelReviewRequest,
    getStudentReview,
    getReviewStatusLabel,
    getReviewSnapshot,
    subscribeToReviews,
} from '../../utils/reviews';

import Button from '../../components/common/Button/Button';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import ConfirmModal from '../../components/common/ConfirmModal/ConfirmModal';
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
                        aria-current={
                            current ? 'step' : undefined
                        }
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
                    <h2 id="outcome-title">
                        Review outcome
                    </h2>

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

                <div
                    className={
                        `${styles.scoreItem} ${styles.changeItem}`
                    }
                >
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
                                        <strong>
                                            Question {number}
                                        </strong>

                                        <small>
                                            {question.title}
                                        </small>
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
                    <h3>
                        Additional comments from the teacher
                    </h3>

                    <p>{review.response}</p>
                </div>
            )}
        </section>
    );
}

interface ReviewFormProps {
    exam: Exam;
    user: User;
    initialReview?: ReviewRequest;
    onComplete: (message: string) => void;
    onCancelEdit: () => void;
}

function ReviewForm({
    exam,
    user,
    initialReview,
    onComplete,
    onCancelEdit,
}: ReviewFormProps) {
    const editing = Boolean(initialReview);

    const [selectedQuestions, setSelectedQuestions] =
        useState<number[]>(
            initialReview?.questionIds ?? []
        );

    const [justification, setJustification] = useState(
        initialReview?.justification ?? ''
    );

    const [error, setError] = useState('');

    const [confirmation, setConfirmation] = useState<
        'submit' | 'discard' | null
    >(null);

    const availableQuestions = exam.questions.filter(
        question =>
            question.answers.some(answer =>
                answer.studentId === user.id &&
                answer.correction !== null
            )
    );

    const originalQuestions =
        initialReview?.questionIds ?? [];

    const questionsChanged =
        selectedQuestions.length !== originalQuestions.length ||
        selectedQuestions.some(
            id => !originalQuestions.includes(id)
        );

    const hasUnsavedChanges =
        questionsChanged ||
        justification !== (initialReview?.justification ?? '');

    const canSubmit =
        selectedQuestions.length > 0 &&
        selectedQuestions.every(id =>
            availableQuestions.some(question => question.id === id)
        ) &&
        justification.trim().length > 0 &&
        justification.length <= 2000 &&
        (!editing || hasUnsavedChanges);

    function toggleQuestion(questionId: number) {
        setSelectedQuestions(previous =>
            previous.includes(questionId)
                ? previous.filter(id => id !== questionId)
                : [...previous, questionId]
        );

        setError('');
    }

    function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        setError('');

        if (!canSubmit) {
            setError(
                'Select at least one valid question and provide a justification.'
            );

            return;
        }

        // No request is created or modified at this point.
        // The confirmation modal must be accepted first.

        setConfirmation('submit');
    }

    function handleConfirmSubmit() {
        setConfirmation(null);

        try {
            if (initialReview) {
                updateReviewRequest(
                    initialReview.id,
                    exam,
                    user,
                    selectedQuestions,
                    justification
                );
            } else {
                createReviewRequest(
                    exam,
                    user,
                    selectedQuestions,
                    justification
                );
            }

            onComplete(
                editing
                    ? 'Your review request has been successfully updated.'
                    : 'Your review request has been successfully submitted.'
            );
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to save your review request.'
            );
        }
    }

    function handleCancelEdit() {
        if (hasUnsavedChanges) {
            setConfirmation('discard');
        } else {
            onCancelEdit();
        }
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
            aria-labelledby="review-form-title"
        >
            <UnsavedChangesGuard
                when={hasUnsavedChanges}
                message="Your review request contains unsaved changes. If you leave this page, your changes will be lost."
            />

            <header className={styles.heading}>
                <div>
                    <h2 id="review-form-title">
                        {editing
                            ? 'Edit review request'
                            : 'Request an exam review'}
                    </h2>

                    <p>
                        {editing
                            ? 'Update the selected questions or your justification.'
                            : 'Select the questions you would like to have reassessed and explain your request.'}
                    </p>
                </div>

                {editing && (
                    <Button
                        variant="outline"
                        onClick={handleCancelEdit}
                    >
                        <ArrowLeft size={17} aria-hidden="true" />

                        Back to request
                    </Button>
                )}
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

                                            <small>
                                                {question.title}
                                            </small>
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
                            Refer to specific answers, marking
                            criteria or point deductions.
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
                    {editing
                        ? 'You can edit or cancel your request until the teacher starts reviewing it.'
                        : 'Only one review request can be active per exam. You can edit or cancel your request while it is pending.'}
                </Alert>

                {error && (
                    <Alert variant="error">
                        {error}
                    </Alert>
                )}

                <div className={styles.actions}>
                    <span
                        className={styles.selectionCount}
                        aria-live="polite"
                    >
                        <strong>
                            {selectedQuestions.length}
                        </strong>

                        {' '}

                        {selectedQuestions.length === 1
                            ? 'question selected'
                            : 'questions selected'}
                    </span>

                    <Button
                        type="submit"
                        disabled={!canSubmit}
                    >
                        {editing
                            ? 'Save changes'
                            : 'Submit review request'}

                        <ArrowRight
                            size={18}
                            aria-hidden="true"
                        />
                    </Button>
                </div>
            </form>

            {confirmation === 'submit' && (
                <ConfirmModal
                    options={{
                        title: editing
                            ? 'Update review request?'
                            : 'Submit review request?',

                        message:
                            `You have selected ${selectedQuestions.length} ` +
                            `${selectedQuestions.length === 1 ? 'question' : 'questions'} for reassessment.\n\n` +
                            (
                                editing
                                    ? 'Your existing request will be updated.'
                                    : 'Your request will be submitted to the teacher.'
                            ) +
                            '\n\nYou can edit or cancel the request until the teacher starts reviewing it.',

                        confirmLabel: editing
                            ? 'Confirm changes'
                            : 'Confirm submission',

                        cancelLabel: 'Continue editing',
                    }}
                    onConfirm={handleConfirmSubmit}
                    onCancel={() => setConfirmation(null)}
                />
            )}

            {confirmation === 'discard' && (
                <ConfirmModal
                    options={{
                        title: 'Discard changes?',
                        message:
                            'Your original review request will remain unchanged. Your current edits will be discarded.',
                        confirmLabel: 'Discard changes',
                        cancelLabel: 'Continue editing',
                        variant: 'danger',
                    }}
                    onConfirm={() => {
                        setConfirmation(null);
                        onCancelEdit();
                    }}
                    onCancel={() =>
                        setConfirmation(null)
                    }
                />
            )}
        </section>
    );
}

function ExamReview({ exam, user }: ExamReviewProps) {
    useSyncExternalStore(
        subscribeToReviews,
        getReviewSnapshot,
        () => null
    );

    const [editingReviewId, setEditingReviewId] =
        useState<string | null>(null);

    const [cancelReviewId, setCancelReviewId] =
        useState<string | null>(null);

    const [notice, setNotice] = useState('');
    const [error, setError] = useState('');

    if (
        !exam.resultsPublished ||
        user.role !== 'student'
    ) {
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

    const canModify =
        review?.status === 'pending';

    const isEditing =
        canModify &&
        editingReviewId === review?.id;

    function handleComplete(message: string) {
        setEditingReviewId(null);
        setNotice(message);
        setError('');
    }

    function handleCancelRequest() {
        if (!cancelReviewId) return;

        try {
            cancelReviewRequest(
                cancelReviewId,
                exam,
                user
            );

            setEditingReviewId(null);

            setNotice(
                'Your review request has been cancelled successfully.'
            );

            setError('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to cancel your review request.'
            );
        } finally {
            setCancelReviewId(null);
        }
    }

    return (
        <div className={styles.section}>
            {notice && (
                <Alert
                    variant="success"
                    onClose={() => setNotice('')}
                >
                    {notice}
                </Alert>
            )}

            {error && (
                <Alert
                    variant="error"
                    onClose={() => setError('')}
                >
                    {error}
                </Alert>
            )}

            {review &&
                editingReviewId === review.id &&
                !canModify && (
                    <Alert variant="warning">
                        The teacher has started reviewing your
                        request. It can no longer be modified.
                    </Alert>
                )}

            {!review || isEditing ? (
                <ReviewForm
                    key={
                        isEditing
                            ? review!.id
                            : `${exam.id}-${user.id}-new`
                    }
                    exam={exam}
                    user={user}
                    initialReview={
                        isEditing
                            ? review ?? undefined
                            : undefined
                    }
                    onComplete={handleComplete}
                    onCancelEdit={() =>
                        setEditingReviewId(null)
                    }
                />
            ) : (
                <section
                    className={styles.section}
                    aria-labelledby="review-title"
                >
                    <header className={styles.heading}>
                        <div>
                            <h2 id="review-title">
                                Your review request
                            </h2>

                            <p>
                                Track the progress of your
                                exam reassessment.
                            </p>
                        </div>

                        <Badge variant={statusVariants[review.status]}>
                            {getReviewStatusLabel(review.status)}
                        </Badge>
                    </header>

                    <section className={styles.statusPanel}>
                        <ReviewProgress
                            status={review.status}
                        />

                        <div className={styles.statusMessage}>
                            <p>
                                {statusMessages[review.status]}
                            </p>

                            <span className={styles.date}>
                                <Clock
                                    size={15}
                                    aria-hidden="true"
                                />

                                Submitted on{' '}
                                {formatDate(review.submittedAt)}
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
                                        const question =
                                            exam.questions.find(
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

                    {canModify && (
                        <div className={styles.actions}>
                            <span className={styles.selectionCount}>
                                You can modify your request
                                while it is pending.
                            </span>

                            <div
                                style={{
                                    display: 'flex',
                                    flexWrap: 'wrap',
                                    gap: 12,
                                }}
                            >
                                <Button
                                    variant="danger"
                                    onClick={() => {
                                        setNotice('');
                                        setError('');
                                        setCancelReviewId(review.id);
                                    }}
                                >
                                    <X
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    Cancel request
                                </Button>

                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setNotice('');
                                        setError('');
                                        setEditingReviewId(review.id);
                                    }}
                                >
                                    <Pencil
                                        size={17}
                                        aria-hidden="true"
                                    />

                                    Edit request
                                </Button>
                            </div>
                        </div>
                    )}

                    {review.status === 'in-review' && (
                        <Alert variant="info">
                            The teacher has started reviewing your
                            request. It can no longer be edited
                            or cancelled.
                        </Alert>
                    )}

                    {cancelReviewId === review.id && canModify && (
                        <ConfirmModal
                            options={{
                                title: 'Cancel review request?',
                                message:
                                    'Your pending review request will be removed. You can submit a new request for this exam afterwards.',
                                confirmLabel: 'Cancel request',
                                cancelLabel: 'Keep request',
                                variant: 'danger',
                            }}
                            onConfirm={handleCancelRequest}
                            onCancel={() =>
                                setCancelReviewId(null)
                            }
                        />
                    )}
                </section>
            )}
        </div>
    );
}

export default ExamReview;