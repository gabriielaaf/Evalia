import { Link, Navigate, useParams } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';
import { getExamWorkspacePath } from '../../utils/examWorkspace';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import styles from './ExamWorkspace.module.css';

function QuestionDetails() {
    const { examId, questionId } = useParams();

    const { user } = useAuth();
    const { exams } = useExams();

    const exam = exams.find(
        item =>
            item.id === Number(examId) &&
            item.teacherId === user?.id
    );

    const question = exam?.questions.find(
        item => item.id === Number(questionId)
    );

    if (!exam || !question) {
        return (
            <EmptyState
                headingLevel={1}
                title="Question unavailable"
                description="This question could not be found or is not available to your account."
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

    return (
        <Navigate
            to={getExamWorkspacePath(
                exam.id,
                'marking',
                question.id
            )}
            replace
        />
    );
}

export default QuestionDetails;