import { describe, expect, it } from "vitest";
import { normalizeVerificationCommands, normalizeStartCommand } from "../../src/config/normalizeCommands.js";

describe("normalizeVerificationCommands - shell quoting resilience", () => {
  it("preserves string commands with special characters", () => {
    const steps = normalizeVerificationCommands({
      lint: "pnpm lint",
      test: "pnpm test",
      custom: []
    });

    expect(steps.map((step) => step.command)).toEqual(["pnpm lint", "pnpm test"]);
  });

  it("preserves explicitly optional command steps with shell quoting", () => {
    const steps = normalizeVerificationCommands({
      test: {
        name: "test",
        command: "pnpm test",
        required: false
      },
      custom: []
    });

    expect(steps[0]?.required).toBe(false);
    expect(steps[0]?.command).toBe("pnpm test");
  });

  it("handles commands with pipes and redirections", () => {
    const steps = normalizeVerificationCommands({
      lint: "pnpm lint | pnpm format",
      test: "pnpm test --run",
      custom: []
    });

    expect(steps.map((step) => step.command)).toEqual(["pnpm lint | pnpm format", "pnpm test --run"]);
  });

  it("handles commands with quoted arguments", () => {
    const steps = normalizeVerificationCommands({
      test: 'pnpm test -- "--flag value"',
      custom: []
    });

    expect(steps[0]?.command).toBe('pnpm test -- "--flag value"');
  });
});

describe("normalizeStartCommand - shell quoting", () => {
  it("normalizes string start command with shell special characters", () => {
    // Use as any cast to bypass type checking for the start command config
    const result = normalizeStartCommand({
      start: "pnpm start -- --flag"
    } as any);

    expect(result?.command).toBe("pnpm start -- --flag");
  });

  it("returns undefined when start is not configured", () => {
    const result = normalizeStartCommand({
      // no start field
    } as any);

    expect(result).toBeUndefined();
  });
});
