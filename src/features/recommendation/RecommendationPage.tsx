import { Link, Navigate } from "react-router-dom";

import { ErrorBox } from "../../components/ErrorBox";
import { Spinner } from "../../components/Spinner";
import { useFormStore } from "../form/formStore";
import { useHistoryStore } from "../history/historyStore";
import { RecommendationCard } from "./RecommendationCard";
import { useRecommendation } from "./useRecommendation";

import styles from "./RecommendationPage.module.css";

export function RecommendationPage() {
  const area = useFormStore((s) => s.area);
  const ingredient = useFormStore((s) => s.ingredient);
  const recommendation = useRecommendation();
  const addHistory = useHistoryStore(s => s.add);

  if (!area || !ingredient) {
    return <Navigate to="/step/1" replace />;
  }

  const {
    recipe,
    isPending,
    isError,
    hasNoCandidates,
    candidateCount,
    newIdea,
    retry,
  } = recommendation;

  return (
    <section>
      <p className={styles.step}>Your recommendation</p>
      <h1>
        {area} with {ingredient}
      </h1>

      {isPending && <Spinner label="Finding a recipe" />}

      {isError && (
        <ErrorBox
          message="We couldn't reach the recipe service."
          onRetry={retry}
        />
      )}

      {hasNoCandidates && (
        <div className={styles.empty}>
          <h2>No matches</h2>
          <p>
            We didn't find any {area} recipes that use {ingredient}. Try
            loosening your filters.
          </p>
          <Link to="/step/1" className={styles.adjust}>
            ← Adjust selection
          </Link>
        </div>
      )}

      {recipe && (
        <RecommendationCard
          recipe={recipe}
          hasMoreIdeas={candidateCount > 1}
          area={area}
          ingredient={ingredient}
          onNewIdea={newIdea}
          onSave={(liked) =>
            addHistory({
              mealId: recipe.id,
              title: recipe.name,
              image: recipe.image,
              liked,
              inputs: { area, ingredient },
            })
          }
        />
      )}
    </section>
  );
}
