import { useQuery } from "@tanstack/react-query";

import { listAreas } from "../../api/mealdb";
import { ErrorBox } from "../../components/ErrorBox";
import { Spinner } from "../../components/Spinner";
import { useFormStore } from "./formStore";
import { useFormNavigate } from "./formNavigate";

import styles from "./Step1Area.module.css";

export function Step1Area() {
  const navigate = useFormNavigate();
  const area = useFormStore((s) => s.area);
  const setArea = useFormStore((s) => s.setArea);

  const areasQuery = useQuery({
    queryKey: ["areas"],
    queryFn: listAreas,
    staleTime: Infinity,
  });

  function onNext(e: React.FormEvent) {
    e.preventDefault();
    if (!area) return;
    navigate("/step/2");
  }

  return (
    <section>
      <p className={styles.step}>Step 1 of 2</p>
      <h1>What cuisine are you in the mood for?</h1>
      <p className={styles.intro}>
        Pick a regional cuisine. We'll narrow it down with an ingredient next.
      </p>

      <form onSubmit={onNext} className={styles.form}>
        <label htmlFor="area" className={styles.label}>
          Cuisine
        </label>

        {areasQuery.isPending && <Spinner label="Loading cuisines" />}

        {areasQuery.isError && (
          <ErrorBox
            message="Couldn't load the cuisine list."
            onRetry={() => areasQuery.refetch()}
          />
        )}

        {areasQuery.data && (
          <select
            id="area"
            className={styles.select}
            value={area ?? ""}
            onChange={(e) => setArea(e.target.value || null)}
            required
          >
            <option value="" disabled>
              Choose a cuisine…
            </option>
            {areasQuery.data.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        )}

        <div className={styles.actions}>
          <button
            type="submit"
            className={styles.next}
            disabled={!area || areasQuery.isPending}
          >
            Next →
          </button>
        </div>
      </form>
    </section>
  );
}
