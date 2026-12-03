import { useState } from 'react';
import type { ReactNode } from 'react';
import type { Exam, Correction } from '../types/exam';
import { ExamContext } from './ExamContext';
import { useAuth } from '../hooks/useAuth';
import { loadExams, saveExams } from '../utils/examStorage';

interface ExamProviderProps {
    children: ReactNode;
}

function ExamProvider({ children }: ExamProviderProps) {
    const { user } = useAuth();
    const [exams, setExams] = useState<Exam[]>(loadExams);

    function submitCorrection(
        examId: number,
        questionId: number,
        studentId: number,
        selectedCriterionIds: number[],
        feedback: string,
        deductions: number
    ): boolean {
        const exam = exams.find(item => item.id === examId);
        const question = exam?.questions.find(item => item.id === questionId);
        const answer = question?.answers.find(item => item.studentId === studentId);

        if (
            !exam ||
            !question ||
            !answer ||
            user?.role !== 'teacher' ||
            exam.teacherId !== user.id ||
            exam.resultsPublished
        ) {
            return false;
        }

        const validCriterionIds = [...new Set(selectedCriterionIds)];

        if (validCriterionIds.some(id => !question.criteria.some(item => item.id === id))) {
            return false;
        }

        const awardedPoints = question.criteria
            .filter(criterion => validCriterionIds.includes(criterion.id))
            .reduce((total, criterion) => total + criterion.points, 0);

        if (
            !Number.isInteger(deductions) ||
            deductions < 0 ||
            deductions > awardedPoints
        ) {
            return false;
        }

        if (deductions > 0 && !feedback.trim()) {
            return false;
        }

        const score = awardedPoints - deductions;

        if (score < 0 || score > question.maxScore) {
            return false;
        }

        const correction: Correction = {
            score,
            deductions,
            feedback: feedback.trim(),
            selectedCriterionIds: validCriterionIds,
            correctedAt: new Date().toISOString(),
        };

        const updatedExams = exams.map(exam =>
            exam.id !== examId
                ? exam
                : {
                    ...exam,
                    questions: exam.questions.map(question =>
                        question.id !== questionId
                            ? question
                            : {
                                ...question,
                                answers: question.answers.map(answer =>
                                    answer.studentId !== studentId
                                        ? answer
                                        : { ...answer, correction }
                                ),
                            }
                    ),
                }
        );

        try {
            saveExams(updatedExams);
            setExams(updatedExams);
            return true;
        } catch {
            return false;
        }
    }

    return (
        <ExamContext.Provider value={{ exams, submitCorrection }}>
            {children}
        </ExamContext.Provider>
    );
}

export default ExamProvider;