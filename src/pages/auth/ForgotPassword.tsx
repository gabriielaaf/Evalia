import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { requestPasswordReset } from '../../utils/recovery';
import RecoveryLayout from './RecoveryLayout';
import Input from '../../components/common/Input/Input';
import Button from '../../components/common/Button/Button';
import Alert from '../../components/common/Alert/Alert';
import styles from './Login.module.css';

function ForgotPassword() {
    const navigate = useNavigate();

    const [email, setEmail] = useState('');
    const [error, setError] = useState('');

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!requestPasswordReset(email)) {
            setError('No account was found with this email address.');
            return;
        }

        navigate('/verify-code');
    }

    return (
        <RecoveryLayout
            title="Forgot your password?"
            description="Enter your institutional email address to receive a verification code."
        >
            <form className={styles.form} onSubmit={handleSubmit}>
                {error && (
                    <Alert variant="error">{error}</Alert>
                )}

                <Input
                    label="Institutional email"
                    type="email"
                    name="email"
                    placeholder="name@school.pt"
                    autoComplete="email"
                    value={email}
                    onChange={event => {
                        setEmail(event.target.value);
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
                    Send verification code
                </Button>
            </form>
        </RecoveryLayout>
    );
}

export default ForgotPassword;