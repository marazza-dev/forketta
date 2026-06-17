import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  filterEntries,
  sortEntries,
  type HistoryFilter,
  type HistorySort,
} from "./filterAndSort";
import { HistoryFilters } from "./HistoryFilters";
import { HistoryItem } from "./HistoryItem";
import { useHistoryStore, type HistoryEntry } from "./historyStore";

import styles from "./HistoryPage.module.css";

export function HistoryPage() {
  const navigate = useNavigate();
  const entries = useHistoryStore((s) => s.entries);
  const remove = useHistoryStore((s) => s.remove);

  const [filter, setFilter] = useState<HistoryFilter>("all");
  const [sort, setSort] = useState<HistorySort>("newest");

  const visible = useMemo(
    () => sortEntries(filterEntries(entries, filter), sort),
    [entries, filter, sort],
  );

  function rerunSearch(entry: HistoryEntry) {
    const params = new URLSearchParams();
    params.set("area", entry.inputs.area);
    params.set("ingredient", entry.inputs.ingredient);
    navigate({ pathname: "/result", search: params.toString() });
  }

  if (entries.length === 0) {
    return (
      <section>
        <h1>History</h1>
        <div className={styles.empty}>
          <p>You haven't rated any recipes yet.</p>
          <Link to="/step/1" className={styles.cta}>
            Find a recipe →
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section>
      <h1>History</h1>
      <p className={styles.count}>
        {entries.length} {entries.length === 1 ? "recipe" : "recipes"}
      </p>

      <HistoryFilters
        filter={filter}
        sort={sort}
        onFilterChange={setFilter}
        onSortChange={setSort}
      />

      {visible.length === 0 ? (
        <div className={styles.empty}>
          <p>No {filter} recipes yet.</p>
        </div>
      ) : (
        <ul className={styles.list}>
          {visible.map((entry) => (
            <HistoryItem
              key={entry.id}
              entry={entry}
              onSelect={rerunSearch}
              onDelete={remove}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
