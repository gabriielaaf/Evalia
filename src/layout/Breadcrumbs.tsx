import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import styles from './Breadcrumbs.module.css';

interface BreadcrumbItem {
    label: string;
    to?: string;
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[];
}

function Breadcrumbs({ items }: BreadcrumbsProps) {
    return (
        <nav className={styles.navigation} aria-label="Breadcrumb">
            <ol className={styles.list}>
                {items.map((item, index) => (
                    <li key={index} className={styles.item}>
                        {index > 0 && (
                            <ChevronRight size={14} aria-hidden="true" />
                        )}

                        {item.to && index !== items.length - 1 ? (
                            <Link to={item.to}>{item.label}</Link>
                        ) : (
                            <span aria-current={index === items.length - 1 ? 'page' : undefined}>
                                {item.label}
                            </span>
                        )}
                    </li>
                ))}
            </ol>
        </nav>
    );
}

export default Breadcrumbs;