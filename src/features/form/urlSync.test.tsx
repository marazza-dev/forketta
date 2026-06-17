import { act, render, waitFor } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { useFormStore } from "./formStore";
import { useUrlSync } from "./urlSync";

function Probe({ onLocation }: { onLocation?: (search: string) => void }) {
  useUrlSync();
  const location = useLocation();
  if (onLocation) onLocation(location.search);
  return null;
}

function renderAt(url: string, onLocation?: (search: string) => void) {
  return render(
    <MemoryRouter
      initialEntries={[url]}
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <Probe onLocation={onLocation} />
    </MemoryRouter>,
  );
}

describe("useUrlSync", () => {
  beforeEach(() => {
    useFormStore.getState().reset();
  });

  it("hydrates the store from URL search params on first mount", async () => {
    renderAt("/step/1?area=Italian&ingredient=Chicken");

    await waitFor(() => {
      expect(useFormStore.getState().area).toBe("Italian");
      expect(useFormStore.getState().ingredient).toBe("Chicken");
    });
  });

  it("leaves the store untouched when the URL has no relevant params", async () => {
    renderAt("/step/1");

    await waitFor(() => {});
    expect(useFormStore.getState().area).toBeNull();
    expect(useFormStore.getState().ingredient).toBeNull();
  });

  it("mirrors store changes back into the URL", async () => {
    let lastSearch = "";
    renderAt("/step/1", (s) => {
      lastSearch = s;
    });

    await waitFor(() => {});
    act(() => {
      useFormStore.getState().setArea("Mexican");
      useFormStore.getState().setIngredient("Beef");
    });

    await waitFor(() => {
      expect(lastSearch).toContain("area=Mexican");
      expect(lastSearch).toContain("ingredient=Beef");
    });
  });

  it("drops a param from the URL when the corresponding store field clears", async () => {
    let lastSearch = "";
    renderAt("/step/1?area=Italian&ingredient=Chicken", (s) => {
      lastSearch = s;
    });

    await waitFor(() => {
      expect(useFormStore.getState().ingredient).toBe("Chicken");
    });

    act(() => {
      useFormStore.getState().setIngredient(null);
    });

    await waitFor(() => {
      expect(lastSearch).toContain("area=Italian");
      expect(lastSearch).not.toContain("ingredient");
    });
  });
});
