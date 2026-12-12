import { Link } from 'react-router-dom';
import { ArrowRight, KeyRound } from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';

import BackButton from '../../components/common/BackButton/BackButton';
import Badge from '../../components/common/Badge/Badge';

import styles from './Account.module.css';

function Profile() {
    const { user } = useAuth();

    if (!user) return null;

    const roleLabel =
        user.role === 'teacher' ? 'Teacher' : 'Student';

    return (
        <div className={styles.page}>
            <BackButton />

            <header className={styles.heading}>
                <h1>My profile</h1>

                <p>
                    Consult your institutional account information
                    and security settings.
                </p>
            </header>

            <div className={styles.profileGrid}>
                <section className={styles.panel}>
                    <h2>Personal information</h2>

                    <dl className={styles.information}>
                        <div className={styles.informationRow}>
                            <dt>Full name</dt>
                            <dd>{user.name}</dd>
                        </div>

                        <div className={styles.informationRow}>
                            <dt>Institutional email</dt>
                            <dd>{user.email}</dd>
                        </div>

                        <div className={styles.informationRow}>
                            <dt>Account type</dt>

                            <dd>
                                <Badge variant="neutral">
                                    {roleLabel}
                                </Badge>
                            </dd>
                        </div>
                    </dl>

                    <div className={styles.notice}>
                        <h3>Institutional account</h3>

                        <p>
                            Your personal information is managed
                            by your educational institution.
                            Contact your institution if any
                            information is incorrect.
                        </p>
                    </div>
                </section>

                <div className={styles.profileAside}>
                    <section className={styles.panel}>
                        <h2>Account security</h2>

                        <div className={styles.securityInfo}>
                            <KeyRound
                                size={22}
                                aria-hidden="true"
                            />

                            <div>
                                <h3>Password</h3>

                                <p>
                                    Change your password through
                                    the account verification process.
                                </p>
                            </div>
                        </div>

                        <Link
                            to="/forgot-password"
                            className={styles.primaryAction}
                        >
                            Change password

                            <ArrowRight
                                size={17}
                                aria-hidden="true"
                            />
                        </Link>
                    </section>

                    <section className={styles.panel}>
                        <h2>Need assistance?</h2>

                        <p className={styles.muted}>
                            Find guidance on using the platform,
                            managing your exams and accessing
                            your account.
                        </p>

                        <Link
                            to={`/${user.role}/help`}
                            className={styles.action}
                        >
                            Visit help centre

                            <ArrowRight
                                size={17}
                                aria-hidden="true"
                            />
                        </Link>
                    </section>
                </div>
            </div>
        </div>
    );
}

export default Profile;