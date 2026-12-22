# Changelog for todo-shipgate-cli-271934eb73

## Do not silently auto-update on CLI startup

**Status: DONE**

The CLI already did not perform silent auto-updates on startup. The `shipgate update` command exists as an explicit opt-in mechanism for users to check for and apply updates.

### Changes

- Added test `tests/unit/noAutoUpdate.test.ts` verifying that:
  - `shipgate init` makes no network calls to GitHub API
  - `shipgate update --target <explicit-version>` makes no network calls to GitHub API
  - `shipgate update --target latest` (explicit opt-in) does make a network call to GitHub API to fetch the latest release tag
- Updated TODO.md to mark the item as complete

### Verification

The test proves that no auto-update check occurs during normal CLI operations. Network calls to the GitHub releases API are only made when the user explicitly runs `shipgate update` with `--target latest` (the default for that command).
