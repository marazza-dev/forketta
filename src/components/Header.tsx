import { NavLink } from "react-router-dom";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <NavLink to="/step/1" className={styles.brand} aria-label="Forketta home">
          <svg
            className={styles.mark}
            viewBox="0 0 32 32"
            aria-hidden="true"
            focusable="false"
          >
            <path
              d="M11 6v9a3 3 0 0 0 2 2.83V26a1.5 1.5 0 0 0 3 0v-8.17A3 3 0 0 0 18 15V6a1 1 0 0 0-2 0v6h-1V6a1 1 0 0 0-2 0v6h-1V6a1 1 0 0 0-2 0z"
              fill="currentColor"
            />
          </svg>
          <span className={styles.name}>Forketta</span>
        </NavLink>
        <nav className={styles.nav} aria-label="Primary">
          <NavLink
            to="/step/1"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
            end
          >
            Find
          </NavLink>
          <NavLink
            to="/history"
            className={({ isActive }) =>
              isActive ? `${styles.link} ${styles.active}` : styles.link
            }
          >
            History
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
