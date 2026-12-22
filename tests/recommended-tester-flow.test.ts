import { describe, expect, it } from "vitest";
import { readFile } from "node:fs/promises";

describe("recommended tester flow", () => {
  it("TODO.md should have the recommended tester flow item checked", async () => {
    const content = await readFile(
      "/Users/valunex/Desktop/GitHub/apex-nexus-work/runs/agent-runs/night01/projects/shipgate-cli/gen-todo-shipgate-cli-3cb72fe297/TODO.md",
      "utf8"
    );
    expect(content).toContain("- [x] Document the recommended tester flow: install a specific version, run `shipgate init`, run `shipgate verify --fresh`, then upgrade intentionally when asked.");
  });

  it(".ledger/changelog/todo-shipgate-cli-3cb72fe297.md should document the recommended tester flow", async () => {
    const content = await readFile(
      "/Users/valunex/Desktop/GitHub/apex-nexus-work/runs/agent-runs/night01/projects/shipgate-cli/gen-todo-shipgate-cli-3cb72fe297/.ledger/changelog/todo-shipgate-cli-3cb72fe297.md",
      "utf8"
    );
    expect(content).toContain("install a specific version");
    expect(content).toContain("shipgate init");
    expect(content).toContain("shipgate verify --fresh");
    expect(content).toContain("upgrade intentionally when asked");
  });
});
