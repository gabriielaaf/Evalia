import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowUpRight, FileText } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getExamProgress, getExamStatus, getExamStatusLabel, getStudentCount, getCorrectedAnswers, getTotalAnswers } from '../../utils/exams';
import type { ExamStatus } from '../../types/exam';
import Badge from '../../components/common/Badge/Badge';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import styles from './Exams.module.css';

const statusVariants = {
    pending: 'neutral',
    'in-progress': 'info',
    completed: 'success',
} as const;

function Exams() {
    const { user } = useAuth();

    const [search, setSearch] = useState('');
    const [year, setYear] = useState('all');
    const [status, setStatus] = useState<ExamStatus | 'all'>('all');
    const { exams } = useExams();

    const assignedExams = exams.filter(
        exam => exam.teacherId === user?.id
    );

    const years = [...new Set(
        assignedExams.map(exam => exam.year)
    )].sort((a, b) => b - a);

    const completedExams = assignedExams.filter(
        exam => getExamStatus(exam) === 'completed'
    ).length;

    const pendingExams = assignedExams.length - completedExams;

    const filteredExams = assignedExams.filter(exam => {
        const query = search.trim().toLowerCase();

        const matchesSearch = `${exam.subject} ${exam.code} ${exam.phase} ${exam.year}`
            .toLowerCase()
            .includes(query);

        const matchesYear =
            year === 'all' || exam.year === Number(year);

        const matchesStatus =
            status === 'all' || getExamStatus(exam) === status;

        return matchesSearch && matchesYear && matchesStatus;
    });

    function clearFilters() {
        setSearch('');
        setYear('all');
        setStatus('all');
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <h1>My exams</h1>
                <p>Manage your assigned exams and track marking progress.</p>
            </header>

            <section
                className={styles.statistics}
                aria-label="Exam overview"
            >
                <div className={styles.stat}>
                    <span className={styles.statLabel}>Assigned exams</span>
                    <strong className={styles.statValue}>
                        {assignedExams.length}
                    </strong>
                </div>

                <div className={styles.stat}>
                    <span className={styles.statLabel}>Awaiting completion</span>
                    <strong className={styles.statValue}>
                        {pendingExams}
                    </strong>
                </div>

                <div className={styles.stat}>
                    <span className={styles.statLabel}>Completed</span>
                    <strong className={styles.statValue}>
                        {completedExams}
                    </strong>
                </div>
            </section>

            <section
                className={styles.examSection}
                aria-labelledby="exams-title"
            >
                <div className={styles.sectionHeading}>
                    <h2 id="exams-title">Assigned exams</h2>

                    <span className={styles.resultCount} aria-live="polite">
                        {filteredExams.length} {filteredExams.length === 1 ? 'exam' : 'exams'}
                    </span>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.search}>
                        <Search size={19} aria-hidden="true" />

                        <input
                            type="search"
                            placeholder="Search exams..."
                            aria-label="Search exams"
                            value={search}
                            onChange={event => setSearch(event.target.value)}
                        />
                    </div>

                    <div className={styles.filters}>
                        <select
                            aria-label="Filter by year"
                            value={year}
                            onChange={event => setYear(event.target.value)}
                        >
                            <option value="all">All years</option>

                            {years.map(value => (
                                <option key={value} value={value}>
                                    {value}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by status"
                            value={status}
                            onChange={event =>
                                setStatus(event.target.value as ExamStatus | 'all')
                            }
                        >
                            <option value="all">All statuses</option>
                            <option value="pending">Not started</option>
                            <option value="in-progress">In progress</option>
                            <option value="completed">Completed</option>
                        </select>

                        {(search || year !== 'all' || status !== 'all') && (
                            <button
                                type="button"
                                className={styles.clearFilters}
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                </div>

                {filteredExams.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Exam</th>
                                    <th scope="col">Year / Phase</th>
                                    <th scope="col">Candidates</th>
                                    <th scope="col">Marking progress</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExams.map(exam => {
                                    const examStatus = getExamStatus(exam);
                                    const progress = getExamProgress(exam);

                                    return (
                                        <tr key={exam.id}>
                                            <td>
                                                <div className={styles.examIdentity}>
                                                    <span className={styles.examIcon}>
                                                        <FileText size={22} aria-hidden="true" />
                                                    </span>

                                                    <div>
                                                        <Link
                                                            to={`/teacher/exams/${exam.id}`}
                                                            className={styles.examName}
                                                        >
                                                            {exam.subject}
                                                        </Link>

                                                        <span className={styles.examCode}>
                                                            {exam.code}
                                                        </span>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <div className={styles.cellDetails}>
                                                    <span>{exam.year}</span>
                                                    <span>{exam.phase}</span>
                                                </div>
                                            </td>

                                            <td>
                                                {getStudentCount(exam)}
                                            </td>

                                            <td>
                                                <div className={styles.progress}>
                                                    <ProgressBar
                                                        value={progress}
                                                        size="small"
                                                        variant={progress === 100 ? 'success' : 'primary'}
                                                    />

                                                    <span className={styles.progressCaption}>
                                                        {getCorrectedAnswers(exam)} of {getTotalAnswers(exam)} answers
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                <Badge variant={statusVariants[examStatus]}>
                                                    {getExamStatusLabel(examStatus)}
                                                </Badge>
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/teacher/exams/${exam.id}`}
                                                    className={styles.action}
                                                    aria-label={`View ${exam.subject}, ${exam.year}, ${exam.phase}`}
                                                >
                                                    View exam
                                                    <ArrowUpRight size={16} aria-hidden="true" />
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className={styles.empty}>
                        <FileText size={32} aria-hidden="true" />

                        <h3>No exams found</h3>

                        <p>
                            {assignedExams.length === 0
                                ? 'You have no assigned exams.'
                                : 'Try adjusting your search or filters.'}
                        </p>

                        {assignedExams.length > 0 && (
                            <button
                                type="button"
                                className={styles.clearFilters}
                                onClick={clearFilters}
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Exams;