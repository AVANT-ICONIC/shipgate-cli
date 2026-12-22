# Recommended Tester Flow for shipgate-cli

This document describes the recommended tester flow for shipgate-cli: install a specific version, run `shipgate init`, run `shipgate verify --fresh`, then upgrade intentionally when asked.

## Install a Specific Version

Install shipgate-cli from a GitHub Release tarball using your package manager:

**Global install (system-wide):**

```bash
npm install -g https://github.com/AVANT-ICONIC/shipgate-cli/releases/download/v0.1.1/shipgate-cli-0.1.1.tgz
```

or

```bash
pnpm add -g https://github.com/AVANT-ICONIC/shipgate-cli/releases/download/v0.1.1/shipgate-cli-0.1.1.tgz
```

**Project-local install:**

```bash
npm install -D https://github.com/AVANT-ICONIC/shipgate-cli/releases/download/v0.1.1/shipgate-cli-0.1.1.tgz
```

or

```bash
pnpm add -D https://github.com/AVANT-ICONIC/shipgate-cli/releases/download/v0.1.1/shipgate-cli-0.1.1.tgz
```

## Run `shipgate init`

Initialize the project with shipgate:

```bash
shipgate init --profile vite
```

This creates `shipgate.config.ts`, `AGENTS.md`, `VERIFY.md`, and a starter smoke test where useful.

## Run `shipgate verify --fresh`

Verify the project from a clean state:

```bash
shipgate verify --fresh
```

This copies the project to a clean temporary workspace, installs dependencies from the lockfile, runs configured typecheck, lint, test, build, and custom commands, starts the app when browser or API flows need it, checks browser, API, CLI, and file smoke flows, captures command logs, browser screenshots, traces, console errors, page errors, and app network failures, writes a markdown report and JSON result, and writes a repair prompt when verification fails.

## Upgrade Intentionally When Asked

When a new tester release is available, update shipgate intentionally:

```bash
shipgate update
# Review the printed update command, then run:
shipgate update --yes
```

Or for a specific version:

```bash
shipgate update --target 0.1.2
shipgate update --target 0.1.2 --yes
```

Once the package is published to npm, the normal install path will be:

```bash
pnpm add -D @shipgate/cli
pnpm exec shipgate init --profile vite
pnpm exec shipgate verify --fresh
```

And updates:

```bash
shipgate update
shipgate update --yes
```
