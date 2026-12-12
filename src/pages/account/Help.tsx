import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
    Search,
    ChevronDown,
    CircleHelp,
    ArrowRight,
} from 'lucide-react';

import { useAuth } from '../../hooks/useAuth';

import {
    commonHelp,
    teacherHelp,
    studentHelp,
} from '../../data/help';

import BackButton from '../../components/common/BackButton/BackButton';
import EmptyState from '../../components/common/EmptyState/EmptyState';
import Button from '../../components/common/Button/Button';

import styles from './Account.module.css';

function Help() {
    const { user } = useAuth();

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] =
        useState('all');

    if (!user) return null;

    const categories = [
        ...(user.role === 'teacher'
            ? teacherHelp
            : studentHelp),
        commonHelp,
    ];

    const query = search.trim().toLowerCase();

    const matchingCategories = categories.map(category => ({
        ...category,
        questions: category.questions.filter(question =>
            `${category.title} ${question.question} ${question.answer}`
                .toLowerCase()
                .includes(query)
        ),
    }));

    const filteredCategories = matchingCategories.filter(
        category =>
            category.questions.length > 0 &&
            (
                selectedCategory === 'all' ||
                selectedCategory === category.id
            )
    );

    const totalCount = matchingCategories.reduce(
        (total, category) =>
            total + category.questions.length,
        0
    );

    const resultCount = filteredCategories.reduce(
        (total, category) =>
            total + category.questions.length,
        0
    );

    function clearFilters() {
        setSearch('');
        setSelectedCategory('all');
    }

    return (
        <div className={styles.page}>
            <BackButton />

            <header className={styles.heading}>
                <h1>Help centre</h1>

                <p>
                    Find guidance on using Evalia
                    and managing your exams.
                </p>
            </header>

            <div className={styles.helpSearch}>
                <label htmlFor="help-search">
                    How can we help you?
                </label>

                <div className={styles.search}>
                    <Search
                        size={20}
                        aria-hidden="true"
                    />

                    <input
                        id="help-search"
                        type="search"
                        placeholder="Search frequently asked questions..."
                        value={search}
                        onChange={event => {
                            setSearch(event.target.value);
                            setSelectedCategory('all');
                        }}
                    />
                </div>
            </div>

            <div className={styles.helpWorkspace}>
                <aside className={styles.sidebar}>
                    <h2>Topics</h2>

                    <div
                        className={styles.categoryList}
                        role="group"
                        aria-label="Filter help topics"
                    >
                        <button
                            type="button"
                            className={
                                `${styles.categoryLink} ` +
                                `${selectedCategory === 'all'
                                    ? styles.activeCategory
                                    : ''}`
                            }
                            aria-pressed={selectedCategory === 'all'}
                            onClick={() =>
                                setSelectedCategory('all')
                            }
                        >
                            <span>All topics</span>

                            <small>{totalCount}</small>
                        </button>

                        {matchingCategories.map(category => (
                            <button
                                key={category.id}
                                type="button"
                                className={
                                    `${styles.categoryLink} ` +
                                    `${selectedCategory === category.id
                                        ? styles.activeCategory
                                        : ''}`
                                }
                                aria-pressed={
                                    selectedCategory === category.id
                                }
                                onClick={() =>
                                    setSelectedCategory(category.id)
                                }
                            >
                                <span>{category.title}</span>

                                <small>
                                    {category.questions.length}
                                </small>
                            </button>
                        ))}
                    </div>
                </aside>

                <section
                    className={styles.helpContent}
                    aria-label="Frequently asked questions"
                >
                    <p
                        className={styles.resultCount}
                        aria-live="polite"
                    >
                        {resultCount}{' '}
                        {resultCount === 1
                            ? 'question'
                            : 'questions'}
                        {' available'}
                    </p>

                    {filteredCategories.length > 0 ? (
                        <div className={styles.helpCategories}>
                            {filteredCategories.map(category => (
                                <section
                                    key={category.id}
                                    className={styles.helpCategory}
                                    aria-labelledby={
                                        `category-${category.id}`
                                    }
                                >
                                    <h2
                                        id={`category-${category.id}`}
                                    >
                                        {category.title}
                                    </h2>

                                    <div className={styles.accordion}>
                                        {category.questions.map(question => (
                                            <details
                                                key={question.id}
                                                className={styles.accordionItem}
                                            >
                                                <summary>
                                                    <span>
                                                        {question.question}
                                                    </span>

                                                    <ChevronDown
                                                        size={18}
                                                        aria-hidden="true"
                                                        className={styles.chevron}
                                                    />
                                                </summary>

                                                <div className={styles.answer}>
                                                    <p>
                                                        {question.answer}
                                                    </p>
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
                            description="Try searching for a different keyword or selecting another topic."
                            icon={
                                <CircleHelp
                                    size={30}
                                    aria-hidden="true"
                                />
                            }
                            action={
                                <Button
                                    variant="outline"
                                    onClick={clearFilters}
                                >
                                    Clear filters
                                </Button>
                            }
                        />
                    )}
                </section>
            </div>

            <section className={styles.support}>
                <div>
                    <h2>Still need help?</h2>

                    <p>
                        For issues related to your account
                        or examination records, contact
                        your educational institution.
                    </p>
                </div>

                <Link
                    to={`/${user.role}/profile`}
                    className={styles.action}
                >
                    View account

                    <ArrowRight
                        size={17}
                        aria-hidden="true"
                    />
                </Link>
            </section>
        </div>
    );
}

export default Help;