import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getQuestionProgress } from '../../utils/exams';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import styles from './ExamDetails.module.css';

type AnswerFilter = 'all' | 'corrected' | 'pending';

function QuestionDetails() {
    const { examId, questionId } = useParams();
    const { user } = useAuth();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<AnswerFilter>('all');

    const { exams } = useExams();

    const exam = exams.find(
        exam => exam.id === Number(examId) && exam.teacherId === user?.id
    );

    const question = exam?.questions.find(
        question => question.id === Number(questionId)
    );

    if (!exam || !question) {
        return (
            <div className={styles.empty}>
                <h1>Question not found</h1>
                <p>This question is unavailable.</p>

                <Link to="/teacher/exams" className={styles.action}>
                    Back to my exams
                </Link>
            </div>
        );
    }

    const questionNumber = exam.questions.indexOf(question) + 1;

    const correctedCount = question.answers.filter(
        answer => answer.correction !== null
    ).length;

    const pendingCount = question.answers.length - correctedCount;
    const progress = getQuestionProgress(question);

    const filteredAnswers = question.answers.filter(answer => {
        const matchesSearch = answer.candidateCode
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesFilter =
            filter === 'all' ||
            (filter === 'corrected' && answer.correction !== null) ||
            (filter === 'pending' && answer.correction === null);

        return matchesSearch && matchesFilter;
    });

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    { label: 'My exams', to: '/teacher/exams' },
                    {
                        label: `${exam.subject} · ${exam.year} · ${exam.phase}`,
                        to: `/teacher/exams/${exam.id}`,
                    },
                    { label: `Question ${questionNumber}` },
                ]}
            />

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.subject} / Question {questionNumber}
                    </p>

                    <h1>{question.title}</h1>
                </div>

                <Badge variant="neutral">
                    {question.maxScore} points
                </Badge>
            </header>

            <section className={styles.statement}>
                <h2>Question statement</h2>
                <p>{question.statement}</p>
            </section>

            <section className={styles.overview} aria-label="Marking overview">
                <div className={styles.details}>
                    <div className={styles.detail}>
                        <span>Total candidates</span>
                        <strong>{question.answers.length}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Corrected</span>
                        <strong>{correctedCount}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Awaiting correction</span>
                        <strong>{pendingCount}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Maximum score</span>
                        <strong>{question.maxScore} pts</strong>
                    </div>
                </div>

                <div className={styles.overviewProgress}>
                    <ProgressBar
                        label="Marking progress"
                        value={progress}
                        variant={
                            pendingCount === 0 && correctedCount > 0
                                ? 'success'
                                : 'primary'
                        }
                    />

                    <p>
                        {correctedCount} of {question.answers.length} answers corrected
                    </p>
                </div>
            </section>

            <section className={styles.section} aria-labelledby="answers-title">
                <div className={styles.sectionHeading}>
                    <h2 id="answers-title">Candidate answers</h2>

                    <span className={styles.count} aria-live="polite">
                        {filteredAnswers.length} {filteredAnswers.length === 1 ? 'answer' : 'answers'}
                    </span>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.search}>
                        <Search size={18} aria-hidden="true" />

                        <input
                            type="search"
                            placeholder="Search candidate code..."
                            aria-label="Search candidate code"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                    </div>

                    <select
                        className={styles.filter}
                        aria-label="Filter by correction status"
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value as AnswerFilter)
                        }
                    >
                        <option value="all">All answers</option>
                        <option value="pending">Awaiting correction</option>
                        <option value="corrected">Corrected</option>
                    </select>
                </div>

                {filteredAnswers.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Candidate code</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Score</th>
                                    <th scope="col">Last corrected</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAnswers.map(answer => (
                                    <tr key={answer.studentId}>
                                        <td>
                                            <strong>{answer.candidateCode}</strong>
                                        </td>

                                        <td>
                                            <Badge
                                                variant={answer.correction ? 'success' : 'neutral'}
                                            >
                                                {answer.correction
                                                    ? 'Corrected'
                                                    : 'Not corrected'}
                                            </Badge>
                                        </td>

                                        <td className={styles.score}>
                                            {answer.correction
                                                ? `${answer.correction.score} / ${question.maxScore}`
                                                : `— / ${question.maxScore}`}
                                        </td>

                                        <td>
                                            {answer.correction
                                                ? new Date(answer.correction.correctedAt).toLocaleDateString('en-GB', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })
                                                : '—'}
                                        </td>

                                        <td>
                                            <Link
                                                to={`/teacher/exams/${exam.id}/questions/${question.id}/students/${answer.studentId}`}
                                                className={styles.action}
                                                aria-label={`${answer.correction ? 'Review' : 'Correct'} answer for candidate ${answer.candidateCode}`}
                                            >
                                                {answer.correction
                                                    ? 'Review correction'
                                                    : 'Correct answer'}

                                                <ArrowRight size={16} aria-hidden="true" />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <h2>No answers found</h2>
                        <p>Try adjusting your search or filter.</p>

                        <button
                            type="button"
                            className={styles.action}
                            onClick={() => {
                                setSearch('');
                                setFilter('all');
                            }}
                            style={{ border: 'none', background: 'transparent' }}
                        >
                            Clear filters
                        </button>
                    </div>
                )}
            </section>
        </div>
    );
}

export default QuestionDetails;