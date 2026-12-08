import type { Correction, Question } from '../types/exam';

export function getAutomaticJustification(
    question: Question,
    selectedCriterionIds: number[]
): string {
    return question.criteria
        .filter(criterion =>
            criterion.points > 0 &&
            !selectedCriterionIds.includes(criterion.id)
        )
        .map(criterion =>
            `Not awarded (${criterion.points} pts): ${criterion.description}`
        )
        .join('\n');
}

export function buildCorrectionJustification(
    question: Question,
    selectedCriterionIds: number[],
    manualFeedback: string
): string {
    const automatic = getAutomaticJustification(
        question,
        selectedCriterionIds
    );

    return [
        automatic,
        manualFeedback.trim(),
    ]
        .filter(Boolean)
        .join('\n\n');
}

export function getManualJustification(
    question: Question,
    correction: Correction | null
): string {
    if (!correction) return '';

    const automatic = getAutomaticJustification(
        question,
        correction.selectedCriterionIds
    );

    const feedback = correction.feedback.trim();

    if (!automatic) return feedback;

    if (feedback === automatic) return '';

    if (feedback.startsWith(`${automatic}\n\n`)) {
        return feedback.slice(automatic.length + 2);
    }

    return feedback;
}