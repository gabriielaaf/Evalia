import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import Logo from '../../components/common/Logo/Logo';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './Login.module.css';

function Login() {
    const { user, login } = useAuth();
    const location = useLocation();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState<string>(
        location.state?.message ?? ''
    );

    if (user) {
        return <Navigate to={getDashboardPath(user.role)} replace />;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError('');
        setSuccessMessage('');

        const authenticatedUser = login(email, password);

        if (!authenticatedUser) {
            setError('Incorrect email or password. Please try again.');
        }
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <Logo size="large" />

                <span
                    className={styles.headerDivider}
                    aria-hidden="true"
                />

                <span className={styles.platform}>
                    National Exam Assessment Platform
                </span>
            </header>

            <main className={styles.main}>
                <section className={styles.introduction}>
                    <span
                        className={styles.accent}
                        aria-hidden="true"
                    />

                    <h1>
                        National exams.
                        <br />
                        An efficient and
                        <br />
                        fair assessment.
                    </h1>

                    <p>
                        Access, assess and consult national exam
                        results in a single platform.
                    </p>
                </section>

                <section
                    className={styles.card}
                    aria-labelledby="login-title"
                >
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>
                            Exam services
                        </span>

                        <h2 id="login-title">
                            Sign in to Evalia
                        </h2>

                        <p>
                            Use your institutional account to continue.
                        </p>
                    </div>

                    <form
                        className={styles.form}
                        onSubmit={handleSubmit}
                    >
                        {successMessage && (
                            <Alert
                                variant="success"
                                onClose={() => setSuccessMessage('')}
                            >
                                {successMessage}
                            </Alert>
                        )}

                        {error && (
                            <Alert
                                variant="error"
                                onClose={() => setError('')}
                            >
                                {error}
                            </Alert>
                        )}

                        <Input
                            label="Institutional email"
                            type="email"
                            name="email"
                            placeholder="name@school.pt"
                            autoComplete="username"
                            value={email}
                            onChange={event => {
                                setEmail(event.target.value);
                                setError('');
                            }}
                            required
                        />

                        <Input
                            label="Password"
                            type={showPassword ? 'text' : 'password'}
                            name="password"
                            placeholder="Enter your password"
                            autoComplete="current-password"
                            value={password}
                            onChange={event => {
                                setPassword(event.target.value);
                                setError('');
                            }}
                            trailingElement={
                                <button
                                    type="button"
                                    className={styles.passwordToggle}
                                    onClick={() =>
                                        setShowPassword(previous => !previous)
                                    }
                                    aria-label={
                                        showPassword
                                            ? 'Hide password'
                                            : 'Show password'
                                    }
                                >
                                    {showPassword
                                        ? <EyeOff size={19} />
                                        : <Eye size={19} />
                                    }
                                </button>
                            }
                            required
                        />

                        <Link
                            to="/forgot-password"
                            className={styles.forgotPassword}
                        >
                            Forgot your password?
                        </Link>

                        <Button
                            type="submit"
                            size="large"
                            fullWidth
                            className={styles.submitButton}
                        >
                            Sign in
                        </Button>
                    </form>

                    <div className={styles.support}>
                        <h3>Need help accessing your account?</h3>

                        <p>
                            Please contact your educational institution.
                        </p>
                    </div>
                </section>
            </main>

            <footer className={styles.footer}>
                <span>© {new Date().getFullYear()} Evalia</span>
            </footer>
        </div>
    );
}

export default Login;