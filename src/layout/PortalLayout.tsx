import { useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';
import { usePageAccessibility } from '../hooks/usePageAccessibility';

import { getDashboardPath } from '../utils/auth';

import Logo from '../components/common/Logo/Logo';
import LogoutButton from '../components/common/LogoutButton';
import Alert from '../components/common/Alert/Alert';

import styles from './PortalLayout.module.css';

function PortalLayout() {
    const { user } = useAuth();

    const mainRef = usePageAccessibility();
    const location = useLocation();

    const [dismissedMessageKey, setDismissedMessageKey] =
        useState<string | null>(null);

    if (!user) return null;

    const dashboardPath = getDashboardPath(user.role);

    const correctionMessage =
        user.role === 'teacher' &&
        dismissedMessageKey !== location.key &&
        typeof location.state?.correctionMessage === 'string'
            ? location.state.correctionMessage
            : null;

    return (
        <div className={styles.page}>
            <a
                href="#main-content"
                className={styles.skipLink}
                onClick={event => {
                    event.preventDefault();
                    mainRef.current?.focus();
                }}
            >
                Skip to content
            </a>

            <header className={styles.header}>
                <div className={styles.headerContainer}>
                    <NavLink
                        to={dashboardPath}
                        className={styles.brand}
                        aria-label="Evalia — My exams"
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
                    </NavLink>

                    <div className={styles.account}>
                        <div className={styles.user}>
                            <NavLink
                                to={`/${user.role}/profile`}
                                className={styles.userName}
                            >
                                {user.name}
                            </NavLink>

                            <span className={styles.role}>
                                {user.role === 'teacher'
                                    ? 'Teacher'
                                    : 'Student'}
                            </span>
                        </div>

                        <span
                            className={styles.accountDivider}
                            aria-hidden="true"
                        />

                        <LogoutButton />
                    </div>
                </div>

                <div className={styles.navigationBar}>
                    <nav
                        className={styles.navigation}
                        aria-label="Main navigation"
                    >
                        <div className={styles.navigationMain}>
                            <NavLink
                                to={dashboardPath}
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive ? styles.active : ''}`
                                }
                            >
                                My exams
                            </NavLink>

                            {user.role === 'teacher' && (
                                <NavLink
                                    to="/teacher/reviews"
                                    className={({ isActive }) =>
                                        `${styles.navLink} ${isActive ? styles.active : ''}`
                                    }
                                >
                                    Review requests
                                </NavLink>
                            )}
                        </div>

                        <div className={styles.navigationSecondary}>
                            <NavLink
                                to={`/${user.role}/help`}
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive ? styles.active : ''}`
                                }
                            >
                                Help
                            </NavLink>

                            <NavLink
                                to={`/${user.role}/profile`}
                                className={({ isActive }) =>
                                    `${styles.navLink} ${isActive ? styles.active : ''}`
                                }
                            >
                                Profile
                            </NavLink>
                        </div>
                    </nav>
                </div>
            </header>

            <main
                id="main-content"
                ref={mainRef}
                tabIndex={-1}
                className={styles.main}
            >
                {correctionMessage && (
                    <div style={{ marginBottom: 24 }}>
                        <Alert
                            variant="success"
                            onClose={() =>
                                setDismissedMessageKey(location.key)
                            }
                        >
                            {correctionMessage}
                        </Alert>
                    </div>
                )}

                <Outlet />
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerContainer}>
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
        </div>
    );
}

export default PortalLayout;