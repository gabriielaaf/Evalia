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
                'Open your profile and select Change password. Follow the account verification process to set a new password.',
        },
        {
            id: 'personal-information',
            question: 'Can I change my personal information?',
            answer:
                'Your personal information is associated with your educational institution. Contact your institution if your name or email address is incorrect.',
        },
        {
            id: 'sign-out',
            question: 'How can I sign out?',
            answer:
                'Select Sign out in the navigation bar. If you have unsaved changes, the platform will ask you to confirm before leaving.',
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
                    'Open My exams, select an assigned exam and choose a question. Select a candidate answer to open the correction workspace.',
            },
            {
                id: 'score',
                question: 'How is the classification calculated?',
                answer:
                    'The platform adds the points associated with the selected marking criteria and subtracts any deductions. The final score is calculated automatically.',
            },
            {
                id: 'deductions',
                question: 'How do I apply point deductions?',
                answer:
                    'Enter the number of points to deduct in the grading summary. A justification is required whenever deductions are applied.',
            },
            {
                id: 'autosave',
                question: 'Are my corrections saved automatically?',
                answer:
                    'Yes. Changes to marking criteria, deductions and feedback are automatically saved as drafts in the browser. Check the save indicator to confirm that your changes have been stored.',
            },
            {
                id: 'draft',
                question: 'What is the difference between a draft and a submitted correction?',
                answer:
                    'A draft contains work that has not yet been submitted. Only submitted corrections count towards the marking progress of an exam.',
            },
            {
                id: 'update-correction',
                question: 'Can I modify a submitted correction?',
                answer:
                    'Yes, provided that the exam results have not yet been published. After publication, classifications can only be modified through the exam review process.',
            },
        ],
    },
    {
        id: 'publication',
        title: 'Results publication',
        questions: [
            {
                id: 'publish',
                question: 'When can I publish exam results?',
                answer:
                    'Results can be published when all candidate answers have been corrected and there are no unsubmitted correction drafts.',
            },
            {
                id: 'after-publication',
                question: 'What happens after I publish results?',
                answer:
                    'Students gain access to their classifications, marking criteria and feedback. Regular corrections become read-only.',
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
                    'Open Review requests in the navigation bar. You can search for requests and filter them by their current status.',
            },
            {
                id: 'resolve-review',
                question: 'How do I complete a review?',
                answer:
                    'Open the request, start the review and reassess each requested question. Provide a justification for every decision before completing the review.',
            },
            {
                id: 'review-history',
                question: 'Is the original classification preserved?',
                answer:
                    'Yes. Once a review is completed, both the original and revised classifications remain available for comparison.',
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
                    'Open My exams in the navigation bar. You can search your examination history and filter exams by their results status.',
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
                    'Open a published exam and select a question. You can consult your answer, marking criteria, awarded points, deductions and teacher justification.',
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
                    'Open an exam whose results have been published and select Request review. Choose the questions you want reviewed and explain why you believe their classification should be reconsidered.',
            },
            {
                id: 'track-review',
                question: 'How can I track my review request?',
                answer:
                    'Open the relevant exam. The Exam review section displays the submitted request and its current status: Pending, In review or Resolved.',
            },
            {
                id: 'grade-change',
                question: 'Does requesting a review automatically change my grade?',
                answer:
                    'No. Your classification remains unchanged until the review is completed. The reassessment may maintain, increase or decrease the original score.',
            },
            {
                id: 'review-result',
                question: 'Where can I find the outcome of my review?',
                answer:
                    'After the review is completed, the Exam review section displays the original and revised classifications, the score difference and the review justifications.',
            },
        ],
    },
];