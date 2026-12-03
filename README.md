# Evalia

> Digital assessment, made simple.

Evalia is a digital platform for national exam marking, grading
and student feedback, developed for the Human-Computer
Interaction (HCI) course at FEUP.

The platform aims to simplify the exam correction process for
teachers while providing students with a transparent and
accessible way to review their results.

## Features

### Authentication

- Shared login page for teachers and students.
- Role-based authentication and navigation.
- Password recovery.
- Session persistence.
- Logout.

### Teacher Portal

- View assigned national exams.
- Track exam correction progress.
- Navigate between exam questions.
- Review student answers.
- Access grading criteria.
- Assign and update grades.
- Save and submit corrections.

### Student Portal

- View completed national exams.
- Track exam correction status.
- Consult exam results and grades.
- Review individual questions and answers.
- Access teacher feedback and grading criteria.

## Technologies

- React
- TypeScript
- Vite
- React Router
- CSS Modules
- ESLint

## Getting Started

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The application is available at http://localhost:5173.

### Production Build

```bash
npm run build
```

### Linting

```bash
npm run lint
```

## Project Structure

```text
src/
├── assets/
├── components/
│   ├── common/
│   └── layout/
├── pages/
│   ├── auth/
│   ├── teacher/
│   └── student/
├── layouts/
├── hooks/
├── context/
├── data/
├── types/
├── styles/
├── utils/
├── App.tsx
├── index.css
└── main.tsx
```

## Development Roadmap

- [x] M01 — Project Setup
- [x] M02 — Design System
- [x] M03 — Authentication
- [x] M04 — Teacher Portal
- [x] M05 — Exam Correction
- [x] M06 — Student Portal
- [ ] M07 — Usability Improvements
- [ ] M08 — Testing and Deployment

## Project Scope

Evalia is an interactive academic prototype focused on usability,
accessibility and user experience.

Authentication, exam information and grading data are simulated
using frontend mock data.

## Academic Context

- Institution: FEUP
- Course: Human-Computer Interaction (HCI)
- Academic Year: 2026/2027
- Group: 4
- Theme: Public Services