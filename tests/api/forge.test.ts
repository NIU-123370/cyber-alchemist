import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock dependencies
vi.mock("@/lib/db", () => ({
  query: vi.fn(),
}));

vi.mock("@/lib/ai", () => ({
  forgeAchievement: vi.fn(),
}));

describe("POST /api/forge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should return 400 if text is missing", async () => {
    const { POST } = await import("@/app/api/forge/route");
    const { query } = await import("@/lib/db");

    const request = new Request("http://localhost/api/forge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: "test-123" }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("缺少必要参数");
  });

  it("should return 400 if sessionId is missing", async () => {
    const { POST } = await import("@/app/api/forge/route");

    const request = new Request("http://localhost/api/forge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "test input" }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("缺少必要参数");
  });

  it("should return 400 if text exceeds 200 chars", async () => {
    const { POST } = await import("@/app/api/forge/route");

    const request = new Request("http://localhost/api/forge", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: "a".repeat(201), sessionId: "test-123" }),
    });

    const response = await POST(request as any);
    const data = await response.json();

    expect(response.status).toBe(400);
    expect(data.error).toBe("输入内容过长，请控制在200字以内");
  });
});
