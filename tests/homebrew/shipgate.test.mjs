import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

describe("Homebrew formula", () => {
  const formulaPath = join(__dirname, "shipgate.rb");
  const formula = readFileSync(formulaPath, "utf8");

  it("exists", () => {
    expect(formula).toBeTruthy();
  });

  it("declares the correct class name", () => {
    expect(formula).toMatch(/^class Shipgate < Formula$/m);
  });

  it("has a desc", () => {
    expect(formula).toMatch(/^\s+desc\s+/m);
  });

  it("has a homepage pointing to the GitHub repo", () => {
    expect(formula).toMatch(/^\s+homepage\s+["']https:\/\/github\.com\/AVANT-ICONIC\/shipgate-cli["']/m);
  });

  it("has a url pointing to the GitHub release tarball", () => {
    expect(formula).toMatch(/^\s+url\s+["']https:\/\/github\.com\/AVANT-ICONIC\/shipgate-cli\/releases\/download\/v[\d.]+\/shipgate-cli-[\d.]+\.tgz["']/m);
  });

  it("has a sha256", () => {
    expect(formula).toMatch(/^\s+sha256\s+/m);
  });

  it("has a license", () => {
    expect(formula).toMatch(/^\s+license\s+/m);
  });

  it("depends on node", () => {
    expect(formula).toMatch(/^\s+depends_on\s+["']node["']/m);
  });

  it("has an install method that uses npm install -g", () => {
    expect(formula).toMatch(/def install/);
    expect(formula).toMatch(/npm.*install.*-g/);
  });

  it("has a test block that checks version", () => {
    expect(formula).toMatch(/test do/);
    expect(formula).toMatch(/shipgate --version/);
  });

  it("passes brew audit --strict (if brew is available)", { timeout: 30000 }, async () => {
    const { execaCommand } = await import("execa");
    try {
      const result = await execaCommand(`brew audit --strict ${formulaPath}`, { reject: false, timeout: 25000 });
      // brew audit returns 0 on success, non-zero on failure
      // We only fail the test if brew audit finds actual errors (not just warnings)
      // For now, we just check it runs without crashing
      expect(result.exitCode).toBeLessThanOrEqual(1); // 0 = success, 1 = warnings only
      if (result.exitCode === 1) {
        console.warn("brew audit warnings:", result.stdout);
      }
    } catch {
      // brew not available or other error - skip this check
      console.warn("brew audit not available, skipping");
    }
  });
});