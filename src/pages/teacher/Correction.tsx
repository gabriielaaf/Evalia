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

    const questionNumber = exam.questions.indexOf(question) + 1;
    const readOnly = exam.resultsPublished;

    const totalScore = question.criteria
        .filter(criterion => selectedCriteria.includes(criterion.id))
        .reduce((total, criterion) => total + criterion.points, 0);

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

        const submitted = submitCorrection(
            exam.id,
            question.id,
            answer.studentId,
            selectedCriteria,
            feedback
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

                    <section className={styles.scoreSection}>
                        <span>Total score</span>

                        <div className={styles.score} aria-live="polite">
                            <strong>{totalScore}</strong>
                            <span>/ {question.maxScore} pts</span>
                        </div>
                    </section>

                    <section className={styles.feedbackSection}>
                        <label htmlFor="feedback">
                            Teacher feedback
                        </label>

                        <textarea
                            id="feedback"
                            placeholder="Explain the awarded score..."
                            value={feedback}
                            onChange={event => {
                                setFeedback(event.target.value);
                                setSuccess('');
                                setError('');
                            }}
                            readOnly={readOnly}
                            rows={5}
                        />

                        <p className={styles.description}>
                            Feedback will be available to the student
                            when results are published.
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