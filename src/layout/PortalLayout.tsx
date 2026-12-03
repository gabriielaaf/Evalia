import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { getDashboardPath } from '../utils/auth';
import Logo from '../components/common/Logo/Logo';
import LogoutButton from '../components/common/LogoutButton';
import styles from './PortalLayout.module.css';

function PortalLayout() {
    const { user } = useAuth();

    if (!user) return null;

    const dashboardPath = getDashboardPath(user.role);

    return (
        <div className={styles.page}>
            <a href="#main-content" className={styles.skipLink}>
                Skip to content
            </a>

            <header className={styles.header}>
                <div className={styles.headerContainer}>
                    <NavLink to={dashboardPath} className={styles.brand}>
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

            <main id="main-content" className={styles.main}>
                <Outlet />
            </main>

            <footer className={styles.footer}>
                <div className={styles.footerContainer}>
                    <span>© {new Date().getFullYear()} Evalia</span>

                    <span>
                        National Exam Assessment Platform
                    </span>
                </div>
            </footer>
        </div>
    );
}

export default PortalLayout;