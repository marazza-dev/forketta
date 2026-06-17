import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { filterByIngredient, getMealById } from "../../api/mealdb";
import { useFormStore } from "../form/formStore";
import { pickRecipe } from "./pickRecipe";

export function useRecommendation() {
  const area = useFormStore((s) => s.area);
  const ingredient = useFormStore((s) => s.ingredient);
  const [seed, setSeed] = useState(0);

  const candidatesQuery = useQuery({
    queryKey: ["candidates", ingredient, area],
    queryFn: async () => {
      const all = await filterByIngredient(ingredient!);
      return area ? all.filter((m) => m.area === area) : all;
    },
    enabled: !!ingredient && !!area,
    staleTime: 5 * 60 * 1000,
  });

  const lastPickedIdRef = useRef<string | null>(null);

  const picked = useMemo(() => {
    if (!candidatesQuery.data) return null;
    return pickRecipe(
      candidatesQuery.data,
      "random",
      seed,
      (m) => m.id === lastPickedIdRef.current,
    );
  }, [candidatesQuery.data, seed]);

  useEffect(() => {
    if (picked) lastPickedIdRef.current = picked.id;
  }, [picked]);

  const detailQuery = useQuery({
    queryKey: ["meal", picked?.id],
    queryFn: () => getMealById(picked!.id),
    enabled: !!picked,
    staleTime: Infinity,
  });

  return {
    recipe: detailQuery.data ?? null,
    isPending: candidatesQuery.isFetching || detailQuery.isFetching,
    isError: candidatesQuery.isError || detailQuery.isError,
    hasNoCandidates:
      candidatesQuery.isSuccess && candidatesQuery.data.length === 0,
    candidateCount: candidatesQuery.data?.length ?? 0,
    newIdea: () => setSeed((s) => s + 1),
    retry: () => {
      candidatesQuery.refetch();
      detailQuery.refetch();
    },
  };
}
