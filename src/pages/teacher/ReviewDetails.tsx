import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
    ArrowLeft,
    ArrowRight,
    Check,
    Circle,
    CircleCheck,
    ChevronRight,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { useConfirm } from '../../hooks/useConfirm';

import {
    getTeacherReviewRequests,
    getReviewStatusLabel,
    startReview,
    resolveReview,
} from '../../utils/reviews';

import type {
    ReviewRequest,
    ReviewDecisionInput,
} from '../../types/review';

import type {
    Exam,
    Question,
} from '../../types/exam';

import type { User } from '../../types/user';

import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import EmptyState from '../../components/common/EmptyState/EmptyState';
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

function formatChange(value: number): string {
    if (value === 0) return 'Unchanged';

    return `${value > 0 ? '+' : '−'}${Math.abs(value)} pts`;
}

function getAwardedPoints(
    question: Question,
    selectedCriterionIds: number[]
): number {
    return question.criteria
        .filter(criterion =>
            selectedCriterionIds.includes(criterion.id)
        )
        .reduce(
            (total, criterion) => total + criterion.points,
            0
        );
}

function isValidScore(
    question: Question,
    form: DecisionForm
): boolean {
    const awarded = getAwardedPoints(
        question,
        form.selectedCriterionIds
    );

    const deductions = Number(form.deductions);

    return (
        form.deductions.trim() !== '' &&
        Number.isInteger(deductions) &&
        deductions >= 0 &&
        deductions <= awarded &&
        awarded - deductions <= question.maxScore
    );
}

