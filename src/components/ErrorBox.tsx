import styles from "./ErrorBox.module.css";

type Props = {
  message?: string;
  onRetry?: () => void;
};

export function ErrorBox({ message = "Something went wrong.", onRetry }: Props) {
  return (
    <div className={styles.box} role="alert">
      <p className={styles.msg}>{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className={styles.retry}>
          Try again
        </button>
      )}
    </div>
  );
}
