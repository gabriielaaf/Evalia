import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Logo from '../../components/common/Logo/Logo';
import styles from './Login.module.css';

interface RecoveryLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
}

function RecoveryLayout({
    title,
    description,
    children,
}: RecoveryLayoutProps) {
    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <Logo size="large" />

                <span className={styles.headerDivider} aria-hidden="true" />

                <span className={styles.platform}>
                    National Exam Assessment Platform
                </span>
            </header>

            <main className={styles.main}>
                <section className={styles.introduction}>
                    <span className={styles.accent} aria-hidden="true" />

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

                <section className={styles.card} aria-labelledby="recovery-title">
                    <div className={styles.heading}>
                        <span className={styles.eyebrow}>
                            Account recovery
                        </span>

                        <h2 id="recovery-title">{title}</h2>

                        <p>{description}</p>
                    </div>

                    {children}

                    <div className={styles.support}>
                        <Link to="/login" className={styles.backLink}>
                            <ArrowLeft size={16} aria-hidden="true" />
                            Back to sign in
                        </Link>
                    </div>
                </section>
            </main>

            <footer className={styles.footer}>
                <span>© {new Date().getFullYear()} Evalia</span>
            </footer>
        </div>
    );
}

export default RecoveryLayout;