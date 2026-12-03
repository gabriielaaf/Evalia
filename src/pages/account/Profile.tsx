import { Link } from 'react-router-dom';
import { UserRound, Mail, ShieldCheck, KeyRound, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import Breadcrumbs from '../../layout/Breadcrumbs';
import Badge from '../../components/common/Badge/Badge';
import styles from './Account.module.css';

function Profile() {
    const { user } = useAuth();

    if (!user) return null;

    const roleLabel = user.role === 'teacher'
        ? 'Teacher'
        : 'Student';

    const initials = user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(name => name.charAt(0).toUpperCase())
        .join('');

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: getDashboardPath(user.role),
                    },
                    { label: 'Profile' },
                ]}
            />

            <header className={styles.heading}>
                <h1>My profile</h1>
                <p>Consult your account information and security settings.</p>
            </header>

            <section className={styles.profileHeader}>
                <div className={styles.avatar} aria-hidden="true">
                    {initials}
                </div>

                <div className={styles.profileIdentity}>
                    <h2>{user.name}</h2>
                    <p>{user.email}</p>
                    <Badge variant="neutral">{roleLabel}</Badge>
                </div>
            </section>

            <section className={styles.panel}>
                <h2>Personal information</h2>

                <dl className={styles.information}>
                    <div className={styles.informationRow}>
                        <dt>
                            <UserRound size={20} aria-hidden="true" />
                            Full name
                        </dt>

                        <dd>{user.name}</dd>
                    </div>

                    <div className={styles.informationRow}>
                        <dt>
                            <Mail size={20} aria-hidden="true" />
                            Email address
                        </dt>

                        <dd>{user.email}</dd>
                    </div>

                    <div className={styles.informationRow}>
                        <dt>
                            <ShieldCheck size={20} aria-hidden="true" />
                            Account type
                        </dt>

                        <dd>{roleLabel}</dd>
                    </div>
                </dl>

                <p className={styles.muted}>
                    Your account information is associated with your
                    educational institution.
                    Contact your institution if any information is incorrect.
                </p>
            </section>

            <section className={styles.panel}>
                <h2>Account security</h2>

                <div className={styles.securityRow}>
                    <div className={styles.securityInfo}>
                        <KeyRound size={22} aria-hidden="true" />

                        <div>
                            <h3>Password</h3>

                            <p>
                                Reset your password through the account
                                verification process.
                            </p>
                        </div>
                    </div>

                    <Link
                        to="/forgot-password"
                        className={styles.action}
                    >
                        Change password
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>
                </div>
            </section>

            <section className={styles.support}>
                <div>
                    <h2>Need assistance?</h2>

                    <p>
                        Find answers to common questions about your account
                        and the examination process.
                    </p>
                </div>

                <Link
                    to={`/${user.role}/help`}
                    className={styles.action}
                >
                    Visit help centre
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </section>
        </div>
    );
}

export default Profile; 