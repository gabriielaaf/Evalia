import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getExamProgress, getCorrectedAnswers, getTotalAnswers, getStudentCount } from '../../utils/exams';
import { getNextMarkingTarget, getCorrectionPath, getExamWorkspacePath } from '../../utils/examWorkspace';
import { getPublicationBlockReason } from '../../utils/examPublication';
import { getCorrectionStatus } from '../../utils/correctionDrafts';
import type { Exam } from '../../types/exam';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './Exams.module.css';

type ExamFilter = 'all' | 'marking' | 'publication' | 'published';

function getStage(exam: Exam): Exclude<ExamFilter, 'all'> {
    if (exam.resultsPublished) return 'published';

    if (getPublicationBlockReason(exam) === null) {
        return 'publication';
    }

    return 'marking';
}

const stageLabels = {
    marking: 'Awaiting completion',
    publication: 'Ready to publish',
    published: 'Published',
};

const stageVariants = {
    marking: 'info',
    publication: 'warning',
    published: 'success',
} as const;

function ExamRow({ exam }: { exam: Exam }) {
    const stage = getStage(exam);
    const target = getNextMarkingTarget(exam);

    const progress = getExamProgress(exam);
    const corrected = getCorrectedAnswers(exam);
    const total = getTotalAnswers(exam);

    const primaryPath = target
        ? getCorrectionPath(
            exam.id,
            target.question.id,
            target.answer.studentId
        )
        : getExamWorkspacePath(
            exam.id,
            stage === 'publication' ? 'publication' : 'marking'
        );

    const primaryLabel = target
        ? corrected === 0 &&
            getCorrectionStatus(exam, target.question, target.answer) === 'pending'
            ? 'Start marking'
            : 'Continue marking'
        : stage === 'publication'
            ? 'Publish results'
            : 'View exam';

    return (
        <article className={styles.exam}>
            <div className={styles.examIdentity}>
                <span className={styles.examCode}>
                    {exam.code} · {exam.year}
                </span>

                <h2>
                    <Link to={getExamWorkspacePath(exam.id)}>
                        {exam.subject}
                    </Link>
                </h2>

                <p>
                    {exam.phase} · {getStudentCount(exam)} candidates
                </p>
            </div>

            <div className={styles.progress}>
                <Badge variant={stageVariants[stage]}>
                    {stageLabels[stage]}
                </Badge>

                <ProgressBar
                    value={progress}
                    label="Marking progress"
                    variant={progress === 100 ? 'success' : 'primary'}
                />

                <span className={styles.caption}>
                    {corrected} of {total} answers corrected
                </span>
            </div>

            <div className={styles.actions}>
                <Link
                    to={primaryPath}
                    className={styles.primaryAction}
                    aria-label={`${primaryLabel}: ${exam.subject}, ${exam.year}, ${exam.phase}`}
                >
                    {primaryLabel}
                    <ArrowRight size={17} aria-hidden="true" />
                </Link>

                {(target || stage === 'publication') && (
                    <Link
                        to={getExamWorkspacePath(exam.id)}
                        className={styles.secondaryAction}
                    >
                        View exam
                    </Link>
                )}
            </div>
        </article>
    );
}

function Exams() {
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [year, setYear] = useState('all');
    const [filter, setFilter] = useState<ExamFilter>('all');

    const assigned = exams.filter(
        exam => exam.teacherId === user?.id
    );

    const years = [...new Set(
        assigned.map(exam => exam.year)
    )].sort((a, b) => b - a);

    const markingCount = assigned.filter(
        exam => getStage(exam) === 'marking'
    ).length;

    const publicationCount = assigned.filter(
        exam => getStage(exam) === 'publication'
    ).length;

    const publishedCount = assigned.filter(
        exam => getStage(exam) === 'published'
    ).length;

    const filtered = assigned.filter(exam => {
        const query = search.trim().toLowerCase();

        return (
            `${exam.subject} ${exam.code} ${exam.year} ${exam.phase}`
                .toLowerCase()
                .includes(query) &&
            (year === 'all' || exam.year === Number(year)) &&
            (filter === 'all' || getStage(exam) === filter)
        );
    });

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
                    Manage your assigned exams and continue marking.
                </p>
            </header>

            <div
                className={styles.tabs}
                role="group"
                aria-label="Filter exams by stage"
            >
                <button
                    type="button"
                    className={filter === 'all' ? styles.active : ''}
                    aria-pressed={filter === 'all'}
                    onClick={() => setFilter('all')}
                >
                    All exams
                    <span>{assigned.length}</span>
                </button>

                <button
                    type="button"
                    className={filter === 'marking' ? styles.active : ''}
                    aria-pressed={filter === 'marking'}
                    onClick={() => setFilter('marking')}
                >
                    Awaiting completion
                    <span>{markingCount}</span>
                </button>

                <button
                    type="button"
                    className={filter === 'publication' ? styles.active : ''}
                    aria-pressed={filter === 'publication'}
                    onClick={() => setFilter('publication')}
                >
                    Ready to publish
                    <span>{publicationCount}</span>
                </button>

                <button
                    type="button"
                    className={filter === 'published' ? styles.active : ''}
                    aria-pressed={filter === 'published'}
                    onClick={() => setFilter('published')}
                >
                    Published
                    <span>{publishedCount}</span>
                </button>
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

                <select
                    className={styles.filter}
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
            </div>

            <section
                className={styles.examSection}
                aria-label="Assigned exams"
            >
                <p className={styles.resultCount} aria-live="polite">
                    {filtered.length} {filtered.length === 1 ? 'exam' : 'exams'}
                </p>

                {filtered.length > 0 ? (
                    <div className={styles.examList}>
                        {filtered.map(exam => (
                            <ExamRow key={exam.id} exam={exam} />
                        ))}
                    </div>
                ) : (
                    <EmptyState
                        title="No exams found"
                        description={
                            assigned.length === 0
                                ? 'Your assigned exams will appear here.'
                                : 'No exams match your current filters.'
                        }
                        action={
                            assigned.length > 0 && (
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