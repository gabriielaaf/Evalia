import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { usePageAccessibility } from '../hooks/usePageAccessibility';
import { getDashboardPath } from '../utils/auth';
import Logo from '../components/common/Logo/Logo';
import LogoutButton from '../components/common/LogoutButton';
import styles from './PortalLayout.module.css';

function PortalLayout() {
    const { user } = useAuth();
    const mainRef = usePageAccessibility();

    if (!user) return null;

    const dashboardPath = getDashboardPath(user.role);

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
                        <Logo size="medium" />
                    </NavLink>

                    <nav
                        className={styles.navigation}
                        aria-label="Main navigation"
                    >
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
                    </nav>

                    <div className={styles.account}>
                        <div className={styles.user}>
                            <span className={styles.userName}>
                                {user.name}
                            </span>

                            <span className={styles.role}>
                                {user.role === 'teacher'
                                    ? 'Teacher'
                                    : 'Student'}
                            </span>
                        </div>

                        <LogoutButton />
                    </div>
                </div>
            </header>

            <main
                id="main-content"
                ref={mainRef}
                tabIndex={-1}
                className={styles.main}
            >
                <Outlet />
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerContainer}>
                    <span>
                        © {new Date().getFullYear()} Evalia
                    </span>

                    <span>
                        National Exam Assessment Platform
                    </span>
                </div>
            </footer>
        </div>
    );
}

export default PortalLayout;