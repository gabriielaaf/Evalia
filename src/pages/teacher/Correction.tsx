import { useRef, useState } from 'react';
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
    getAutomaticJustification,
    getManualJustification,
    buildCorrectionJustification,
} from '../../utils/correctionJustification';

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

    const allowNavigationRef = useRef(false);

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
        (
            readOnly
                ? answer.correction?.feedback ?? ''
                : getManualJustification(
                    question,
                    answer.correction
                )
        )
    );

    const [draftSavedAt, setDraftSavedAt] = useState<string | null>(
        initialDraft?.savedAt ?? null
    );

    const [draftError, setDraftError] = useState(false);
    const [error, setError] = useState('');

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

    const automaticJustification = getAutomaticJustification(
        question,
        selectedCriteria
    );

    const finalFeedback = buildCorrectionJustification(
        question,
        selectedCriteria,
        feedback
    );

    const justificationRequired =
        validDeductions &&
        totalScore < question.maxScore;

    const manualJustificationRequired =
        !readOnly &&
        (
            deductionPoints > 0 ||
            (
                justificationRequired &&
                !automaticJustification
            )
        );

    const currentStatus = getCorrectionStatus(
        exam,
        question,
        answer
    );

    const hasDraft =
        !readOnly &&
        (draftSavedAt !== null || draftError);

    function persistDraft(
        criteria: number[],
        deductionValue: string,
        justification: string
    ) {
        if (readOnly) return;

        const savedAt = new Date().toISOString();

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

    async function handleSubmit() {
        if (readOnly) return;

        setError('');

        if (!validDeductions) {
            setError(
                'Enter valid deductions without exceeding the maximum score.'
            );

            return;
        }

        if (
            manualJustificationRequired &&
            !feedback.trim()
        ) {
            setError(
                deductionPoints > 0
                    ? 'Please explain the additional point deductions.'
                    : 'A justification is required for this classification.'
            );

            document.getElementById('feedback')?.focus();

            return;
        }

        if (
            justificationRequired &&
            !finalFeedback.trim()
        ) {
            setError(
                'A justification is required when the maximum score is not awarded.'
            );

            return;
        }

        const next = nextUnfinished?.answer;

        const confirmed = await confirm({
            title: answer.correction
                ? 'Update correction?'
                : 'Submit correction?',

            message:
                `Candidate ${answer.candidateCode}\n\n` +
                `Points awarded: ${awardedPoints} pts\n` +
                `Deductions: ${deductionPoints} pts\n` +
                `Final score: ${totalScore} / ${question.maxScore} pts\n\n` +
                (
                    finalFeedback
                        ? `Grading justification:\n${finalFeedback}\n\n`
                        : ''
                ) +
                (
                    next
                        ? `You will continue to candidate ${next.candidateCode}.`
                        : 'You will return to the candidate list.'
                ),

            confirmLabel: 'Confirm submission',
            cancelLabel: 'Continue marking',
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

        // A successful submission must not trigger the leave warning.

        allowNavigationRef.current = true;

        const destination = next
            ? getCorrectionPath(
                exam.id,
                question.id,
                next.studentId
            )
            : workspacePath;

        navigate(destination, {
            replace: true,

            state: {
                correctionMessage:
                    `Correction for candidate ${answer.candidateCode} ` +
                    `successfully submitted (${totalScore}/${question.maxScore} pts).`,
            },
        });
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
                when={hasDraft}
                allowNavigationRef={allowNavigationRef}
                title={
                    draftError
                        ? 'Leave without saving?'
                        : 'Leave this correction?'
                }
                message={
                    draftError
                        ? 'Your latest changes could not be saved. If you leave, those changes may be lost.'
                        : 'Your changes have been automatically saved as a draft. You can resume this correction later. Do you want to leave?'
                }
                confirmLabel={
                    draftError
                        ? 'Leave without saving'
                        : 'Leave correction'
                }
                cancelLabel="Continue marking"
                variant={draftError ? 'danger' : 'primary'}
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

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.code} · {exam.year} · {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>
                </div>

                <Button
                    variant="outline"
                    onClick={() => navigate(workspacePath)}
                >
                    <ArrowLeft size={17} aria-hidden="true" />

                    Back to candidates
                </Button>
            </header>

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
                            <option key={item.id} value={item.id}>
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
                            <ChevronLeft size={20} aria-hidden="true" />
                        </Link>
                    ) : (
                        <span className={styles.disabledNavigation}>
                            <ChevronLeft size={20} aria-hidden="true" />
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
                            <ChevronRight size={20} aria-hidden="true" />
                        </Link>
                    ) : (
                        <span className={styles.disabledNavigation}>
                            <ChevronRight size={20} aria-hidden="true" />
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

            <div className={styles.workspace}>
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
                                    onClick={event => {
                                        if (active) {
                                            event.preventDefault();
                                        }
                                    }}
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

                    <section className={styles.gradingSection}>
                        <h3>Grading summary</h3>

                        <div className={styles.gradingRow}>
                            <span>Points awarded</span>
                            <strong>{awardedPoints} pts</strong>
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

                    <section className={styles.feedbackSection}>
                        <label htmlFor="feedback">
                            Grading justification

                            {!readOnly && justificationRequired && (
                                <span className={styles.required}>
                                    {' '}*
                                </span>
                            )}
                        </label>

                        <textarea
                            id="feedback"
                            rows={6}
                            value={feedback}
                            readOnly={readOnly}
                            required={manualJustificationRequired}
                            aria-describedby="feedback-hint"
                            placeholder={
                                readOnly
                                    ? 'No additional feedback.'
                                    : automaticJustification ||
                                      'Explain the awarded score...'
                            }
                            onChange={event =>
                                handleFeedbackChange(event.target.value)
                            }
                        />

                        <p
                            id="feedback-hint"
                            className={styles.description}
                        >
                            {readOnly
                                ? 'Feedback available to the student.'
                                : deductionPoints > 0
                                    ? 'Explain the additional point deductions. Unselected criteria are justified automatically.'
                                    : automaticJustification
                                        ? 'The unselected criteria will be included automatically in the justification. You may add further information.'
                                        : justificationRequired
                                            ? 'A justification is required because the maximum score was not awarded.'
                                            : 'Additional feedback is optional when the full score is awarded.'}
                        </p>

                        {!readOnly &&
                            automaticJustification &&
                            feedback.trim() && (
                                <div
                                    className={styles.description}
                                    style={{ whiteSpace: 'pre-wrap' }}
                                >
                                    <strong>
                                        Automatically included:
                                    </strong>

                                    {'\n'}
                                    {automaticJustification}
                                </div>
                            )}
                    </section>
                </aside>
            </div>

            {error && (
                <Alert variant="error">{error}</Alert>
            )}

            {!readOnly && (
                <div className={styles.actionBar}>
                    <div
                        className={styles.saveStatus}
                        aria-live="polite"
                    >
                        {draftError ? (
                            <span className={styles.saveError}>
                                <CircleAlert size={17} aria-hidden="true" />
                                Draft could not be saved
                            </span>
                        ) : draftSavedAt ? (
                            <span className={styles.saved}>
                                <CircleCheck size={17} aria-hidden="true" />

                                Automatically saved at{' '}
                                {formatTime(draftSavedAt)}
                            </span>
                        ) : answer.correction ? (
                            <span className={styles.saved}>
                                <CircleCheck size={17} aria-hidden="true" />

                                Correction submitted
                            </span>
                        ) : (
                            <span>
                                <Save size={17} aria-hidden="true" />

                                Changes are saved automatically
                            </span>
                        )}
                    </div>

                    <div className={styles.actions}>
                        <Button
                            disabled={!validDeductions}
                            onClick={handleSubmit}
                        >
                            {answer.correction
                                ? 'Update correction'
                                : 'Submit correction'}

                            {nextUnfinished ? (
                                <ArrowRight
                                    size={18}
                                    aria-hidden="true"
                                />
                            ) : (
                                <Check
                                    size={18}
                                    aria-hidden="true"
                                />
                            )}
                        </Button>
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
                        <ArrowLeft size={17} aria-hidden="true" />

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