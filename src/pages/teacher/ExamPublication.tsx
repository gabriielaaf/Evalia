import { useState } from 'react';
import { Send, CircleCheck } from 'lucide-react';
import type { Exam } from '../../types/exam';
import { useExams } from '../../hooks/useExams';
import { useConfirm } from '../../hooks/useConfirm';
import { getPublicationBlockReason } from '../../utils/examPublication';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import Badge from '../../components/common/Badge/Badge';
import styles from './ExamPublication.module.css';

interface ExamPublicationProps {
    exam: Exam;
}

function ExamPublication({ exam }: ExamPublicationProps) {
    const { publishResults } = useExams();
    const { confirm } = useConfirm();

    const [error, setError] = useState('');

    const blockReason = getPublicationBlockReason(exam);

    async function handlePublish() {
        setError('');

        if (blockReason !== null) {
            setError(blockReason);
            return;
        }

        const confirmed = await confirm({
            title: 'Publish exam results?',
            message:
                `You are about to publish the results for ${exam.subject} (${exam.year}, ${exam.phase}).\n\n` +
                'Students will be able to access their grades and feedback.\n\n' +
                'After publication, corrections can only be modified through the exam review process.',
            confirmLabel: 'Publish results',
            cancelLabel: 'Cancel',
        });

        if (!confirmed) return;

        if (!publishResults(exam.id)) {
            setError('Unable to publish results. Please try again.');
        }
    }

    return (
        <section
            className={styles.section}
            aria-labelledby="publication-title"
        >
            <div className={styles.heading}>
                <div>
                    <h2 id="publication-title">
                        Results publication
                    </h2>

                    <p>
                        Manage the availability of exam results to students.
                    </p>
                </div>

                <Badge variant={exam.resultsPublished ? 'success' : 'neutral'}>
                    {exam.resultsPublished
                        ? 'Published'
                        : 'Not published'}
                </Badge>
            </div>

            {exam.resultsPublished ? (
                <div className={styles.published}>
                    <CircleCheck size={24} aria-hidden="true" />

                    <div>
                        <strong>Results have been published</strong>

                        <p>
                            Students can now consult their grades,
                            marking criteria and feedback.
                        </p>
                    </div>
                </div>
            ) : (
                <>
                    <Alert variant={blockReason ? 'warning' : 'info'}>
                        {blockReason ??
                            'All corrections have been completed. The exam is ready for publication.'}
                    </Alert>

                    <div className={styles.actions}>
                        <p>
                            Once published, corrections can only be
                            modified through the exam review process.
                        </p>

                        <Button
                            disabled={blockReason !== null}
                            onClick={handlePublish}
                        >
                            <Send size={18} aria-hidden="true" />
                            Publish results
                        </Button>
                    </div>
                </>
            )}

            {error && (
                <Alert variant="error">{error}</Alert>
            )}
        </section>
    );
}

export default ExamPublication;