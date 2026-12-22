import { defineShipGateConfig } from "@shipgate/cli";

export default defineShipGateConfig({
  profile: "node-cli",
  packageManager: "pnpm",
  commands: {
    install: "pnpm install --frozen-lockfile",
    typecheck: "pnpm typecheck",
    lint: "pnpm lint",
    test: "pnpm test",
    build: "pnpm build"
  },
  flows: [
    {
      name: "cli help works",
      kind: "cli",
      command: "node dist/cli.js --help",
      expect: {
        exitCode: 0,
        stdoutIncludes: ["Usage"]
      }
    }
  ],
  requiredFiles: ["README.md", "package.json"],
  discovery: {
    enabled: false
  }
});
