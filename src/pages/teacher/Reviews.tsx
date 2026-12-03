import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getTeacherReviewRequests, getReviewStatusLabel } from '../../utils/reviews';
import type { ReviewStatus, ReviewRequest } from '../../types/review';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import Button from '../../components/common/Button/Button';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './ExamDetails.module.css';

const statusVariants = {
    pending: 'warning',
    'in-review': 'info',
    resolved: 'success',
} as const;

function Reviews() {
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<ReviewStatus | 'all'>('all');

    if (!user) return null;

    let reviews: ReviewRequest[];

    try {
        reviews = getTeacherReviewRequests(exams, user);
    } catch {
        return (
            <Alert variant="error">
                Unable to load review requests. Please refresh the page.
            </Alert>
        );
    }

    const entries = reviews.flatMap(review => {
        const exam = exams.find(
            item => item.id === review.examId
        );

        if (!exam) return [];

        const candidateCode = exam.questions
            .flatMap(question => question.answers)
            .find(answer => answer.studentId === review.studentId)
            ?.candidateCode ?? 'Unknown';

        return [{ review, exam, candidateCode }];
    });

    const filteredEntries = entries.filter(({ review, exam, candidateCode }) => {
        const matchesSearch = `${exam.subject} ${exam.code} ${exam.year} ${candidateCode}`
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesFilter =
            filter === 'all' || review.status === filter;

        return matchesSearch && matchesFilter;
    });

    function clearFilters() {
        setSearch('');
        setFilter('all');
    }

    return (
        <div className={styles.page}>
            <header className={styles.heading}>
                <div>
                    <h1>Review requests</h1>

                    <p className={styles.metadata}>
                        Manage student requests for exam reassessment.
                    </p>
                </div>
            </header>

            <section
                className={styles.overview}
                aria-label="Review overview"
            >
                <div className={styles.details}>
                    <div className={styles.detail}>
                        <span>Total requests</span>

                        <strong>{reviews.length}</strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Pending</span>

                        <strong>
                            {reviews.filter(item => item.status === 'pending').length}
                        </strong>
                    </div>

                    <div className={styles.detail}>
                        <span>In review</span>

                        <strong>
                            {reviews.filter(item => item.status === 'in-review').length}
                        </strong>
                    </div>

                    <div className={styles.detail}>
                        <span>Resolved</span>

                        <strong>
                            {reviews.filter(item => item.status === 'resolved').length}
                        </strong>
                    </div>
                </div>
            </section>

            <section className={styles.section}>
                <div className={styles.sectionHeading}>
                    <h2>Requests</h2>

                    <span
                        className={styles.count}
                        aria-live="polite"
                    >
                        {filteredEntries.length} {filteredEntries.length === 1 ? 'request' : 'requests'}
                    </span>
                </div>

                <div className={styles.toolbar}>
                    <div className={styles.search}>
                        <Search size={18} aria-hidden="true" />

                        <input
                            type="search"
                            placeholder="Search exams or candidates..."
                            aria-label="Search review requests"
                            value={search}
                            onChange={event =>
                                setSearch(event.target.value)
                            }
                        />
                    </div>

                    <select
                        className={styles.filter}
                        aria-label="Filter by review status"
                        value={filter}
                        onChange={event =>
                            setFilter(event.target.value as ReviewStatus | 'all')
                        }
                    >
                        <option value="all">
                            All statuses
                        </option>

                        <option value="pending">
                            Pending
                        </option>

                        <option value="in-review">
                            In review
                        </option>

                        <option value="resolved">
                            Resolved
                        </option>
                    </select>
                </div>

                {filteredEntries.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Exam</th>
                                    <th scope="col">Candidate</th>
                                    <th scope="col">Questions</th>
                                    <th scope="col">Submitted</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredEntries.map(({ review, exam, candidateCode }) => (
                                    <tr key={review.id}>
                                        <td>
                                            <div className={styles.identity}>
                                                <div>
                                                    <strong>
                                                        {exam.subject}
                                                    </strong>

                                                    <span>
                                                        {exam.year} · {exam.phase}
                                                    </span>
                                                </div>
                                            </div>
                                        </td>

                                        <td>{candidateCode}</td>

                                        <td>
                                            {review.questionIds.length}
                                        </td>

                                        <td>
                                            {new Date(review.submittedAt).toLocaleDateString('en-GB')}
                                        </td>

                                        <td>
                                            <Badge variant={statusVariants[review.status]}>
                                                {getReviewStatusLabel(review.status)}
                                            </Badge>
                                        </td>

                                        <td>
                                            <Link
                                                to={`/teacher/reviews/${review.id}`}
                                                className={styles.action}
                                                aria-label={`View review request for candidate ${candidateCode}`}
                                            >
                                                View request

                                                <ArrowRight
                                                    size={16}
                                                    aria-hidden="true"
                                                />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <EmptyState
                        title={
                            reviews.length === 0
                                ? 'No review requests yet'
                                : 'No matching requests'
                        }
                        description={
                            reviews.length === 0
                                ? 'Student review requests will appear here when they are submitted.'
                                : 'Try adjusting your search or status filter.'
                        }
                        action={
                            reviews.length > 0 && (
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

export default Reviews;