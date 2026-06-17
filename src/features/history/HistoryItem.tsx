import { ImageWithFallback } from "../../components/ImageWithFallback";
import { formatRelativeTime } from "./filterAndSort";
import type { HistoryEntry } from "./historyStore";
import styles from "./HistoryItem.module.css";

type Props = {
  entry: HistoryEntry;
  onSelect: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
};

export function HistoryItem({ entry, onSelect, onDelete }: Props) {
  const date = new Date(entry.timestamp);
  return (
    <li className={styles.item}>
      <ImageWithFallback
        src={entry.image}
        alt={entry.title}
        className={styles.thumb}
      />
      <div className={styles.content}>
        <button
          type="button"
          className={styles.title}
          onClick={() => onSelect(entry)}
        >
          {entry.title}
        </button>
        <p className={styles.meta}>
          <span>
            {entry.inputs.area} + {entry.inputs.ingredient}
          </span>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <time dateTime={date.toISOString()} title={date.toLocaleString()}>
            {formatRelativeTime(entry.timestamp)}
          </time>
        </p>
        <span
          className={entry.liked ? styles.liked : styles.disliked}
          aria-label={entry.liked ? "Liked" : "Disliked"}
        >
          <span aria-hidden="true">{entry.liked ? "👍" : "👎"}</span>{" "}
          {entry.liked ? "Liked" : "Disliked"}
        </span>
      </div>
      <button
        type="button"
        className={styles.delete}
        onClick={() => onDelete(entry.id)}
        aria-label={`Remove ${entry.title} from history`}
      >
        ×
      </button>
    </li>
  );
}
