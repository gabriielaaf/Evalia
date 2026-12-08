import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
    Check,
    ArrowLeft,
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    Save,
    CircleCheck,
    CircleAlert,
    Circle,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { useConfirm } from '../../hooks/useConfirm';

import {
    loadCorrectionDraft,
    saveCorrectionDraft,
    clearCorrectionDraft,
    getCorrectionStatus,
    getCorrectionStatusLabel,
} from '../../utils/correctionDrafts';

import {
    getCorrectionPath,
    getExamWorkspacePath,
} from '../../utils/examWorkspace';

import type {
    Exam,
    Question,
    StudentAnswer,
} from '../../types/exam';

import type { CorrectionStatus } from '../../utils/correctionDrafts';

import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import UnsavedChangesGuard from '../../components/common/UnsavedChangesGuard';

import styles from './Correction.module.css';

interface CorrectionWorkspaceProps {
    exam: Exam;
    question: Question;
    answer: StudentAnswer;
}

const statusVariants = {
    pending: 'neutral',
    draft: 'warning',
    corrected: 'success',
    'pending-changes': 'warning',
} as const;

const shortStatusLabels = {
    pending: 'Not corrected',
    draft: 'Draft',
    corrected: 'Corrected',
    'pending-changes': 'Pending changes',
};

function needsMarking(status: CorrectionStatus): boolean {
    return status !== 'corrected';
}

