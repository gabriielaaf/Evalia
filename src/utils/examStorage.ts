import { exams } from '../data/exams';
import type { Exam } from '../types/exam';

const STORAGE_KEY = 'evalia-exams-v1';

export function loadExams(): Exam[] {
    try {
        const storedExams = localStorage.getItem(STORAGE_KEY);

        if (storedExams) {
            const parsed: unknown = JSON.parse(storedExams);

            if (Array.isArray(parsed)) {
                return parsed as Exam[];
            }
        }
    } catch {
        return structuredClone(exams);
    }

    return structuredClone(exams);
}

export function saveExams(updatedExams: Exam[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedExams));
}