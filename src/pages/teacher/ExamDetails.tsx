import { Link, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getExamProgress, getExamStatus, getExamStatusLabel, getQuestionProgress, getStudentCount, getExamMaxScore, getCorrectedAnswers, getTotalAnswers } from '../../utils/exams';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import ExamPublication from './ExamPublication';
import styles from './ExamDetails.module.css';

const statusVariants = {
    pending: 'neutral',
    'in-progress': 'info',
    completed: 'success',
} as const;

function ExamDetails() {
    const { examId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    const exam = exams.find(
        exam =>
            exam.id === Number(examId) &&
            exam.teacherId === user?.id
    );

    if (!exam) {
        return (
            <EmptyState
                headingLevel={1}
                title="Exam unavailable"
                description="This exam could not be found or has not been assigned to you."
                action={
                    <Link
                        to="/teacher/exams"
                        className={styles.action}
                    >
                        Back to my exams
                    </Link>
                }
            />
        );
    }

    const status = getExamStatus(exam);
    const progress = getExamProgress(exam);

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: '/teacher/exams',
                    },
                    {
                        label: `${exam.subject} · ${exam.year} · ${exam.phase}`,
                    },
                ]}
            />

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.code} / {exam.year} / {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>
                </div>

                <Badge variant={statusVariants[status]}>
                    {getExamStatusLabel(status)}
                </Badge>
            </header>

            <section
                className={styles.overview}
                aria-label="Exam overview"
            >
                <div className={styles.details}>
                    <div className={styles.detail}>
                        <span>Candidates</span>

                        <strong>{getStudentCount(exam)}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Questions</span>

                        <strong>{exam.questions.length}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Maximum score</span>

                        <strong>{getExamMaxScore(exam)} pts</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Marking deadline</span>

                        <strong>
                            {new Date(`${exam.deadline}T00:00:00`).toLocaleDateString('en-GB', {
                                day: 'numeric',
                                month: 'short',
                                year: 'numeric',
                            })}
                        </strong>
                    </div>
                </div>

                <div className={styles.overviewProgress}>
                    <ProgressBar
                        label="Overall marking progress"
                        value={progress}
                        variant={
                            status === 'completed'
                                ? 'success'
                                : 'primary'
                        }
                    />

                    <p>
                        {getCorrectedAnswers(exam)} of {getTotalAnswers(exam)} answers corrected
                    </p>
                </div>
            </section>

            <section
                className={styles.section}
                aria-labelledby="questions-title"
            >
                <div className={styles.sectionHeading}>
                    <h2 id="questions-title">
                        Questions
                    </h2>

                    <span className={styles.count}>
                        {exam.questions.length} {exam.questions.length === 1 ? 'question' : 'questions'}
                    </span>
                </div>

                {exam.questions.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Question</th>
                                    <th scope="col">Maximum score</th>
                                    <th scope="col">Candidates</th>
                                    <th scope="col">Marking progress</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {exam.questions.map((question, index) => {
                                    const corrected = question.answers.filter(
                                        answer => answer.correction !== null
                                    ).length;

                                    const total = question.answers.length;
                                    const questionProgress = getQuestionProgress(question);

                                    const questionStatus =
                                        corrected === 0
                                            ? 'pending'
                                            : corrected === total
                                                ? 'completed'
                                                : 'in-progress';

                                    return (
                                        <tr key={question.id}>
                                            <td>
                                                <div className={styles.identity}>
                                                    <span className={styles.number}>
                                                        {String(index + 1).padStart(2, '0')}
                                                    </span>

                                                    <div>
                                                        <strong>
                                                            {question.title}
                                                        </strong>

                                                        <span>
                                                            Question {index + 1}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>{question.maxScore} pts</td>

                                            <td>{total}</td>

                                            <td>
                                                <div className={styles.tableProgress}>
                                                    <ProgressBar
                                                        value={questionProgress}
                                                        size="small"
                                                        variant={
                                                            questionStatus === 'completed'
                                                                ? 'success'
                                                                : 'primary'
                                                        }
                                                    />

                                                    <span className={styles.caption}>
                                                        {corrected} of {total} corrected
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <Badge
                                                    variant={statusVariants[questionStatus]}
                                                >
                                                    {getExamStatusLabel(questionStatus)}
                                                </Badge>
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/teacher/exams/${exam.id}/questions/${question.id}`}
                                                    className={styles.action}
                                                    aria-label={`View question ${index + 1}: ${question.title}`}
                                                >
                                                    View question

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
                        title="No questions available"
                        description="There are no questions associated with this exam yet."
                    />
                )}
            </section>

            <ExamPublication
                key={exam.id}
                exam={exam}
            />
        </div>
    );
}

export default ExamDetails;