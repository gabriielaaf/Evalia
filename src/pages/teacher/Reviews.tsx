import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getTeacherReviewRequests, getReviewStatusLabel } from '../../utils/reviews';
import type { ReviewStatus, ReviewRequest } from '../../types/review';
import type { Exam } from '../../types/exam';
import BackButton from '../../components/common/BackButton/BackButton';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import Button from '../../components/common/Button/Button';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './Exams.module.css';

type ReviewFilter = 'all' | ReviewStatus;

const statusVariants = {
    pending: 'warning',
    'in-review': 'info',
    resolved: 'success',
} as const;

const actionLabels = {
    pending: 'Open request',
    'in-review': 'Continue review',
    resolved: 'View outcome',
};

interface ReviewRowProps {
    review: ReviewRequest;
    exam: Exam;
    candidateCode: string;
}

function formatDate(date: string): string {
    return new Date(date).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
}

function ReviewRow({
    review,
    exam,
    candidateCode,
}: ReviewRowProps) {
    const questionCount = review.questionIds.length;
    const action = actionLabels[review.status];

    return (
        <article className={styles.exam}>
            <div className={styles.examIdentity}>
                <span className={styles.examCode}>
                    {exam.code} · {exam.year} · {exam.phase}
                </span>

                <h2>
                    <Link to={`/teacher/reviews/${review.id}`}>
                        {exam.subject}
                    </Link>
                </h2>

                <p>
                    Candidate {candidateCode}
                </p>
            </div>

            <div className={styles.progress}>
                <Badge variant={statusVariants[review.status]}>
                    {getReviewStatusLabel(review.status)}
                </Badge>

                <p>
                    {questionCount} {questionCount === 1
                        ? 'question requested for review'
                        : 'questions requested for review'}
                </p>

                <span className={styles.caption}>
                    Submitted on {formatDate(review.submittedAt)}
                </span>

                {review.status === 'resolved' && review.resolvedAt && (
                    <span className={styles.caption}>
                        Completed on {formatDate(review.resolvedAt)}
                    </span>
                )}
            </div>

            <div className={styles.actions}>
                <Link
                    to={`/teacher/reviews/${review.id}`}
                    className={
                        review.status === 'resolved'
                            ? styles.secondaryAction
                            : styles.primaryAction
                    }
                    aria-label={`${action}: ${exam.subject}, candidate ${candidateCode}`}
                >
                    {action}

                    <ArrowRight
                        size={17}
                        aria-hidden="true"
                    />
                </Link>
            </div>
        </article>
    );
}

function Reviews() {
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [year, setYear] = useState('all');
    const [filter, setFilter] = useState<ReviewFilter>('all');

    if (!user) return null;

    let reviews: ReviewRequest[];

    try {
        reviews = getTeacherReviewRequests(exams, user);
    } catch {
        return (
            <Alert variant="error">
                Unable to load review requests.
                Please refresh the page.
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

        return [{
            review,
            exam,
            candidateCode,
        }];
    });

    const years = [...new Set(
        entries.map(({ exam }) => exam.year)
    )].sort((a, b) => b - a);

    const pendingCount = entries.filter(
        ({ review }) => review.status === 'pending'
    ).length;

    const inReviewCount = entries.filter(
        ({ review }) => review.status === 'in-review'
    ).length;

    const resolvedCount = entries.filter(
        ({ review }) => review.status === 'resolved'
    ).length;

    const filtered = entries.filter(
        ({ review, exam, candidateCode }) => {
            const query = search.trim().toLowerCase();

            const matchesSearch =
                `${exam.subject} ${exam.code} ${exam.year} ${exam.phase} ${candidateCode}`
                    .toLowerCase()
                    .includes(query);

            const matchesYear =
                year === 'all' ||
                exam.year === Number(year);

            const matchesFilter =
                filter === 'all' ||
                review.status === filter;

            return (
                matchesSearch &&
                matchesYear &&
                matchesFilter
            );
        }
    );

    const statusOrder: Record<ReviewStatus, number> = {
        'in-review': 0,
        pending: 1,
        resolved: 2,
    };

    const sorted = [...filtered].sort((a, b) => {
        const priority =
            statusOrder[a.review.status] -
            statusOrder[b.review.status];

        if (priority !== 0) return priority;

        return (
            new Date(b.review.submittedAt).getTime() -
            new Date(a.review.submittedAt).getTime()
        );
    });

    function clearFilters() {
        setSearch('');
        setYear('all');
        setFilter('all');
    }

    return (
        <div className={styles.page}>
            <BackButton to="/teacher/exams" label="Back to my exams" />

            <header className={styles.heading}>
                <h1>Review requests</h1>

                <p>
                    Manage student review requests and
                    reassess exam classifications.
                </p>
            </header>

            {/* Status filters */}

            <div
                className={styles.tabs}
                role="group"
                aria-label="Filter review requests by status"
            >
                <button
                    type="button"
                    className={
                        filter === 'all'
                            ? styles.active
                            : ''
                    }
                    aria-pressed={filter === 'all'}
                    onClick={() => setFilter('all')}
                >
                    All requests
                    <span>{entries.length}</span>
                </button>

                <button
                    type="button"
                    className={
                        filter === 'pending'
                            ? styles.active
                            : ''
                    }
                    aria-pressed={filter === 'pending'}
                    onClick={() => setFilter('pending')}
                >
                    Pending
                    <span>{pendingCount}</span>
                </button>

                <button
                    type="button"
                    className={
                        filter === 'in-review'
                            ? styles.active
                            : ''
                    }
                    aria-pressed={filter === 'in-review'}
                    onClick={() => setFilter('in-review')}
                >
                    In review
                    <span>{inReviewCount}</span>
                </button>

                <button
                    type="button"
                    className={
                        filter === 'resolved'
                            ? styles.active
                            : ''
                    }
                    aria-pressed={filter === 'resolved'}
                    onClick={() => setFilter('resolved')}
                >
                    Resolved
                    <span>{resolvedCount}</span>
                </button>
            </div>

            {/* Search and year filter */}

            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <Search
                        size={19}
                        aria-hidden="true"
                    />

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
                    aria-label="Filter review requests by year"
                    value={year}
                    onChange={event =>
                        setYear(event.target.value)
                    }
                >
                    <option value="all">
                        All years
                    </option>

                    {years.map(value => (
                        <option
                            key={value}
                            value={value}
                        >
                            {value}
                        </option>
                    ))}
                </select>
            </div>

            {/* Review requests */}

            <section
                className={styles.examSection}
                aria-label="Review requests"
            >
                <p
                    className={styles.resultCount}
                    aria-live="polite"
                >
                    {sorted.length} {sorted.length === 1
                        ? 'request'
                        : 'requests'}
                </p>

                {sorted.length > 0 ? (
                    <div className={styles.examList}>
                        {sorted.map(({ review, exam, candidateCode }) => (
                            <ReviewRow
                                key={review.id}
                                review={review}
                                exam={exam}
                                candidateCode={candidateCode}
                            />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        title={
                            entries.length === 0
                                ? 'No review requests yet'
                                : 'No matching requests'
                        }
                        description={
                            entries.length === 0
                                ? 'Student review requests will appear here when they are submitted.'
                                : 'No review requests match your current filters.'
                        }
                        action={
                            entries.length > 0 && (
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