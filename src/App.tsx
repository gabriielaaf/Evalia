import { Navigate, Route, Routes } from 'react-router-dom';
import Logo from './components/common/Logo/Logo';

function App() {
    return (
        <Routes>
            {/* Default route */}
            <Route path="/" element={<Navigate to="/login" replace />} />

            {/* Authentication */}
            <Route path="/login" element={<Logo size="large" />} />
            <Route path="/forgot-password" element={<h1>Forgot Password</h1>} />
            <Route path="/verify-code" element={<h1>Verify Code</h1>} />
            <Route path="/reset-password" element={<h1>Reset Password</h1>} />

            {/* Teacher portal */}
            <Route path="/teacher/exams" element={<h1>Teacher Exams</h1>} />
            <Route path="/teacher/exams/:examId" element={<h1>Exam Details</h1>} />
            <Route path="/teacher/exams/:examId/questions/:questionId" element={<h1>Question Details</h1>} />
            <Route path="/teacher/exams/:examId/questions/:questionId/students/:studentId" element={<h1>Exam Correction</h1>} />

            {/* Student portal */}
            <Route path="/student/exams" element={<h1>Student Exams</h1>} />
            <Route path="/student/exams/:examId" element={<h1>Exam Details</h1>} />
            <Route path="/student/exams/:examId/questions/:questionId" element={<h1>Question Details</h1>} />

            {/* Not found */}
            <Route path="*" element={<h1>404 — Page Not Found</h1>} />
        </Routes>
    );
}

export default App;