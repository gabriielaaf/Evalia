<div align="center">
  <h1>Evalia</h1>
  <p><strong>Digital assessment, made simple.</strong></p>
  <p>A national exam assessment platform for teachers and students.</p>
  <p>
    <img alt="React" src="https://img.shields.io/badge/React-19-087EA4?style=flat-square&logo=react&logoColor=white" />
    <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
    <img alt="Academic project" src="https://img.shields.io/badge/FEUP-HCI%202026%2F2027-0B3152?style=flat-square" />
  </p>
</div>

## Overview

**Evalia** is an interactive web prototype designed to improve the experience of marking national exams and accessing assessment results.

Developed in the context of Human-Computer Interaction (HCI) at the Faculty of Engineering of the University of Porto (FEUP), Evalia addresses the Public Services theme through a task-oriented assessment workflow.

The platform brings teachers and students into a shared environment, reducing unnecessary navigation, making grading decisions easier to understand, and providing a structured process for requesting reassessment.

## Features

### Teacher portal

- Browse assigned exams and filter them by year and marking status.
- Monitor correction progress by question and candidate.
- Mark answers against predefined criteria and apply additional deductions.
- Calculate scores automatically and generate feedback for unawarded criteria.
- Require explanations for additional point deductions.
- Save unfinished corrections automatically as browser-local drafts.
- Confirm submission and automatically advance to the next unfinished candidate.
- Publish results once all required corrections are complete.
- Manage review requests and compare original and revised classifications.
- Provide a justification for each reassessment decision.

### Student portal

- Browse exams across different subjects, years and phases.
- Consult submitted answers, published grades and marking criteria.
- Understand awarded points, deductions and teacher feedback.
- Select questions and submit a justified review request after confirmation.
- Edit or cancel a pending request before reassessment begins.
- Track the progress of a review and compare original and revised scores.

### Shared experience

- Single sign-in page with role-based navigation and session persistence.
- Institutional visual identity and consistent interface components.
- Confirmation dialogs, success messages and navigation warnings.
- Profile information and searchable, role-specific help centre.
- Responsive layouts and accessibility-oriented interaction patterns.

## Assessment workflow

```mermaid
flowchart TD
    A["Teacher marks candidate answers"]
    B["Submit corrections"]
    C["Publish exam results"]
    D["Student consults grades and feedback"]
    E["Student submits review request"]
    F["Pending"]
    G["In review"]
    H["Teacher completes reassessment"]
    I["Resolved"]
    J["Student consults revised results"]

    A --> B --> C --> D --> E --> F
    F -->|Edit request| F
    F -->|Cancel request| D
    F -->|Teacher starts review| G
    G --> H --> I --> J

    classDef teacher fill:#0b3152,stroke:#0b3152,color:#ffffff,stroke-width:1px
    classDef student fill:#edf3f8,stroke:#94a9bc,color:#0b3152,stroke-width:1px
    classDef status fill:#fff4d6,stroke:#d9bd79,color:#805b00,stroke-width:1px

    class A,B,C,H teacher
    class D,E,J student
    class F,G,I status
```

A pending request can be modified or cancelled by the student.
Once reassessment starts, the request becomes read-only.

## Getting started

### Installation

