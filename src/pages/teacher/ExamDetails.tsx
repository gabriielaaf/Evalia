import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, ChevronRight, Search } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getExamProgress, getStudentCount, getExamMaxScore, getCorrectedAnswers, getTotalAnswers } from '../../utils/exams';
import { getCorrectionStatus, getCorrectionStatusLabel, loadCorrectionDraft } from '../../utils/correctionDrafts';
import { getNextMarkingTarget, getCorrectionPath, getExamWorkspacePath } from '../../utils/examWorkspace';
import type { CorrectionStatus } from '../../utils/correctionDrafts';
import type { Exam, Question } from '../../types/exam';
import Breadcrumbs from '../../layout/Breadcrumbs';
import BackButton from '../../components/common/BackButton/BackButton';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import ProgressBar from '../../components/common/ProgressBar/ProgressBar';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import ExamPublication from './ExamPublication';
import styles from './ExamWorkspace.module.css';

type WorkspaceTab = 'overview' | 'marking' | 'publication';

const tabs: { value: WorkspaceTab; label: string }[] = [
    { value: 'overview', label: 'Overview' },
    { value: 'marking', label: 'Marking' },
    { value: 'publication', label: 'Publication' },
];

const statusVariants = {
    pending: 'neutral',
    draft: 'warning',
    corrected: 'success',
    'pending-changes': 'warning',
} as const;

const actionLabels = {
    pending: 'Correct',
    draft: 'Resume',
    corrected: 'View correction',
    'pending-changes': 'Resume editing',
};

function Overview({ exam }: { exam: Exam }) {
    return (
        <section className={styles.overview}>
            <h2>Exam information</h2>

            <dl className={styles.information}>
                <div>
                    <dt>Exam code</dt>
                    <dd>{exam.code}</dd>
                </div>

                <div>
                    <dt>Year</dt>
                    <dd>{exam.year}</dd>
                </div>

                <div>
                    <dt>Phase</dt>
                    <dd>{exam.phase}</dd>
                </div>

                <div>
                    <dt>Candidates</dt>
                    <dd>{getStudentCount(exam)}</dd>
                </div>

                <div>
                    <dt>Questions</dt>
                    <dd>{exam.questions.length}</dd>
                </div>

                <div>
                    <dt>Maximum score</dt>
                    <dd>{getExamMaxScore(exam)} pts</dd>
                </div>

                <div>
                    <dt>Marking deadline</dt>
                    <dd>
                        {new Date(`${exam.deadline}T00:00:00`)
                            .toLocaleDateString('en-GB')}
                    </dd>
                </div>

                <div>
                    <dt>Results</dt>
                    <dd>
                        <Badge variant={exam.resultsPublished ? 'success' : 'neutral'}>
                            {exam.resultsPublished ? 'Published' : 'Not published'}
                        </Badge>
                    </dd>
                </div>
            </dl>
        </section>
    );
}

interface CandidateListProps {
    exam: Exam;
    question: Question;
}

