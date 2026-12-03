import styles from './Logo.module.css';

interface LogoProps {
    size?: 'small' | 'medium' | 'large';
    showText?: boolean;
    variant?: 'default' | 'light';
}

function Logo({
    size = 'medium',
    showText = true,
    variant = 'default',
}: LogoProps) {
    return (
        <div className={`${styles.logo} ${styles[size]} ${styles[variant]}`}>
            <img
                src={`${import.meta.env.BASE_URL}evalia-mark.svg`}
                alt={showText ? '' : 'Evalia'}
                className={styles.icon}
            />

            {showText && (
                <span className={styles.name}>Evalia</span>
            )}
        </div>
    );
}

export default Logo;