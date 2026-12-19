import { useState, useMemo, useEffect, useRef } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import { CloseIcon, SearchIcon } from '../../icons/icons';
import { buildSearchIndex, rankSearchResults } from '../../utils/searchUtils';
import EmptyState from '../common/EmptyState';
import './search.css';

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const HighlightMatch = ({ text, query }) => {
  if (!query || !text) return text;
  const parts = String(text).split(new RegExp(`(${escapeRegex(query)})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark key={i} className="search-highlight">
        {part}
      </mark>
    ) : (
      part
    )
  );
};

const MAX_RESULTS = 10;

const BADGE_CLASS_MAP = {
  'Work Item': 'search-badge--work',
  Client: 'search-badge--client',
  Person: 'search-badge--people',
};

/**
 * Search trigger button (mode="trigger") or Autocomplete search bar
 * powered by data/work-items.json and data/people-and-clients.json.
 */
const Search = ({
  mode = 'autocomplete',
  variant = 'default',
  value: controlledValue,
  onValueChange,
  onSelect,
  onOpenSearch,
  indexedData: externalIndex,
  autoFocus = false,
  focusTick = 0,
  placeholder = 'Search items, clients, people...',
}) => {
  const [internalQuery, setInternalQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  const isControlled = controlledValue !== undefined;
  const query = isControlled ? controlledValue : internalQuery;

  const setQueryValue = (nextValue) => {
    if (!isControlled) {
      setInternalQuery(nextValue);
    }
    onValueChange?.(nextValue);
  };

  const indexedData = useMemo(
    () => externalIndex ?? buildSearchIndex(workItems, peopleAndClients),
    [externalIndex]
  );

  const trimmedQuery = query.trim();

  const results = useMemo(
    () => rankSearchResults(indexedData, trimmedQuery).slice(0, MAX_RESULTS),
    [indexedData, trimmedQuery]
  );

  useEffect(() => {
    if (mode === 'autocomplete' && autoFocus) {
      inputRef.current?.focus();
    }
  }, [mode, autoFocus, focusTick]);

  useEffect(() => {
    setActiveIndex(results.length > 0 ? 0 : -1);
  }, [trimmedQuery, results.length]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  if (mode === 'trigger') {
    return (
      <button
        type="button"
        className="search-trigger-btn"
        onClick={() => onOpenSearch?.()}
        aria-label="Open search page"
      >
        <span className="search-icon" aria-hidden="true">
          <SearchIcon />
        </span>
        <span className="text-truncate">{placeholder}</span>
      </button>
    );
  }

  const handleSelect = (entry) => {
    setQueryValue(entry.title);
    setIsOpen(false);
    onSelect?.(entry);
  };

  const handleClear = () => {
    setQueryValue('');
    setActiveIndex(-1);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setIsOpen(false);
      return;
    }
    if (!results.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0 && isOpen) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    }
  };

  const showDropdown = isOpen && trimmedQuery.length > 0;

  return (
    <div ref={containerRef} className="search-wrapper position-relative">
      <div
        className={`search-input-group ${
          variant === 'hero' ? 'search-input-group--hero' : ''
        }`}
      >
        <span className="search-icon" aria-hidden="true">
          <SearchIcon />
        </span>

        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQueryValue(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => trimmedQuery && setIsOpen(true)}
          onKeyDown={handleKeyDown}
          role="combobox"
          aria-expanded={showDropdown}
          aria-autocomplete="list"
          aria-controls="search-results-listbox"
          aria-activedescendant={
            activeIndex >= 0 ? `search-option-${activeIndex}` : undefined
          }
        />

        {query && (
          <button
            type="button"
            className="search-clear-btn"
            onClick={handleClear}
            aria-label="Clear search"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      {showDropdown && (
        <ul
          id="search-results-listbox"
          role="listbox"
          className="list-group position-absolute w-100 mt-2 shadow rounded-3 search-dropdown z-3"
        >
          {results.length > 0 ? (
            results.map((entry, index) => {
              const isActive = index === activeIndex;
              const badgeClass =
                BADGE_CLASS_MAP[entry.category] ?? 'search-badge--work';

              return (
                <li
                  key={entry.key}
                  id={`search-option-${index}`}
                  role="option"
                  aria-selected={isActive}
                  className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center gap-2 search-item ${
                    isActive ? 'active' : ''
                  }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(entry);
                  }}
                >
                  <div className="min-w-0">
                    <div className="fw-medium text-truncate">
                      <HighlightMatch text={entry.title} query={trimmedQuery} />
                    </div>
                    {entry.subtitle && (
                      <small className="d-block text-truncate search-item-subtitle">
                        <HighlightMatch
                          text={entry.subtitle}
                          query={trimmedQuery}
                        />
                      </small>
                    )}
                  </div>

                  <span
                    className={`badge rounded-pill flex-shrink-0 search-badge ${badgeClass}`}
                  >
                    {entry.category}
                  </span>
                </li>
              );
            })
          ) : (
            <li className="list-group-item search-empty-item p-0">
              <EmptyState
                compact
                icon={<SearchIcon />}
                title="No matching results"
                description={`Nothing matched "${trimmedQuery}".`}
              />
            </li>
          )}
        </ul>
      )}
    </div>
  );
};

export default Search;
