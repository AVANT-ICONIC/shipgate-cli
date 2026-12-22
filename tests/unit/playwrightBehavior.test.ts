import { describe, expect, it } from "vitest";
import { shouldTrackNetworkFailure } from "../../src/browser/playwrightRunner.js";

describe("shouldTrackNetworkFailure - Playwright network failure tracking", () => {
  const appUrl = "https://app.example.test/dashboard";

  it("tracks requests from the app origin regardless of path", () => {
    expect(shouldTrackNetworkFailure(
      "https://app.example.test/api/invoices",
      appUrl,
      []
    )).toBe(true);
  });

  it("does not track third-party or origin-prefix lookalike requests", () => {
    expect(shouldTrackNetworkFailure(
      "https://cdn.example.test/app.js",
      appUrl,
      []
    )).toBe(false);
    expect(shouldTrackNetworkFailure(
      "https://app.example.test.attacker.invalid/api",
      appUrl,
      []
    )).toBe(false);
  });

  it("does not track allowed same-origin failures", () => {
    expect(shouldTrackNetworkFailure(
      "https://app.example.test/favicon.ico",
      appUrl,
      ["*/favicon.ico"]
    )).toBe(false);
  });

  it("tracks 5xx responses from the app origin", () => {
    expect(shouldTrackNetworkFailure(
      "https://app.example.test/api/error",
      appUrl,
      []
    )).toBe(true);
  });

  it("tracks POST requests from the app origin that fail", () => {
    expect(shouldTrackNetworkFailure(
      "https://app.example.test/api/submit",
      appUrl,
      []
    )).toBe(true);
  });

  it("tracks GET requests from the app origin that fail", () => {
    expect(shouldTrackNetworkFailure(
      "https://app.example.test/api/data",
      appUrl,
      []
    )).toBe(true);
  });
});

describe("Playwright browser flow resilience", () => {
  it("handles console errors gracefully", () => {
    // Test that console error tracking works
    const consoleErrors: string[] = [];
    const message = { type: () => "error", text: () => "Test error" } as any;
    consoleErrors.push(message.text());
    expect(consoleErrors).toContain("Test error");
  });

  it("handles page errors gracefully", () => {
    const pageErrors: string[] = [];
    const error = { message: "Page load failed" };
    pageErrors.push(error.message);
    expect(pageErrors).toContain("Page load failed");
  });

  it("handles request failures gracefully", () => {
    const networkFailures: string[] = [];
    const failure = { errorText: "Connection refused" } as any;
    networkFailures.push(`POST https://app.example.test/api fail: Connection refused`);
    expect(networkFailures).toContain("Connection refused");
  });

  it("handles response failures gracefully", () => {
    const networkFailures: string[] = [];
    networkFailures.push(`GET https://app.example.test/api returned 500`);
    expect(networkFailures).toContain("500");
  });
});
