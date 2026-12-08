import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getStudentExams, getStudentScore, getStudentMaxScore, formatExamDate } from '../../utils/studentExams';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './Student.module.css';

function Exams() {
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('all');

    if (!user) return null;

    const studentExams = getStudentExams(exams, user.id);

    const publishedCount = studentExams.filter(
        exam => exam.resultsPublished
    ).length;

    const filteredExams = studentExams.filter(exam => {
        const matchesSearch = `${exam.subject} ${exam.code} ${exam.year} ${exam.phase}`
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesFilter =
            filter === 'all' ||
            (filter === 'published' && exam.resultsPublished) ||
            (filter === 'pending' && !exam.resultsPublished);

        return matchesSearch && matchesFilter;
    });

    function clearFilters() {
        setSearch('');
        setFilter('all');
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <h1>My exams</h1>

                <p>
                    Consult your national exams, results and feedback.
                </p>
            </header>

            <section
                className={styles.statistics}
                aria-label="Exam overview"
            >
                <div className={styles.stat}>
                    <span>Total exams</span>

                    <strong>{studentExams.length}</strong>
                </div>

                <div className={styles.stat}>
                    <span>Results published</span>

                    <strong>{publishedCount}</strong>
                </div>

                <div className={styles.stat}>
                    <span>Awaiting results</span>

                    <strong>
                        {studentExams.length - publishedCount}
                    </strong>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHeading}>
                    <h2>Exam history</h2>

                    <span
                        className={styles.muted}
                        aria-live="polite"
                    >
                        {filteredExams.length} {filteredExams.length === 1 ? 'exam' : 'exams'}
                    </span>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.search}>
                        <Search size={18} aria-hidden="true" />

                        <input
                            type="search"
                            placeholder="Search exams..."
                            aria-label="Search exams"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className={styles.filter}
                        aria-label="Filter by results status"
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value)
                        }
                    >
                        <option value="all">
                            All exams
                        </option>

                        <option value="published">
                            Results published
                        </option>

                        <option value="pending">
                            Awaiting results
                        </option>
                    </select>
                </div>

                {filteredExams.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Exam</th>
                                    <th scope="col">Date</th>
                                    <th scope="col">Phase</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Score</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredExams.map(exam => {
                                    const score = getStudentScore(exam, user.id);
                                    const maxScore = getStudentMaxScore(exam, user.id);

                                    return (
                                        <tr key={exam.id}>
                                            <td>
                                                <div className={styles.identity}>
                                                    <strong>
                                                        {exam.subject}
                                                    </strong>

                                                    <span>
                                                        {exam.code} · {exam.year}
                                                    </span>
                                                </div>
                                            </td>

                                            <td>
                                                {formatExamDate(exam.date)}
                                            </td>

                                            <td>{exam.phase}</td>

                                            <td>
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
                                            </td>

                                            <td className={styles.score}>
                                                {score !== null
                                                    ? `${score} / ${maxScore}`
                                                    : '—'}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/student/exams/${exam.id}`}
                                                    className={styles.action}
                                                    aria-label={`View ${exam.subject}, ${exam.year}, ${exam.phase}`}
                                                >
                                                    View exam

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
                        title={
                            studentExams.length === 0
                                ? 'No exams available'
                                : 'No matching exams'
                        }
                        description={
                            studentExams.length === 0
                                ? 'Your national exams will appear here when they become available.'
                                : 'No exams match your current search or filters.'
                        }
                        action={
                            studentExams.length > 0 && (
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            )
                        }
                    />
                )}
            </section>
        </div>
    );
}

export default Exams;   