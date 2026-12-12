import { Link, useParams, useSearchParams } from 'react-router-dom';
import { ArrowRight, Check, X } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';

import {
    getStudentExams,
    getStudentQuestions,
    getStudentScore,
    getStudentMaxScore,
    formatExamDate,
} from '../../utils/studentExams';

import type {
    Exam,
    Question,
    StudentAnswer,
} from '../../types/exam';

import Breadcrumbs from '../../layout/Breadcrumbs';
import BackButton from '../../components/common/BackButton/BackButton';
import Badge from '../../components/common/Badge/Badge';
import Alert from '../../components/common/Alert/Alert';
import EmptyState from '../../components/common/EmptyState/EmptyState';

import ExamReview from './ExamReview';
import styles from './Student.module.css';

type WorkspaceTab = 'overview' | 'answers' | 'review';

function getWorkspacePath(
    examId: number,
    tab: WorkspaceTab,
    questionId?: number
): string {
    const params = new URLSearchParams({ tab });

    if (questionId !== undefined) {
        params.set('question', String(questionId));
    }

    return `/student/exams/${examId}?${params.toString()}`;
}

interface OverviewProps {
    exam: Exam;
    studentId: number;
}

function Overview({ exam, studentId }: OverviewProps) {
    const questions = getStudentQuestions(exam, studentId);

    return (
        <div className={styles.overview}>
            <section className={styles.panel}>
                <h2>Exam information</h2>

                <dl className={styles.information}>
                    <div>
                        <dt>Exam code</dt>
                        <dd>{exam.code}</dd>
                    </div>

                    <div>
                        <dt>Academic year</dt>
                        <dd>{exam.year}</dd>
                    </div>

                    <div>
                        <dt>Phase</dt>
                        <dd>{exam.phase}</dd>
                    </div>

                    <div>
                        <dt>Exam date</dt>
                        <dd>{formatExamDate(exam.date)}</dd>
                    </div>

                    <div>
                        <dt>Questions</dt>
                        <dd>{questions.length}</dd>
                    </div>

                    <div>
                        <dt>Maximum score</dt>

                        <dd>
                            {getStudentMaxScore(exam, studentId)} pts
                        </dd>
                    </div>
                </dl>
            </section>

            <section className={styles.panel}>
                <div className={styles.sectionHeading}>
                    <h2>
                        {exam.resultsPublished
                            ? 'Score breakdown'
                            : 'Submitted answers'}
                    </h2>
                </div>

                <div className={styles.breakdown}>
                    {questions.map(({ question, answer }) => {
                        const number =
                            exam.questions.indexOf(question) + 1;

                        const score = exam.resultsPublished
                            ? answer.correction?.score
                            : undefined;

                        return (
                            <Link
                                key={question.id}
                                to={getWorkspacePath(
                                    exam.id,
                                    'answers',
                                    question.id
                                )}
                                className={styles.breakdownRow}
                            >
                                <span className={styles.questionNumber}>
                                    {String(number).padStart(2, '0')}
                                </span>

                                <span className={styles.breakdownIdentity}>
                                    <strong>{question.title}</strong>

                                    <small>Question {number}</small>
                                </span>

                                <strong className={styles.questionScore}>
                                    {score ?? '—'} / {question.maxScore}
                                </strong>

                                <ArrowRight
                                    size={17}
                                    aria-hidden="true"
                                />
                            </Link>
                        );
                    })}

                    {questions.length === 0 && (
                        <p className={styles.muted}>
                            No submitted answers available.
                        </p>
                    )}
                </div>
            </section>

            {exam.resultsPublished && (
                <section className={styles.reviewCallout}>
                    <div>
                        <h2>Exam review</h2>

                        <p>
                            Request a reassessment or consult the
                            status of your existing review request.
                        </p>
                    </div>

                    <Link
                        to={getWorkspacePath(exam.id, 'review')}
                        className={styles.primaryAction}
                    >
                        Exam review

                        <ArrowRight
                            size={17}
                            aria-hidden="true"
                        />
                    </Link>
                </section>
            )}
        </div>
    );
}

interface AnswerDetailsProps {
    exam: Exam;
    question: Question;
    answer: StudentAnswer;
}

