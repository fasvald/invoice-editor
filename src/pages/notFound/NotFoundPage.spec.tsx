import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, it, expect } from "vitest";

import { NotFoundPage } from "./NotFoundPage.tsx";

describe("NotFoundPage", () => {
  it("should render 404 page", () => {
    render(
      <MemoryRouter>
        <NotFoundPage />
      </MemoryRouter>
    );

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText("Page Not Found")).toBeInTheDocument();
    expect(screen.getByText("Go to Invoices")).toBeInTheDocument();
    expect(screen.getByText("Back to Login")).toBeInTheDocument();
  });
});
