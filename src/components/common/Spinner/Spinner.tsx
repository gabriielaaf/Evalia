import { LoaderCircle } from 'lucide-react';
import styles from './Spinner.module.css';

interface SpinnerProps {
    size?: number;
    label?: string;
}

function Spinner({
    size = 20,
    label = 'Loading...',
}: SpinnerProps) {
    return (
        <span className={styles.container} role="status">
            <LoaderCircle
                size={size}
                className={styles.spinner}
                aria-hidden="true"
            />

            <span className={styles.hidden}>{label}</span>
        </span>
    );
}

export default Spinner;