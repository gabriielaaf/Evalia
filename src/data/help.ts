export interface FrequentlyAskedQuestion {
    id: string;
    question: string;
    answer: string;
}

export interface HelpCategory {
    id: string;
    title: string;
    questions: FrequentlyAskedQuestion[];
}

export const commonHelp: HelpCategory = {
    id: 'account',
    title: 'Account and access',
    questions: [
        {
            id: 'password',
            question: 'How can I change my password?',
            answer:
                'Open Profile and select Change password. Follow the account verification process.',
        },
        {
            id: 'personal-information',
            question: 'Can I change my personal information?',
            answer:
                'Your personal information is managed by your educational institution. Contact your institution if your name or email address needs to be updated.',
        },
        {
            id: 'sign-out',
            question: 'How can I sign out?',
            answer:
                'Select Sign out in the navigation bar. If you have unfinished work, the platform may ask you to confirm before leaving.',
        },
    ],
};

export const teacherHelp: HelpCategory[] = [
    {
        id: 'correction',
        title: 'Exam correction',
        questions: [
            {
                id: 'start-correction',
                question: 'How do I start correcting an exam?',
                answer:
                    'Open My exams and select Start marking or Continue marking. You can also select View exam and open the Marking tab to choose a specific question and candidate.',
            },
            {
                id: 'change-question',
                question: 'How can I switch between questions?',
                answer:
                    'Use the question selector at the top of the correction workspace. You can change questions without returning to the exam overview.',
            },
            {
                id: 'change-candidate',
                question: 'How can I switch between candidates?',
                answer:
                    'Select a candidate from the candidate sidebar or use the previous and next navigation buttons.',
            },
            {
                id: 'score',
                question: 'How is the classification calculated?',
                answer:
                    'The score is calculated by adding the points associated with the selected marking criteria and subtracting any additional point deductions.',
            },
            {
                id: 'justification',
                question: 'When is a grading justification required?',
                answer:
                    'A justification is required whenever the maximum score is not awarded. The platform automatically includes criteria that were not selected. You may provide additional information in the justification field.',
            },
            {
                id: 'automatic-justification',
                question: 'How does the automatic justification work?',
                answer:
                    'The justification field suggests feedback based on the unselected criteria. These criteria and their associated points are automatically included in the submitted correction.',
            },
            {
                id: 'deductions',
                question: 'How do I apply point deductions?',
                answer:
                    'Enter the points to deduct in the grading summary. Additional point deductions require a manual explanation, even when automatic feedback is available.',
            },
            {
                id: 'autosave',
                question: 'Are my corrections saved automatically?',
                answer:
                    'Yes. Changes to criteria, deductions and feedback are automatically saved as drafts in your browser. The save indicator confirms whether the latest changes have been stored.',
            },
            {
                id: 'leave-correction',
                question: 'Can I leave an unfinished correction?',
                answer:
                    'Yes. Your changes are automatically saved as a draft. When leaving an unfinished correction, the platform asks you to confirm that you want to leave. If automatic saving fails, a warning explains that your latest changes may be lost.',
            },
            {
                id: 'back',
                question: 'How can I return to the candidate list?',
                answer:
                    'Select Back to candidates at the top of the correction workspace.',
            },
            {
                id: 'draft',
                question: 'What is the difference between a draft and a submitted correction?',
                answer:
                    'A draft contains work that has not been submitted. Submitting a correction finalises the current classification. Unsubmitted drafts must be resolved before exam results can be published.',
            },
            {
                id: 'submit-correction',
                question: 'What happens after I submit a correction?',
                answer:
                    'After confirming the submission, the platform automatically opens the next candidate with an unfinished correction for the same question. If no unfinished corrections remain, you return to the candidate list. A success message confirms the submission.',
            },
            {
                id: 'update-correction',
                question: 'Can I modify a submitted correction?',
                answer:
                    'Yes, while the exam results remain unpublished. After publication, corrections become read-only and classifications can only be reassessed through the review process.',
            },
        ],
    },
    {
        id: 'publication',
        title: 'Results publication',
        questions: [
            {
                id: 'publish',
                question: 'How can I publish exam results?',
                answer:
                    'Open the Publication tab of an exam. Results can be published once all candidate answers have been corrected and no unsubmitted correction drafts remain.',
            },
            {
                id: 'after-publication',
                question: 'What happens after I publish results?',
                answer:
                    'Students gain access to their classifications, marking criteria and grading feedback. Submitted corrections become read-only.',
            },
        ],
    },
    {
        id: 'reviews',
        title: 'Exam review requests',
        questions: [
            {
                id: 'receive-review',
                question: 'Where can I find student review requests?',
                answer:
                    'Open Review requests in the main navigation. You can search for requests and filter them by their current status.',
            },
            {
                id: 'student-modifications',
                question: 'Can students modify their review requests?',
                answer:
                    'Students can edit or cancel their requests while they are pending. Once you select Start review, the request can no longer be modified by the student.',
            },
            {
                id: 'resolve-review',
                question: 'How do I complete a review?',
                answer:
                    'Open a review request and select Start review. Reassess the requested questions using the question sidebar. Provide a justification for every decision and select Complete review.',
            },
            {
                id: 'review-drafts',
                question: 'Are my review changes saved automatically?',
                answer:
                    'Review changes are preserved while switching between questions in the same workspace. They are saved permanently when the review is completed. Leaving the page before completion may discard unfinished changes.',
            },
            {
                id: 'review-history',
                question: 'Is the original classification preserved?',
                answer:
                    'Yes. After a review is completed, both the original and revised classifications remain available for comparison.',
            },
        ],
    },
];

