import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';

import {
    getStudentExams,
    getStudentScore,
    getStudentMaxScore,
    formatExamDate,
} from '../../utils/studentExams';

import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import EmptyState from '../../components/common/EmptyState/EmptyState';

import styles from './Student.module.css';

type ExamFilter = 'all' | 'published' | 'pending';

function Exams() {
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [year, setYear] = useState('all');
    const [filter, setFilter] = useState<ExamFilter>('all');

    if (!user) return null;

    const studentExams = getStudentExams(exams, user.id);

    const publishedCount = studentExams.filter(
        exam => exam.resultsPublished
    ).length;

    const years = [...new Set(
        studentExams.map(exam => exam.year)
    )].sort((a, b) => b - a);

    const filters: {
        value: ExamFilter;
        label: string;
        count: number;
    }[] = [
        {
            value: 'all',
            label: 'All exams',
            count: studentExams.length,
        },
        {
            value: 'published',
            label: 'Results published',
            count: publishedCount,
        },
        {
            value: 'pending',
            label: 'Awaiting results',
            count: studentExams.length - publishedCount,
        },
    ];

    const filtered = studentExams.filter(exam => {
        const query = search.trim().toLowerCase();

        return (
            `${exam.subject} ${exam.code} ${exam.year} ${exam.phase}`
                .toLowerCase()
                .includes(query) &&
            (year === 'all' || exam.year === Number(year)) &&
            (
                filter === 'all' ||
                (filter === 'published' && exam.resultsPublished) ||
                (filter === 'pending' && !exam.resultsPublished)
            )
        );
    }).sort((a, b) => b.date.localeCompare(a.date));

    function clearFilters() {
        setSearch('');
        setYear('all');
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

            <div
                className={styles.tabs}
                role="group"
                aria-label="Filter exams by status"
            >
                {filters.map(item => (
                    <button
                        key={item.value}
                        type="button"
                        className={
                            filter === item.value
                                ? styles.active
                                : undefined
                        }
                        aria-pressed={filter === item.value}
                        onClick={() => setFilter(item.value)}
                    >
                        {item.label}
                        <span>{item.count}</span>
                    </button>
                ))}
            </div>

            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <Search size={19} aria-hidden="true" />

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
                    aria-label="Filter by year"
                    value={year}
                    onChange={event =>
                        setYear(event.target.value)
                    }
                >
                    <option value="all">All years</option>

                    {years.map(value => (
                        <option key={value} value={value}>
                            {value}
                        </option>
                    ))}
                </select>
            </div>

            <section
                className={styles.examSection}
                aria-label="Your exams"
            >
                <p className={styles.muted} aria-live="polite">
                    {filtered.length}{' '}
                    {filtered.length === 1 ? 'exam' : 'exams'}
                </p>

                {filtered.length > 0 ? (
                    <div className={styles.examList}>
                        {filtered.map(exam => {
                            const score = getStudentScore(
                                exam,
                                user.id
                            );

                            const maxScore = getStudentMaxScore(
                                exam,
                                user.id
                            );

                            const label = exam.resultsPublished
                                ? 'View results'
                                : 'View answers';

                            return (
                                <article
                                    key={exam.id}
                                    className={styles.exam}
                                >
                                    <div className={styles.examIdentity}>
                                        <span className={styles.muted}>
                                            {exam.code} · {exam.year}
                                        </span>

                                        <h2>{exam.subject}</h2>

                                        <p className={styles.muted}>
                                            {exam.phase}
                                        </p>

                                        <p className={styles.caption}>
                                            {formatExamDate(exam.date)}
                                        </p>
                                    </div>

                                    <div className={styles.examResult}>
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

                                        <div className={styles.score}>
                                            <strong>{score ?? '—'}</strong>

                                            {score !== null && (
                                                <span>/ {maxScore} pts</span>
                                            )}
                                        </div>

                                        <span className={styles.caption}>
                                            {score !== null
                                                ? 'Final score'
                                                : 'Grade not yet available'}
                                        </span>
                                    </div>

                                    <Link
                                        to={
                                            `/student/exams/${exam.id}?tab=` +
                                            (exam.resultsPublished
                                                ? 'overview'
                                                : 'answers')
                                        }
                                        className={styles.primaryAction}
                                        aria-label={
                                            `${label}: ${exam.subject}, ` +
                                            `${exam.year}, ${exam.phase}`
                                        }
                                    >
                                        {label}

                                        <ArrowRight
                                            size={17}
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </article>
                            );
                        })}
                    </div>
                ) : (
                    <EmptyState
                        title="No exams found"
                        description={
                            studentExams.length === 0
                                ? 'Your national exams will appear here.'
                                : 'No exams match your current filters.'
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