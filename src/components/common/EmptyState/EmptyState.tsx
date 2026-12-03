import type { ReactNode } from 'react';
import { FileSearch } from 'lucide-react';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
    title: string;
    description: string;
    icon?: ReactNode;
    action?: ReactNode;
    headingLevel?: 1 | 2 | 3;
}

function EmptyState({
    title,
    description,
    icon,
    action,
    headingLevel = 2,
}: EmptyStateProps) {
    const Heading = `h${headingLevel}` as 'h1' | 'h2' | 'h3';

    return (
        <div className={styles.container}>
            <div className={styles.icon} aria-hidden="true">
                {icon ?? <FileSearch size={30} />}
            </div>

            <div className={styles.content}>
                <Heading className={styles.title}>
                    {title}
                </Heading>

                <p className={styles.description}>
                    {description}
                </p>
            </div>

            {action && (
                <div className={styles.action}>
                    {action}
                </div>
            )}
        </div>
    );
}

export default EmptyState;