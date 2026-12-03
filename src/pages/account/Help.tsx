import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronDown, CircleHelp, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { getDashboardPath } from '../../utils/auth';
import { commonHelp, teacherHelp, studentHelp } from '../../data/help';
import Breadcrumbs from '../../layout/Breadcrumbs';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import Button from '../../components/common/Button/Button';
import styles from './Account.module.css';

function Help() {
    const { user } = useAuth();
    const [search, setSearch] = useState('');

    if (!user) return null;

    const categories = [
        ...(user.role === 'teacher' ? teacherHelp : studentHelp),
        commonHelp,
    ];

    const query = search.trim().toLowerCase();

    const filteredCategories = categories
        .map(category => ({
            ...category,
            questions: category.questions.filter(question =>
                `${category.title} ${question.question} ${question.answer}`
                    .toLowerCase()
                    .includes(query)
            ),
        }))
        .filter(category => category.questions.length > 0);

    const resultCount = filteredCategories.reduce(
        (total, category) => total + category.questions.length,
        0
    );

    return (
        <div className={styles.page}>
            <Breadcrumbs
                items={[
                    {
                        label: 'My exams',
                        to: getDashboardPath(user.role),
                    },
                    { label: 'Help' },
                ]}
            />

            <header className={styles.heading}>
                <h1>Help centre</h1>

                <p>
                    Find guidance on using Evalia and managing your exams.
                </p>
            </header>

            <div className={styles.helpSearch}>
                <label htmlFor="help-search">
                    How can we help you?
                </label>

                <div className={styles.search}>
                    <Search size={20} aria-hidden="true" />

                    <input
                        id="help-search"
                        type="search"
                        placeholder="Search frequently asked questions..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />
                </div>

                {query && (
                    <span
                        className={styles.muted}
                        aria-live="polite"
                    >
                        {resultCount} {resultCount === 1 ? 'result' : 'results'} found
                    </span>
                )}
            </div>

            {filteredCategories.length > 0 ? (
                <div className={styles.helpCategories}>
                    {filteredCategories.map(category => (
                        <section
                            key={category.id}
                            className={styles.helpCategory}
                            aria-labelledby={`category-${category.id}`}
                        >
                            <h2 id={`category-${category.id}`}>
                                {category.title}
                            </h2>

                            <div className={styles.accordion}>
                                {category.questions.map(question => (
                                    <details
                                        key={question.id}
                                        className={styles.accordionItem}
                                    >
                                        <summary>
                                            <span>{question.question}</span>

                                            <ChevronDown
                                                size={18}
                                                aria-hidden="true"
                                                className={styles.chevron}
                                            />
                                        </summary>

                                        <div className={styles.answer}>
                                            <p>{question.answer}</p>
                                        </div>
                                    </details>
                                ))}
                            </div>
                        </section>
                    ))}
                </div>
            ) : (
                <EmptyState
                    title="No answers found"
                    description="Try searching for a different keyword."
                    icon={<CircleHelp size={30} />}
                    action={
                        <Button
                            variant="outline"
                            onClick={() => setSearch('')}
                        >
                            Clear search
                        </Button>
                    }
                />
            )}

            <section className={styles.support}>
                <div>
                    <h2>Still need help?</h2>

                    <p>
                        For issues related to your account or examination
                        records, contact your educational institution.
                    </p>
                </div>

                <Link
                    to={`/${user.role}/profile`}
                    className={styles.action}
                >
                    View account
                    <ArrowRight size={16} aria-hidden="true" />
                </Link>
            </section>
        </div>
    );
}

export default Help;