import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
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

    const [selectedCriteria, setSelectedCriteria] = useState<number[]>(
        answer.correction?.selectedCriterionIds ?? []
    );

    const [feedback, setFeedback] = useState(
        answer.correction?.feedback ?? ''
    );

    const [success, setSuccess] = useState('');
    const [error, setError] = useState('');

    const [deductions, setDeductions] = useState(
        String(answer.correction?.deductions ?? 0)
    );

    const questionNumber = exam.questions.indexOf(question) + 1;
    const readOnly = exam.resultsPublished;

    const awardedPoints = question.criteria
        .filter(criterion => selectedCriteria.includes(criterion.id))
        .reduce((total, criterion) => total + criterion.points, 0);

    const deductionPoints = Number(deductions);

    const validDeductions =
        Number.isInteger(deductionPoints) &&
        deductionPoints >= 0 &&
        deductionPoints <= awardedPoints;

    const totalScore = awardedPoints - deductionPoints;

    const questionPath = `/teacher/exams/${exam.id}/questions/${question.id}`;

    function toggleCriterion(criterionId: number) {
        setSelectedCriteria(previous =>
            previous.includes(criterionId)
                ? previous.filter(id => id !== criterionId)
                : [...previous, criterionId]
        );

        setSuccess('');
        setError('');
    }

    function handleSubmit() {
        setSuccess('');
        setError('');

        if (!validDeductions) {
            setError(`Deductions must be between 0 and ${awardedPoints} points.`);
            return;
        }

        if (deductionPoints > 0 && !feedback.trim()) {
            setError('Please provide a justification for the deducted points.');
            return;
        }

        const submitted = submitCorrection(
            exam.id,
            question.id,
            answer.studentId,
            selectedCriteria,
            feedback,
            deductionPoints
        );

        if (!submitted) {
            setError('Unable to save the correction. Please try again.');
            return;
        }

        setSuccess('Correction successfully saved.');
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

                <Badge variant={answer.correction ? 'success' : 'neutral'}>
                    {answer.correction ? 'Corrected' : 'Not corrected'}
                </Badge>
            </header>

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
                                    onChange={event => {
                                        setDeductions(event.target.value);
                                        setSuccess('');
                                        setError('');
                                    }}
                                    readOnly={readOnly}
                                />

                                <span>pts</span>
                            </div>
                        </div>

                        <p id="deduction-hint" className={styles.deductionHint}>
                            Apply deductions according to the marking guidelines.
                        </p>

                        {!validDeductions && (
                            <p className={styles.validationError} role="alert">
                                Deductions cannot exceed the awarded points and must be
                                non-negative whole numbers.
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
                            onChange={event => {
                                setFeedback(event.target.value);
                                setSuccess('');
                                setError('');
                            }}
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

                    {success && (
                        <Alert variant="success">{success}</Alert>
                    )}

                    {error && (
                        <Alert variant="error">{error}</Alert>
                    )}

                    {!readOnly && (
                        <Button
                            size="large"
                            fullWidth
                            onClick={handleSubmit}
                        >
                            <Check size={18} aria-hidden="true" />

                            {answer.correction
                                ? 'Update correction'
                                : 'Submit correction'}
                        </Button>
                    )}
                </aside>
            </div>

            <div className={styles.bottomNavigation}>
                <Link to={questionPath} className={styles.backLink}>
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