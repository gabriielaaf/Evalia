import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight, ShieldCheck, FileCheck, ChartNoAxesCombined } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import Logo from '../../components/common/Logo/Logo';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './Login.module.css';

function Login() {
    const { user, login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    if (user) {
        return <Navigate to={getDashboardPath(user.role)} replace />;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');

        const authenticatedUser = login(email, password);

        if (!authenticatedUser) {
            setError('Incorrect email or password. Please try again.');
        }
    }

    return (
        <main className={styles.page}>
            <aside className={styles.presentation}>
                <span className={styles.eyebrow}>
                    NATIONAL EXAM ASSESSMENT
                </span>

                <div className={styles.presentationContent}>
                    <h1>
                        A better way to
                        <br />
                        evaluate education.
                    </h1>

                    <p className={styles.description}>
                        A unified digital experience for exam correction,
                        assessment and student feedback.
                    </p>

                    <div className={styles.features}>
                        <div className={styles.feature}>
                            <FileCheck size={24} />

                            <div>
                                <h3>Simplified assessment</h3>
                                <p>A more efficient exam correction process.</p>
                            </div>
                        </div>

                        <div className={styles.feature}>
                            <ChartNoAxesCombined size={24} />

                            <div>
                                <h3>Transparent results</h3>
                                <p>Clear grades and meaningful feedback.</p>
                            </div>
                        </div>

                        <div className={styles.feature}>
                            <ShieldCheck size={24} />

                            <div>
                                <h3>Built around people</h3>
                                <p>Designed for teachers and students.</p>
                            </div>
                        </div>
                    </div>
                </div>

                <span className={styles.presentationFooter}>
                    Digital assessment, made simple.
                </span>
            </aside>

            <section className={styles.authentication}>
                <div className={styles.formContainer}>
                    <Logo size="large" />

                    <div className={styles.heading}>
                        <h1>Welcome back</h1>
                        <p>Enter your credentials to access your account.</p>
                    </div>

                    <form className={styles.form} onSubmit={handleSubmit}>
                        {error && (
                            <Alert variant="error">
                                {error}
                            </Alert>
                        )}

                        <Input
                            label="Email address"
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            autoComplete="username"
                            icon={<Mail size={18} />}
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
                            icon={<LockKeyhole size={18} />}
                            value={password}
                            onChange={event => {
                                setPassword(event.target.value);
                                setError('');
                            }}
                            trailingElement={
                                <button
                                    type="button"
                                    className={styles.passwordToggle}
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword
                                        ? <EyeOff size={18} />
                                        : <Eye size={18} />
                                    }
                                </button>
                            }
                            required
                        />

                        <div className={styles.formOptions}>
                            <Link
                                to="/forgot-password"
                                className={styles.forgotPassword}
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button type="submit" size="large" fullWidth>
                            Sign in
                            <ArrowRight size={18} />
                        </Button>
                    </form>

                    <p className={styles.help}>
                        Having trouble signing in? Contact your institution.
                    </p>
                </div>

                <footer className={styles.footer}>
                    © {new Date().getFullYear()} Evalia
                    <span>Academic prototype</span>
                </footer>
            </section>
        </main>
    );
}

export default Login;