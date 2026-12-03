import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { isRecoveryVerified, resetPassword } from '../../utils/recovery';
import RecoveryLayout from './RecoveryLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './Login.module.css';

function ResetPassword() {
    const navigate = useNavigate();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    if (!isRecoveryVerified()) {
        return <Navigate to="/forgot-password" replace />;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (password.length < 8) {
            setError('Password must contain at least 8 characters.');
            return;
        }

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        if (!resetPassword(password)) {
            setError('Unable to reset your password. Please try again.');
            return;
        }

        navigate('/login', {
            replace: true,
            state: {
                message: 'Your password has been successfully updated.',
            },
        });
    }

    return (
        <RecoveryLayout
            title="Create a new password"
            description="Choose a new password to regain access to your account."
        >
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && (
                    <Alert variant="error">{error}</Alert>
                )}

                <Input
                    label="New password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    hint="Use at least 8 characters."
                    value={password}
                    onChange={event => {
                        setPassword(event.target.value);
                        setError('');
                    }}
                    trailingElement={
                        <button
                            type="button"
                            className={styles.passwordToggle}
                            onClick={() => setShowPassword(previous => !previous)}
                            aria-label={showPassword ? 'Hide passwords' : 'Show passwords'}
                        >
                            {showPassword
                                ? <EyeOff size={19} />
                                : <Eye size={19} />
                            }
                        </button>
                    }
                    required
                />

                <Input
                    label="Confirm password"
                    type={showPassword ? 'text' : 'password'}
                    name="confirmPassword"
                    placeholder="Confirm your new password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={event => {
                        setConfirmPassword(event.target.value);
                        setError('');
                    }}
                    required
                />

                <Button
                    type="submit"
                    size="large"
                    fullWidth
                    className={styles.submitButton}
                >
                    Reset password
                </Button>
            </form>
        </RecoveryLayout>
    );
}

export default ResetPassword;