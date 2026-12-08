import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { usePageAccessibility } from '../../hooks/usePageAccessibility';
import Logo from '../../components/common/Logo/Logo';
import homeStyles from '../public/Home.module.css';
import styles from './Login.module.css';

interface AuthLayoutProps {
    title: string;
    description: string;
    children: ReactNode;
}

function AuthLayout({
    title,
    description,
    children,
}: AuthLayoutProps) {
    const mainRef = usePageAccessibility();

    return (
        <div className={homeStyles.page}>
            <header className={homeStyles.header}>
                <div className={homeStyles.headerInner}>
                    <Link
                        to="/"
                        className={homeStyles.brand}
                        aria-label="Evalia home"
                    >
                        <Logo size="large" />

                        <span
                            className={homeStyles.divider}
                            aria-hidden="true"
                        />

                        <span className={homeStyles.platform}>
                            National Exam
                            <br />
                            Assessment Platform
                        </span>
                    </Link>

                    <Link
                        to="/"
                        className={styles.homeLink}
                    >
                        <ArrowLeft size={18} aria-hidden="true" />
                        Back to home
                    </Link>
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
                    className={homeStyles.architecture}
                />

                <div className={styles.container}>
                    <section
                        className={styles.content}
                        aria-labelledby="auth-title"
                    >
                        <div className={styles.heading}>
                            <h1 id="auth-title">
                                {title}
                            </h1>

                            <span
                                className={styles.accent}
                                aria-hidden="true"
                            />

                            <p>{description}</p>
                        </div>

                        {children}
                    </section>
                </div>
            </main>

            <footer className={homeStyles.footer}>
                <div className={homeStyles.footerInner}>
                    <div className={homeStyles.footerBrand}>
                        <Logo size="small" />

                        <span
                            className={homeStyles.footerDivider}
                            aria-hidden="true"
                        />

                        <span>
                            National Exam Assessment Platform
                        </span>
                    </div>

                    <span className={homeStyles.academic}>
                        FEUP · Academic project
                    </span>
                </div>
            </footer>
        </div>
    );
}

export default AuthLayout;