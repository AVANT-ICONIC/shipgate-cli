# Changelog for todo-shipgate-cli-05544bcf3b

## Stream command output directly to log files

- Modified `src/core/commandRunner.ts` to stream stdout/stderr directly to log files instead of buffering all output in memory.
- Added `BoundedBuffer` class to collect only the last ~10KB of output for excerpts and raw output return values, preventing unbounded memory growth.
- When `store.logsEnabled` is true, output is streamed to `.stdout.log` and `.stderr.log` files via write streams.
- When `store.logsEnabled` is false, output is still collected in bounded buffers for the `rawStdout`/`rawStderr` return values, but not written to disk.
- This change ensures that commands producing large amounts of output (e.g., build logs, test output) no longer consume unbounded memory.
