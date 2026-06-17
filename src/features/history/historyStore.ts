import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type HistoryEntry = {
  id: string;
  mealId: string;
  title: string;
  image: string;
  liked: boolean;
  timestamp: number;
  inputs: { area: string; ingredient: string };
};

type HistoryState = {
  entries: HistoryEntry[];
  add: (entry: Omit<HistoryEntry, "id" | "timestamp">) => void;
  remove: (id: string) => void;
  clear: () => void;
};

function newId(): string {
  return crypto.randomUUID();
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      entries: [],
      add: (entry) =>
        set((state) => ({
          entries: [
            { ...entry, id: newId(), timestamp: Date.now() },
            ...state.entries,
          ],
        })),
      remove: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),
      clear: () => set({ entries: [] }),
    }),
    {
      name: "forketta-history",
      storage: createJSONStorage(() => window.localStorage),
    },
  ),
);
