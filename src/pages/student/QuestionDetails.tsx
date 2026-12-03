import { Link, useParams } from 'react-router-dom';
import { Check, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getStudentExams, getStudentQuestions } from '../../utils/studentExams';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import styles from './Student.module.css';

function QuestionDetails() {
    const { examId, questionId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    if (!user) return null;

    const exam = getStudentExams(exams, user.id).find(
        item => item.id === Number(examId)
    );

    const questions = exam ? getStudentQuestions(exam, user.id) : [];

    const questionIndex = questions.findIndex(
        item => item.question.id === Number(questionId)
    );

    const entry = questions[questionIndex];

    if (!exam || !entry) {
        return (
            <div className={styles.empty}>
                <h1>Question not found</h1>
                <p>This question is not available to your account.</p>

                <Link to="/student/exams" className={styles.action}>
                    Back to my exams
                </Link>
            </div>
        );
    }

    const { question, answer } = entry;

    const correction = exam.resultsPublished
        ? answer.correction
        : null;

    const questionNumber = exam.questions.indexOf(question) + 1;

    const awardedPoints = correction
        ? question.criteria
            .filter(criterion =>
                correction.selectedCriterionIds.includes(criterion.id)
            )
            .reduce((total, criterion) => total + criterion.points, 0)
        : 0;

    const deductions = correction?.deductions ?? 0;

    const previousQuestion = questions[questionIndex - 1];
    const nextQuestion = questions[questionIndex + 1];

    const examPath = `/student/exams/${exam.id}`;

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    { label: 'My exams', to: '/student/exams' },
                    {
                        label: `${exam.subject} · ${exam.year}`,
                        to: examPath,
                    },
                    { label: `Question ${questionNumber}` },
                ]}
            />

            <header className={styles.detailHeading}>
                <div className={styles.heading}>
                    <p className={styles.metadata}>
                        {exam.subject} / Question {questionNumber}
                    </p>

                    <h1>{question.title}</h1>
                </div>

                <Badge variant={correction ? 'success' : 'neutral'}>
                    {correction
                        ? 'Graded'
                        : exam.resultsPublished
                            ? 'Grade unavailable'
                            : 'Awaiting results'}
                </Badge>
            </header>

            <nav className={styles.questionNavigation} aria-label="Question navigation">
                {previousQuestion ? (
                    <Link
                        to={`${examPath}/questions/${previousQuestion.question.id}`}
                        className={styles.action}
                    >
                        <ChevronLeft size={18} aria-hidden="true" />
                        Previous question
                    </Link>
                ) : <span />}

                <span className={styles.muted}>
                    Question {questionIndex + 1} of {questions.length}
                </span>

                {nextQuestion ? (
                    <Link
                        to={`${examPath}/questions/${nextQuestion.question.id}`}
                        className={styles.action}
                    >
                        Next question
                        <ChevronRight size={18} aria-hidden="true" />
                    </Link>
                ) : <span />}
            </nav>

            <div className={styles.workspace}>
                <div className={styles.document}>
                    <section className={styles.documentSection}>
                        <div className={styles.sectionHeading}>
                            <h2>Question statement</h2>

                            <span className={styles.muted}>
                                {question.maxScore} pts
                            </span>
                        </div>

                        <p className={styles.statement}>
                            {question.statement}
                        </p>
                    </section>

                    <section className={styles.documentSection}>
                        <h2>Your submitted answer</h2>

                        <div className={styles.answerContent}>
                            {answer.answer || 'No answer submitted.'}
                        </div>
                    </section>
                </div>

                <aside className={styles.markingPanel}>
                    {correction ? (
                        <>
                            <section className={styles.resultSection}>
                                <span>Final score</span>

                                <div className={styles.finalScore}>
                                    <strong>{correction.score}</strong>
                                    <span>/ {question.maxScore} pts</span>
                                </div>
                            </section>

                            <section className={styles.criteriaSection}>
                                <h2>Marking criteria</h2>

                                <div className={styles.criteria}>
                                    {question.criteria.map(criterion => {
                                        const satisfied = correction.selectedCriterionIds.includes(
                                            criterion.id
                                        );

                                        return (
                                            <div key={criterion.id} className={styles.criterion}>
                                                <span className={satisfied ? styles.satisfied : styles.notSatisfied}>
                                                    {satisfied
                                                        ? <Check size={18} aria-hidden="true" />
                                                        : <X size={18} aria-hidden="true" />}
                                                </span>

                                                <div className={styles.criterionText}>
                                                    <p>{criterion.description}</p>

                                                    <span>
                                                        {satisfied ? 'Criterion met' : 'Criterion not met'}
                                                    </span>
                                                </div>

                                                <strong className={styles.score}>
                                                    {satisfied ? criterion.points : 0} / {criterion.points}
                                                </strong>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            <section className={styles.gradingSection}>
                                <h2>Grading summary</h2>

                                <div className={styles.gradingRow}>
                                    <span>Points awarded</span>
                                    <strong>{awardedPoints} pts</strong>
                                </div>

                                <div className={styles.gradingRow}>
                                    <span>Point deductions</span>

                                    <strong className={deductions > 0 ? styles.deduction : ''}>
                                        {deductions > 0 ? `−${deductions}` : '0'} pts
                                    </strong>
                                </div>

                                <div className={styles.gradingTotal}>
                                    <span>Final score</span>
                                    <strong>{correction.score} / {question.maxScore} pts</strong>
                                </div>
                            </section>

                            <section className={styles.feedbackSection}>
                                <h2>Grading justification</h2>

                                <p>
                                    {correction.feedback ||
                                        'No additional feedback was provided.'}
                                </p>
                            </section>
                        </>
                    ) : (
                        <>
                            <h2>Grading information</h2>

                            <Alert variant="info">
                                {exam.resultsPublished
                                    ? 'The grade for this question is not available.'
                                    : 'The results of this exam have not yet been published.'}
                            </Alert>

                            <p className={styles.muted}>
                                Your score, marking criteria and teacher
                                feedback will appear here when available.
                            </p>
                        </>
                    )}
                </aside>
            </div>

            <Link to={examPath} className={styles.action}>
                <ChevronLeft size={18} aria-hidden="true" />
                Back to exam
            </Link>
        </div>
    );
}

export default QuestionDetails; 