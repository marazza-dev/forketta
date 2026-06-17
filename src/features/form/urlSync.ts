import { useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";

import { useFormStore } from "./formStore";

export function useUrlSync() {
  const [searchParams, setSearchParams] = useSearchParams();
  const area = useFormStore((s) => s.area);
  const ingredient = useFormStore((s) => s.ingredient);

  const isMirroring = useRef(false);

  useEffect(() => {
    if (isMirroring.current) {
      isMirroring.current = false;
      return;
    }
    const urlArea = searchParams.get("area");
    const urlIngredient = searchParams.get("ingredient");
    const store = useFormStore.getState();
    if (urlArea !== store.area) store.setArea(urlArea);
    if (urlIngredient !== store.ingredient) store.setIngredient(urlIngredient);
  }, [searchParams]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (area) next.set("area", area);
    if (ingredient) next.set("ingredient", ingredient);
    if (next.toString() === searchParams.toString()) return;
    isMirroring.current = true;
    setSearchParams(next, { replace: true });
  }, [area, ingredient, searchParams, setSearchParams]);
}
