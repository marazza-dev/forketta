import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";

import { App } from "../App";

describe("App scaffold", () => {
  it("renders the Forketta name and the Step 1 heading", async () => {
    const client = new QueryClient();
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter
          initialEntries={["/step/1"]}
          future={{ v7_startTransition: true, v7_relativeSplatPath: true }}
        >
          <App />
        </MemoryRouter>
      </QueryClientProvider>,
    );

    expect(screen.getByText("Forketta")).toBeInTheDocument();
    expect(
      await screen.findByRole("heading", { name: /what cuisine/i }),
    ).toBeInTheDocument();
  });
});
