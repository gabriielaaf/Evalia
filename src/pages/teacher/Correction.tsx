import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ArrowLeft, ChevronLeft, ChevronRight, Save, CircleCheck, CircleAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { useConfirm } from '../../hooks/useConfirm';
import { loadCorrectionDraft, saveCorrectionDraft, clearCorrectionDraft } from '../../utils/correctionDrafts';
import type { Exam, Question, StudentAnswer } from '../../types/exam';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import UnsavedChangesGuard from '../../components/common/UnsavedChangesGuard';
import styles from './Correction.module.css';

interface CorrectionWorkspaceProps {
    exam: Exam;
    question: Question;
    answer: StudentAnswer;
}

function CorrectionWorkspace({
    exam,
    question,
    answer,
}: CorrectionWorkspaceProps) {
    const { submitCorrection } = useExams();
    const { confirm } = useConfirm();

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

    const questionNumber = exam.questions.indexOf(question) + 1;

    const candidateIndex = question.answers.findIndex(
        item => item.studentId === answer.studentId
    );

    const previousCandidate = question.answers[candidateIndex - 1];
    const nextCandidate = question.answers[candidateIndex + 1];

    const questionPath = `/teacher/exams/${exam.id}/questions/${question.id}`;

    const awardedPoints = question.criteria
        .filter(criterion =>
            selectedCriteria.includes(criterion.id)
        )
        .reduce((total, criterion) => total + criterion.points, 0);

    const deductionPoints = Number(deductions);

    const validDeductions =
        deductions.trim() !== '' &&
        Number.isInteger(deductionPoints) &&
        deductionPoints >= 0 &&
        deductionPoints <= awardedPoints &&
        awardedPoints - deductionPoints <= question.maxScore;

    const totalScore = awardedPoints - deductionPoints;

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
                    baseCorrectedAt: answer.correction?.correctedAt ?? null,
                }
            );

            setDraftSavedAt(savedAt);
            setDraftError(false);
        } catch {
            setDraftError(true);
        }
    }

    function toggleCriterion(criterionId: number) {
        const updatedCriteria = selectedCriteria.includes(criterionId)
            ? selectedCriteria.filter(id => id !== criterionId)
            : [...selectedCriteria, criterionId];

        setSelectedCriteria(updatedCriteria);

        persistDraft(
            updatedCriteria,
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

    async function handleSubmit() {
        setSuccess('');
        setError('');

        if (!validDeductions) {
            setError(
                `Deductions must be between 0 and ${awardedPoints} points, and the final score cannot exceed ${question.maxScore} points.`
            );

            return;
        }

        if (deductionPoints > 0 && !feedback.trim()) {
            setError(
                'Please provide a justification for the deducted points.'
            );

            return;
        }

        const confirmed = await confirm({
            title: answer.correction
                ? 'Update correction?'
                : 'Submit correction?',

            message:
                `Candidate ${answer.candidateCode}\n\n` +
                `Points awarded: ${awardedPoints} pts\n` +
                `Deductions: ${deductionPoints} pts\n` +
                `Final score: ${totalScore} / ${question.maxScore} pts\n\n` +
                'Please verify the classification before confirming.',

            confirmLabel: answer.correction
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
                        label: `${exam.subject} · ${exam.year}`,
                        to: `/teacher/exams/${exam.id}`,
                    },
                    {
                        label: `Question ${questionNumber}`,
                        to: questionPath,
                    },
                    {
                        label: `Candidate ${answer.candidateCode}`,
                    },
                ]}
            />

            {/* Heading */}

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        Question {questionNumber} · Candidate {answer.candidateCode}
                    </p>

                    <h1>{question.title}</h1>
                </div>

                <div className={styles.headingActions}>
                    <Badge
                        variant={
                            answer.correction
                                ? 'success'
                                : 'neutral'
                        }
                    >
                        {answer.correction
                            ? 'Corrected'
                            : 'Not corrected'}
                    </Badge>

                    {!readOnly && draftError && (
                        <Badge variant="error">
                            Unsaved changes
                        </Badge>
                    )}

                    {!readOnly && !draftError && draftSavedAt && (
                        <Badge variant="warning">
                            {answer.correction
                                ? 'Pending changes'
                                : 'Draft'}
                        </Badge>
                    )}
                </div>
            </header>

            {/* Candidate navigation */}

            <nav
                className={styles.candidateNavigation}
                aria-label="Candidate navigation"
            >
                {previousCandidate ? (
                    <Link
                        to={`${questionPath}/students/${previousCandidate.studentId}`}
                        className={styles.navigationLink}
                    >
                        <ChevronLeft size={18} aria-hidden="true" />
                        Previous candidate
                    </Link>
                ) : (
                    <span className={styles.disabledNavigation}>
                        <ChevronLeft size={18} aria-hidden="true" />
                        Previous candidate
                    </span>
                )}

                <span className={styles.candidatePosition}>
                    Candidate {candidateIndex + 1} of {question.answers.length}
                </span>

                {nextCandidate ? (
                    <Link
                        to={`${questionPath}/students/${nextCandidate.studentId}`}
                        className={styles.navigationLink}
                    >
                        Next candidate
                        <ChevronRight size={18} aria-hidden="true" />
                    </Link>
                ) : (
                    <span className={styles.disabledNavigation}>
                        Next candidate
                        <ChevronRight size={18} aria-hidden="true" />
                    </span>
                )}
            </nav>

            {/* Published exam information */}

            {readOnly && (
                <Alert variant="info">
                    The results of this exam have been published.
                    Corrections can no longer be modified outside
                    the exam review process.
                </Alert>
            )}

            {/* Correction workspace */}

            <div className={styles.workspace}>
                <div className={styles.document}>

                    {/* Question statement */}

                    <section className={styles.statement}>
                        <div className={styles.sectionHeading}>
                            <h2>Question statement</h2>

                            <span>
                                {question.maxScore} points
                            </span>
                        </div>

                        <p>{question.statement}</p>
                    </section>

                    {/* Student answer */}

                    <section className={styles.answer}>
                        <h2>Student answer</h2>

                        <div className={styles.answerContent}>
                            {answer.answer || 'No answer submitted.'}
                        </div>
                    </section>
                </div>

                {/* Marking panel */}

                <aside className={styles.markingPanel}>

                    {/* Marking criteria */}

                    <section className={styles.criteriaSection}>
                        <h2>Marking criteria</h2>

                        <p className={styles.description}>
                            {readOnly
                                ? 'Criteria satisfied by the answer.'
                                : 'Select the criteria satisfied by the answer.'}
                        </p>

                        <fieldset
                            className={styles.criteria}
                            disabled={readOnly}
                            aria-label="Marking criteria"
                        >
                            {question.criteria.map(criterion => {
                                const selected = selectedCriteria.includes(
                                    criterion.id
                                );

                                return (
                                    <label
                                        key={criterion.id}
                                        className={`${styles.criterion} ${selected ? styles.selected : ''}`}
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
                        <h2>Grading summary</h2>

                        <div className={styles.gradingRow}>
                            <span>Points awarded</span>

                            <strong>
                                {awardedPoints} / {question.maxScore} pts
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
                                    aria-invalid={!validDeductions}
                                    aria-describedby={
                                        validDeductions
                                            ? 'deduction-hint'
                                            : 'deduction-hint deduction-error'
                                    }
                                    onChange={event =>
                                        handleDeductionsChange(
                                            event.target.value
                                        )
                                    }
                                    readOnly={readOnly}
                                />

                                <span>pts</span>
                            </div>
                        </div>

                        <p
                            id="deduction-hint"
                            className={styles.deductionHint}
                        >
                            Apply deductions according to the marking guidelines.
                        </p>

                        {!validDeductions && (
                            <p
                                id="deduction-error"
                                className={styles.validationError}
                                role="alert"
                            >
                                Deductions must be non-negative whole numbers
                                and cannot exceed the awarded points.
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
                                <span className={styles.required}> *</span>
                            )}
                        </label>

                        <textarea
                            id="feedback"
                            placeholder="Explain the awarded score and any point deductions..."
                            value={feedback}
                            onChange={event =>
                                handleFeedbackChange(event.target.value)
                            }
                            required={!readOnly && deductionPoints > 0}
                            readOnly={readOnly}
                            aria-describedby="feedback-hint"
                            rows={5}
                        />

                        <p
                            id="feedback-hint"
                            className={styles.description}
                        >
                            {readOnly
                                ? 'Justification available to the student.'
                                : deductionPoints > 0
                                    ? 'A justification is required when points are deducted.'
                                    : 'Provide feedback to help the student understand the awarded score.'}
                        </p>
                    </section>

                    {/* Draft save status */}

                    {!readOnly && (
                        <div
                            className={styles.saveStatus}
                            aria-live="polite"
                        >
                            {draftError ? (
                                <span className={styles.saveError}>
                                    <CircleAlert
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Draft could not be saved.
                                </span>
                            ) : draftSavedAt ? (
                                <span className={styles.saved}>
                                    <CircleCheck
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Draft saved at {formatTime(draftSavedAt)}
                                </span>
                            ) : answer.correction ? (
                                <span className={styles.saved}>
                                    <CircleCheck
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Correction submitted
                                </span>
                            ) : (
                                <span>
                                    <Save
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    Changes are saved automatically
                                </span>
                            )}
                        </div>
                    )}

                    {/* Feedback messages */}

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

                    {/* Submission actions */}

                    {!readOnly && (
                        <div className={styles.submissionActions}>
                            <Button
                                variant="outline"
                                fullWidth
                                onClick={() =>
                                    persistDraft(
                                        selectedCriteria,
                                        deductions,
                                        feedback
                                    )
                                }
                            >
                                <Save
                                    size={18}
                                    aria-hidden="true"
                                />

                                Save draft
                            </Button>

                            <Button
                                size="large"
                                fullWidth
                                onClick={handleSubmit}
                                disabled={!validDeductions}
                            >
                                <Check
                                    size={18}
                                    aria-hidden="true"
                                />

                                {answer.correction
                                    ? 'Update correction'
                                    : 'Submit correction'}
                            </Button>
                        </div>
                    )}
                </aside>
            </div>

            {/* Bottom navigation */}

            <div className={styles.bottomNavigation}>
                <Link
                    to={questionPath}
                    className={styles.backLink}
                >
                    <ArrowLeft
                        size={18}
                        aria-hidden="true"
                    />

                    Back to candidate answers
                </Link>
            </div>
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
            <div className={styles.empty}>
                <h1>Answer not found</h1>

                <p>This answer is unavailable.</p>

                <Link
                    to="/teacher/exams"
                    className={styles.backLink}
                >
                    Back to my exams
                </Link>
            </div>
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