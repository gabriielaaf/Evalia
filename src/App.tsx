import { Navigate, Route, Routes } from 'react-router-dom';
import Login from './pages/auth/Login';
import ForgotPassword from './pages/auth/ForgotPassword';
import VerifyCode from './pages/auth/VerifyCode';
import ResetPassword from './pages/auth/ResetPassword';
import ProtectedRoute from './components/common/ProtectedRoute';
import PortalLayout from './layout/PortalLayout';

import TeacherExams from './pages/teacher/Exams';
import TeacherExamDetails from './pages/teacher/ExamDetails';
import TeacherQuestionDetails from './pages/teacher/QuestionDetails';
import TeacherCorrection from './pages/teacher/Correction';
import TeacherReviews from './pages/teacher/Reviews';
import TeacherReviewDetails from './pages/teacher/ReviewDetails';

import StudentExams from './pages/student/Exams';
import StudentExamDetails from './pages/student/ExamDetails';
import StudentQuestionDetails from './pages/student/QuestionDetails';

function App() {
    return (
        <Routes>
            {/* Default route */}

            <Route
                path="/"
                element={<Navigate to="/login" replace />}
            />

            {/* Authentication */}

            <Route path="/login" element={<Login />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-code" element={<VerifyCode />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Teacher portal */}

            <Route element={<ProtectedRoute role="teacher" />}>
                <Route element={<PortalLayout />}>
                    <Route
                        path="/teacher/exams"
                        element={<TeacherExams />}
                    />

                    <Route
                        path="/teacher/exams/:examId"
                        element={<TeacherExamDetails />}
                    />

                    <Route
                        path="/teacher/exams/:examId/questions/:questionId"
                        element={<TeacherQuestionDetails />}
                    />

                    <Route
                        path="/teacher/exams/:examId/questions/:questionId/students/:studentId"
                        element={<TeacherCorrection />}
                    />

                    {/* Exam review requests */}

                    <Route
                        path="/teacher/reviews"
                        element={<TeacherReviews />}
                    />

                    <Route
                        path="/teacher/reviews/:reviewId"
                        element={<TeacherReviewDetails />}
                    />
                </Route>
            </Route>

            {/* Student portal */}

            <Route element={<ProtectedRoute role="student" />}>
                <Route element={<PortalLayout />}>
                    <Route
                        path="/student/exams"
                        element={<StudentExams />}
                    />

                    <Route
                        path="/student/exams/:examId"
                        element={<StudentExamDetails />}
                    />

                    <Route
                        path="/student/exams/:examId/questions/:questionId"
                        element={<StudentQuestionDetails />}
                    />
                </Route>
            </Route>

            {/* Not found */}

            <Route
                path="*"
                element={<h1>404 — Page Not Found</h1>}
            />
        </Routes>
    );
}

export default App;