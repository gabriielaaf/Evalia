import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import AuthLayout from './AuthLayout';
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
        <AuthLayout
            title="Sign in to Evalia"
            description="Use your institutional account to access the platform."
        >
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
                                ? <EyeOff size={19} aria-hidden="true" />
                                : <Eye size={19} aria-hidden="true" />}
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
                    <ArrowRight size={20} aria-hidden="true" />
                </Button>
            </form>

            <div className={styles.support}>
                <h2>Need help accessing your account?</h2>

                <p>
                    Please contact your educational institution.
                </p>
            </div>
        </AuthLayout>
    );
}

export default Login;