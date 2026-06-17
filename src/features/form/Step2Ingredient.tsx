import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";

import { listIngredients } from "../../api/mealdb";
import { ErrorBox } from "../../components/ErrorBox";
import { Spinner } from "../../components/Spinner";
import { useFormStore } from "./formStore";
import { useFormNavigate } from "./formNavigate";

import styles from "./Step2Ingredient.module.css";

const MAX_RESULTS = 8;
const LISTBOX_ID = "ingredient-listbox";
const optionId = (i: number) => `ingredient-option-${i}`;

export function Step2Ingredient() {
  const navigate = useFormNavigate();
  const area = useFormStore((s) => s.area);
  const ingredient = useFormStore((s) => s.ingredient);
  const setIngredient = useFormStore((s) => s.setIngredient);
  const [searchParams] = useSearchParams();

  const [draft, setDraft] = useState<string | null>(null);
  const query = draft ?? ingredient ?? searchParams.get("ingredient") ?? "";

  const [highlighted, setHighlighted] = useState(-1);
  const [open, setOpen] = useState(false);

  const ingredientsQuery = useQuery({
    queryKey: ["ingredients"],
    queryFn: listIngredients,
    staleTime: Infinity,
  });

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !ingredientsQuery.data) return [];
    return ingredientsQuery.data
      .filter((i) => i.toLowerCase().includes(q))
      .slice(0, MAX_RESULTS);
  }, [query, ingredientsQuery.data]);

  const popupVisible = open && matches.length > 0;
  const showNoResults =
    open && query.trim().length > 0 && matches.length === 0 && !!ingredientsQuery.data;

  function commit(name: string) {
    setIngredient(name);
    setDraft(null);
    setOpen(false);
    setHighlighted(-1);
  }

  function onInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    const next = e.target.value;
    setDraft(next);
    setOpen(true);
    setHighlighted(-1);
    if (next !== ingredient) setIngredient(null);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      setHighlighted((h) => Math.min(h + 1, matches.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlighted((h) => Math.max(h - 1, 0));
    } else if (e.key === "Enter" && highlighted >= 0 && matches[highlighted]) {
      e.preventDefault();
      commit(matches[highlighted]);
    } else if (e.key === "Escape") {
      setOpen(false);
      setHighlighted(-1);
    }
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ingredient) return;
    navigate("/result");
  }

  return (
    <section>
      <p className={styles.step}>Step 2 of 2</p>
      <h1>Pick an ingredient</h1>
      <p className={styles.intro}>
        {area
          ? `We'll find a ${area} recipe that uses what you choose.`
          : "Type a few letters. We'll match against TheMealDB's ingredient list."}
      </p>

      <form onSubmit={onSubmit} className={styles.form}>
        <label htmlFor="ingredient" className={styles.label}>
          Ingredient
        </label>

        <div className={styles.comboWrap}>
          <input
            id="ingredient"
            type="text"
            className={styles.input}
            role="combobox"
            aria-controls={LISTBOX_ID}
            aria-expanded={popupVisible}
            aria-activedescendant={
              highlighted >= 0 ? optionId(highlighted) : undefined
            }
            aria-autocomplete="list"
            autoComplete="off"
            placeholder="Start typing…"
            value={query}
            disabled={ingredientsQuery.isPending}
            onChange={onInputChange}
            onKeyDown={onKeyDown}
            onFocus={() => query && setOpen(true)}
            onBlur={() => setOpen(false)}
          />

          {popupVisible && (
            <ul id={LISTBOX_ID} role="listbox" className={styles.listbox}>
              {matches.map((name, i) => (
                <li
                  key={name}
                  id={optionId(i)}
                  role="option"
                  aria-selected={i === highlighted}
                  className={
                    i === highlighted
                      ? `${styles.option} ${styles.optionActive}`
                      : styles.option
                  }
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => commit(name)}
                  onMouseEnter={() => setHighlighted(i)}
                >
                  {name}
                </li>
              ))}
            </ul>
          )}

          {showNoResults && (
            <p className={styles.empty}>No ingredients match "{query.trim()}".</p>
          )}
        </div>

        {ingredientsQuery.isPending && <Spinner label="Loading ingredients" />}
        {ingredientsQuery.isError && (
          <ErrorBox
            message="Couldn't load ingredients."
            onRetry={() => ingredientsQuery.refetch()}
          />
        )}

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.back}
            onClick={() => navigate("/step/1")}
          >
            ← Back
          </button>
          <button
            type="submit"
            className={styles.next}
            disabled={!ingredient || ingredientsQuery.isPending}
          >
            Find me a recipe →
          </button>
        </div>
      </form>
    </section>
  );
}
