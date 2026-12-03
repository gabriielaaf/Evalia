import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getTeacherReviewRequests, getReviewStatusLabel, startReview } from '../../utils/reviews';
import type { ReviewRequest } from '../../types/review';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './ReviewDetails.module.css';

const statusVariants = {
    pending: 'warning',
    'in-review': 'info',
    resolved: 'success',
} as const;

function ReviewDetails() {
    const { reviewId } = useParams();
    const { user } = useAuth();
    const { exams } = useExams();

    const [error, setError] = useState('');
    const [, setVersion] = useState(0);

    if (!user) return null;

    let review: ReviewRequest | undefined;

    try {
        review = getTeacherReviewRequests(exams, user).find(
            item => item.id === reviewId
        );
    } catch {
        return (
            <Alert variant="error">
                Unable to load this review request.
            </Alert>
        );
    }

    const exam = exams.find(item => item.id === review?.examId);

    if (!review || !exam) {
        return (
            <div className={styles.empty}>
                <h1>Review request not found</h1>

                <Link to="/teacher/reviews" className={styles.link}>
                    Back to review requests
                </Link>
            </div>
        );
    }

    const candidateCode = exam.questions
        .flatMap(question => question.answers)
        .find(answer => answer.studentId === review.studentId)
        ?.candidateCode ?? 'Unknown';

    const reviewedQuestions = exam.questions.filter(
        question => review.questionIds.includes(question.id)
    );

    function handleStartReview() {
        if (!user || !review) return;

        try {
            startReview(review.id, exams, user);
            setVersion(previous => previous + 1);
            setError('');
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : 'Unable to start the review.'
            );
        }
    }

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    {
                        label: 'Review requests',
                        to: '/teacher/reviews',
                    },
                    {
                        label: `Candidate ${candidateCode}`,
                    },
                ]}
            />

            <header className={styles.heading}>
                <div>
                    <p className={styles.metadata}>
                        {exam.subject} · {exam.year} · {exam.phase}
                    </p>

                    <h1>Exam review request</h1>
                </div>

                <Badge variant={statusVariants[review.status]}>
                    {getReviewStatusLabel(review.status)}
                </Badge>
            </header>

            <section className={styles.overview}>
                <div>
                    <span>Candidate code</span>
                    <strong>{candidateCode}</strong>
                </div>

                <div>
                    <span>Questions to review</span>
                    <strong>{review.questionIds.length}</strong>
                </div>

                <div>
                    <span>Submitted on</span>

                    <strong>
                        {new Date(review.submittedAt).toLocaleDateString('en-GB', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric',
                        })}
                    </strong>
                </div>
            </section>

            <section className={styles.justification}>
                <h2>Student justification</h2>
                <p>{review.justification}</p>
            </section>

            {error && (
                <Alert variant="error">{error}</Alert>
            )}

            {review.status === 'pending' && (
                <div className={styles.startReview}>
                    <p>
                        This request is awaiting reassessment.
                    </p>

                    <Button onClick={handleStartReview}>
                        Start review
                    </Button>
                </div>
            )}

            {review.status === 'in-review' && (
                <Alert variant="info">
                    This request is currently under review.
                    The student can now see its updated status.
                </Alert>
            )}

            <section className={styles.questions}>
                <h2>Questions requested for review</h2>

                {reviewedQuestions.map(question => {
                    const answer = question.answers.find(
                        item => item.studentId === review.studentId
                    );

                    const correction = answer?.correction;

                    if (!answer || !correction) {
                        return (
                            <Alert key={question.id} variant="warning">
                                The correction for this question is unavailable.
                            </Alert>
                        );
                    }

                    const questionNumber = exam.questions.indexOf(question) + 1;

                    const awardedPoints = question.criteria
                        .filter(criterion =>
                            correction.selectedCriterionIds.includes(criterion.id)
                        )
                        .reduce((total, criterion) => total + criterion.points, 0);

                    return (
                        <article key={question.id} className={styles.question}>
                            <header className={styles.questionHeader}>
                                <div>
                                    <p className={styles.metadata}>
                                        Question {questionNumber}
                                    </p>

                                    <h2>{question.title}</h2>
                                </div>

                                <Badge variant="neutral">
                                    {correction.score} / {question.maxScore} pts
                                </Badge>
                            </header>

                            <div className={styles.workspace}>
                                <div className={styles.document}>
                                    <section className={styles.statement}>
                                        <h3>Question statement</h3>
                                        <p>{question.statement}</p>
                                    </section>

                                    <section className={styles.answer}>
                                        <h3>Student answer</h3>

                                        <div className={styles.answerContent}>
                                            {answer.answer || 'No answer submitted.'}
                                        </div>
                                    </section>
                                </div>

                                <div className={styles.markingPanel}>
                                    <h3>Original marking criteria</h3>

                                    <div className={styles.criteria}>
                                        {question.criteria.map(criterion => {
                                            const satisfied = correction.selectedCriterionIds.includes(
                                                criterion.id
                                            );

                                            return (
                                                <div
                                                    key={criterion.id}
                                                    className={styles.criterion}
                                                >
                                                    {satisfied ? (
                                                        <Check
                                                            size={18}
                                                            className={styles.met}
                                                            aria-label="Criterion met"
                                                        />
                                                    ) : (
                                                        <X
                                                            size={18}
                                                            className={styles.notMet}
                                                            aria-label="Criterion not met"
                                                        />
                                                    )}

                                                    <span>{criterion.description}</span>

                                                    <strong>
                                                        {satisfied ? criterion.points : 0} / {criterion.points}
                                                    </strong>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    <div className={styles.grading}>
                                        <div>
                                            <span>Points awarded</span>
                                            <strong>{awardedPoints} pts</strong>
                                        </div>

                                        <div>
                                            <span>Deductions</span>

                                            <strong className={styles.deduction}>
                                                {(correction.deductions ?? 0) > 0
                                                    ? `−${correction.deductions}`
                                                    : '0'} pts
                                            </strong>
                                        </div>

                                        <div className={styles.total}>
                                            <span>Final score</span>

                                            <strong>
                                                {correction.score} / {question.maxScore} pts
                                            </strong>
                                        </div>
                                    </div>

                                    <section className={styles.feedback}>
                                        <h3>Original grading justification</h3>

                                        <p>
                                            {correction.feedback ||
                                                'No justification was provided.'}
                                        </p>
                                    </section>
                                </div>
                            </div>
                        </article>
                    );
                })}
            </section>

            {review.status === 'resolved' && (
                <section className={styles.justification}>
                    <h2>Review decision</h2>
                    <p>{review.response || 'No additional comments.'}</p>
                </section>
            )}

            <Link to="/teacher/reviews" className={styles.link}>
                Back to review requests
            </Link>
        </div>
    );
}

export default ReviewDetails;