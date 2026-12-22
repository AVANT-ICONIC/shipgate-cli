# Changelog for gen-todo-shipgate-cli-3da6b8384c

## Add maximum API response-body capture limits so huge responses cannot consume unbounded memory

### Changes

- Added `maxResponseBodyBytes` optional property to `apiFlowSchema` in `src/config/schema.ts`
- Updated `runApiFlow` function in `src/checks/apiCheck.ts` to enforce body size limits using streaming fetch with TextDecoder
- Added `DEFAULT_MAX_RESPONSE_BODY_BYTES` constant (10 MB) as the default limit
- Added 4 new tests in `tests/unit/apiCheck.test.ts` to verify the limit enforcement

### Implementation Details

The implementation uses a streaming approach to read the response body in chunks, tracking the total bytes read. If the response exceeds the configured limit (or the default 10 MB), an error is thrown indicating the size violation.

Key changes:
1. Schema: Added `maxResponseBodyBytes?: number` to `apiFlowSchema`
2. Implementation: Modified `runApiFlow` to use `response.body?.getReader()` for streaming reads with byte counting
3. Error handling: Throws descriptive error when limit is exceeded

### Tests Added

1. `succeeds with small response body within limit` - verifies normal operation with a body under the limit
2. `fails when response body exceeds maxResponseBodyBytes limit` - verifies limit enforcement with a body exceeding the limit
3. `uses default limit when maxResponseBodyBytes not specified` - verifies the 10 MB default is applied