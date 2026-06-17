import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

import type { MealDetail } from "../../api/schemas";
import { RecommendationCard } from "./RecommendationCard";

const baseRecipe: MealDetail = {
  id: "52772",
  name: "Teriyaki Chicken Casserole",
  category: "Chicken",
  area: "Japanese",
  image: "https://example.com/img.jpg",
  instructions: "...",
  sourceUrl: "https://example.com/recipe",
  youtubeUrl: null,
  tags: [],
  ingredients: [],
};

function renderCard(overrides: Partial<React.ComponentProps<typeof RecommendationCard>> = {}) {
  const props = {
    recipe: baseRecipe,
    hasMoreIdeas: true,
    area: "Japanese",
    ingredient: "Chicken",
    onNewIdea: vi.fn(),
    onSave: vi.fn(),
    ...overrides,
  };
  const utils = render(
    <MemoryRouter
      future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
    >
      <RecommendationCard {...props} />
    </MemoryRouter>,
  );
  return { ...utils, props };
}

describe("RecommendationCard feedback", () => {
  it("shows Yes/No buttons under the recipe by default", () => {
    renderCard();
    expect(
      screen.getByText(/did it match your preference/i),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^yes$/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^no$/i })).toBeInTheDocument();
  });

  it("clicking Yes calls onSave(true) and swaps to the confirmation", async () => {
    const user = userEvent.setup();
    const { props } = renderCard();

    await user.click(screen.getByRole("button", { name: /^yes$/i }));

    expect(props.onSave).toHaveBeenCalledWith(true);
    expect(screen.getByText(/saved to history/i)).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /^yes$/i }),
    ).not.toBeInTheDocument();
  });

  it("clicking No calls onSave(false) and swaps to the confirmation", async () => {
    const user = userEvent.setup();
    const { props } = renderCard();

    await user.click(screen.getByRole("button", { name: /^no$/i }));

    expect(props.onSave).toHaveBeenCalledWith(false);
    expect(screen.getByText(/saved to history/i)).toBeInTheDocument();
  });

  it("resets the confirmation when the recipe id changes", async () => {
    const user = userEvent.setup();
    const { rerender } = renderCard();

    await user.click(screen.getByRole("button", { name: /^yes$/i }));
    expect(screen.getByText(/saved to history/i)).toBeInTheDocument();

    rerender(
      <MemoryRouter
        future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
      >
        <RecommendationCard
          recipe={{ ...baseRecipe, id: "999", name: "Different recipe" }}
          hasMoreIdeas={true}
          area="Japanese"
          ingredient="Chicken"
          onNewIdea={vi.fn()}
          onSave={vi.fn()}
        />
      </MemoryRouter>,
    );

    expect(screen.queryByText(/saved to history/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /^yes$/i })).toBeInTheDocument();
  });

  it("hides the feedback buttons under the dead-end card and still shows New-Idea-replacement UI", () => {
    renderCard({ hasMoreIdeas: false });
    expect(screen.getByText(/only match for those filters/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /new idea/i })).not.toBeInTheDocument();
  });
});