function CorrectionWorkspace({
    exam,
    question,
    answer,
}: CorrectionWorkspaceProps) {
    const { submitCorrection } = useExams();
    const { confirm } = useConfirm();
    const navigate = useNavigate();

    const readOnly = exam.resultsPublished;

    const [initialDraft] = useState(() =>
        readOnly
            ? null
            : loadCorrectionDraft(
                exam.id,
                question.id,
                answer.studentId,
                answer.correction?.correctedAt ?? null
            )
    );

    const [selectedCriteria, setSelectedCriteria] = useState<number[]>(
        initialDraft?.selectedCriteria ??
        answer.correction?.selectedCriterionIds ??
        []
    );

    const [deductions, setDeductions] = useState(
        initialDraft?.deductions ??
        String(answer.correction?.deductions ?? 0)
    );

    const [feedback, setFeedback] = useState(
        initialDraft?.feedback ??
        answer.correction?.feedback ??
        ''
    );

    const [draftSavedAt, setDraftSavedAt] = useState<string | null>(
        initialDraft?.savedAt ?? null
    );

    const [draftError, setDraftError] = useState(false);
    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');
    const [nextPath, setNextPath] = useState<string | null>(null);

    const questionNumber = exam.questions.indexOf(question) + 1;

    const candidateIndex = question.answers.findIndex(
        item => item.studentId === answer.studentId
    );

    const previousCandidate = question.answers[candidateIndex - 1];
    const nextCandidate = question.answers[candidateIndex + 1];

    const workspacePath = getExamWorkspacePath(
        exam.id,
        'marking',
        question.id
    );

    const candidates = question.answers.map(candidate => ({
        answer: candidate,
        status: getCorrectionStatus(
            exam,
            question,
            candidate
        ),
    }));

    const correctedCount = candidates.filter(
        item => item.answer.correction !== null
    ).length;

    const nextUnfinished = [
        ...candidates.slice(candidateIndex + 1),
        ...candidates.slice(0, candidateIndex),
    ].find(item => needsMarking(item.status));

    const awardedPoints = question.criteria
        .filter(criterion =>
            selectedCriteria.includes(criterion.id)
        )
        .reduce(
            (total, criterion) => total + criterion.points,
            0
        );

    const deductionPoints = Number(deductions);

    const validDeductions =
        deductions.trim() !== '' &&
        Number.isInteger(deductionPoints) &&
        deductionPoints >= 0 &&
        deductionPoints <= awardedPoints &&
        awardedPoints - deductionPoints <= question.maxScore;

    const totalScore = awardedPoints - deductionPoints;

    const currentStatus = getCorrectionStatus(
        exam,
        question,
        answer
    );

    useEffect(() => {
        if (nextPath && !draftError) {
            navigate(nextPath);
        }
    }, [nextPath, draftError, navigate]);

    function persistDraft(
        criteria: number[],
        deductionValue: string,
        justification: string
    ) {
        if (readOnly) return;

        const savedAt = new Date().toISOString();

        setSuccess('');
        setError('');

        try {
            saveCorrectionDraft(
                exam.id,
                question.id,
                answer.studentId,
                {
                    selectedCriteria: criteria,
                    deductions: deductionValue,
                    feedback: justification,
                    savedAt,
                    baseCorrectedAt:
                        answer.correction?.correctedAt ?? null,
                }
            );

            setDraftSavedAt(savedAt);
            setDraftError(false);
        } catch {
            setDraftError(true);
        }
    }

    function toggleCriterion(criterionId: number) {
        const updated = selectedCriteria.includes(criterionId)
            ? selectedCriteria.filter(id => id !== criterionId)
            : [...selectedCriteria, criterionId];

        setSelectedCriteria(updated);

        persistDraft(
            updated,
            deductions,
            feedback
        );
    }

    function handleDeductionsChange(value: string) {
        setDeductions(value);

        persistDraft(
            selectedCriteria,
            value,
            feedback
        );
    }

    function handleFeedbackChange(value: string) {
        setFeedback(value);

        persistDraft(
            selectedCriteria,
            deductions,
            value
        );
    }

    function handleQuestionChange(questionId: number) {
        const destination = exam.questions.find(
            item => item.id === questionId
        );

        if (!destination) return;

        const matchingCandidate = destination.answers.find(
            item => item.studentId === answer.studentId
        );

        const firstPending = destination.answers.find(
            item =>
                needsMarking(
                    getCorrectionStatus(
                        exam,
                        destination,
                        item
                    )
                )
        );

        const candidate =
            matchingCandidate ??
            firstPending ??
            destination.answers[0];

        navigate(
            candidate
                ? getCorrectionPath(
                    exam.id,
                    destination.id,
                    candidate.studentId
                )
                : getExamWorkspacePath(
                    exam.id,
                    'marking',
                    destination.id
                )
        );
    }

    async function handleSubmit(advance = false) {
        if (readOnly) return;

        setSuccess('');
        setError('');

        if (!validDeductions) {
            setError(
                `Deductions must be between 0 and ${awardedPoints} points. ` +
                `The final score cannot exceed ${question.maxScore} points.`
            );

            return;
        }

        if (deductionPoints > 0 && !feedback.trim()) {
            setError(
                'Please provide a justification for the deducted points.'
            );

            return;
        }

        const next = advance
            ? nextUnfinished?.answer
            : undefined;

        const confirmed = await confirm({
            title: answer.correction
                ? 'Update correction?'
                : 'Submit correction?',

            message:
                `Candidate ${answer.candidateCode}\n\n` +
                `Points awarded: ${awardedPoints} pts\n` +
                `Deductions: ${deductionPoints} pts\n` +
                `Final score: ${totalScore} / ${question.maxScore} pts` +
                (next
                    ? `\n\nContinue to candidate ${next.candidateCode} after submission.`
                    : ''),

            confirmLabel: next
                ? 'Submit & next'
                : answer.correction
                    ? 'Update correction'
                    : 'Submit correction',

            cancelLabel: 'Continue editing',
        });

        if (!confirmed) return;

        const submitted = submitCorrection(
            exam.id,
            question.id,
            answer.studentId,
            selectedCriteria,
            feedback,
            deductionPoints
        );

        if (!submitted) {
            setError(
                'Unable to submit the correction. Please try again.'
            );

            return;
        }

        try {
            clearCorrectionDraft(
                exam.id,
                question.id,
                answer.studentId
            );
        } catch {
            // Outdated drafts are ignored.
        }

        setDraftSavedAt(null);
        setDraftError(false);
        setSuccess('Correction successfully submitted.');

        if (next) {
            setNextPath(
                getCorrectionPath(
                    exam.id,
                    question.id,
                    next.studentId
                )
            );
        }
    }

    function formatTime(date: string): string {
        return new Date(date).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
        });
    }

    return (
        <div className={styles.page}>
            <UnsavedChangesGuard
                when={!readOnly && draftError}
                message="Your latest correction changes could not be saved. If you leave this page, those changes may be lost."
            />

            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: '/teacher/exams',
                    },
                    {
                        label: `${exam.subject} · ${exam.year} · ${exam.phase}`,
                        to: workspacePath,
                    },
                    {
                        label: `Question ${questionNumber}`,
                        to: workspacePath,
                    },
                    {
                        label: `Candidate ${answer.candidateCode}`,
                    },
                ]}
            />

            {/* Page heading */}

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.code} · {exam.year} · {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>
                </div>

                <Link
                    to={workspacePath}
                    className={styles.backLink}
                >
                    <ArrowLeft
                        size={17}
                        aria-hidden="true"
                    />

                    Back to exam
                </Link>
            </header>

            {/* Workspace navigation */}

            <div className={styles.toolbar}>
                <div className={styles.questionSelector}>
                    <label htmlFor="question-selector">
                        Question
                    </label>

                    <select
                        id="question-selector"
                        value={question.id}
                        onChange={event =>
                            handleQuestionChange(
                                Number(event.target.value)
                            )
                        }
                    >
                        {exam.questions.map((item, index) => (
                            <option
                                key={item.id}
                                value={item.id}
                            >
                                {index + 1}. {item.title}
                            </option>
                        ))}
                    </select>
                </div>

                <nav
                    className={styles.candidateNavigation}
                    aria-label="Candidate navigation"
                >
                    {previousCandidate ? (
                        <Link
                            to={getCorrectionPath(
                                exam.id,
                                question.id,
                                previousCandidate.studentId
                            )}
                            className={styles.navigationButton}
                            aria-label="Previous candidate"
                            title="Previous candidate"
                        >
                            <ChevronLeft
                                size={20}
                                aria-hidden="true"
                            />
                        </Link>
                    ) : (
                        <span className={styles.disabledNavigation}>
                            <ChevronLeft
                                size={20}
                                aria-hidden="true"
                            />
                        </span>
                    )}

                    <span className={styles.candidatePosition}>
                        Candidate {candidateIndex + 1} of{' '}
                        {question.answers.length}
                    </span>

                    {nextCandidate ? (
                        <Link
                            to={getCorrectionPath(
                                exam.id,
                                question.id,
                                nextCandidate.studentId
                            )}
                            className={styles.navigationButton}
                            aria-label="Next candidate"
                            title="Next candidate"
                        >
                            <ChevronRight
                                size={20}
                                aria-hidden="true"
                            />
                        </Link>
                    ) : (
                        <span className={styles.disabledNavigation}>
                            <ChevronRight
                                size={20}
                                aria-hidden="true"
                            />
                        </span>
                    )}
                </nav>
            </div>

            {readOnly && (
                <Alert variant="info">
                    The results of this exam have been published.
                    Corrections are now read-only.
                </Alert>
            )}

            {/* Three-column workspace */}

            <div className={styles.workspace}>

                {/* Candidate sidebar */}

                <aside className={styles.sidebar}>
                    <div className={styles.sidebarHeading}>
                        <h2>Candidates</h2>

                        <p>
                            {correctedCount} of {candidates.length} corrected
                        </p>
                    </div>

                    <nav
                        className={styles.candidateList}
                        aria-label="Candidate answers"
                    >
                        {candidates.map(candidate => {
                            const active =
                                candidate.answer.studentId ===
                                answer.studentId;

                            const status = candidate.status;

                            return (
                                <Link
                                    key={candidate.answer.studentId}
                                    to={getCorrectionPath(
                                        exam.id,
                                        question.id,
                                        candidate.answer.studentId
                                    )}
                                    className={
                                        `${styles.candidateLink} ` +
                                        `${active ? styles.activeCandidate : ''}`
                                    }
                                    aria-current={
                                        active ? 'page' : undefined
                                    }
                                >
                                    <span className={styles.candidateIdentity}>
                                        <strong>
                                            {candidate.answer.candidateCode}
                                        </strong>

                                        <small>
                                            {active && draftError
                                                ? 'Unsaved changes'
                                                : shortStatusLabels[status]}
                                        </small>
                                    </span>

                                    {status === 'corrected' ? (
                                        <CircleCheck
                                            size={17}
                                            className={styles.completeIcon}
                                            aria-hidden="true"
                                        />
                                    ) : status === 'pending' ? (
                                        <Circle
                                            size={17}
                                            className={styles.pendingIcon}
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <CircleAlert
                                            size={17}
                                            className={styles.draftIcon}
                                            aria-hidden="true"
                                        />
                                    )}
                                </Link>
                            );
                        })}
                    </nav>
                </aside>

                {/* Question and student answer */}

                <div className={styles.document}>
                    <header className={styles.documentHeader}>
                        <div>
                            <p className={styles.metadata}>
                                Question {questionNumber}
                            </p>

                            <h2>{question.title}</h2>
                        </div>

                        <span className={styles.maximumScore}>
                            {question.maxScore} pts
                        </span>
                    </header>

                    <section className={styles.statement}>
                        <h3>Question statement</h3>

                        <p>{question.statement}</p>
                    </section>

                    <section className={styles.answer}>
                        <div className={styles.answerHeading}>
                            <h3>Student answer</h3>

                            <span>
                                Candidate {answer.candidateCode}
                            </span>
                        </div>

                        <div className={styles.answerContent}>
                            {answer.answer || 'No answer submitted.'}
                        </div>
                    </section>
                </div>

                {/* Marking tools */}

                <aside className={styles.markingPanel}>
                    <div className={styles.panelHeading}>
                        <h2>Marking</h2>

                        <Badge
                            variant={
                                draftError
                                    ? 'error'
                                    : statusVariants[currentStatus]
                            }
                        >
                            {draftError
                                ? 'Unsaved changes'
                                : getCorrectionStatusLabel(currentStatus)}
                        </Badge>
                    </div>

                    {/* Marking criteria */}

                    <section className={styles.criteriaSection}>
                        <h3>Marking criteria</h3>

                        <fieldset
                            className={styles.criteria}
                            disabled={readOnly}
                            aria-label="Marking criteria"
                        >
                            {question.criteria.map(criterion => {
                                const selected =
                                    selectedCriteria.includes(criterion.id);

                                return (
                                    <label
                                        key={criterion.id}
                                        className={
                                            `${styles.criterion} ` +
                                            `${selected ? styles.selected : ''}`
                                        }
                                    >
                                        <input
                                            type="checkbox"
                                            checked={selected}
                                            onChange={() =>
                                                toggleCriterion(criterion.id)
                                            }
                                        />

                                        <span className={styles.criterionDescription}>
                                            {criterion.description}
                                        </span>

                                        <strong className={styles.points}>
                                            {criterion.points} pts
                                        </strong>
                                    </label>
                                );
                            })}
                        </fieldset>
                    </section>

                    {/* Grading summary */}

                    <section className={styles.gradingSection}>
                        <h3>Grading summary</h3>

                        <div className={styles.gradingRow}>
                            <span>Points awarded</span>

                            <strong>
                                {awardedPoints} pts
                            </strong>
                        </div>

                        <div className={styles.gradingRow}>
                            <label htmlFor="deductions">
                                Point deductions
                            </label>

                            <div className={styles.deductionControl}>
                                <span aria-hidden="true">−</span>

                                <input
                                    id="deductions"
                                    type="number"
                                    min={0}
                                    max={awardedPoints}
                                    step={1}
                                    value={deductions}
                                    readOnly={readOnly}
                                    aria-invalid={!validDeductions}
                                    aria-describedby={
                                        validDeductions
                                            ? undefined
                                            : 'deduction-error'
                                    }
                                    onChange={event =>
                                        handleDeductionsChange(
                                            event.target.value
                                        )
                                    }
                                />

                                <span>pts</span>
                            </div>
                        </div>

                        {!validDeductions && (
                            <p
                                id="deduction-error"
                                className={styles.validationError}
                                role="alert"
                            >
                                Enter a valid number of deducted points.
                                The final score must not exceed the
                                maximum question score.
                            </p>
                        )}

                        <div className={styles.scoreSection}>
                            <span>Final score</span>

                            <div
                                className={styles.score}
                                aria-live="polite"
                            >
                                <strong>
                                    {validDeductions ? totalScore : '—'}
                                </strong>

                                <span>
                                    / {question.maxScore} pts
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Grading justification */}

                    <section className={styles.feedbackSection}>
                        <label htmlFor="feedback">
                            Grading justification

                            {!readOnly && deductionPoints > 0 && (
                                <span className={styles.required}>
                                    {' '}*
                                </span>
                            )}
                        </label>

                        <textarea
                            id="feedback"
                            rows={5}
                            value={feedback}
                            readOnly={readOnly}
                            required={!readOnly && deductionPoints > 0}
                            placeholder="Explain the awarded score..."
                            aria-describedby="feedback-hint"
                            onChange={event =>
                                handleFeedbackChange(
                                    event.target.value
                                )
                            }
                        />

                        <p
                            id="feedback-hint"
                            className={styles.description}
                        >
                            {readOnly
                                ? 'Feedback available to the student.'
                                : deductionPoints > 0
                                    ? 'A justification is required for deductions.'
                                    : 'Provide feedback on the awarded score.'}
                        </p>
                    </section>
                </aside>
            </div>

            {success && (
                <Alert variant="success">
                    {success}
                </Alert>
            )}

            {error && (
                <Alert variant="error">
                    {error}
                </Alert>
            )}

            {/* Automatic save status and submission actions */}

            {!readOnly && (
                <div className={styles.actionBar}>
                    <div
                        className={styles.saveStatus}
                        aria-live="polite"
                    >
                        {draftError ? (
                            <span className={styles.saveError}>
                                <CircleAlert
                                    size={17}
                                    aria-hidden="true"
                                />

                                Draft could not be saved
                            </span>
                        ) : draftSavedAt ? (
                            <span className={styles.saved}>
                                <CircleCheck
                                    size={17}
                                    aria-hidden="true"
                                />

                                Automatically saved at{' '}
                                {formatTime(draftSavedAt)}
                            </span>
                        ) : answer.correction ? (
                            <span className={styles.saved}>
                                <CircleCheck
                                    size={17}
                                    aria-hidden="true"
                                />

                                Correction submitted
                            </span>
                        ) : (
                            <span>
                                <Save
                                    size={17}
                                    aria-hidden="true"
                                />

                                Changes are saved automatically
                            </span>
                        )}
                    </div>

                    <div className={styles.actions}>
                        <Button
                            variant={
                                nextUnfinished
                                    ? 'outline'
                                    : 'primary'
                            }
                            disabled={!validDeductions}
                            onClick={() => handleSubmit()}
                        >
                            <Check
                                size={17}
                                aria-hidden="true"
                            />

                            {answer.correction
                                ? 'Update correction'
                                : 'Submit correction'}
                        </Button>

                        {nextUnfinished && (
                            <Button
                                disabled={!validDeductions}
                                onClick={() => handleSubmit(true)}
                            >
                                Submit &amp; next

                                <ArrowRight
                                    size={18}
                                    aria-hidden="true"
                                />
                            </Button>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function Correction() {
    const { examId, questionId, studentId } = useParams();

    const { user } = useAuth();
    const { exams } = useExams();

    const exam = exams.find(
        item =>
            item.id === Number(examId) &&
            item.teacherId === user?.id
    );

    const question = exam?.questions.find(
        item => item.id === Number(questionId)
    );

    const answer = question?.answers.find(
        item => item.studentId === Number(studentId)
    );

    if (!exam || !question || !answer) {
        return (
            <EmptyState
                headingLevel={1}
                title="Answer unavailable"
                description="This candidate answer could not be found or is not available to your account."
                action={
                    <Link
                        to="/teacher/exams"
                        className={styles.backLink}
                    >
                        <ArrowLeft
                            size={17}
                            aria-hidden="true"
                        />

                        Back to my exams
                    </Link>
                }
            />
        );
    }

    return (
        <CorrectionWorkspace
            key={`${exam.id}-${question.id}-${answer.studentId}`}
            exam={exam}
            question={question}
            answer={answer}
        />
    );
}

export default Correction;