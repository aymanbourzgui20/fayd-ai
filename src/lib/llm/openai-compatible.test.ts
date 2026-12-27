import { afterEach, describe, expect, it, vi } from "vitest";
import { answerWithFayd } from "@/lib/llm/openai-compatible";

const profile = {
  display_name: "Salma",
  educational_level: "2BAC",
  track: "PC",
  preferred_language: "fr",
  learning_goal: null,
};

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("answerWithFayd", () => {
  it("returns an explicitly labeled demo response without credentials in mock mode", async () => {
    vi.stubEnv("LLM_MOCK_MODE", "true");
    vi.stubEnv("LLM_BASE_URL", "");
    vi.stubEnv("LLM_API_KEY", "");
    vi.stubEnv("LLM_MODEL", "");

    await expect(answerWithFayd([], profile, "Mathématiques")).resolves.toMatchObject({
      mock: true,
      content: expect.stringContaining("Mode de démonstration"),
    });
  });

  it("reports missing gateway configuration instead of making a request", async () => {
    vi.stubEnv("LLM_MOCK_MODE", "false");
    vi.stubEnv("LLM_BASE_URL", "");
    vi.stubEnv("LLM_API_KEY", "");
    vi.stubEnv("LLM_MODEL", "");

    await expect(answerWithFayd([], profile, "Mathématiques")).rejects.toMatchObject({
      kind: "config",
    });
  });
});
