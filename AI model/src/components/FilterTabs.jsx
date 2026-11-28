/**
 * Horizontal tab-style filter.
 * options: [{ value: 'all', label: 'All', count: 10 }]
 */
export default function FilterTabs({ options, value, onChange, label = 'Filter' }) {
  return (
    <div className="filter-tabs" role="tablist" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="tab"
          aria-selected={value === option.value}
          className={`filter-tab ${value === option.value ? 'is-active' : ''}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
          {option.count !== undefined && <span className="filter-count">{option.count}</span>}
        </button>
      ))}
    </div>
  );
}
