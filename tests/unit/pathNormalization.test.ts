import { describe, expect, it } from "vitest";
import path from "node:path";
import { toPosixPath } from "../../src/utils/paths.js";
import { isInsidePath, isAbsolutePath, resolveLocalPath } from "../../src/utils/pathSafety.js";

describe("toPosixPath - Windows and Linux path normalization", () => {
  it("converts Windows backslash paths to forward slashes", () => {
    expect(toPosixPath("C:\\Users\\test\\file.txt")).toBe("C:/Users/test/file.txt");
    expect(toPosixPath("C:\\folder\\subfolder\\file.txt")).toBe("C:/folder/subfolder/file.txt");
  });

  it("converts macOS/Linux paths keeping forward slashes", () => {
    expect(toPosixPath("/Users/test/file.txt")).toBe("/Users/test/file.txt");
    expect(toPosixPath("/home/user/file.txt")).toBe("/home/user/file.txt");
  });

  it("handles mixed path separators", () => {
    expect(toPosixPath("/Users/test\\\\file.txt")).toBe("/Users/test/file.txt");
    expect(toPosixPath("C:\\Users/test/file.txt")).toBe("C:/Users/test/file.txt");
  });

  it("handles root paths", () => {
    expect(toPosixPath("/")).toBe("/");
    expect(toPosixPath("C:")).toBe("C:/");
  });
});

describe("isInsidePath - path containment detection", () => {
  it("resolves relative paths inside the allowed root", () => {
    const root = path.resolve("/tmp/project");

    expect(isInsidePath(root, path.join(root, "dist"))).toBe(true);
    expect(isInsidePath(root, path.join(root, "dist", "index.js"))).toBe(true);
  });

  it("rejects parent path escapes", () => {
    const root = path.resolve("/tmp/project");

    expect(isInsidePath(root, path.join(root, "..", "outside.txt"))).toBe(false);
    expect(isInsidePath(root, path.join(root, "../outside.txt"))).toBe(false);
  });

  it("handles equal paths", () => {
    const root = path.resolve("/tmp/project");
    expect(isInsidePath(root, root)).toBe(true);
  });
});

describe("isAbsolutePath - cross-platform absolute path detection", () => {
  it("detects Unix absolute paths", () => {
    expect(isAbsolutePath("/tmp/file.txt")).toBe(true);
    expect(isAbsolutePath("/home/user/file.txt")).toBe(true);
  });

  it("detects Windows absolute paths", () => {
    expect(isAbsolutePath("C:\\tmp\\file.txt")).toBe(true);
    expect(isAbsolutePath("C:/tmp/file.txt")).toBe(true);
  });

  it("rejects relative paths", () => {
    expect(isAbsolutePath("file.txt")).toBe(false);
    expect(isAbsolutePath("dist/index.js")).toBe(false);
  });
});

describe("resolveLocalPath - project-local path validation", () => {
  it("resolves relative paths inside the allowed root", () => {
    const root = path.resolve("/tmp/project");
    const project = path.join(root, "packages", "app");

    const result = resolveLocalPath(project, "dist/index.js", "file");
    expect(result).toBe(path.join(project, "dist", "index.js"));
  });

  it("rejects absolute paths", () => {
    const root = path.resolve("/tmp/project");

    expect(() => resolveLocalPath(root, "/tmp/project/file.txt", "file")).toThrow(
      "must be a relative path"
    );
  });

  it("rejects Windows-style absolute paths", () => {
    const root = path.resolve("/tmp/project");

    expect(() => resolveLocalPath(root, "C:\\tmp\\file.txt", "file")).toThrow(
      "must be a relative path"
    );
  });

  it("rejects parent path escapes with ..", () => {
    const root = path.resolve("/tmp/project");
    const project = path.join(root, "packages", "app");

    expect(() => resolveLocalPath(project, "../outside.txt", "file")).toThrow(
      "must resolve inside"
    );
  });

  it("allows cwd movement inside a workspace root", () => {
    const workspace = path.resolve("/tmp/workspace");
    const project = path.join(workspace, "packages", "app");

    expect(resolveLocalPath(project, "../..", "cwd", workspace)).toBe(workspace);
  });

  it("rejects cwd movement outside workspace root", () => {
    const workspace = path.resolve("/tmp/workspace");
    const project = path.join(workspace, "packages", "app");

    expect(() => resolveLocalPath(project, "../../..", "cwd", workspace)).toThrow(
      "must resolve inside"
    );
  });
});
