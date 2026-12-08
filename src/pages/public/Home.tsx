import { useRef } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowRight, UserRound } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePageAccessibility } from '../../hooks/usePageAccessibility';
import { getDashboardPath } from '../../utils/auth';
import Logo from '../../components/common/Logo/Logo';
import Button from '../../components/common/Button/Button';
import styles from './Home.module.css';

function Home() {
    const { user } = useAuth();

    const mainRef = usePageAccessibility();
    const aboutDialog = useRef<HTMLDialogElement>(null);
    const helpDialog = useRef<HTMLDialogElement>(null);

    if (user) {
        return <Navigate to={getDashboardPath(user.role)} replace />;
    }

    return (
        <div className={styles.page}>
            <header className={styles.header}>
                <div className={styles.headerInner}>
                    <Link
                        to="/"
                        className={styles.brand}
                        aria-label="Evalia home"
                    >
                        <Logo size="large" />

                        <span
                            className={styles.divider}
                            aria-hidden="true"
                        />

                        <span className={styles.platform}>
                            National Exam
                            <br />
                            Assessment Platform
                        </span>
                    </Link>

                    <nav
                        className={styles.navigation}
                        aria-label="Main navigation"
                    >
                        <button
                            type="button"
                            className={styles.navLink}
                            onClick={() => aboutDialog.current?.showModal()}
                        >
                            About
                        </button>

                        <button
                            type="button"
                            className={styles.navLink}
                            onClick={() => helpDialog.current?.showModal()}
                        >
                            Help
                        </button>

                        <Link
                            to="/login"
                            className={styles.headerAction}
                        >
                            <UserRound size={20} aria-hidden="true" />
                            Sign in
                        </Link>
                    </nav>
                </div>
            </header>

            <main
                ref={mainRef}
                tabIndex={-1}
                className={styles.main}
            >
                <img
                    src={`${import.meta.env.BASE_URL}evalia-architecture.webp`}
                    alt=""
                    aria-hidden="true"
                    className={styles.architecture}
                />

                <div className={styles.heroInner}>
                    <section className={styles.heroContent}>
                        <h1>
                            National exams
                            <br />
                            in the digital age
                        </h1>

                        <span
                            className={styles.accent}
                            aria-hidden="true"
                        />

                        <p>
                            Exam marking, publication of results and
                            review requests in a single digital platform.
                        </p>

                        <Link
                            to="/login"
                            className={styles.primaryAction}
                        >
                            <UserRound size={24} aria-hidden="true" />

                            Access the platform

                            <ArrowRight
                                size={23}
                                aria-hidden="true"
                                className={styles.arrow}
                            />
                        </Link>
                    </section>
                </div>
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerInner}>
                    <div className={styles.footerBrand}>
                        <Logo size="small" />

                        <span
                            className={styles.footerDivider}
                            aria-hidden="true"
                        />

                        <span>
                            National Exam Assessment Platform
                        </span>
                    </div>

                    <span className={styles.academic}>
                        FEUP · Academic project
                    </span>
                </div>
            </footer>

            {/* About dialog */}

            <dialog
                ref={aboutDialog}
                className={styles.dialog}
                aria-labelledby="about-title"
            >
                <h2 id="about-title">About Evalia</h2>

                <p>
                    Evalia is a digital platform for national exam
                    assessment, developed as an academic project at FEUP.
                </p>

                <p>
                    Teachers can mark exams and manage review requests.
                    Students can consult their results and request
                    reassessment.
                </p>

                <div className={styles.dialogActions}>
                    <Button
                        onClick={() => aboutDialog.current?.close()}
                    >
                        Close
                    </Button>
                </div>
            </dialog>

            {/* Help dialog */}

            <dialog
                ref={helpDialog}
                className={styles.dialog}
                aria-labelledby="help-title"
            >
                <h2 id="help-title">Help accessing Evalia</h2>

                <p>
                    Sign in using your institutional email address
                    and password.
                </p>

                <p>
                    If you cannot access your account, contact your
                    educational institution.
                </p>

                <div className={styles.dialogActions}>
                    <Button
                        onClick={() => helpDialog.current?.close()}
                    >
                        Close
                    </Button>
                </div>
            </dialog>
        </div>
    );
}

export default Home;