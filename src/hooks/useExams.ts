import { useContext } from 'react';
import { ExamContext } from '../context/ExamContext';

export function useExams() {
    const context = useContext(ExamContext);

    if (!context) {
        throw new Error('useExams must be used within ExamProvider');
    }

    return context;
}