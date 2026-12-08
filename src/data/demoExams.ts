import type {
    Exam,
    Question,
    Correction,
    StudentAnswer,
} from '../types/exam';

import { TEACHER_IDS } from './users';

type Subject = keyof typeof TEACHER_IDS;

type ExamState =
    | 'pending'
    | 'in-progress'
    | 'ready'
    | 'published';

type Phase = 'First phase' | 'Second phase';

interface AnswerTemplate {
    text: string;
    selectedCriterionIds: number[];
}

interface QuestionTemplate {
    title: string;
    statement: string;
    criteria: [string, string];
    answers: [AnswerTemplate, AnswerTemplate, AnswerTemplate];
}

interface SubjectTemplate {
    code: string;
    name: string;
    questions: QuestionTemplate[];
}

const subjects: Record<Subject, SubjectTemplate> = {
    mathematics: {
        code: 'MAT-A',
        name: 'Mathematics A',

        questions: [
            {
                title: 'Quadratic equations',
                statement:
                    'Solve the equation x² − 5x + 6 = 0.',

                criteria: [
                    'Correctly factors the quadratic expression.',
                    'Identifies both solutions.',
                ],

                answers: [
                    {
                        text: '(x − 2)(x − 3) = 0. Therefore, x = 2 or x = 3.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: '(x − 2)(x − 3) = 0. Therefore, x = 2.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'x = 6.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Arithmetic sequences',
                statement:
                    'An arithmetic sequence has first term 4 and common difference 3. Determine its tenth term.',

                criteria: [
                    'Correctly applies the arithmetic sequence formula.',
                    'Calculates the correct tenth term.',
                ],

                answers: [
                    {
                        text: 'u(10) = 4 + (10 − 1) × 3 = 31.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'u(10) = 4 + (10 − 1) × 3 = 30.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'u(10) = 4 × 3 = 12.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Probability',
                statement:
                    'A box contains 5 red balls and 3 blue balls. Calculate the probability of randomly selecting a blue ball.',

                criteria: [
                    'Identifies the favourable and total outcomes.',
                    'Determines the correct probability.',
                ],

                answers: [
                    {
                        text: 'There are 3 blue balls and 8 balls in total. P = 3/8.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'There are 3 favourable outcomes and 8 possible outcomes. P = 3/5.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'P = 1/2.',
                        selectedCriterionIds: [],
                    },
                ],
            },
        ],
    },

    physics: {
        code: 'FQA',
        name: 'Physics and Chemistry A',

        questions: [
            {
                title: 'Newton’s second law',
                statement:
                    'A resultant force of 20 N acts on an object with a mass of 4 kg. Calculate its acceleration.',

                criteria: [
                    'Correctly applies Newton’s second law.',
                    'Determines the acceleration with the correct unit.',
                ],

                answers: [
                    {
                        text: 'F = ma. Therefore, a = 20/4 = 5 m/s².',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'F = ma. Therefore, a = 20/4 = 5 N.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'a = 20 × 4 = 80 m/s².',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Chemical concentration',
                statement:
                    'A solution contains 0.5 mol of solute in 2 L of solution. Determine its molar concentration.',

                criteria: [
                    'Correctly applies the concentration formula.',
                    'Calculates the concentration with the correct unit.',
                ],

                answers: [
                    {
                        text: 'c = n/V = 0.5/2 = 0.25 mol/L.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'c = n/V = 0.5/2 = 0.5 mol/L.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'c = 2 × 0.5 = 1 mol/L.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Electrical energy',
                statement:
                    'An electrical device operates at a constant power of 100 W for 60 seconds. Calculate the energy consumed.',

                criteria: [
                    'Correctly applies the relationship between energy, power and time.',
                    'Calculates the energy in joules.',
                ],

                answers: [
                    {
                        text: 'E = P × t = 100 × 60 = 6000 J.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'E = P × t = 100 × 60 = 600 J.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'E = 100/60.',
                        selectedCriterionIds: [],
                    },
                ],
            },
        ],
    },

    portuguese: {
        code: 'PORT',
        name: 'Portuguese',

        questions: [
            {
                title: 'Literary interpretation',
                statement:
                    'Explain the symbolic significance of the sea in Os Lusíadas, by Luís de Camões.',

                criteria: [
                    'Identifies a relevant symbolic meaning of the sea.',
                    'Develops the interpretation in the context of the literary work.',
                ],

                answers: [
                    {
                        text: 'O mar simboliza a aventura, a descoberta e a superação dos obstáculos. Em Os Lusíadas, representa o percurso dos navegadores portugueses e a afirmação da sua coragem perante o desconhecido.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'O mar representa a descoberta e a aventura.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'O mar é apenas o local onde decorre a viagem.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Figures of speech',
                statement:
                    'Identify and explain the figure of speech in the expression "O vento sussurrava entre as árvores".',

                criteria: [
                    'Correctly identifies the figure of speech.',
                    'Explains the attribution of a human characteristic.',
                ],

                answers: [
                    {
                        text: 'Trata-se de uma personificação, pois é atribuída ao vento uma ação humana: sussurrar.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'Personificação.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'Comparação.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Argumentative writing',
                statement:
                    'Present an argument explaining the importance of reading in the development of critical thinking.',

                criteria: [
                    'Presents a relevant and coherent argument.',
                    'Develops the argument using an appropriate explanation or example.',
                ],

                answers: [
                    {
                        text: 'A leitura permite conhecer diferentes perspetivas sobre a realidade. Ao comparar opiniões e interpretar argumentos, o leitor desenvolve a capacidade de questionar informações e formular conclusões fundamentadas.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'A leitura é importante porque permite conhecer diferentes opiniões.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'A leitura ocupa tempo.',
                        selectedCriterionIds: [],
                    },
                ],
            },
        ],
    },

    biology: {
        code: 'BG',
        name: 'Biology and Geology',

        questions: [
            {
                title: 'Photosynthesis',
                statement:
                    'Explain the role of photosynthesis in plants.',

                criteria: [
                    'Identifies the transformation of light energy into chemical energy.',
                    'Identifies the production of glucose and oxygen.',
                ],

                answers: [
                    {
                        text: 'Photosynthesis converts light energy into chemical energy, producing glucose and releasing oxygen using water and carbon dioxide.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'Photosynthesis converts sunlight into chemical energy.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'Photosynthesis allows plants to absorb oxygen and produce carbon dioxide.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'DNA and heredity',
                statement:
                    'Explain the role of DNA in the transmission of hereditary characteristics.',

                criteria: [
                    'Identifies DNA as a carrier of genetic information.',
                    'Explains the transmission of genetic information between generations.',
                ],

                answers: [
                    {
                        text: 'DNA stores genetic information in its nucleotide sequence. This information is transmitted from parents to offspring through inherited genetic material.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'DNA contains genetic information.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'DNA is responsible only for producing energy.',
                        selectedCriterionIds: [],
                    },
                ],
            },
            {
                title: 'Plate tectonics',
                statement:
                    'Explain how earthquakes can occur at tectonic plate boundaries.',

                criteria: [
                    'Identifies the accumulation of stress caused by tectonic movements.',
                    'Explains the sudden release of energy through seismic waves.',
                ],

                answers: [
                    {
                        text: 'Tectonic plate movements cause stress to accumulate in rocks. When the stress exceeds their resistance, sudden movement releases energy in the form of seismic waves.',
                        selectedCriterionIds: [1, 2],
                    },
                    {
                        text: 'Plate movements cause stress to accumulate in rocks.',
                        selectedCriterionIds: [1],
                    },
                    {
                        text: 'Earthquakes occur because of changes in air temperature.',
                        selectedCriterionIds: [],
                    },
                ],
            },
        ],
    },
};

function getCandidateCode(
    year: number,
    studentId: number
): string {
    return `${year}${String(studentId - 1).padStart(3, '0')}`;
}

function createCriteria(
    template: QuestionTemplate
): Question['criteria'] {
    return template.criteria.map((description, index) => ({
        id: index + 1,
        description,
        points: index === 0 ? 6 : 4,
    }));
}

function createCorrection(
    template: QuestionTemplate,
    answer: AnswerTemplate,
    correctedAt: string
): Correction {
    const criteria = createCriteria(template);

    const score = criteria
        .filter(criterion =>
            answer.selectedCriterionIds.includes(criterion.id)
        )
        .reduce(
            (total, criterion) => total + criterion.points,
            0
        );

    const missingCriteria = criteria.filter(
        criterion =>
            !answer.selectedCriterionIds.includes(criterion.id)
    );

    const feedback =
        missingCriteria.length === 0
            ? 'Correct answer. All marking criteria have been satisfied.'
            : missingCriteria
                .map(criterion =>
                    `Not awarded (${criterion.points} pts): ${criterion.description}`
                )
                .join('\n');

    return {
        score,
        deductions: 0,
        feedback,
        selectedCriterionIds: [...answer.selectedCriterionIds],
        correctedAt,
    };
}

function isCorrected(
    state: ExamState,
    candidateIndex: number,
    questionIndex: number
): boolean {
    switch (state) {
        case 'published':
        case 'ready':
            return true;

        case 'pending':
            return false;

        case 'in-progress':
            return (candidateIndex + questionIndex) % 3 !== 0;
    }
}

function createQuestion(
    template: QuestionTemplate,
    questionIndex: number,
    examId: number,
    year: number,
    studentIds: number[],
    state: ExamState,
    deadline: string
): Question {
    const answers: StudentAnswer[] = studentIds.map(
        (studentId, candidateIndex) => {
            const answerIndex =
                (studentId + examId + questionIndex) % 3;

            const templateAnswer =
                template.answers[answerIndex];

            const corrected = isCorrected(
                state,
                candidateIndex,
                questionIndex
            );

            return {
                studentId,
                candidateCode: getCandidateCode(year, studentId),
                answer: templateAnswer.text,

                correction: corrected
                    ? createCorrection(
                        template,
                        templateAnswer,
                        `${deadline}T10:00:00`
                    )
                    : null,
            };
        }
    );

    return {
        id: questionIndex + 1,
        title: template.title,
        statement: template.statement,
        maxScore: 10,
        criteria: createCriteria(template),
        answers,
    };
}

function createExam(
    id: number,
    subject: Subject,
    year: number,
    phase: Phase,
    state: ExamState,
    studentIds: number[]
): Exam {
    const definition = subjects[subject];

    const firstPhase = phase === 'First phase';

    const date = firstPhase
        ? `${year}-06-22`
        : `${year}-07-20`;

    const deadline = firstPhase
        ? `${year}-07-10`
        : `${year}-07-30`;

    const questionTemplates = [
        definition.questions[id % definition.questions.length],

        definition.questions[
            (id + 1) % definition.questions.length
        ],
    ];

    return {
        id,
        code: definition.code,
        subject: definition.name,
        year,
        phase,
        date,
        deadline,

        teacherId: TEACHER_IDS[subject],

        resultsPublished: state === 'published',

        questions: questionTemplates.map(
            (template, questionIndex) =>
                createQuestion(
                    template,
                    questionIndex,
                    id,
                    year,
                    studentIds,
                    state,
                    deadline
                )
        ),
    };
}

export const demoExams: Exam[] = [
    // Helena Silva — Mathematics A
    createExam(
        4, 'mathematics', 2025, 'Second phase', 'published',
        [2, 3, 5, 6, 8, 11]
    ),

    createExam(
        5, 'mathematics', 2024, 'First phase', 'published',
        [3, 4, 6, 7, 9]
    ),

    createExam(
        6, 'mathematics', 2024, 'Second phase', 'ready',
        [2, 4, 5, 7, 10]
    ),

    // Ricardo Almeida — Physics and Chemistry A
    createExam(
        7, 'physics', 2026, 'First phase', 'in-progress',
        [2, 3, 4, 5, 6, 7, 8, 9]
    ),

    createExam(
        8, 'physics', 2026, 'Second phase', 'ready',
        [3, 5, 7, 9, 11]
    ),

    createExam(
        9, 'physics', 2025, 'First phase', 'published',
        [2, 4, 6, 8, 10, 11]
    ),

    // Marta Ferreira — Portuguese
    createExam(
        10, 'portuguese', 2026, 'First phase', 'pending',
        [2, 3, 4, 5, 6, 7, 8, 9, 10, 11]
    ),

    createExam(
        11, 'portuguese', 2026, 'Second phase', 'ready',
        [2, 4, 6, 8, 10]
    ),

    createExam(
        12, 'portuguese', 2025, 'First phase', 'published',
        [2, 3, 5, 7, 9, 11]
    ),

    // António Costa — Biology and Geology
    createExam(
        13, 'biology', 2026, 'First phase', 'in-progress',
        [3, 4, 5, 6, 7, 8, 9, 10, 11]
    ),

    createExam(
        14, 'biology', 2026, 'Second phase', 'ready',
        [2, 5, 6, 9, 10]
    ),

    createExam(
        15, 'biology', 2025, 'First phase', 'published',
        [2, 3, 4, 7, 8, 11]
    ),
];