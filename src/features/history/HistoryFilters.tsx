import type { HistoryFilter, HistorySort } from "./filterAndSort";
import styles from "./HistoryFilters.module.css";

type Props = {
  filter: HistoryFilter;
  sort: HistorySort;
  onFilterChange: (f: HistoryFilter) => void;
  onSortChange: (s: HistorySort) => void;
};

const FILTERS: { value: HistoryFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "liked", label: "Liked" },
  { value: "disliked", label: "Disliked" },
];

export function HistoryFilters({
  filter,
  sort,
  onFilterChange,
  onSortChange,
}: Props) {
  return (
    <div className={styles.row}>
      <div
        role="group"
        aria-label="Filter history"
        className={styles.filters}
      >
        {FILTERS.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => onFilterChange(f.value)}
            className={
              filter === f.value
                ? `${styles.filter} ${styles.active}`
                : styles.filter
            }
          >
            {f.label}
          </button>
        ))}
      </div>
      <label className={styles.sort}>
        Sort:
        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as HistorySort)}
          className={styles.select}
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </label>
    </div>
  );
}
