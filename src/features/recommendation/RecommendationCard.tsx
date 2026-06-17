import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import type { MealDetail } from "../../api/schemas";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import styles from "./RecommendationCard.module.css";

type Props = {
  recipe: MealDetail;
  hasMoreIdeas: boolean;
  area: string;
  ingredient: string;
  onNewIdea: () => void;
  onSave: (liked: boolean) => void;
};

export function RecommendationCard({
  recipe,
  hasMoreIdeas,
  area,
  ingredient,
  onNewIdea,
  onSave,
}: Props) {
  const link = recipe.sourceUrl ?? recipe.youtubeUrl;
  const changeAreaTo = `/step/1?ingredient=${encodeURIComponent(ingredient)}`;
  const changeIngredientTo = `/step/2?area=${encodeURIComponent(area)}`;

  const [submitted, setSubmitted] = useState<"liked" | "disliked" | null>(null);

  useEffect(() => {
    setSubmitted(null);
  }, [recipe.id]);

  function handleFeedback(liked: boolean) {
    onSave(liked);
    setSubmitted(liked ? "liked" : "disliked");
  }

  return (
    <article className={styles.card}>
      <ImageWithFallback
        src={recipe.image}
        alt={recipe.name}
        className={styles.image}
      />
      <div className={styles.body}>
        <h2 className={styles.title}>{recipe.name}</h2>
        <p className={styles.meta}>
          <span>{recipe.area}</span>
          <span className={styles.dot} aria-hidden="true">
            ·
          </span>
          <span>{recipe.category}</span>
        </p>

        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className={styles.link}
          >
            View full recipe →
          </a>
        )}

        <div className={styles.feedback}>
          {submitted === null ? (
            <>
              <p className={styles.feedbackQuestion}>
                Did it match your preference?
              </p>
              <div className={styles.feedbackButtons}>
                <button
                  type="button"
                  onClick={() => handleFeedback(true)}
                  className={styles.yes}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => handleFeedback(false)}
                  className={styles.no}
                >
                  No
                </button>
              </div>
            </>
          ) : (
            <p
              className={styles.feedbackConfirmation}
              role="status"
              aria-live="polite"
            >
              <span aria-hidden="true">✓</span> Saved to history
            </p>
          )}
        </div>

        {hasMoreIdeas ? (
          <div className={styles.actions}>
            <button
              type="button"
              onClick={onNewIdea}
              className={styles.newIdea}
            >
              New idea
            </button>
          </div>
        ) : (
          <div className={styles.deadEnd} role="status">
            <p className={styles.deadEndText}>
              <span aria-hidden="true">😕</span> That's the only match for
              those filters.
            </p>
            <div className={styles.deadEndLinks}>
              <Link to={changeAreaTo} className={styles.linkButton}>
                Change cuisine
              </Link>
              <Link to={changeIngredientTo} className={styles.linkButton}>
                Change ingredient
              </Link>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
