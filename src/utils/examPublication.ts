import type { Exam } from '../types/exam';
import { loadCorrectionDraft } from './correctionDrafts';

export function getPublicationBlockReason(exam: Exam): string | null {
    if (exam.resultsPublished) {
        return 'The results of this exam have already been published.';
    }

    const answers = exam.questions.flatMap(question => question.answers);

    if (answers.length === 0) {
        return 'This exam has no candidate answers.';
    }

    if (answers.some(answer => answer.correction === null)) {
        return 'All candidate answers must be corrected before publication.';
    }

    const hasDrafts = exam.questions.some(question =>
        question.answers.some(answer =>
            loadCorrectionDraft(
                exam.id,
                question.id,
                answer.studentId,
                answer.correction?.correctedAt ?? null
            ) !== null
        )
    );

    if (hasDrafts) {
        return 'Submit all remaining correction drafts before publishing results.';
    }

    return null;
}