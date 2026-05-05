import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import RarityBadge from "@/components/RarityBadge";

describe("RarityBadge", () => {
  it("renders R rarity correctly", () => {
    render(<RarityBadge rarity="R" />);
    expect(screen.getByText("R")).toBeInTheDocument();
  });

  it("renders SR rarity correctly", () => {
    render(<RarityBadge rarity="SR" />);
    expect(screen.getByText("SR")).toBeInTheDocument();
  });

  it("renders SSR rarity correctly", () => {
    render(<RarityBadge rarity="SSR" />);
    expect(screen.getByText("SSR")).toBeInTheDocument();
  });

  it("renders UR rarity correctly", () => {
    render(<RarityBadge rarity="UR" />);
    expect(screen.getByText("UR")).toBeInTheDocument();
  });
});
