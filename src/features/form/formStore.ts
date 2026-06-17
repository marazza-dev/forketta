import { create } from "zustand";

type FormState = {
  area: string | null;
  ingredient: string | null;
  setArea: (area: string | null) => void;
  setIngredient: (ingredient: string | null) => void;
  reset: () => void;
};

function initialFromUrl(name: string): string | null {
  if (typeof window === "undefined") return null;
  return new URLSearchParams(window.location.search).get(name);
}

export const useFormStore = create<FormState>((set) => ({
  area: initialFromUrl("area"),
  ingredient: initialFromUrl("ingredient"),
  setArea: (area) => set({ area }),
  setIngredient: (ingredient) => set({ ingredient }),
  reset: () => set({ area: null, ingredient: null }),
}));