function CandidateList({ exam, question }: CandidateListProps) {
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState<CorrectionStatus | 'all'>('all');

    const questionNumber = exam.questions.indexOf(question) + 1;

    const candidates = question.answers.map(answer => ({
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

    const corrected = candidates.filter(
        item => item.answer.correction !== null
    ).length;

    const filtered = candidates.filter(({ answer, status }) =>
        answer.candidateCode
            .toLowerCase()
            .includes(search.trim().toLowerCase()) &&
        (filter === 'all' || filter === status)
    );

    const next = candidates.find(
        item => item.status === 'draft' || item.status === 'pending-changes'
    ) ?? candidates.find(item => item.status === 'pending');

    return (
        <section className={styles.candidates}>
            <header className={styles.questionHeader}>
                <div>
                    <span className={styles.muted}>
                        Question {questionNumber} · {question.maxScore} pts
                    </span>

                    <h2>{question.title}</h2>

                    <p className={styles.muted}>
                        {corrected} of {candidates.length} answers corrected
                    </p>
                </div>

                {!exam.resultsPublished && next && (
                    <Link
                        className={styles.primaryAction}
                        to={getCorrectionPath(
                            exam.id,
                            question.id,
                            next.answer.studentId
                        )}
                    >
                        Continue marking
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                )}
            </header>

            <details className={styles.statement}>
                <summary>Question statement</summary>
                <p>{question.statement}</p>
            </details>

            <div className={styles.sectionHeading}>
                <h3>Candidate answers</h3>

                <span className={styles.muted} aria-live="polite">
                    {filtered.length} {filtered.length === 1 ? 'answer' : 'answers'}
                </span>
            </div>

            <div className={styles.toolbar}>
                <div className={styles.search}>
                    <Search size={17} aria-hidden="true" />

                    <input
                        type="search"
                        aria-label="Search candidate code"
                        placeholder="Search candidate..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>

                <select
                    className={styles.filter}
                    aria-label="Filter candidate answers"
                    value={filter}
                    onChange={event =>
                        setFilter(event.target.value as CorrectionStatus | 'all')
                    }
                >
                    <option value="all">All answers</option>
                    <option value="pending">Not corrected</option>
                    <option value="draft">Draft</option>
                    <option value="corrected">Corrected</option>
                    <option value="pending-changes">Pending changes</option>
                </select>
            </div>

            {filtered.length > 0 ? (
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th scope="col">Candidate</th>
                                <th scope="col">Status</th>
                                <th scope="col">Submitted score</th>
                                <th scope="col">Last activity</th>
                                <th scope="col">Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filtered.map(({ answer, status, draft }) => {
                                const activity =
                                    draft?.savedAt ??
                                    answer.correction?.correctedAt;

                                const action = exam.resultsPublished
                                    ? 'View correction'
                                    : actionLabels[status];

                                return (
                                    <tr key={answer.studentId}>
                                        <td>
                                            <strong>{answer.candidateCode}</strong>
                                        </td>

                                        <td>
                                            <Badge variant={statusVariants[status]}>
                                                {getCorrectionStatusLabel(status)}
                                            </Badge>
                                        </td>

                                        <td>
                                            {answer.correction
                                                ? answer.correction.score
                                                : '—'} / {question.maxScore}
                                        </td>

                                        <td>
                                            {activity ? (
                                                <div className={styles.activity}>
                                                    <span>
                                                        {new Date(activity).toLocaleDateString('en-GB')}
                                                    </span>

                                                    <small>
                                                        {draft ? 'Draft saved' : 'Submitted'} at {' '}
                                                        {new Date(activity).toLocaleTimeString('en-GB', {
                                                            hour: '2-digit',
                                                            minute: '2-digit',
                                                        })}
                                                    </small>
                                                </div>
                                            ) : '—'}
                                        </td>

                                        <td>
                                            <Link
                                                className={styles.action}
                                                to={getCorrectionPath(
                                                    exam.id,
                                                    question.id,
                                                    answer.studentId
                                                )}
                                                aria-label={`${action}: candidate ${answer.candidateCode}`}
                                            >
                                                {action}
                                                <ArrowRight size={16} aria-hidden="true" />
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
                        candidates.length === 0
                            ? 'There are no answers for this question.'
                            : 'No candidates match your current filters.'
                    }
                    action={
                        candidates.length > 0 && (
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setSearch('');
                                    setFilter('all');
                                }}
                            >
                                Clear filters
                            </Button>
                        )
                    }
                />
            )}
        </section>
    );
}

function ExamDetails() {
    const { examId } = useParams();
    const [params] = useSearchParams();

    const { user } = useAuth();
    const { exams } = useExams();

    const exam = exams.find(
        item =>
            item.id === Number(examId) &&
            item.teacherId === user?.id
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

    const requestedTab = params.get('tab');

    const activeTab: WorkspaceTab =
        requestedTab === 'overview' || requestedTab === 'publication'
            ? requestedTab
            : 'marking';

    const target = getNextMarkingTarget(exam);

    const selectedQuestion =
        exam.questions.find(
            question => question.id === Number(params.get('question'))
        ) ??
        target?.question ??
        exam.questions[0];

    const progress = getExamProgress(exam);

    return (
        <div className={styles.page}>
            <BackButton to="/teacher/exams" label="Back to my exams" />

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

            <header className={styles.header}>
                <div className={styles.identity}>
                    <p className={styles.muted}>
                        {exam.code} · {exam.year} · {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>

                    <Badge variant={exam.resultsPublished ? 'success' : 'neutral'}>
                        {exam.resultsPublished ? 'Results published' : 'Not published'}
                    </Badge>
                </div>

                <div className={styles.examProgress}>
                    <ProgressBar
                        label="Overall marking progress"
                        value={progress}
                        variant={progress === 100 ? 'success' : 'primary'}
                    />

                    <p className={styles.muted}>
                        {getCorrectedAnswers(exam)} of {getTotalAnswers(exam)} answers corrected
                    </p>
                </div>
            </header>

            <nav
                className={styles.tabs}
                aria-label="Exam workspace"
            >
                {tabs.map(tab => (
                    <Link
                        key={tab.value}
                        to={getExamWorkspacePath(
                            exam.id,
                            tab.value,
                            selectedQuestion?.id
                        )}
                        className={
                            activeTab === tab.value
                                ? styles.activeTab
                                : undefined
                        }
                        aria-current={
                            activeTab === tab.value
                                ? 'page'
                                : undefined
                        }
                    >
                        {tab.label}
                    </Link>
                ))}
            </nav>

            {activeTab === 'overview' && (
                <Overview exam={exam} />
            )}

            {activeTab === 'marking' && (
                selectedQuestion ? (
                    <div className={styles.workspace}>
                        <aside className={styles.sidebar}>
                            <h2>Questions</h2>

                            <nav
                                className={styles.questionList}
                                aria-label="Exam questions"
                            >
                                {exam.questions.map((question, index) => {
                                    const corrected = question.answers.filter(
                                        answer => answer.correction !== null
                                    ).length;

                                    const draftCount = question.answers.filter(answer => {
                                        const status = getCorrectionStatus(
                                            exam,
                                            question,
                                            answer
                                        );

                                        return status === 'draft' ||
                                            status === 'pending-changes';
                                    }).length;

                                    const complete =
                                        question.answers.length > 0 &&
                                        corrected === question.answers.length &&
                                        draftCount === 0;

                                    const selected =
                                        selectedQuestion.id === question.id;

                                    return (
                                        <Link
                                            key={question.id}
                                            to={getExamWorkspacePath(
                                                exam.id,
                                                'marking',
                                                question.id
                                            )}
                                            className={`${styles.questionLink} ${selected ? styles.selected : ''}`}
                                            aria-current={selected ? 'page' : undefined}
                                        >
                                            <span className={styles.questionNumber}>
                                                {String(index + 1).padStart(2, '0')}
                                            </span>

                                            <div className={styles.questionIdentity}>
                                                <strong>{question.title}</strong>

                                                <span>
                                                    {corrected}/{question.answers.length} corrected
                                                </span>

                                                {draftCount > 0 && (
                                                    <span className={styles.draft}>
                                                        {draftCount} {draftCount === 1 ? 'draft' : 'drafts'}
                                                    </span>
                                                )}
                                            </div>

                                            {complete ? (
                                                <Check
                                                    size={17}
                                                    className={styles.complete}
                                                    aria-label="Completed"
                                                />
                                            ) : (
                                                <ChevronRight
                                                    size={17}
                                                    aria-hidden="true"
                                                />
                                            )}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </aside>

                        <CandidateList
                            key={`${exam.id}-${selectedQuestion.id}`}
                            exam={exam}
                            question={selectedQuestion}
                        />
                    </div>
                ) : (
                    <EmptyState
                        title="No questions available"
                        description="This exam does not contain any questions yet."
                    />
                )
            )}

            {activeTab === 'publication' && (
                <ExamPublication key={exam.id} exam={exam} />
            )}
        </div>
    );
}

export default ExamDetails;