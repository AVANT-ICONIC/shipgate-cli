import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { Command } from "commander";
import { registerInitCommand } from "../../src/commands/init.js";
import { registerUpdateCommand } from "../../src/commands/update.js";

function createFetchMock() {
  const mockFn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input.toString();
    if (url.includes("api.github.com")) {
      return new Response(JSON.stringify([{ tag_name: "v0.1.2", draft: false }]), {
        status: 200,
        headers: { "content-type": "application/json" }
      });
    }
    return new Response("", { status: 404 });
  });
  // Attach static properties that fetch has
  (mockFn as any).preconnect = vi.fn();
  return mockFn;
}

describe("no auto-update on CLI startup", () => {
  let originalFetch: typeof fetch;
  let fetchMock: ReturnType<typeof createFetchMock>;

  beforeEach(() => {
    originalFetch = global.fetch;
    fetchMock = createFetchMock();
    global.fetch = fetchMock as any;
  });

  afterEach(() => {
    global.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it("does not make network calls when running init command", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-no-auto-update-init-"));

    const program = new Command();
    program.name("shipgate");
    registerInitCommand(program);

    // Run init command programmatically with --force to avoid prompts
    await program.parseAsync(["init", "--force", "--profile", "node-cli"], { from: "user" });

    // Verify no fetch calls were made to GitHub API
    const githubCalls = fetchMock.mock.calls.filter((call) =>
      typeof call[0] === "string" && call[0].includes("api.github.com")
    );
    expect(githubCalls).toHaveLength(0);

    await rm(root, { recursive: true, force: true });
  });

  it("only makes network calls when explicitly running update command with latest target", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-update-network-"));
    await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "test-project" }));

    const program = new Command();
    program.name("shipgate");
    registerUpdateCommand(program);

    // Run update command with --target latest (default)
    await program.parseAsync(["update", "--target", "latest"], { from: "user" });

    // Verify fetch was called to GitHub API
    const githubCalls = fetchMock.mock.calls.filter((call) =>
      typeof call[0] === "string" && call[0].includes("api.github.com")
    );
    expect(githubCalls).toHaveLength(1);

    await rm(root, { recursive: true, force: true });
  });

  it("does not make network calls when running update command with explicit version", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-update-explicit-"));
    await writeFile(path.join(root, "package.json"), JSON.stringify({ name: "test-project" }));

    const program = new Command();
    program.name("shipgate");
    registerUpdateCommand(program);

    // Run update command with explicit version (not "latest")
    await program.parseAsync(["update", "--target", "v0.1.1"], { from: "user" });

    // Verify no fetch calls were made to GitHub API
    const githubCalls = fetchMock.mock.calls.filter((call) =>
      typeof call[0] === "string" && call[0].includes("api.github.com")
    );
    expect(githubCalls).toHaveLength(0);

    await rm(root, { recursive: true, force: true });
  });
});
