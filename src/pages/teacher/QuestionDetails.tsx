import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getQuestionProgress } from '../../utils/exams';
import { getCorrectionStatus, getCorrectionStatusLabel, loadCorrectionDraft } from '../../utils/correctionDrafts';
import type { CorrectionStatus } from '../../utils/correctionDrafts';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './ExamDetails.module.css';

type AnswerFilter = 'all' | CorrectionStatus;

const statusVariants = {
    pending: 'neutral',
    draft: 'warning',
    corrected: 'success',
    'pending-changes': 'warning',
} as const;

const actionLabels = {
    pending: 'Correct answer',
    draft: 'Resume correction',
    corrected: 'Review correction',
    'pending-changes': 'Resume editing',
};

function QuestionDetails() {
    const { examId, questionId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<AnswerFilter>('all');

    const exam = exams.find(
        exam =>
            exam.id === Number(examId) &&
            exam.teacherId === user?.id
    );

    const question = exam?.questions.find(
        question => question.id === Number(questionId)
    );

    if (!exam || !question) {
        return (
            <EmptyState
                headingLevel={1}
                title="Question not found"
                description="This question is unavailable or has not been assigned to you."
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

    const questionNumber = exam.questions.indexOf(question) + 1;

    const answers = question.answers.map(answer => ({
        answer,
        status: getCorrectionStatus(exam, question, answer),
        draft: exam.resultsPublished
            ? null
            : loadCorrectionDraft(
                exam.id,
                question.id,
                answer.studentId,
                answer.correction?.correctedAt ?? null
            ),
    }));

    const correctedCount = answers.filter(
        ({ answer }) => answer.correction !== null
    ).length;

    const pendingCount = answers.length - correctedCount;

    const draftCount = answers.filter(
        ({ status }) =>
            status === 'draft' ||
            status === 'pending-changes'
    ).length;

    const progress = getQuestionProgress(question);

    const filteredAnswers = answers.filter(({ answer, status }) => {
        const matchesSearch = answer.candidateCode
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesFilter =
            filter === 'all' || status === filter;

        return matchesSearch && matchesFilter;
    });

    function clearFilters() {
        setSearch('');
        setFilter('all');
    }

    function formatDate(date: string): string {
        return new Date(date).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    }

    function formatTime(date: string): string {
        return new Date(date).toLocaleTimeString('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
        });
    }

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
                        to: `/teacher/exams/${exam.id}`,
                    },
                    {
                        label: `Question ${questionNumber}`,
                    },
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

            <section
                className={styles.overview}
                aria-label="Marking overview"
            >
                <div className={styles.details}>
                    <div className={styles.detail}>
                        <span>Total candidates</span>

                        <strong>{answers.length}</strong>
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
                        <span>Unsubmitted drafts</span>

                        <strong>{draftCount}</strong>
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
                        {correctedCount} of {answers.length} answers corrected
                    </p>

                    {draftCount > 0 && (
                        <p>
                            {draftCount} {draftCount === 1 ? 'draft' : 'drafts'} awaiting submission.
                        </p>
                    )}
                </div>
            </section>

            <section
                className={styles.section}
                aria-labelledby="answers-title"
            >
                <div className={styles.sectionHeading}>
                    <h2 id="answers-title">
                        Candidate answers
                    </h2>

                    <span
                        className={styles.count}
                        aria-live="polite"
                    >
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
                            onChange={event =>
                                setSearch(event.target.value)
                            }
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
                        <option value="all">
                            All answers
                        </option>

                        <option value="pending">
                            Not corrected
                        </option>

                        <option value="draft">
                            Draft
                        </option>

                        <option value="corrected">
                            Corrected
                        </option>

                        <option value="pending-changes">
                            Corrected — pending changes
                        </option>
                    </select>
                </div>

                {filteredAnswers.length > 0 ? (
                    <div className={styles.tableContainer}>
                        <table className={styles.table}>
                            <thead>
                                <tr>
                                    <th scope="col">Candidate code</th>
                                    <th scope="col">Status</th>
                                    <th scope="col">Submitted score</th>
                                    <th scope="col">Last activity</th>
                                    <th scope="col">Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredAnswers.map(({ answer, status, draft }) => {
                                    const activityDate =
                                        draft?.savedAt ??
                                        answer.correction?.correctedAt;

                                    const action = exam.resultsPublished
                                        ? 'View correction'
                                        : actionLabels[status];

                                    return (
                                        <tr key={answer.studentId}>
                                            <td>
                                                <strong>
                                                    {answer.candidateCode}
                                                </strong>
                                            </td>

                                            <td>
                                                <Badge variant={statusVariants[status]}>
                                                    {getCorrectionStatusLabel(status)}
                                                </Badge>
                                            </td>

                                            <td className={styles.score}>
                                                {answer.correction
                                                    ? `${answer.correction.score} / ${question.maxScore}`
                                                    : `— / ${question.maxScore}`}
                                            </td>

                                            <td>
                                                {activityDate ? (
                                                    <div className={styles.activity}>
                                                        <span>
                                                            {formatDate(activityDate)}
                                                        </span>

                                                        <span className={styles.caption}>
                                                            {draft
                                                                ? `Draft saved at ${formatTime(activityDate)}`
                                                                : `Submitted at ${formatTime(activityDate)}`}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    '—'
                                                )}
                                            </td>

                                            <td>
                                                <Link
                                                    to={`/teacher/exams/${exam.id}/questions/${question.id}/students/${answer.studentId}`}
                                                    className={styles.action}
                                                    aria-label={`${action} for candidate ${answer.candidateCode}`}
                                                >
                                                    {action}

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
                        title="No answers found"
                        description={
                            answers.length === 0
                                ? 'There are no candidate answers for this question.'
                                : 'No candidates match your current search or filters.'
                        }
                        action={
                            answers.length > 0 && (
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

export default QuestionDetails;