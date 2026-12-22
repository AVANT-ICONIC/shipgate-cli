import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { describe, expect, it } from "vitest";
import { resolveApiFlowUrl, runApiFlow } from "../../src/checks/apiCheck.js";

describe("api checks", () => {
  it("resolves relative API flow URLs against the configured app URL", () => {
    expect(resolveApiFlowUrl("/health", "http://127.0.0.1:4173")).toBe("http://127.0.0.1:4173/health");
  });

  it("keeps absolute API flow URLs unchanged", () => {
    expect(resolveApiFlowUrl("https://api.example.test/status", "http://127.0.0.1:4173"))
      .toBe("https://api.example.test/status");
  });

  it("requires app.url for relative API flow URLs", () => {
    expect(() => resolveApiFlowUrl("/health")).toThrow(
      'API flow URL "/health" is relative, but no app.url is configured.'
    );
  });

  it("times out when a response body never finishes", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/plain" });
      response.write("partial");
    });

    try {
      await new Promise<void>((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
      });

      const port = (server.address() as AddressInfo).port;
      const result = await Promise.race([
        runApiFlow({
          name: "hanging body",
          kind: "api",
          url: `http://127.0.0.1:${port}`,
          timeoutMs: 50
        }),
        new Promise<"hung">((resolve) => setTimeout(() => resolve("hung"), 1000))
      ]);

      expect(result).not.toBe("hung");
      if (result !== "hung") {
        expect(result.status).toBe("failed");
      }
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  it("succeeds with small response body within limit", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/plain" });
      response.end("Hello, world!");
    });

    try {
      await new Promise<void>((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
      });

      const port = (server.address() as AddressInfo).port;
      const result = await runApiFlow({
        name: "small body",
        kind: "api",
        url: `http://127.0.0.1:${port}`,
        maxResponseBodyBytes: 1024
      });

      expect(result.status).toBe("passed");
      expect(result.details?.bodyExcerpt).toBe("Hello, world!");
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  it("fails when response body exceeds maxResponseBodyBytes limit", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/plain" });
      // Send 1KB, but limit is 100 bytes
      response.end("A".repeat(1024));
    });

    try {
      await new Promise<void>((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
      });

      const port = (server.address() as AddressInfo).port;
      const result = await runApiFlow({
        name: "large body",
        kind: "api",
        url: `http://127.0.0.1:${port}`,
        maxResponseBodyBytes: 100
      });

      expect(result.status).toBe("failed");
      expect(result.error).toContain("exceeds maximum size");
      expect(result.error).toContain("100 bytes");
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  });

  it("uses default limit when maxResponseBodyBytes not specified", async () => {
    const server = createServer((_request, response) => {
      response.writeHead(200, { "content-type": "text/plain" });
      response.end("OK");
    });

    try {
      await new Promise<void>((resolve, reject) => {
        server.once("error", reject);
        server.listen(0, "127.0.0.1", resolve);
      });

      const port = (server.address() as AddressInfo).port;
      const result = await runApiFlow({
        name: "default limit",
        kind: "api",
        url: `http://127.0.0.1:${port}`
      });

      expect(result.status).toBe("passed");
    } finally {
      server.closeAllConnections();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
      });
    }
  });
});