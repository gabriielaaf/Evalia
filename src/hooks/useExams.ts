import { useContext, useMemo, useSyncExternalStore } from 'react';
import { ExamContext } from '../context/ExamContext';
import { applyResolvedReviews, getReviewSnapshot, subscribeToReviews } from '../utils/reviews';

export function useExams() {
    const context = useContext(ExamContext);

    const snapshot = useSyncExternalStore(
        subscribeToReviews,
        getReviewSnapshot,
        () => null
    );

    const baseExams = context?.exams;

    const exams = useMemo(
        () => baseExams
            ? applyResolvedReviews(baseExams, snapshot)
            : [],
        [baseExams, snapshot]
    );

    if (!context) {
        throw new Error('useExams must be used within ExamProvider');
    }

    return {
        ...context,
        exams,
    };
}