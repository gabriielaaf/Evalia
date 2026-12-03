import { useEffect, useState } from 'react';
import type { MouseEvent } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Check, ArrowLeft, ChevronLeft, ChevronRight, Save, CircleCheck, CircleAlert } from 'lucide-react';
import { useConfirm } from '../../hooks/useConfirm';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { loadCorrectionDraft, saveCorrectionDraft, clearCorrectionDraft } from '../../utils/correctionDrafts';
import type { Exam, Question, StudentAnswer } from '../../types/exam';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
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

    const questionNumber = exam.questions.indexOf(question) + 1;
    const candidateIndex = question.answers.findIndex(
        item => item.studentId === answer.studentId
    );

    const previousCandidate = question.answers[candidateIndex - 1];
    const nextCandidate = question.answers[candidateIndex + 1];

    const questionPath = `/teacher/exams/${exam.id}/questions/${question.id}`;

    const awardedPoints = question.criteria
        .filter(criterion => selectedCriteria.includes(criterion.id))
        .reduce((total, criterion) => total + criterion.points, 0);

    const deductionPoints = Number(deductions);

    const validDeductions =
        Number.isInteger(deductionPoints) &&
        deductionPoints >= 0 &&
        deductionPoints <= awardedPoints;

    const totalScore = awardedPoints - deductionPoints;

    useEffect(() => {
        if (!draftError) return;

        function handleBeforeUnload(event: BeforeUnloadEvent) {
            event.preventDefault();
            event.returnValue = '';
        }

        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [draftError]);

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
        persistDraft(updatedCriteria, deductions, feedback);
    }

    function handleDeductionsChange(value: string) {
        setDeductions(value);
        persistDraft(selectedCriteria, value, feedback);
    }

    function handleFeedbackChange(value: string) {
        setFeedback(value);
        persistDraft(selectedCriteria, deductions, value);
    }

    async function handleSubmit() {
        setSuccess('');
        setError('');

        if (!validDeductions) {
            setError(
                `Deductions must be between 0 and ${awardedPoints} points.`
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

    async function confirmNavigation(
        event: MouseEvent<HTMLAnchorElement>
    ) {
        if (
            !draftError ||
            event.defaultPrevented ||
            event.button !== 0 ||
            event.ctrlKey ||
            event.metaKey ||
            event.shiftKey ||
            event.altKey
        ) {
            return;
        }

        event.preventDefault();

        const destination =
            event.currentTarget.pathname +
            event.currentTarget.search +
            event.currentTarget.hash;

        const confirmed = await confirm({
            title: 'Leave without saving?',
            message:
                'Your latest changes could not be saved.\n\n' +
                'If you leave this page, those changes may be lost.',
            confirmLabel: 'Leave page',
            cancelLabel: 'Continue editing',
            variant: 'danger',
        });

        if (confirmed) {
            navigate(destination);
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
            <Breadcrumbs
                items={[
                    { label: 'My exams', to: '/teacher/exams' },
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

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        Question {questionNumber} · Candidate {answer.candidateCode}
                    </p>

                    <h1>{question.title}</h1>
                </div>

                <div className={styles.headingActions}>
                    <Badge variant={answer.correction ? 'success' : 'neutral'}>
                        {answer.correction ? 'Corrected' : 'Not corrected'}
                    </Badge>

                    {!readOnly && draftSavedAt && (
                        <Badge variant="warning">
                            Draft
                        </Badge>
                    )}
                </div>
            </header>

            <div className={styles.candidateNavigation}>
                {previousCandidate ? (
                    <Link
                        to={`${questionPath}/students/${previousCandidate.studentId}`}
                        className={styles.navigationLink}
                        onClick={confirmNavigation}
                    >
                        <ChevronLeft size={18} />
                        Previous candidate
                    </Link>
                ) : (
                    <span className={styles.disabledNavigation}>
                        <ChevronLeft size={18} />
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
                        onClick={confirmNavigation}
                    >
                        Next candidate
                        <ChevronRight size={18} />
                    </Link>
                ) : (
                    <span className={styles.disabledNavigation}>
                        Next candidate
                        <ChevronRight size={18} />
                    </span>
                )}
            </div>

            {readOnly && (
                <Alert variant="info">
                    The results of this exam have been published.
                    Corrections can no longer be modified.
                </Alert>
            )}

            <div className={styles.workspace}>
                <div className={styles.document}>
                    <section className={styles.statement}>
                        <div className={styles.sectionHeading}>
                            <h2>Question statement</h2>
                            <span>{question.maxScore} points</span>
                        </div>

                        <p>{question.statement}</p>
                    </section>

                    <section className={styles.answer}>
                        <h2>Student answer</h2>

                        <div className={styles.answerContent}>
                            {answer.answer || 'No answer submitted.'}
                        </div>
                    </section>
                </div>

                <aside className={styles.markingPanel}>
                    <section className={styles.criteriaSection}>
                        <h2>Marking criteria</h2>

                        <p className={styles.description}>
                            Select the criteria satisfied by the answer.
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
                                            onChange={() => toggleCriterion(criterion.id)}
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
                                    aria-describedby="deduction-hint"
                                    onChange={event =>
                                        handleDeductionsChange(event.target.value)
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
                                className={styles.validationError}
                                role="alert"
                            >
                                Deductions must be non-negative whole numbers
                                and cannot exceed the awarded points.
                            </p>
                        )}

                        <div className={styles.scoreSection}>
                            <span>Final score</span>

                            <div className={styles.score} aria-live="polite">
                                <strong>
                                    {validDeductions ? totalScore : '—'}
                                </strong>

                                <span>/ {question.maxScore} pts</span>
                            </div>
                        </div>
                    </section>

                    <section className={styles.feedbackSection}>
                        <label htmlFor="feedback">
                            Grading justification

                            {deductionPoints > 0 && (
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
                            required={deductionPoints > 0}
                            readOnly={readOnly}
                            rows={5}
                        />

                        <p className={styles.description}>
                            {deductionPoints > 0
                                ? 'A justification is required when points are deducted.'
                                : 'Provide feedback to help the student understand the awarded score.'}
                        </p>
                    </section>

                    {!readOnly && (
                        <div className={styles.saveStatus} aria-live="polite">
                            {draftError ? (
                                <span className={styles.saveError}>
                                    <CircleAlert size={16} />
                                    Draft could not be saved.
                                </span>
                            ) : draftSavedAt ? (
                                <span className={styles.saved}>
                                    <CircleCheck size={16} />
                                    Draft saved at {formatTime(draftSavedAt)}
                                </span>
                            ) : answer.correction ? (
                                <span className={styles.saved}>
                                    <CircleCheck size={16} />
                                    Correction submitted
                                </span>
                            ) : (
                                <span>
                                    <Save size={16} />
                                    Changes are saved automatically
                                </span>
                            )}
                        </div>
                    )}

                    {success && (
                        <Alert variant="success">{success}</Alert>
                    )}

                    {error && (
                        <Alert variant="error">{error}</Alert>
                    )}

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
                                <Save size={18} />
                                Save draft
                            </Button>

                            <Button
                                size="large"
                                fullWidth
                                onClick={handleSubmit}
                                disabled={!validDeductions}
                            >
                                <Check size={18} />

                                {answer.correction
                                    ? 'Update correction'
                                    : 'Submit correction'}
                            </Button>
                        </div>
                    )}
                </aside>
            </div>

            <div className={styles.bottomNavigation}>
                <Link
                    to={questionPath}
                    className={styles.backLink}
                    onClick={confirmNavigation}
                >
                    <ArrowLeft size={18} aria-hidden="true" />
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
        item => item.id === Number(examId) && item.teacherId === user?.id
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

                <Link to="/teacher/exams" className={styles.backLink}>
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