export const studentHelp: HelpCategory[] = [
    {
        id: 'exams',
        title: 'Exams and results',
        questions: [
            {
                id: 'find-exams',
                question: 'Where can I find my exams?',
                answer:
                    'Open My exams in the main navigation. You can search for exams and filter them by year or publication status.',
            },
            {
                id: 'unpublished',
                question: 'Why is my classification not available?',
                answer:
                    'Your classification will become available when the exam results are published. Before publication, you can still consult your submitted answers.',
            },
            {
                id: 'feedback',
                question: 'How can I understand my classification?',
                answer:
                    'Open a published exam and select the Answers tab. Choose a question to consult your submitted answer, marking criteria, awarded points, deductions and grading justification.',
            },
            {
                id: 'final-score',
                question: 'Where can I find my final score?',
                answer:
                    'Your final score is displayed on My exams once the results are published. Open the Overview tab of an exam for a breakdown of the scores awarded to each question.',
            },
        ],
    },
    {
        id: 'reviews',
        title: 'Exam review requests',
        questions: [
            {
                id: 'request-review',
                question: 'How can I request an exam review?',
                answer:
                    'Open an exam whose results have been published and select the Review tab. Choose the questions you want reassessed, provide a justification, select Submit review request and confirm the submission.',
            },
            {
                id: 'edit-review',
                question: 'Can I edit my review request?',
                answer:
                    'Yes. While your request is pending, select Edit request to modify the selected questions or your justification. Select Save changes and confirm the update.',
            },
            {
                id: 'cancel-review',
                question: 'Can I cancel my review request?',
                answer:
                    'Yes. While your request is pending, select Cancel request and confirm the cancellation. You may submit a new request afterwards.',
            },
            {
                id: 'locked-review',
                question: 'Why can I no longer edit or cancel my request?',
                answer:
                    'Once the teacher starts reviewing your request, it can no longer be edited or cancelled. You can continue tracking its progress in the Review tab.',
            },
            {
                id: 'review-limit',
                question: 'Can I submit multiple review requests?',
                answer:
                    'Only one review request can be active per exam. You can replace a pending request by cancelling it and submitting a new one. Once a review has started, no additional request can be submitted for that exam.',
            },
            {
                id: 'track-review',
                question: 'How can I track my review request?',
                answer:
                    'Open the Review tab of the relevant exam. The progress indicator shows whether your request has been submitted, is being reviewed or has been completed.',
            },
            {
                id: 'grade-change',
                question: 'Does requesting a review automatically change my grade?',
                answer:
                    'No. Your classification remains unchanged until the review is completed. A review may maintain, increase or decrease the original score.',
            },
            {
                id: 'review-result',
                question: 'Where can I find the outcome of my review?',
                answer:
                    'Once your review is completed, open the Review tab to compare the original and revised classifications, inspect the score difference and read the teacher’s justifications.',
            },
        ],
    },
];