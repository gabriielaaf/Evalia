import { useState } from 'react';
import type { ReactNode } from 'react';

import type { Exam, Correction } from '../types/exam';

import { ExamContext } from './ExamContext';
import { useAuth } from '../hooks/useAuth';

import {
    loadExams,
    saveExams,
} from '../utils/examStorage';

import {
    getPublicationBlockReason,
} from '../utils/examPublication';

import {
    buildCorrectionJustification,
} from '../utils/correctionJustification';

interface ExamProviderProps {
    children: ReactNode;
}

function ExamProvider({ children }: ExamProviderProps) {
    const { user } = useAuth();

    const [exams, setExams] = useState<Exam[]>(loadExams);

    function persistExams(updatedExams: Exam[]): boolean {
        try {
            saveExams(updatedExams);
            setExams(updatedExams);

            return true;
        } catch {
            return false;
        }
    }

    function submitCorrection(
        examId: number,
        questionId: number,
        studentId: number,
        selectedCriterionIds: number[],
        feedback: string,
        deductions: number
    ): boolean {
        const exam = exams.find(item => item.id === examId);

        const question = exam?.questions.find(
            item => item.id === questionId
        );

        const answer = question?.answers.find(
            item => item.studentId === studentId
        );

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

        const validCriterionIds = [
            ...new Set(selectedCriterionIds),
        ];

        if (
            validCriterionIds.some(id =>
                !question.criteria.some(item => item.id === id)
            )
        ) {
            return false;
        }

        const awardedPoints = question.criteria
            .filter(criterion =>
                validCriterionIds.includes(criterion.id)
            )
            .reduce(
                (total, criterion) => total + criterion.points,
                0
            );

        if (
            !Number.isInteger(deductions) ||
            deductions < 0 ||
            deductions > awardedPoints
        ) {
            return false;
        }

        const score = awardedPoints - deductions;

        if (score < 0 || score > question.maxScore) {
            return false;
        }

        // Additional deductions require a manual explanation.

        if (deductions > 0 && !feedback.trim()) {
            return false;
        }

        // Include all criteria that were not awarded.

        const finalFeedback = buildCorrectionJustification(
            question,
            validCriterionIds,
            feedback
        );

        // Every score below the maximum requires a justification.

        if (
            score < question.maxScore &&
            !finalFeedback.trim()
        ) {
            return false;
        }

        const correction: Correction = {
            score,
            deductions,
            feedback: finalFeedback,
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
                                        : {
                                            ...answer,
                                            correction,
                                        }
                                ),
                            }
                    ),
                }
        );

        return persistExams(updatedExams);
    }

    function publishResults(examId: number): boolean {
        const exam = exams.find(
            item => item.id === examId
        );

        if (
            !exam ||
            user?.role !== 'teacher' ||
            exam.teacherId !== user.id
        ) {
            return false;
        }

        if (getPublicationBlockReason(exam) !== null) {
            return false;
        }

        const updatedExams = exams.map(item =>
            item.id === examId
                ? {
                    ...item,
                    resultsPublished: true,
                }
                : item
        );

        return persistExams(updatedExams);
    }

    return (
        <ExamContext.Provider
            value={{
                exams,
                submitCorrection,
                publishResults,
            }}
        >
            {children}
        </ExamContext.Provider>
    );
}

export default ExamProvider;