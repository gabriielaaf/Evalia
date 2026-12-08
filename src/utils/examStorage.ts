import { exams } from '../data/exams';
import type { Exam } from '../types/exam';

const STORAGE_KEY = 'evalia-exams-v1';

function mergeExams(
    defaultExams: Exam[],
    storedExams: Exam[]
): Exam[] {
    const merged = new Map<number, Exam>();

    // Preserve all existing exam data.
    for (const exam of storedExams) {
        merged.set(exam.id, exam);
    }

    // Add missing exams and ensure correct teacher assignments.
    for (const defaultExam of defaultExams) {
        const existingExam = merged.get(defaultExam.id);

        if (!existingExam) {
            merged.set(
                defaultExam.id,
                structuredClone(defaultExam)
            );

            continue;
        }

        // Do not overwrite an unrelated exam with the same ID.
        if (
            existingExam.code !== defaultExam.code ||
            existingExam.year !== defaultExam.year ||
            existingExam.phase !== defaultExam.phase
        ) {
            console.warn(
                `Exam ID conflict: ${defaultExam.id}`
            );

            continue;
        }

        merged.set(defaultExam.id, {
            ...existingExam,

            teacherId: defaultExam.teacherId,
        });
    }

    return Array.from(merged.values()).sort(
        (a, b) => a.id - b.id
    );
}

export function loadExams(): Exam[] {
    const defaultExams = structuredClone(exams);

    try {
        const stored = localStorage.getItem(STORAGE_KEY);

        if (!stored) {
            return defaultExams;
        }

        const parsed: unknown = JSON.parse(stored);

        if (!Array.isArray(parsed)) {
            return defaultExams;
        }

        return mergeExams(
            defaultExams,
            parsed as Exam[]
        );
    } catch (error) {
        console.error(
            'Unable to load stored exams.',
            error
        );

        return defaultExams;
    }
}

export function saveExams(updatedExams: Exam[]): void {
    localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(updatedExams)
    );
}