function ReviewWorkspace({
    review,
    exam,
    exams,
    user,
}: ReviewWorkspaceProps) {
    const { confirm } = useConfirm();

    const editable = review.status === 'in-review';
    const resolved = review.status === 'resolved';

    const questions = exam.questions.filter(
        question => review.questionIds.includes(question.id)
    );

    const [selectedQuestionId, setSelectedQuestionId] = useState(
        questions[0]?.id
    );

    const [error, setError] = useState('');
    const [response, setResponse] = useState('');
    const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

    const [forms, setForms] = useState<DecisionForm[]>(() =>
        review.questionIds.map(questionId => {
            const original = exam.questions
                .find(question => question.id === questionId)
                ?.answers.find(
                    answer => answer.studentId === review.studentId
                )
                ?.correction;

            return {
                questionId,
                selectedCriterionIds:
                    original?.selectedCriterionIds ?? [],
                deductions: String(original?.deductions ?? 0),
                justification: '',
            };
        })
    );

    const candidateCode = exam.questions
        .flatMap(question => question.answers)
        .find(answer => answer.studentId === review.studentId)
        ?.candidateCode ?? 'Unknown';

    const entries = questions.map(question => {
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

        const valid = Boolean(
            original &&
            form &&
            isValidScore(question, form)
        );

        const complete = resolved
            ? Boolean(decision)
            : Boolean(
                valid &&
                form?.justification.trim() &&
                form.justification.length <= 2000
            );

        const awarded = form
            ? getAwardedPoints(
                question,
                form.selectedCriterionIds
            )
            : 0;

        const revisedScore = decision
            ? decision.revised.score
            : valid && form
                ? awarded - Number(form.deductions)
                : null;

        const difference =
            original && revisedScore !== null
                ? revisedScore - original.score
                : null;

        return {
            question,
            answer,
            original,
            decision,
            form,
            awarded,
            valid,
            complete,
            revisedScore,
            difference,
            number: exam.questions.indexOf(question) + 1,
        };
    });

    const current =
        entries.find(
            entry => entry.question.id === selectedQuestionId
        ) ?? entries[0];

    const currentIndex = entries.findIndex(
        entry => entry.question.id === current?.question.id
    );

    const nextQuestion = entries[currentIndex + 1];

    const completedCount = entries.filter(
        entry => entry.complete
    ).length;

    const totalChange = entries.reduce(
        (total, entry) => total + (entry.difference ?? 0),
        0
    );

    const allComplete =
        completedCount === review.questionIds.length &&
        review.questionIds.length > 0;

    const allScoresAvailable =
        entries.length === review.questionIds.length &&
        entries.length > 0 &&
        entries.every(entry => entry.difference !== null);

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

    async function handleResolve() {
        setError('');

        if (!editable) return;

        if (!allComplete) {
            const incomplete = entries.find(
                entry => !entry.complete
            );

            if (incomplete) {
                setSelectedQuestionId(incomplete.question.id);
            }

            setError(
                'Complete the score and justification for every requested question.'
            );

            return;
        }

        const inputs: ReviewDecisionInput[] = forms.map(form => ({
            questionId: form.questionId,
            selectedCriterionIds: form.selectedCriterionIds,
            deductions: Number(form.deductions),
            justification: form.justification.trim(),
        }));

        const confirmed = await confirm({
            title: 'Complete exam review?',
            message:
                `Candidate ${candidateCode}\n` +
                `Questions reviewed: ${inputs.length}\n` +
                `Overall score change: ${formatChange(totalChange)}\n\n` +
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

    function changeClass(value: number | null): string {
        if (value === null || value === 0) {
            return styles.neutral;
        }

        return value > 0
            ? styles.positive
            : styles.negative;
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
                        {exam.code} · {exam.year} · {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>

                    <p className={styles.subtitle}>
                        Exam review · Candidate {candidateCode}
                    </p>
                </div>

                <div className={styles.headerActions}>
                    <Badge variant={statusVariants[review.status]}>
                        {getReviewStatusLabel(review.status)}
                    </Badge>

                    <Link
                        to="/teacher/reviews"
                        className={styles.backLink}
                    >
                        <ArrowLeft size={17} aria-hidden="true" />
                        Back to requests
                    </Link>
                </div>
            </header>

            {/* Request information */}

            <section
                className={styles.request}
                aria-label="Review request information"
            >
                <div className={styles.requestInformation}>
                    <div>
                        <span>Candidate</span>
                        <strong>{candidateCode}</strong>
                    </div>

                    <div>
                        <span>Requested questions</span>
                        <strong>{review.questionIds.length}</strong>
                    </div>

                    <div>
                        <span>Submitted on</span>

                        <strong>
                            {new Date(
                                review.submittedAt
                            ).toLocaleDateString('en-GB')}
                        </strong>
                    </div>

                    {review.resolvedAt && (
                        <div>
                            <span>Completed on</span>

                            <strong>
                                {new Date(
                                    review.resolvedAt
                                ).toLocaleDateString('en-GB')}
                            </strong>
                        </div>
                    )}
                </div>

                <div className={styles.justification}>
                    <h2>Student justification</h2>

                    <p>{review.justification}</p>
                </div>
            </section>

            {review.status === 'pending' && (
                <div className={styles.startReview}>
                    <div>
                        <h2>Awaiting reassessment</h2>

                        <p>
                            Start the review to reassess the requested
                            questions.
                        </p>
                    </div>

                    <Button onClick={handleStart}>
                        Start review
                        <ArrowRight size={17} aria-hidden="true" />
                    </Button>
                </div>
            )}

            {resolved && (
                <Alert variant="success">
                    Review completed. The revised scores and
                    justifications are available to the student.
                </Alert>
            )}

            {/* Review workspace */}

            <div className={styles.workspace}>

                {/* Question navigation */}

                <aside className={styles.sidebar}>
                    <div className={styles.sidebarHeading}>
                        <h2>Questions</h2>

                        <p>
                            {completedCount} of {review.questionIds.length}{' '}
                            {resolved ? 'reviewed' : 'ready'}
                        </p>
                    </div>

                    <nav
                        className={styles.questionList}
                        aria-label="Questions requested for review"
                    >
                        {entries.map(entry => {
                            const active =
                                entry.question.id === current?.question.id;

                            return (
                                <button
                                    key={entry.question.id}
                                    type="button"
                                    className={
                                        `${styles.questionLink} ` +
                                        `${active ? styles.activeQuestion : ''}`
                                    }
                                    aria-current={
                                        active ? 'true' : undefined
                                    }
                                    onClick={() =>
                                        setSelectedQuestionId(
                                            entry.question.id
                                        )
                                    }
                                >
                                    <span className={styles.questionNumber}>
                                        {String(entry.number).padStart(2, '0')}
                                    </span>

                                    <span className={styles.questionIdentity}>
                                        <strong>
                                            {entry.question.title}
                                        </strong>

                                        <small>
                                            {entry.complete
                                                ? resolved
                                                    ? 'Reviewed'
                                                    : 'Ready to submit'
                                                : 'Pending review'}
                                        </small>

                                        {entry.complete &&
                                            entry.difference !== null && (
                                            <small
                                                className={changeClass(
                                                    entry.difference
                                                )}
                                            >
                                                {formatChange(
                                                    entry.difference
                                                )}
                                            </small>
                                        )}
                                    </span>

                                    {entry.complete ? (
                                        <CircleCheck
                                            size={17}
                                            className={styles.positive}
                                            aria-hidden="true"
                                        />
                                    ) : active ? (
                                        <ChevronRight
                                            size={17}
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Circle
                                            size={17}
                                            aria-hidden="true"
                                        />
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </aside>

                {/* Question and original correction */}

                {current ? (
                    <>
                        <div className={styles.document}>
                            <header className={styles.documentHeader}>
                                <div>
                                    <p className={styles.metadata}>
                                        Question {current.number}
                                    </p>

                                    <h2>{current.question.title}</h2>
                                </div>

                                <span className={styles.metadata}>
                                    {current.question.maxScore} pts
                                </span>
                            </header>

                            <section className={styles.section}>
                                <h3>Question statement</h3>

                                <p>
                                    {current.question.statement}
                                </p>
                            </section>

                            <section className={styles.section}>
                                <h3>Student answer</h3>

                                <div className={styles.answerContent}>
                                    {current.answer?.answer ||
                                        'No answer submitted.'}
                                </div>
                            </section>

                            {current.original && (
                                <section className={styles.section}>
                                    <div className={styles.sectionHeading}>
                                        <h3>Original correction</h3>

                                        <strong>
                                            {current.original.score} /{' '}
                                            {current.question.maxScore} pts
                                        </strong>
                                    </div>

                                    <div className={styles.originalCriteria}>
                                        {current.question.criteria.map(
                                            criterion => (
                                                <div
                                                    key={criterion.id}
                                                    className={styles.originalCriterion}
                                                >
                                                    <span>
                                                        {criterion.description}
                                                    </span>

                                                    <strong>
                                                        {current.original
                                                            ?.selectedCriterionIds
                                                            .includes(criterion.id)
                                                            ? criterion.points
                                                            : 0}
                                                        /{criterion.points}
                                                    </strong>
                                                </div>
                                            )
                                        )}

                                        <div className={styles.originalCriterion}>
                                            <span>Point deductions</span>

                                            <strong>
                                                {current.original.deductions ?? 0} pts
                                            </strong>
                                        </div>
                                    </div>

                                    <div className={styles.originalFeedback}>
                                        <h4>Original grading justification</h4>

                                        <p>
                                            {current.original.feedback ||
                                                'No justification was provided.'}
                                        </p>
                                    </div>
                                </section>
                            )}
                        </div>

                        {/* Reassessment panel */}

                        <aside className={styles.markingPanel}>
                            <header className={styles.panelHeading}>
                                <h2>
                                    {resolved
                                        ? 'Review outcome'
                                        : 'Reassessment'}
                                </h2>

                                {current.complete && (
                                    <Badge variant="success">
                                        {resolved ? 'Reviewed' : 'Ready'}
                                    </Badge>
                                )}
                            </header>

                            {!current.original || !current.answer ? (
                                <Alert variant="warning">
                                    Original correction unavailable.
                                </Alert>
                            ) : (
                                <>
                                    <div className={styles.scoreComparison}>
                                        <div>
                                            <span>Original score</span>

                                            <strong>
                                                {current.original.score}
                                                <small>
                                                    /{current.question.maxScore}
                                                </small>
                                            </strong>
                                        </div>

                                        <ArrowRight
                                            size={22}
                                            aria-hidden="true"
                                        />

                                        <div>
                                            <span>
                                                {editable
                                                    ? 'Proposed score'
                                                    : 'Revised score'}
                                            </span>

                                            <strong>
                                                {review.status === 'pending'
                                                    ? '—'
                                                    : current.revisedScore ?? '—'}

                                                <small>
                                                    /{current.question.maxScore}
                                                </small>
                                            </strong>
                                        </div>
                                    </div>

                                    {review.status !== 'pending' && (
                                        <div
                                            className={styles.scoreChange}
                                            aria-live="polite"
                                        >
                                            <span>Score change</span>

                                            <strong
                                                className={changeClass(
                                                    current.difference
                                                )}
                                            >
                                                {current.difference === null
                                                    ? '—'
                                                    : formatChange(
                                                        current.difference
                                                    )}
                                            </strong>
                                        </div>
                                    )}

                                    {editable && current.form && (
                                        <>
                                            <section className={styles.editorSection}>
                                                <h3>Marking criteria</h3>

                                                <fieldset
                                                    className={styles.criteria}
                                                    aria-label="Revised marking criteria"
                                                >
                                                    {current.question.criteria.map(
                                                        criterion => {
                                                            const checked =
                                                                current.form
                                                                    ?.selectedCriterionIds
                                                                    .includes(criterion.id)
                                                                ?? false;

                                                            return (
                                                                <label
                                                                    key={criterion.id}
                                                                    className={
                                                                        `${styles.criterion} ` +
                                                                        `${checked ? styles.selected : ''}`
                                                                    }
                                                                >
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={checked}
                                                                        onChange={() => {
                                                                            const selected =
                                                                                current.form
                                                                                    ?.selectedCriterionIds
                                                                                ?? [];

                                                                            updateForm(
                                                                                current.question.id,
                                                                                {
                                                                                    selectedCriterionIds:
                                                                                        checked
                                                                                            ? selected.filter(
                                                                                                id => id !== criterion.id
                                                                                            )
                                                                                            : [
                                                                                                ...selected,
                                                                                                criterion.id,
                                                                                            ],
                                                                                }
                                                                            );
                                                                        }}
                                                                    />

                                                                    <span>
                                                                        {criterion.description}
                                                                    </span>

                                                                    <strong>
                                                                        {criterion.points} pts
                                                                    </strong>
                                                                </label>
                                                            );
                                                        }
                                                    )}
                                                </fieldset>
                                            </section>

                                            <section className={styles.editorSection}>
                                                <h3>Grading summary</h3>

                                                <div className={styles.gradingRow}>
                                                    <span>Points awarded</span>

                                                    <strong>
                                                        {current.awarded} pts
                                                    </strong>
                                                </div>

                                                <div className={styles.gradingRow}>
                                                    <label htmlFor="review-deductions">
                                                        Point deductions
                                                    </label>

                                                    <div className={styles.deductionControl}>
                                                        <input
                                                            id="review-deductions"
                                                            type="number"
                                                            min={0}
                                                            max={current.awarded}
                                                            step={1}
                                                            value={current.form.deductions}
                                                            aria-invalid={!current.valid}
                                                            onChange={event =>
                                                                updateForm(
                                                                    current.question.id,
                                                                    {
                                                                        deductions:
                                                                            event.target.value,
                                                                    }
                                                                )
                                                            }
                                                        />

                                                        <span>pts</span>
                                                    </div>
                                                </div>

                                                {!current.valid && (
                                                    <p
                                                        className={styles.validationError}
                                                        role="alert"
                                                    >
                                                        Enter valid deductions
                                                        without exceeding the
                                                        maximum question score.
                                                    </p>
                                                )}
                                            </section>

                                            <section className={styles.editorSection}>
                                                <label
                                                    className={styles.field}
                                                    htmlFor="review-justification"
                                                >
                                                    <span>
                                                        Review justification
                                                        <span className={styles.required}>
                                                            {' '}*
                                                        </span>
                                                    </span>

                                                    <textarea
                                                        id="review-justification"
                                                        rows={5}
                                                        maxLength={2000}
                                                        required
                                                        value={current.form.justification}
                                                        placeholder="Explain the reassessment decision..."
                                                        aria-describedby="review-justification-hint"
                                                        onChange={event =>
                                                            updateForm(
                                                                current.question.id,
                                                                {
                                                                    justification:
                                                                        event.target.value,
                                                                }
                                                            )
                                                        }
                                                    />
                                                </label>

                                                <p
                                                    id="review-justification-hint"
                                                    className={styles.hint}
                                                >
                                                    A justification is required
                                                    even if the score remains
                                                    unchanged.
                                                </p>
                                            </section>
                                        </>
                                    )}

                                    {resolved && current.decision && (
                                        <section className={styles.editorSection}>
                                            <h3>Review justification</h3>

                                            <p className={styles.reviewFeedback}>
                                                {current.decision.justification}
                                            </p>
                                        </section>
                                    )}

                                    {review.status === 'pending' && (
                                        <p className={styles.hint}>
                                            Start the review to modify the
                                            original classification.
                                        </p>
                                    )}
                                </>
                            )}
                        </aside>
                    </>
                ) : (
                    <EmptyState
                        title="No questions available"
                        description="The requested questions could not be found."
                    />
                )}
            </div>

            {/* Detailed comparison for completed reviews */}

            {resolved && current?.decision && (
                <div className={styles.comparison}>
                    <ReviewComparison
                        question={current.question}
                        decision={current.decision}
                        questionNumber={current.number}
                    />
                </div>
            )}

            {/* Optional response */}

            {editable && (
                <section className={styles.comments}>
                    <label
                        htmlFor="review-response"
                        className={styles.field}
                    >
                        Additional comments (optional)

                        <textarea
                            id="review-response"
                            rows={3}
                            maxLength={2000}
                            value={response}
                            placeholder="Additional information for the student..."
                            onChange={event => {
                                setResponse(event.target.value);
                                setHasUnsavedChanges(true);
                                setError('');
                            }}
                        />
                    </label>
                </section>
            )}

            {resolved && review.response && (
                <section className={styles.comments}>
                    <h2>Additional comments</h2>

                    <p>{review.response}</p>
                </section>
            )}

            {error && (
                <Alert variant="error">{error}</Alert>
            )}

            {/* Persistent action bar */}

            {editable && (
                <div className={styles.actionBar}>
                    <div
                        className={styles.reviewProgress}
                        aria-live="polite"
                    >
                        <div>
                            <span>Review progress</span>

                            <strong>
                                {completedCount} / {review.questionIds.length}{' '}
                                questions ready
                            </strong>
                        </div>

                        <div>
                            <span>Proposed total change</span>

                            <strong className={changeClass(totalChange)}>
                                {allScoresAvailable
                                    ? formatChange(totalChange)
                                    : '—'}
                            </strong>
                        </div>
                    </div>

                    <div className={styles.actions}>
                        {nextQuestion && (
                            <Button
                                variant="outline"
                                onClick={() =>
                                    setSelectedQuestionId(
                                        nextQuestion.question.id
                                    )
                                }
                            >
                                Next question

                                <ArrowRight
                                    size={17}
                                    aria-hidden="true"
                                />
                            </Button>
                        )}

                        <Button onClick={handleResolve}>
                            <Check size={17} aria-hidden="true" />

                            Complete review
                        </Button>
                    </div>

                    {hasUnsavedChanges && (
                        <p className={styles.unsaved}>
                            Changes will be saved when the review is completed.
                        </p>
                    )}
                </div>
            )}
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
            <EmptyState
                headingLevel={1}
                title="Review request unavailable"
                description="This review request could not be found or is not available to your account."
                action={
                    <Link
                        to="/teacher/reviews"
                        className={styles.backLink}
                    >
                        <ArrowLeft size={17} aria-hidden="true" />

                        Back to review requests
                    </Link>
                }
            />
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