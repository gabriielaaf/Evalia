export interface CorrectionDraft {
    selectedCriteria: number[];
    deductions: string;
    feedback: string;
    savedAt: string;
    baseCorrectedAt: string | null;
}

function getDraftKey(
    examId: number,
    questionId: number,
    studentId: number
): string {
    return `evalia-draft-${examId}-${questionId}-${studentId}`;
}

export function loadCorrectionDraft(
    examId: number,
    questionId: number,
    studentId: number,
    baseCorrectedAt: string | null
): CorrectionDraft | null {
    try {
        const stored = localStorage.getItem(
            getDraftKey(examId, questionId, studentId)
        );

        if (!stored) return null;

        const draft = JSON.parse(stored) as CorrectionDraft;

        if (
            !Array.isArray(draft.selectedCriteria) ||
            typeof draft.deductions !== 'string' ||
            typeof draft.feedback !== 'string' ||
            typeof draft.savedAt !== 'string' ||
            draft.baseCorrectedAt !== baseCorrectedAt
        ) {
            return null;
        }

        return draft;
    } catch {
        return null;
    }
}

export function saveCorrectionDraft(
    examId: number,
    questionId: number,
    studentId: number,
    draft: CorrectionDraft
): void {
    localStorage.setItem(
        getDraftKey(examId, questionId, studentId),
        JSON.stringify(draft)
    );
}

export function clearCorrectionDraft(
    examId: number,
    questionId: number,
    studentId: number
): void {
    localStorage.removeItem(
        getDraftKey(examId, questionId, studentId)
    );
}