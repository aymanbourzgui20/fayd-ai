import { describe, expect, it } from "vitest";
import { tutorRequestSchema } from "@/lib/validation/tutor";

describe("tutorRequestSchema", () => {
  it("accepts a valid student message", () => {
    const result = tutorRequestSchema.safeParse({
      clientMessageId: "d9428888-122b-11e1-b85c-61cd3cbb3210",
      content: "Explique-moi les limites.",
      subject: "Mathématiques",
    });

    expect(result.success).toBe(true);
  });

  it("accepts optional exercise context for guided tutoring", () => {
    const result = tutorRequestSchema.safeParse({
      clientMessageId: "d9428888-122b-11e1-b85c-61cd3cbb3210",
      content: "Donne-moi un indice.",
      subject: "Physique-Chimie",
      chapter: "Dipôles RC, RL et RLC",
      exerciseContext: {
        exerciseId: "ex-pc-elec-1",
        chapterTitle: "Dipôles RC, RL et RLC",
        prompt: "Calculer la constante de temps.",
        studentAttempt: "0.02",
        mode: "check",
      },
    });

    expect(result.success).toBe(true);
  });

  it("rejects blank content and unknown subjects", () => {
    const result = tutorRequestSchema.safeParse({
      clientMessageId: "d9428888-122b-11e1-b85c-61cd3cbb3210",
      content: "   ",
      subject: "Biologie",
    });

    expect(result.success).toBe(false);
  });
});
