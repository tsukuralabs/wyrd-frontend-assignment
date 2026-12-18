import { useState, useMemo, useEffect, useRef } from 'react';
import workItems from '../../../data/work-items.json';
import peopleAndClients from '../../../data/people-and-clients.json';
import { SearchIcon } from '../../icons/icons';
import './search.css';

// Safely handle either a plain array or an object wrapping an array
const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (data && typeof data === 'object') {
    const firstArray = Object.values(data).find(Array.isArray);
    if (firstArray) return firstArray;
  }
  return [];
};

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

const MAX_RESULTS = 8;

const Search = ({ onSelect }) => {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [selectedItem, setSelectedItem] = useState(null);

  const containerRef = useRef(null);
  const inputRef = useRef(null);

  // Pre-normalize and index both JSON files once for fast O(n) lookups
  const indexedData = useMemo(() => {
    const mapItems = (list, category) =>
      toArray(list).map((item, idx) => {
        const title =
          item.title ||
          item.name ||
          item.fullName ||
          item.clientName ||
          item.label ||
          `Item ${idx + 1}`;
        const subtitle =
          item.email ||
          item.role ||
          item.company ||
          item.status ||
          item.description ||
          '';

        return {
          id: item.id ?? `${category}-${idx}`,
          title: String(title),
          subtitle: String(subtitle),
          category,
          titleLower: String(title).toLowerCase(),
          searchText: `${title} ${subtitle} ${item.id ?? ''}`.toLowerCase(),
          raw: item,
        };
      });

    return [
      ...mapItems(workItems, 'Work Item'),
      ...mapItems(peopleAndClients, 'People & Clients'),
    ];
  }, []);

  // Debounce input to avoid redundant filtering on rapid keystrokes
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 150);
    return () => clearTimeout(timer);
  }, [query]);

  // Filter and rank: prefix matches first, then substring matches, capped at MAX_RESULTS
  const results = useMemo(() => {
    if (!debouncedQuery) return [];
    const q = debouncedQuery.toLowerCase();

    const prefixMatches = [];
    const substringMatches = [];

    for (const item of indexedData) {
      if (item.titleLower.startsWith(q)) {
        prefixMatches.push(item);
      } else if (item.searchText.includes(q)) {
        substringMatches.push(item);
      }
      if (prefixMatches.length >= MAX_RESULTS) break;
    }

    return [...prefixMatches, ...substringMatches].slice(0, MAX_RESULTS);
  }, [debouncedQuery, indexedData]);

  // Reset highlighted row when query changes
  useEffect(() => {
    setActiveIndex(results.length > 0 ? 0 : -1);
  }, [debouncedQuery, results.length]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item) => {
    setQuery(item.title);
    setSelectedItem(item);
    setIsOpen(false);
    onSelect?.(item.raw, item.category);
  };

  const handleClear = () => {
    setQuery('');
    setDebouncedQuery('');
    setSelectedItem(null);
    setActiveIndex(-1);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      setIsOpen(true);
      return;
    }
    if (!results.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? results.length - 1 : prev - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setIsOpen(false);
    }
  };

  const showDropdown = isOpen && debouncedQuery.length > 0;

  return (
    <div ref={containerRef} className="search-wrapper position-relative">
      <div className="search-input-group">
        <span className="search-icon" aria-hidden="true">
          <SearchIcon />
        </span>

        <input
          ref={inputRef}
          type="text"
          className="search-input"
          placeholder="Search items..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => query.trim() && setIsOpen(true)}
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
            &times;
          </button>
        )}
      </div>

      {showDropdown && (
        <ul
          id="search-results-listbox"
          role="listbox"
          className="list-group position-absolute w-100 mt-1 shadow rounded-3 search-dropdown z-3"
        >
          {results.length > 0 ? (
            results.map((item, index) => {
              const isActive = index === activeIndex;
              const isWorkItem = item.category === 'Work Item';

              return (
                <li
                  key={item.id}
                  id={`search-option-${index}`}
                  role="option"
                  aria-selected={isActive}
                  className={`list-group-item list-group-item-action d-flex justify-content-between align-items-center gap-2 search-item ${isActive ? 'active' : ''
                    }`}
                  onMouseEnter={() => setActiveIndex(index)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                >
                  <div className="text-truncate">
                    <div className="fw-medium text-truncate">
                      <HighlightMatch text={item.title} query={debouncedQuery} />
                    </div>
                    {item.subtitle && (
                      <small className="d-block text-truncate search-item-subtitle">
                        <HighlightMatch text={item.subtitle} query={debouncedQuery} />
                      </small>
                    )}
                  </div>

                  <span
                    className={`badge rounded-pill flex-shrink-0 search-badge ${
                      isWorkItem ? 'search-badge--work' : 'search-badge--people'
                    }`}
                  >
                    {item.category}
                  </span>
                </li>
              );
            })
          ) : (
            <li className="list-group-item search-empty-item text-center py-3 small">
              No matches found for &ldquo;{debouncedQuery}&rdquo;
            </li>
          )}
        </ul>
      )}

      {selectedItem && (
        <div className="form-text mt-1">
          Selected: <strong>{selectedItem.title}</strong> ({selectedItem.category})
        </div>
      )}
    </div>
  );
};

export default Search;