```bash
git clone https://github.com/gabriielaaf/Evalia.git
cd Evalia
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser, or use the URL displayed by Vite.

No backend server, database, API keys or environment variables are required for the prototype.


## Demo accounts

The expanded demonstration dataset is designed to include four teachers, ten students and fifteen exams across four subjects, with a mixture of unfinished, completed and published assessments.

### Teachers

All teacher demo accounts use the password `Teacher123`.

| Name | Email | Assigned subject |
| --- | --- | --- |
| Helena Silva | `helena@school.pt` | Mathematics A |
| Ricardo Almeida | `ricardo@school.pt` | Physics and Chemistry A |
| Marta Ferreira | `marta@school.pt` | Portuguese |
| António Costa | `antonio@school.pt` | Biology and Geology |

### Students

All student demo accounts use the password `Student123`.

| Name | Email |
| --- | --- |
| João Santos | `joao@school.pt` |
| Mariana Rodrigues | `mariana@school.pt` |
| Pedro Martins | `pedro@school.pt` |
| Beatriz Oliveira | `beatriz@school.pt` |
| Francisco Lopes | `francisco@school.pt` |
| Inês Pereira | `ines@school.pt` |
| Miguel Ribeiro | `miguel@school.pt` |
| Catarina Sousa | `catarina@school.pt` |
| Tomás Carvalho | `tomas@school.pt` |
| Sofia Fernandes | `sofia@school.pt` |

> These credentials are for demonstration only. All accounts, exam questions and assessment data are simulated.

## Demo workflow

Use the same browser and origin throughout the demonstration so that changes remain available when switching accounts.

1. Sign in as Helena (`helena@school.pt`). Open an unpublished Mathematics A exam with unfinished corrections.
2. Select a candidate and mark an answer. Change the selected criteria and observe the automatic score and feedback.
3. Leave the correction before submitting and return to check that the draft was restored.
4. Submit the correction and verify the success message and automatic navigation.
5. Finish all remaining corrections for the selected exam and publish its results.
6. Sign out and sign in as a student enrolled in that exam, such as João (`joao@school.pt`). Consult the published results.
7. Submit a review request. While it is pending, try editing or cancelling it; submit a new request if cancelled.
8. Sign in as the assigned teacher, start the review and complete the reassessment with a justification.
9. Return to the student account to inspect the outcome and the original and revised classifications.

## Technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| TypeScript | Typed domain models and application logic |
| Vite | Development server and production bundling |
| React Router | Role-specific routes and navigation |
| CSS Modules | Scoped component and page styling |
| Lucide React | Interface icons |
| ESLint | Static code analysis |
| Web Storage | Browser-local prototype persistence |

## Project structure

```text
Evalia/
├── public/             # Static assets
├── src/
│   ├── components/     # Shared interface components
│   ├── context/        # Authentication and application state
│   ├── data/           # Mock users, exams and help content
│   ├── hooks/          # Reusable React hooks
│   ├── layout/         # Portal layout and navigation
│   ├── pages/
│   │   ├── auth/       # Authentication pages
│   │   ├── teacher/    # Marking, publication and review workspaces
│   │   ├── student/    # Results, answers and review requests
│   │   └── account/    # Profile and help centre
│   ├── styles/         # Global styles and design tokens
│   ├── types/          # TypeScript domain models
│   └── utils/          # Assessment logic and persistence
├── package.json
└── README.md
```

## Human-computer interaction

Evalia prioritises the following usability goals:

| Principle | Application |
| --- | --- |
| Visibility of system status | Marking progress, autosave indicators and review status |
| Error prevention | Grade validation and confirmation of consequential actions |
| User control and freedom | Draft restoration, back navigation and pending request management |
| Recognition rather than recall | Visible marking criteria and contextual feedback |
| Efficiency of use | Automatic scoring, suggested justifications and candidate navigation |
| Consistency and standards | Shared components, terminology and visual hierarchy |

These design choices are intended to support usability evaluation; they are not a claim of certified accessibility or completed usability testing.

## Prototype scope and limitations

Evalia is a frontend academic prototype, not an official national examination service.

- Authentication and assessment records are simulated on the client.
- Corrections, drafts and review requests are stored locally in the browser. Data is not shared across devices or independent browser profiles.
- Demo credentials and client-side role checks do not provide production-grade security.
- Clearing site data removes locally saved progress. Use a separate browser profile for a fresh demonstration if you want to preserve existing work.
- A production system would require a secure backend, institutional authentication, server-side authorisation, audit logging and persistent storage.

---

<div align="center">
  <strong>Evalia</strong><br />
  FEUP · Human-Computer Interaction · 2026/2027
</div>