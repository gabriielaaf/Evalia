import { Route, Outlet, RouterProvider, createBrowserRouter, createRoutesFromElements } from 'react-router-dom';
import AuthProvider from './context/AuthProvider';
import ExamProvider from './context/ExamProvider';
import ConfirmProvider from './context/ConfirmProvider';

import Home from './pages/public/Home';

import Login from './pages/auth/Login';
import Logout from './pages/auth/Logout';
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

import Profile from './pages/account/Profile';
import Help from './pages/account/Help';

import NotFound from './pages/errors/NotFound';
import RouteError from './pages/errors/RouteError';

function AppProviders() {
    return (
        <AuthProvider>
            <ExamProvider>
                <ConfirmProvider>
                    <Outlet />
                </ConfirmProvider>
            </ExamProvider>
        </AuthProvider>
    );
}

const router = createBrowserRouter(
    createRoutesFromElements(
        <Route
            element={<AppProviders />}
            errorElement={<RouteError />}
        >
            {/* Public homepage */}

            <Route
                path="/"
                element={<Home />}
            />

            {/* Authentication */}

            <Route
                path="/login"
                element={<Login />}
            />

            <Route
                path="/logout"
                element={<Logout />}
            />

            <Route
                path="/forgot-password"
                element={<ForgotPassword />}
            />

            <Route
                path="/verify-code"
                element={<VerifyCode />}
            />

            <Route
                path="/reset-password"
                element={<ResetPassword />}
            />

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

                    <Route
                        path="/teacher/reviews"
                        element={<TeacherReviews />}
                    />

                    <Route
                        path="/teacher/reviews/:reviewId"
                        element={<TeacherReviewDetails />}
                    />

                    <Route
                        path="/teacher/profile"
                        element={<Profile />}
                    />

                    <Route
                        path="/teacher/help"
                        element={<Help />}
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

                    <Route
                        path="/student/profile"
                        element={<Profile />}
                    />

                    <Route
                        path="/student/help"
                        element={<Help />}
                    />
                </Route>
            </Route>

            {/* Not found */}

            <Route
                path="*"
                element={<NotFound />}
            />
        </Route>
    )
);

function App() {
    return <RouterProvider router={router} />;
}

export default App;