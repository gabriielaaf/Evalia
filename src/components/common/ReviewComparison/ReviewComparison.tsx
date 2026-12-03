import type { ReviewDecision } from '../../../types/review';
import type { Question } from '../../../types/exam';
import styles from './ReviewComparison.module.css';

interface ReviewComparisonProps {
    question: Question;
    decision: ReviewDecision;
    questionNumber: number;
}

function ReviewComparison({
    question,
    decision,
    questionNumber,
}: ReviewComparisonProps) {
    const { original, revised } = decision;

    const difference = revised.score - original.score;
    const originalDeductions = original.deductions ?? 0;
    const revisedDeductions = revised.deductions ?? 0;

    return (
        <section className={styles.comparison}>
            <div className={styles.heading}>
                <h3>
                    Question {questionNumber} — {question.title}
                </h3>

                <strong
                    className={
                        difference > 0
                            ? styles.positive
                            : difference < 0
                                ? styles.negative
                                : styles.neutral
                    }
                >
                    {difference === 0
                        ? 'Score unchanged'
                        : `${difference > 0 ? '+' : '−'}${Math.abs(difference)} pts`}
                </strong>
            </div>

            <div className={styles.tableContainer}>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th scope="col">Marking</th>
                            <th scope="col">Original</th>
                            <th scope="col">Revised</th>
                        </tr>
                    </thead>

                    <tbody>
                        {question.criteria.map(criterion => (
                            <tr key={criterion.id}>
                                <th scope="row">
                                    {criterion.description}
                                </th>

                                <td>
                                    {original.selectedCriterionIds.includes(criterion.id)
                                        ? criterion.points
                                        : 0} / {criterion.points}
                                </td>

                                <td>
                                    {revised.selectedCriterionIds.includes(criterion.id)
                                        ? criterion.points
                                        : 0} / {criterion.points}
                                </td>
                            </tr>
                        ))}

                        <tr>
                            <th scope="row">Points awarded</th>

                            <td>
                                {original.score + originalDeductions} pts
                            </td>

                            <td>
                                {revised.score + revisedDeductions} pts
                            </td>
                        </tr>

                        <tr>
                            <th scope="row">Deductions</th>

                            <td>
                                {originalDeductions
                                    ? `−${originalDeductions}`
                                    : '0'} pts
                            </td>

                            <td>
                                {revisedDeductions
                                    ? `−${revisedDeductions}`
                                    : '0'} pts
                            </td>
                        </tr>

                        <tr className={styles.total}>
                            <th scope="row">Final score</th>

                            <td>
                                {original.score} / {question.maxScore}
                            </td>

                            <td>
                                {revised.score} / {question.maxScore}
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <div className={styles.comments}>
                <div>
                    <h4>Original grading justification</h4>

                    <p>
                        {original.feedback ||
                            'No additional feedback was provided.'}
                    </p>
                </div>

                <div>
                    <h4>Review justification</h4>
                    <p>{decision.justification}</p>
                </div>
            </div>
        </section>
    );
}

export default ReviewComparison;