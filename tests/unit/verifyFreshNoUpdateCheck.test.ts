import { mkdirSync, writeFileSync } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { loadConfig } from "../../src/config/loadConfig.js";
import { runVerification } from "../../src/core/runner.js";

// Store original fetch
const originalFetch = global.fetch;

describe("verify --fresh never performs network update checks", () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  let testRoot: string;

  beforeEach(async () => {
    // Create a minimal project fixture
    testRoot = await mkdtemp(path.join(tmpdir(), "shipgate-verify-fresh-no-update-"));
    mkdirSync(path.join(testRoot, "src"), { recursive: true });
    writeFileSync(path.join(testRoot, "package.json"), JSON.stringify({ name: "test-project", private: true, type: "module" }, null, 2) + "\n");
    writeFileSync(path.join(testRoot, "README.md"), "# Test Project\n");
    writeFileSync(path.join(testRoot, "src", "index.ts"), "export const test = true;\n");
    writeFileSync(path.join(testRoot, "shipgate.config.json"), JSON.stringify({
      packageManager: "npm",
      commands: { test: "node -e \"process.exit(0)\"", build: "node -e \"process.exit(0)\"" }
    }, null, 2) + "\n");

    // Mock global fetch to track any network calls
    // Use a partial mock that satisfies the fetch signature for our test purposes
    fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const response = new Response(JSON.stringify({}), { status: 200 });
      return response;
    });
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  afterEach(async () => {
    global.fetch = originalFetch;
    await rm(testRoot, { recursive: true, force: true });
  });

  it("makes no network calls to GitHub API or npm registry during verify --fresh", async () => {
    const loaded = await loadConfig(testRoot);
    await runVerification(testRoot, loaded.config, { fresh: true, configDir: path.dirname(loaded.path) });

    // Verify fetch was never called for update checks
    const updateCheckUrls = fetchMock.mock.calls.filter((call) => {
      const url = call[0] as string;
      return url.includes("api.github.com") || url.includes("registry.npmjs.org");
    });

    expect(updateCheckUrls).toHaveLength(0);
  });

  it("makes no network calls to GitHub API or npm registry during verify (non-fresh)", async () => {
    const loaded = await loadConfig(testRoot);
    await runVerification(testRoot, loaded.config, { fresh: false, configDir: path.dirname(loaded.path) });

    // Verify fetch was never called for update checks
    const updateCheckUrls = fetchMock.mock.calls.filter((call) => {
      const url = call[0] as string;
      return url.includes("api.github.com") || url.includes("registry.npmjs.org");
    });

    expect(updateCheckUrls).toHaveLength(0);
  });
});