function AnswerDetails({
    exam,
    question,
    answer,
}: AnswerDetailsProps) {
    const correction = exam.resultsPublished
        ? answer.correction
        : null;

    const questionNumber =
        exam.questions.indexOf(question) + 1;

    const awardedPoints = correction
        ? question.criteria
            .filter(criterion =>
                correction.selectedCriterionIds.includes(
                    criterion.id
                )
            )
            .reduce(
                (total, criterion) => total + criterion.points,
                0
            )
        : 0;

    const deductions = correction?.deductions ?? 0;

    return (
        <>
            <article className={styles.document}>
                <header className={styles.documentHeader}>
                    <div>
                        <p className={styles.muted}>
                            Question {questionNumber}
                        </p>

                        <h2>{question.title}</h2>
                    </div>

                    <span className={styles.caption}>
                        {question.maxScore} pts
                    </span>
                </header>

                <section className={styles.documentSection}>
                    <h3>Question statement</h3>

                    <p className={styles.statement}>
                        {question.statement}
                    </p>
                </section>

                <section className={styles.documentSection}>
                    <h3>Your submitted answer</h3>

                    <div className={styles.answerContent}>
                        {answer.answer || 'No answer submitted.'}
                    </div>
                </section>
            </article>

            <aside className={styles.markingPanel}>
                <h2>Correction</h2>

                {correction ? (
                    <>
                        <section className={styles.resultSection}>
                            <span className={styles.muted}>
                                Final score
                            </span>

                            <div className={styles.finalScore}>
                                <strong>{correction.score}</strong>

                                <span>/ {question.maxScore} pts</span>
                            </div>
                        </section>

                        <section className={styles.criteriaSection}>
                            <h3>Marking criteria</h3>

                            <div className={styles.criteria}>
                                {question.criteria.map(criterion => {
                                    const satisfied =
                                        correction.selectedCriterionIds
                                            .includes(criterion.id);

                                    return (
                                        <div
                                            key={criterion.id}
                                            className={styles.criterion}
                                        >
                                            <span
                                                className={
                                                    satisfied
                                                        ? styles.satisfied
                                                        : styles.notSatisfied
                                                }
                                            >
                                                {satisfied ? (
                                                    <Check
                                                        size={17}
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <X
                                                        size={17}
                                                        aria-hidden="true"
                                                    />
                                                )}
                                            </span>

                                            <div className={styles.criterionText}>
                                                <p>
                                                    {criterion.description}
                                                </p>

                                                <small>
                                                    {satisfied
                                                        ? 'Criterion met'
                                                        : 'Criterion not met'}
                                                </small>
                                            </div>

                                            <strong>
                                                {satisfied
                                                    ? criterion.points
                                                    : 0}
                                                /{criterion.points}
                                            </strong>
                                        </div>
                                    );
                                })}
                            </div>
                        </section>

                        <section className={styles.gradingSection}>
                            <h3>Grading summary</h3>

                            <div className={styles.gradingRow}>
                                <span>Points awarded</span>
                                <strong>{awardedPoints} pts</strong>
                            </div>

                            <div className={styles.gradingRow}>
                                <span>Point deductions</span>

                                <strong
                                    className={
                                        deductions > 0
                                            ? styles.deduction
                                            : undefined
                                    }
                                >
                                    {deductions > 0
                                        ? `−${deductions}`
                                        : '0'} pts
                                </strong>
                            </div>

                            <div className={styles.gradingTotal}>
                                <span>Final score</span>

                                <strong>
                                    {correction.score} /{' '}
                                    {question.maxScore} pts
                                </strong>
                            </div>
                        </section>

                        <section className={styles.feedbackSection}>
                            <h3>Grading justification</h3>

                            <p>
                                {correction.feedback ||
                                    'No additional feedback was provided.'}
                            </p>
                        </section>
                    </>
                ) : (
                    <Alert variant="info">
                        {exam.resultsPublished
                            ? 'The grade for this question is unavailable.'
                            : 'Your score and feedback will be available after the results are published.'}
                    </Alert>
                )}
            </aside>
        </>
    );
}

