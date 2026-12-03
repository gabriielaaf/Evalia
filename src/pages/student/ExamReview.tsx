import { useState } from 'react';
import type { FormEvent } from 'react';
import { FilePenLine, Check, Clock } from 'lucide-react';
import type { Exam } from '../../types/exam';
import type { User } from '../../types/user';
import type { ReviewRequest } from '../../types/review';
import { createReviewRequest, getStudentReview, getReviewStatusLabel } from '../../utils/reviews';
import Button from '../../components/common/Button/Button';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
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
    const [stored, setStored] = useState<{
        review: ReviewRequest | null;
        failed: boolean;
    }>(() => {
        try {
            return {
                review: getStudentReview(exam.id, user.id),
                failed: false,
            };
        } catch {
            return { review: null, failed: true };
        }
    });

    const [isOpen, setIsOpen] = useState(false);
    const [selectedQuestions, setSelectedQuestions] = useState<number[]>([]);
    const [justification, setJustification] = useState('');
    const [error, setError] = useState('');

    if (!exam.resultsPublished || user.role !== 'student') {
        return null;
    }

    const review = stored.review;

    const availableQuestions = exam.questions.filter(question =>
        question.answers.some(answer =>
            answer.studentId === user.id &&
            answer.correction !== null
        )
    );

    if (availableQuestions.length === 0) return null;

    function toggleQuestion(questionId: number) {
        setSelectedQuestions(previous =>
            previous.includes(questionId)
                ? previous.filter(id => id !== questionId)
                : [...previous, questionId]
        );

        setError('');
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (selectedQuestions.length === 0) {
            setError('Select at least one question to review.');
            return;
        }

        if (!justification.trim()) {
            setError('Please explain why you are requesting a review.');
            return;
        }

        try {
            const request = createReviewRequest(
                exam,
                user,
                selectedQuestions,
                justification
            );

            setStored({ review: request, failed: false });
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

    return (
        <section className={styles.section} aria-labelledby="review-title">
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

                {!review && !isOpen && !stored.failed && (
                    <Button onClick={() => setIsOpen(true)}>
                        <FilePenLine size={18} aria-hidden="true" />
                        Request review
                    </Button>
                )}
            </div>

            {stored.failed && (
                <Alert variant="error">
                    Unable to load your review request.
                    Please refresh the page.
                </Alert>
            )}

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

                    <Alert variant={review.status === 'resolved' ? 'success' : 'info'}>
                        {review.status === 'pending'
                            ? 'Your request has been submitted and is awaiting review.'
                            : review.status === 'in-review'
                                ? 'Your request is currently being reviewed.'
                                : 'The review of your exam has been completed.'}
                    </Alert>
                </div>
            ) : isOpen && !stored.failed ? (
                <form className={styles.form} onSubmit={handleSubmit}>
                    <fieldset className={styles.fieldset}>
                        <legend>Select questions to review</legend>

                        <p className={styles.description}>
                            Select the questions whose classification
                            you would like to contest.
                        </p>

                        <div className={styles.questions}>
                            {availableQuestions.map(question => {
                                const selected = selectedQuestions.includes(question.id);

                                const answer = question.answers.find(
                                    answer => answer.studentId === user.id
                                );

                                const questionNumber = exam.questions.indexOf(question) + 1;

                                return (
                                    <label
                                        key={question.id}
                                        className={`${styles.question} ${selected ? styles.selected : ''}`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() => toggleQuestion(question.id)}
                                        />

                                        <div className={styles.questionIdentity}>
                                            <strong>Question {questionNumber}</strong>
                                            <span>{question.title}</span>
                                        </div>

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
                                Refer to specific answers, marking criteria
                                or point deductions.
                            </span>

                            <span>{justification.length}/2000</span>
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
                            variant="outline"
                            onClick={() => {
                                setIsOpen(false);
                                setError('');
                            }}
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