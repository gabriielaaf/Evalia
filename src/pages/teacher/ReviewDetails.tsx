import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { useConfirm } from '../../hooks/useConfirm';
import { getTeacherReviewRequests, getReviewStatusLabel, startReview, resolveReview } from '../../utils/reviews';
import type { ReviewRequest, ReviewDecisionInput } from '../../types/review';
import type { Exam } from '../../types/exam';
import type { User } from '../../types/user';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import UnsavedChangesGuard from '../../components/common/UnsavedChangesGuard';
import ReviewComparison from '../../components/common/ReviewComparison/ReviewComparison';
import styles from './ReviewDetails.module.css';

const statusVariants = {
    pending: 'warning',
    'in-review': 'info',
    resolved: 'success',
} as const;

type DecisionForm = Omit<ReviewDecisionInput, 'deductions'> & {
    deductions: string;
};

interface ReviewWorkspaceProps {
    review: ReviewRequest;
    exam: Exam;
    exams: Exam[];
    user: User;
}

function ReviewWorkspace({
    review,
    exam,
    exams,
    user,
}: ReviewWorkspaceProps) {
    const { confirm } = useConfirm();

    const [error, setError] = useState('');
    const [response, setResponse] = useState('');
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    const [forms, setForms] = useState<DecisionForm[]>(() =>
        review.questionIds.map(questionId => {
            const original = exam.questions
                .find(question => question.id === questionId)
                ?.answers.find(answer => answer.studentId === review.studentId)
                ?.correction;

            return {
                questionId,
                selectedCriterionIds: original?.selectedCriterionIds ?? [],
                deductions: String(original?.deductions ?? 0),
                justification: '',
            };
        })
    );

    const candidateCode = exam.questions
        .flatMap(question => question.answers)
        .find(answer => answer.studentId === review.studentId)
        ?.candidateCode ?? 'Unknown';

    const editable = review.status === 'in-review';

    const questions = exam.questions.filter(
        question => review.questionIds.includes(question.id)
    );

    function updateForm(
        questionId: number,
        patch: Partial<DecisionForm>
    ) {
        setForms(previous =>
            previous.map(form =>
                form.questionId === questionId
                    ? { ...form, ...patch }
                    : form
            )
        );

        setHasUnsavedChanges(true);
        setError('');
    }

    function handleStart() {
        try {
            startReview(review.id, exams, user);
            setError('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to start review.'
            );
        }
    }

    async function handleResolve(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');

        if (!editable) return;

        if (
            forms.some(form =>
                !form.deductions.trim() ||
                !form.justification.trim()
            )
        ) {
            setError(
                'Enter deductions and a justification for every question.'
            );
            return;
        }

        const inputs = forms.map(form => ({
            ...form,
            deductions: Number(form.deductions),
        }));

        let totalChange = 0;

        for (const input of inputs) {
            const question = questions.find(
                question => question.id === input.questionId
            );

            const original = question?.answers.find(
                answer => answer.studentId === review.studentId
            )?.correction;

            const awarded = question?.criteria
                .filter(criterion =>
                    input.selectedCriterionIds.includes(criterion.id)
                )
                .reduce((sum, criterion) => sum + criterion.points, 0) ?? 0;

            if (
                !question ||
                !original ||
                !Number.isInteger(input.deductions) ||
                input.deductions < 0 ||
                input.deductions > awarded ||
                awarded - input.deductions > question.maxScore
            ) {
                setError(
                    'Check the deductions and final score for every question.'
                );
                return;
            }

            totalChange +=
                awarded - input.deductions - original.score;
        }

        const changeDescription =
            totalChange === 0
                ? 'Overall score: unchanged'
                : `Overall score change: ${totalChange > 0 ? '+' : '−'}${Math.abs(totalChange)} pts`;

        const confirmed = await confirm({
            title: 'Complete exam review?',
            message:
                `Candidate ${candidateCode}\n` +
                `Questions reviewed: ${inputs.length}\n` +
                `${changeDescription}\n\n` +
                'The revised classifications and your justifications will become available to the student.\n\n' +
                'This decision cannot be undone through the review interface.',
            confirmLabel: 'Complete review',
            cancelLabel: 'Continue editing',
        });

        if (!confirmed) return;

        try {
            resolveReview(
                review.id,
                exams,
                user,
                inputs,
                response
            );

            setHasUnsavedChanges(false);
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to resolve review.'
            );
        }
    }

    return (
        <div className={styles.page}>
            <UnsavedChangesGuard
                when={editable && hasUnsavedChanges}
                message="Your exam review contains unsaved changes. If you leave this page before completing the review, your changes will be lost."
            />

            <Breadcrumbs
                items={[
                    {
                        label: 'Review requests',
                        to: '/teacher/reviews',
                    },
                    {
                        label: `Candidate ${candidateCode}`,
                    },
                ]}
            />

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.subject} · {exam.year} · {exam.phase}
                    </p>

                    <h1>Exam review request</h1>
                </div>

                <Badge variant={statusVariants[review.status]}>
                    {getReviewStatusLabel(review.status)}
                </Badge>
            </header>

            <section
                className={styles.overview}
                aria-label="Review overview"
            >
                <div>
                    <span>Candidate code</span>
                    <strong>{candidateCode}</strong>
                </div>

                <div>
                    <span>Questions to review</span>
                    <strong>{review.questionIds.length}</strong>
                </div>

                <div>
                    <span>Submitted on</span>

                    <strong>
                        {new Date(review.submittedAt).toLocaleDateString('en-GB')}
                    </strong>
                </div>
            </section>

            <section className={styles.justification}>
                <h2>Student justification</h2>
                <p>{review.justification}</p>
            </section>

            {review.status === 'pending' && (
                <div className={styles.startReview}>
                    <p>This request is awaiting reassessment.</p>

                    <Button onClick={handleStart}>
                        Start review
                    </Button>
                </div>
            )}

            {editable && (
                <Alert variant="info">
                    Reassess each requested question.
                    A justification is required even if the score remains unchanged.
                </Alert>
            )}

            {editable && hasUnsavedChanges && (
                <Alert variant="warning">
                    You have unsaved changes. Complete the review to save
                    your reassessment.
                </Alert>
            )}

            {review.status === 'resolved' && (
                <Alert variant="success">
                    Review completed.
                    The revised scores are now available to the student.
                </Alert>
            )}

            <form
                className={styles.questions}
                onSubmit={handleResolve}
            >
                <h2>Questions requested for review</h2>

                {questions.map(question => {
                    const answer = question.answers.find(
                        item => item.studentId === review.studentId
                    );

                    const decision = review.decisions?.find(
                        item => item.questionId === question.id
                    );

                    const original =
                        decision?.original ?? answer?.correction;

                    const form = forms.find(
                        item => item.questionId === question.id
                    );

                    const questionNumber =
                        exam.questions.indexOf(question) + 1;

                    if (!answer || !original || !form) {
                        return (
                            <Alert key={question.id} variant="warning">
                                Original correction unavailable.
                            </Alert>
                        );
                    }

                    const awarded = question.criteria
                        .filter(criterion =>
                            form.selectedCriterionIds.includes(criterion.id)
                        )
                        .reduce((sum, criterion) => sum + criterion.points, 0);

                    const deductions = Number(form.deductions);

                    const valid =
                        form.deductions.trim() !== '' &&
                        Number.isInteger(deductions) &&
                        deductions >= 0 &&
                        deductions <= awarded &&
                        awarded - deductions <= question.maxScore;

                    return (
                        <article
                            key={question.id}
                            className={styles.question}
                        >
                            <header className={styles.questionHeader}>
                                <div>
                                    <p className={styles.metadata}>
                                        Question {questionNumber}
                                    </p>

                                    <h2>{question.title}</h2>
                                </div>

                                <Badge variant="neutral">
                                    Original: {original.score} / {question.maxScore} pts
                                </Badge>
                            </header>

                            <div className={styles.workspace}>
                                <div className={styles.document}>
                                    <section className={styles.statement}>
                                        <h3>Question statement</h3>

                                        <p>{question.statement}</p>
                                    </section>

                                    <section className={styles.answer}>
                                        <h3>Student answer</h3>

                                        <div className={styles.answerContent}>
                                            {answer.answer || 'No answer submitted.'}
                                        </div>
                                    </section>
                                </div>

                                <section className={styles.markingPanel}>
                                    <h3>Original correction</h3>

                                    <div className={styles.criteria}>
                                        {question.criteria.map(criterion => (
                                            <div
                                                key={criterion.id}
                                                className={styles.criterion}
                                            >
                                                <span>
                                                    {criterion.description}
                                                </span>

                                                <strong>
                                                    {original.selectedCriterionIds.includes(criterion.id)
                                                        ? criterion.points
                                                        : 0} / {criterion.points}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>

                                    <div className={styles.grading}>
                                        <div>
                                            <span>Points awarded</span>

                                            <strong>
                                                {original.score + (original.deductions ?? 0)} pts
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Deductions</span>

                                            <strong>
                                                {original.deductions
                                                    ? `−${original.deductions}`
                                                    : '0'} pts
                                            </strong>
                                        </div>

                                        <div className={styles.total}>
                                            <span>Final score</span>

                                            <strong>
                                                {original.score} / {question.maxScore} pts
                                            </strong>
                                        </div>
                                    </div>

                                    <div className={styles.feedback}>
                                        <h3>Original grading justification</h3>

                                        <p>
                                            {original.feedback ||
                                                'No justification was provided.'}
                                        </p>
                                    </div>
                                </section>
                            </div>

                            {editable && (
                                <section className={styles.editor}>
                                    <h3>Revised correction</h3>

                                    <fieldset className={styles.fieldset}>
                                        <legend>Marking criteria</legend>

                                        {question.criteria.map(criterion => (
                                            <label
                                                key={criterion.id}
                                                className={styles.option}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.selectedCriterionIds.includes(criterion.id)}
                                                    onChange={() =>
                                                        updateForm(question.id, {
                                                            selectedCriterionIds:
                                                                form.selectedCriterionIds.includes(criterion.id)
                                                                    ? form.selectedCriterionIds.filter(
                                                                        id => id !== criterion.id
                                                                    )
                                                                    : [
                                                                        ...form.selectedCriterionIds,
                                                                        criterion.id,
                                                                    ],
                                                        })
                                                    }
                                                />

                                                <span>
                                                    {criterion.description}
                                                </span>

                                                <strong>
                                                    {criterion.points} pts
                                                </strong>
                                            </label>
                                        ))}
                                    </fieldset>

                                    <div className={styles.grading}>
                                        <div>
                                            <span>Points awarded</span>
                                            <strong>{awarded} pts</strong>
                                        </div>

                                        <div>
                                            <label htmlFor={`deductions-${question.id}`}>
                                                Point deductions
                                            </label>

                                            <input
                                                id={`deductions-${question.id}`}
                                                className={styles.numberInput}
                                                type="number"
                                                min={0}
                                                max={awarded}
                                                step={1}
                                                required
                                                aria-invalid={!valid}
                                                value={form.deductions}
                                                onChange={event =>
                                                    updateForm(question.id, {
                                                        deductions: event.target.value,
                                                    })
                                                }
                                            />
                                        </div>

                                        <div
                                            className={styles.total}
                                            aria-live="polite"
                                        >
                                            <span>Revised score</span>

                                            <strong>
                                                {valid ? awarded - deductions : '—'} / {question.maxScore} pts
                                            </strong>
                                        </div>

                                        {valid && (
                                            <div>
                                                <span>Score change</span>

                                                <strong>
                                                    {awarded - deductions - original.score > 0
                                                        ? '+'
                                                        : ''}
                                                    {awarded - deductions - original.score} pts
                                                </strong>
                                            </div>
                                        )}
                                    </div>

                                    <label
                                        className={styles.field}
                                        htmlFor={`justification-${question.id}`}
                                    >
                                        Review justification (required)

                                        <textarea
                                            id={`justification-${question.id}`}
                                            rows={4}
                                            maxLength={2000}
                                            required
                                            value={form.justification}
                                            onChange={event =>
                                                updateForm(question.id, {
                                                    justification: event.target.value,
                                                })
                                            }
                                        />
                                    </label>
                                </section>
                            )}

                            {decision && (
                                <div className={styles.comparison}>
                                    <ReviewComparison
                                        question={question}
                                        decision={decision}
                                        questionNumber={questionNumber}
                                    />
                                </div>
                            )}
                        </article>
                    );
                })}

                {editable && (
                    <section className={styles.editor}>
                        <label
                            className={styles.field}
                            htmlFor="review-response"
                        >
                            Additional comments (optional)

                            <textarea
                                id="review-response"
                                rows={3}
                                maxLength={2000}
                                value={response}
                                onChange={event => {
                                    setResponse(event.target.value);
                                    setHasUnsavedChanges(true);
                                    setError('');
                                }}
                            />
                        </label>

                        {error && (
                            <Alert variant="error">{error}</Alert>
                        )}

                        <div className={styles.actions}>
                            <Button type="submit" size="large">
                                Complete review
                            </Button>
                        </div>
                    </section>
                )}

                {!editable && error && (
                    <Alert variant="error">{error}</Alert>
                )}

                {review.status === 'resolved' && review.response && (
                    <section className={styles.justification}>
                        <h2>Additional comments</h2>

                        <p>{review.response}</p>
                    </section>
                )}
            </form>

            <Link
                to="/teacher/reviews"
                className={styles.link}
            >
                Back to review requests
            </Link>
        </div>
    );
}

function ReviewDetails() {
    const { reviewId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    if (!user) return null;

    let review: ReviewRequest | undefined;

    try {
        review = getTeacherReviewRequests(exams, user).find(
            item => item.id === reviewId
        );
    } catch {
        return (
            <Alert variant="error">
                Unable to load this review request.
            </Alert>
        );
    }

    const exam = exams.find(
        item => item.id === review?.examId
    );

    if (!review || !exam) {
        return (
            <div className={styles.empty}>
                <h1>Review request not found</h1>

                <Link
                    to="/teacher/reviews"
                    className={styles.link}
                >
                    Back to review requests
                </Link>
            </div>
        );
    }

    return (
        <ReviewWorkspace
            key={`${review.id}-${review.status}`}
            review={review}
            exam={exam}
            exams={exams}
            user={user}
        />
    );
}

export default ReviewDetails;