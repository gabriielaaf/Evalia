import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getStudentExams, getStudentQuestions, getStudentScore, getStudentMaxScore, formatExamDate } from '../../utils/studentExams';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import ExamReview from './ExamReview';
import styles from './Student.module.css';

function ExamDetails() {
    const { examId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    if (!user) return null;

    const exam = getStudentExams(exams, user.id).find(
        item => item.id === Number(examId)
    );

    if (!exam) {
        return (
            <EmptyState
                headingLevel={1}
                title="Exam unavailable"
                description="This exam could not be found or is not available to your account."
                action={
                    <Link
                        to="/student/exams"
                        className={styles.action}
                    >
                        Back to my exams
                    </Link>
                }
            />
        );
    }

    const questions = getStudentQuestions(exam, user.id);
    const score = getStudentScore(exam, user.id);
    const maxScore = getStudentMaxScore(exam, user.id);

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: '/student/exams',
                    },
                    {
                        label: `${exam.subject} · ${exam.year} · ${exam.phase}`,
                    },
                ]}
            />

            <header className={styles.detailHeading}>
                <div className={styles.heading}>
                    <p className={styles.metadata}>
                        {exam.code} / {exam.year} / {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>
                </div>

                <Badge
                    variant={
                        exam.resultsPublished
                            ? 'success'
                            : 'neutral'
                    }
                >
                    {exam.resultsPublished
                        ? 'Results published'
                        : 'Awaiting results'}
                </Badge>
            </header>

            <section
                className={styles.statistics}
                aria-label="Exam overview"
            >
                <div className={styles.stat}>
                    <span>Final score</span>

                    <strong>
                        {score !== null
                            ? `${score} / ${maxScore}`
                            : '—'}
                    </strong>
                </div>

                <div className={styles.stat}>
                    <span>Questions</span>

                    <strong>{questions.length}</strong>
                </div>

                <div className={styles.stat}>
                    <span>Exam date</span>

                    <strong className={styles.dateValue}>
                        {formatExamDate(exam.date)}
                    </strong>
                </div>
            </section>

            {!exam.resultsPublished && (
                <Alert
                    variant="info"
                    title="Results not yet available"
                >
                    You can consult your submitted answers.
                    Grades and feedback will be available once
                    the results are published.
                </Alert>
            )}

            <section className={styles.section}>
                <div className={styles.sectionHeading}>
                    <h2>Questions</h2>
                </div>

                {questions.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Question</th>
                                    <th scope="col">Maximum score</th>
                                    <th scope="col">Awarded score</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {questions.map(({ question, answer }) => {
                                    const questionNumber =
                                        exam.questions.indexOf(question) + 1;

                                    return (
                                        <tr key={question.id}>
                                            <td>
                                                <div className={styles.identity}>
                                                    <strong>
                                                        {question.title}
                                                    </strong>

                                                    <span>
                                                        Question {questionNumber}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {question.maxScore} pts
                                            </td>

                                            <td className={styles.score}>
                                                {exam.resultsPublished && answer.correction
                                                    ? `${answer.correction.score} / ${question.maxScore}`
                                                    : '—'}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/student/exams/${exam.id}/questions/${question.id}`}
                                                    className={styles.action}
                                                    aria-label={`View question ${questionNumber}: ${question.title}`}
                                                >
                                                    {exam.resultsPublished && answer.correction
                                                        ? 'View correction'
                                                        : 'View answer'}

                                                    <ArrowRight
                                                        size={16}
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        title="No answers available"
                        description="Your submitted answers are not available for this exam."
                    />
                )}
            </section>

            <ExamReview
                key={`${exam.id}-${user.id}`}
                exam={exam}
                user={user}
            />
        </div>
    );
}

export default ExamDetails;