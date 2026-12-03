import { useState, useSyncExternalStore } from 'react';
import type { FormEvent } from 'react';
import { FilePenLine, Check, Clock } from 'lucide-react';
import type { Exam } from '../../types/exam';
import type { User } from '../../types/user';
import type { ReviewRequest } from '../../types/review';
import { useConfirm } from '../../hooks/useConfirm';
import { createReviewRequest, getStudentReview, getReviewStatusLabel, getReviewSnapshot, subscribeToReviews } from '../../utils/reviews';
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

function ExamReview({ exam, user }: ExamReviewProps) {
    const { confirm } = useConfirm();

    useSyncExternalStore(
        subscribeToReviews,
        getReviewSnapshot,
        () => null
    );

    const [isOpen, setIsOpen] = useState(false);
    const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
    const [justification, setJustification] = useState('');
    const [error, setError] = useState('');

    const hasUnsavedChanges =
        selectedQuestions.length > 0 ||
        justification.length > 0;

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

    if (!availableQuestions.length && !review) return null;

    function toggleQuestion(questionId: number) {
        setSelectedQuestions(previous =>
            previous.includes(questionId)
                ? previous.filter(id => id !== questionId)
                : [...previous, questionId]
        );

        setError('');
    }

    async function handleCancel() {
        if (hasUnsavedChanges) {
            const confirmed = await confirm({
                title: 'Discard review request?',
                message:
                    'Your review request has not been submitted.\n\n' +
                    'If you cancel, your selected questions and justification will be lost.',
                confirmLabel: 'Discard request',
                cancelLabel: 'Continue editing',
                variant: 'danger',
            });

            if (!confirmed) return;
        }

        setSelectedQuestions([]);
        setJustification('');
        setError('');
        setIsOpen(false);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!selectedQuestions.length) {
            setError('Select at least one question to review.');
            return;
        }

        if (!justification.trim()) {
            setError('Please explain why you are requesting a review.');
            return;
        }

        try {
            createReviewRequest(
                exam,
                user,
                selectedQuestions,
                justification
            );

            setSelectedQuestions([]);
            setJustification('');
            setIsOpen(false);
            setError('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to submit your review request.'
            );
        }
    }

    const totalChange = review?.decisions?.reduce(
        (sum, decision) =>
            sum + decision.revised.score - decision.original.score,
        0
    ) ?? 0;

    return (
        <section
            className={styles.section}
            aria-labelledby="review-title"
        >
            <UnsavedChangesGuard
                when={!review && isOpen && hasUnsavedChanges}
                message="Your exam review request has not been submitted. If you leave this page, your selected questions and justification will be lost."
            />

            <div className={styles.heading}>
                <div>
                    <h2 id="review-title">Exam review</h2>

                    <p>
                        Request a reassessment if you believe your
                        classification should be reviewed.
                    </p>
                </div>

                {review && (
                    <Badge variant={statusVariants[review.status]}>
                        {getReviewStatusLabel(review.status)}
                    </Badge>
                )}

                {!review && !isOpen && (
                    <Button onClick={() => setIsOpen(true)}>
                        <FilePenLine size={18} aria-hidden="true" />
                        Request review
                    </Button>
                )}
            </div>

            {review ? (
                <div className={styles.request}>
                    <div className={styles.requestHeader}>
                        <span className={styles.requestTitle}>
                            Review request submitted
                        </span>

                        <span className={styles.date}>
                            <Clock size={15} aria-hidden="true" />

                            {new Date(review.submittedAt).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                            })}
                        </span>
                    </div>

                    <div className={styles.requestDetails}>
                        <h3>Questions requested for review</h3>

                        <div className={styles.questionTags}>
                            {review.questionIds.map(id => (
                                <span key={id} className={styles.tag}>
                                    Question {exam.questions.findIndex(
                                        question => question.id === id
                                    ) + 1}
                                </span>
                            ))}
                        </div>

                        <h3>Your justification</h3>

                        <p className={styles.justification}>
                            {review.justification}
                        </p>

                        {review.response && (
                            <>
                                <h3>Review response</h3>

                                <p className={styles.justification}>
                                    {review.response}
                                </p>
                            </>
                        )}
                    </div>

                    <Alert
                        variant={
                            review.status === 'resolved'
                                ? 'success'
                                : 'info'
                        }
                    >
                        {review.status === 'pending'
                            ? 'Your request has been submitted and is awaiting review.'
                            : review.status === 'in-review'
                                ? 'Your request is currently being reviewed.'
                                : 'The review of your exam has been completed.'}
                    </Alert>

                    {review.status === 'resolved' && review.decisions?.length ? (
                        <div className={styles.requestDetails}>
                            <h3>Review outcome</h3>

                            <p>
                                {totalChange === 0
                                    ? 'Your overall score is unchanged.'
                                    : `Overall score change: ${totalChange > 0 ? '+' : '−'}${Math.abs(totalChange)} pts.`}
                            </p>

                            {review.resolvedAt && (
                                <p className={styles.date}>
                                    Completed on {new Date(review.resolvedAt).toLocaleDateString('en-GB')}
                                </p>
                            )}

                            {review.decisions.map(decision => {
                                const question = exam.questions.find(
                                    item => item.id === decision.questionId
                                );

                                return question ? (
                                    <ReviewComparison
                                        key={decision.questionId}
                                        question={question}
                                        decision={decision}
                                        questionNumber={exam.questions.indexOf(question) + 1}
                                    />
                                ) : null;
                            })}
                        </div>
                    ) : null}
                </div>
            ) : isOpen ? (
                <form
                    className={styles.form}
                    onSubmit={handleSubmit}
                >
                    <fieldset className={styles.fieldset}>
                        <legend>Select questions to review</legend>

                        <p className={styles.description}>
                            Select the questions whose classification
                            you would like to contest.
                        </p>

                        <div className={styles.questions}>
                            {availableQuestions.map(question => {
                                const selected = selectedQuestions.includes(
                                    question.id
                                );

                                const answer = question.answers.find(
                                    answer => answer.studentId === user.id
                                );

                                return (
                                    <label
                                        key={question.id}
                                        className={`${styles.question} ${selected ? styles.selected : ''}`}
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
                                                Question {exam.questions.indexOf(question) + 1}
                                            </strong>

                                            <span>
                                                {question.title}
                                            </span>
                                        </span>

                                        <strong className={styles.score}>
                                            {answer?.correction?.score ?? '—'} / {question.maxScore} pts
                                        </strong>
                                    </label>
                                );
                            })}
                        </div>
                    </fieldset>

                    <div className={styles.feedback}>
                        <label htmlFor="review-justification">
                            Reason for requesting a review

                            <span className={styles.required}> *</span>
                        </label>

                        <textarea
                            id="review-justification"
                            rows={6}
                            value={justification}
                            placeholder="Explain why you believe the classification should be reconsidered..."
                            onChange={event => {
                                setJustification(event.target.value);
                                setError('');
                            }}
                            aria-describedby="review-hint"
                            maxLength={2000}
                            required
                        />

                        <div className={styles.feedbackFooter}>
                            <span id="review-hint">
                                Refer to specific answers, marking
                                criteria or point deductions.
                            </span>

                            <span>
                                {justification.length}/2000
                            </span>
                        </div>
                    </div>

                    <Alert variant="info">
                        Submitting a review request does not automatically
                        change your classification.
                    </Alert>

                    {error && (
                        <Alert variant="error">{error}</Alert>
                    )}

                    <div className={styles.actions}>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={handleCancel}
                        >
                            Cancel
                        </Button>

                        <Button type="submit">
                            <Check size={18} aria-hidden="true" />
                            Submit review request
                        </Button>
                    </div>
                </form>
            ) : null}
        </section>
    );
}

export default ExamReview;