function ExamDetails() {
    const { examId } = useParams();
    const [params] = useSearchParams();

    const { user } = useAuth();
    const { exams } = useExams();

    if (!user) return null;

    const exam = getStudentExams(exams, user.id).find(
        item => item.id === Number(examId)
    );

    if (!exam) {
        return (
            <EmptyState
                headingLevel={1}
                title="Exam unavailable"
                description="This exam could not be found or is not available to your account."
                action={
                    <Link
                        to="/student/exams"
                        className={styles.action}
                    >
                        Back to my exams
                    </Link>
                }
            />
        );
    }

    const questions = getStudentQuestions(exam, user.id);

    const score = getStudentScore(exam, user.id);
    const maxScore = getStudentMaxScore(exam, user.id);

    const requestedTab = params.get('tab');

    const activeTab: WorkspaceTab =
        requestedTab === 'answers' || requestedTab === 'review'
            ? requestedTab
            : 'overview';

    const selected = questions.find(
        item =>
            item.question.id === Number(params.get('question'))
    ) ?? questions[0];

    const tabs: {
        value: WorkspaceTab;
        label: string;
    }[] = [
        { value: 'overview', label: 'Overview' },
        { value: 'answers', label: 'Answers' },
        { value: 'review', label: 'Review' },
    ];

    return (
        <div className={styles.page}>
            <BackButton to="/student/exams" label="Back to my exams" />

            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: '/student/exams',
                    },
                    {
                        label: `${exam.subject} · ${exam.year} · ${exam.phase}`,
                    },
                ]}
            />

            <header className={styles.detailHeading}>
                <div className={styles.heading}>
                    <p className={styles.metadata}>
                        {exam.code} · {exam.year} · {exam.phase}
                    </p>

                    <h1>{exam.subject}</h1>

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
                </div>

                <div className={styles.examFinalScore}>
                    <span className={styles.muted}>
                        Final score
                    </span>

                    <div className={styles.finalScore}>
                        <strong>{score ?? '—'}</strong>

                        {score !== null && (
                            <span>/ {maxScore} pts</span>
                        )}
                    </div>
                </div>
            </header>

            <nav
                className={styles.tabs}
                aria-label="Exam workspace"
            >
                {tabs.map(tab => (
                    <Link
                        key={tab.value}
                        to={getWorkspacePath(
                            exam.id,
                            tab.value,
                            selected?.question.id
                        )}
                        className={
                            activeTab === tab.value
                                ? styles.active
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

            {!exam.resultsPublished && activeTab !== 'review' && (
                <Alert
                    variant="info"
                    title="Results not yet available"
                >
                    You can consult your submitted answers.
                    Grades and feedback will become available
                    once the results are published.
                </Alert>
            )}

            {activeTab === 'overview' && (
                <Overview exam={exam} studentId={user.id} />
            )}

            {activeTab === 'answers' && (
                selected ? (
                    <div className={styles.workspace}>
                        <aside className={styles.sidebar}>
                            <div className={styles.sidebarHeading}>
                                <h2>Questions</h2>

                                <p>
                                    {questions.length}{' '}
                                    {questions.length === 1
                                        ? 'question'
                                        : 'questions'}
                                </p>
                            </div>

                            <nav
                                className={styles.questionList}
                                aria-label="Exam questions"
                            >
                                {questions.map(({ question, answer }) => {
                                    const number =
                                        exam.questions.indexOf(question) + 1;

                                    const active =
                                        selected.question.id === question.id;

                                    const questionScore =
                                        exam.resultsPublished
                                            ? answer.correction?.score
                                            : undefined;

                                    return (
                                        <Link
                                            key={question.id}
                                            to={getWorkspacePath(
                                                exam.id,
                                                'answers',
                                                question.id
                                            )}
                                            className={
                                                `${styles.questionLink} ` +
                                                `${active ? styles.activeQuestion : ''}`
                                            }
                                            aria-current={
                                                active ? 'page' : undefined
                                            }
                                        >
                                            <span className={styles.questionNumber}>
                                                {String(number).padStart(2, '0')}
                                            </span>

                                            <span className={styles.questionIdentity}>
                                                <strong>
                                                    {question.title}
                                                </strong>

                                                <small>
                                                    {questionScore ?? '—'}{' '}
                                                    / {question.maxScore} pts
                                                </small>
                                            </span>
                                        </Link>
                                    );
                                })}
                            </nav>
                        </aside>

                        <AnswerDetails
                            exam={exam}
                            question={selected.question}
                            answer={selected.answer}
                        />
                    </div>
                ) : (
                    <EmptyState
                        title="No answers available"
                        description="Your submitted answers are not available for this exam."
                    />
                )
            )}

            {activeTab === 'review' && (
                exam.resultsPublished ? (
                    <ExamReview
                        key={`${exam.id}-${user.id}`}
                        exam={exam}
                        user={user}
                    />
                ) : (
                    <Alert
                        variant="info"
                        title="Exam review unavailable"
                    >
                        You will be able to request a review
                        after your exam results have been published.
                    </Alert>
                )
            )}
        </div>
    );
}

export default ExamDetails;