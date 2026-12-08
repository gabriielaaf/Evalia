import { Link, Navigate, useParams } from 'react-router-dom';

import { useAuth } from '../../hooks/useAuth';
import { useExams } from '../../hooks/useExams';

import {
    getStudentExams,
    getStudentQuestions,
} from '../../utils/studentExams';

import EmptyState from '../../components/common/EmptyState/EmptyState';

import styles from './Student.module.css';

function QuestionDetails() {
    const { examId, questionId } = useParams();

    const { user } = useAuth();
    const { exams } = useExams();

    if (!user) return null;

    const exam = getStudentExams(exams, user.id).find(
        item => item.id === Number(examId)
    );

    const question = exam
        ? getStudentQuestions(exam, user.id).find(
            item => item.question.id === Number(questionId)
        )
        : undefined;

    if (!exam || !question) {
        return (
            <EmptyState
                headingLevel={1}
                title="Question unavailable"
                description="This question could not be found or is not available to your account."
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

    return (
        <Navigate
            to={
                `/student/exams/${exam.id}` +
                `?tab=answers&question=${question.question.id}`
            }
            replace
        />
    );
}

export default QuestionDetails;