import { useState } from 'react';
import type { FormEvent } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { getRecoveryEmail, verifyRecoveryCode, requestPasswordReset, RECOVERY_CODE } from '../../utils/recovery';
import RecoveryLayout from './RecoveryLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './Login.module.css';

function VerifyCode() {
    const navigate = useNavigate();
    const email = getRecoveryEmail();

    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    if (!email) {
        return <Navigate to="/forgot-password" replace />;
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!verifyRecoveryCode(code)) {
            setError('Invalid verification code. Please try again.');
            return;
        }

        navigate('/reset-password');
    }

    function handleResend() {
        if (!email) return;

        requestPasswordReset(email);
        setCode('');
        setError('');
        setSuccess('A new verification code has been requested.');
    }

    return (
        <RecoveryLayout
            title="Verify your email"
            description={`Enter the six-digit verification code requested for ${email}.`}
        >
            <form className={styles.form} onSubmit={handleSubmit}>
                <Alert variant="info">
                    Prototype verification code: {RECOVERY_CODE}
                </Alert>

                {error && (
                    <Alert variant="error">{error}</Alert>
                )}

                {success && (
                    <Alert variant="success">{success}</Alert>
                )}

                <Input
                    label="Verification code"
                    type="text"
                    name="code"
                    placeholder="000000"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    maxLength={6}
                    pattern="[0-9]{6}"
                    value={code}
                    onChange={event => {
                        setCode(event.target.value.replace(/\D/g, ''));
                        setError('');
                        setSuccess('');
                    }}
                    required
                />

                <Button
                    type="submit"
                    size="large"
                    fullWidth
                    className={styles.submitButton}
                    disabled={code.length !== 6}
                >
                    Verify code
                </Button>

                <div className={styles.resend}>
                    <span>Didn't receive the code?</span>

                    <button
                        type="button"
                        className={styles.textButton}
                        onClick={handleResend}
                    >
                        Resend code
                    </button>
                </div>
            </form>
        </RecoveryLayout>
    );
}

export default VerifyCode;