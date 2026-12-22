import { existsSync } from "node:fs";
import { readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { createArtifactStore } from "../../src/core/artifactStore.js";
import { runCommandStep } from "../../src/core/commandRunner.js";

describe("runCommandStep", () => {
  it("records raw command output once and removes terminal styling from excerpts", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-command-test-"));
    const store = await createArtifactStore(root, "run");

    const result = await runCommandStep(
      "stdout",
      {
        name: "stdout",
        command: "node -e \"process.stdout.write('\\u001b[32mhello\\u001b[39m')\"",
        required: true
      },
      root,
      store
    );

    expect(result.stdoutExcerpt).toBe("hello");
    expect(await readFile(path.join(store.commandLogsDir, "stdout.stdout.log"), "utf8"))
      .toBe("\u001b[32mhello\u001b[39m");

    await rm(root, { recursive: true, force: true });
  });

  it("honors custom artifact directories and disabled command log artifacts", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-command-artifacts-test-"));
    const store = await createArtifactStore(root, "run", {
      dir: "shipgate-output",
      logs: false,
      screenshots: true,
      traces: true
    });

    const result = await runCommandStep(
      "stdout",
      {
        name: "stdout",
        command: "node -e \"console.log('hello')\"",
        required: true
      },
      root,
      store
    );

    expect(result.status).toBe("passed");
    expect(result.artifacts).toEqual([]);
    expect(result.rawStdout).toContain("hello");
    expect(store.artifactsDir).toBe(path.join(root, "shipgate-output", "run"));
    expect(existsSync(store.commandLogsDir)).toBe(false);

    await rm(root, { recursive: true, force: true });
  });

  it("streams large output directly to log files without unbounded memory buffering", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-large-output-test-"));
    const store = await createArtifactStore(root, "run");

    // Generate ~50KB of output (larger than the 10KB bounded buffer)
    const line = "x".repeat(100);
    const lines = 500; // 500 * 101 bytes (with newline) ≈ 50KB
    const command = `node -e "for(let i=0;i<${lines};i++) console.log('${line}')"`

    const result = await runCommandStep(
      "large-output",
      {
        name: "large-output",
        command,
        required: true
      },
      root,
      store
    );

    // Verify the log file contains all output
    const stdoutLog = await readFile(path.join(store.commandLogsDir, "large-output.stdout.log"), "utf8");
    expect(stdoutLog.split("\n").length - 1).toBe(lines); // 500 lines

    // Verify excerpt is truncated (max 3000 chars after ANSI stripping)
    expect(result.stdoutExcerpt?.length ?? 0).toBeLessThanOrEqual(3100); // allow for truncation marker

    // Verify rawStdout is bounded (only last ~10KB kept)
    expect(result.rawStdout.length).toBeLessThanOrEqual(11000); // allow some overhead

    // Verify the end of the output is preserved in rawStdout
    expect(result.rawStdout).toContain(line);

    await rm(root, { recursive: true, force: true });
  });

  it("collects raw output in bounded buffers even when logs are disabled", async () => {
    const root = await mkdtemp(path.join(tmpdir(), "shipgate-no-logs-test-"));
    const store = await createArtifactStore(root, "run", {
      dir: "shipgate-output",
      logs: false,
      screenshots: true,
      traces: true
    });

    const result = await runCommandStep(
      "no-logs",
      {
        name: "no-logs",
        command: "node -e \"console.log('output without logs')\"",
        required: true
      },
      root,
      store
    );

    expect(result.rawStdout).toContain("output without logs");
    expect(result.rawStderr).toBe("");
    expect(existsSync(store.commandLogsDir)).toBe(false);

    await rm(root, { recursive: true, force: true });
  });
});
