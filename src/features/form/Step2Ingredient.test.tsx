import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Step2Ingredient } from "./Step2Ingredient";
import { useFormStore } from "./formStore";

vi.mock("../../api/mealdb", () => ({
  listIngredients: vi.fn().mockResolvedValue([
    "Beef",
    "Chicken",
    "Chicken Breast",
    "Chicken Stock",
    "Garlic",
    "Salt",
  ]),
}));

function renderStep2() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <Step2Ingredient />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

async function waitForList() {
  const input = (await screen.findByRole("combobox", {
    name: /ingredient/i,
  })) as HTMLInputElement;
  await waitFor(() => expect(input).not.toBeDisabled());
  return input;
}

describe("Step2Ingredient autocomplete", () => {
  beforeEach(() => {
    useFormStore.getState().reset();
  });

  it("shows only matching ingredients as the user types", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "chick");

    const listbox = await screen.findByRole("listbox");
    const options = within(listbox).getAllByRole("option");
    const labels = options.map((o) => o.textContent);
    expect(labels).toEqual(["Chicken", "Chicken Breast", "Chicken Stock"]);
  });

  it("commits a selection on ArrowDown + Enter and stores it", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "chick");
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");

    expect(input.value).toBe("Chicken Breast");
    expect(useFormStore.getState().ingredient).toBe("Chicken Breast");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("commits a selection on click", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "ch");
    await user.click(screen.getByRole("option", { name: "Chicken Stock" }));

    expect(useFormStore.getState().ingredient).toBe("Chicken Stock");
    expect(input.value).toBe("Chicken Stock");
  });

  it("closes the popup on Escape without committing", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "chick");
    expect(screen.getByRole("listbox")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(useFormStore.getState().ingredient).toBeNull();
  });

  it("shows a no-results message for queries that match nothing", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "xyzzy");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByText(/no ingredients match/i)).toBeInTheDocument();
  });

  it("clears the stored selection when the user edits the committed value", async () => {
    const user = userEvent.setup();
    renderStep2();
    const input = await waitForList();

    await user.type(input, "salt");
    await user.keyboard("{ArrowDown}{Enter}");
    expect(useFormStore.getState().ingredient).toBe("Salt");

    await user.type(input, "x");
    expect(useFormStore.getState().ingredient).toBeNull();
  });

  it("keeps the Next button disabled until an ingredient is committed", async () => {
    const user = userEvent.setup();
    renderStep2();
    await waitForList();

    const next = screen.getByRole("button", { name: /find me a recipe/i });
    expect(next).toBeDisabled();

    const input = screen.getByRole("combobox", { name: /ingredient/i });
    await user.type(input, "beef");
    expect(next).toBeDisabled(); // typed but not committed
    await user.keyboard("{ArrowDown}{Enter}");
    expect(next).toBeEnabled();
  });
});
