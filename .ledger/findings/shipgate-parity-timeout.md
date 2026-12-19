## scripts/run-tests.mjs is missing
The lane brief's single-test runner does not exist in this checkout.
EVIDENCE: `ls scripts` shows only cleanroom-parity.mjs, cleanroom-parity.d.mts and release-github.mjs; `node scripts/run-tests.mjs tests/policies/cleanroom/parityHarness.test.ts` fails with "Cannot find module .../scripts/run-tests.mjs".
## tools/lane-precheck.mjs is missing
The merge gate's precheck entry point does not exist in this checkout.
EVIDENCE: `node tools/lane-precheck.mjs` fails with "Cannot find module .../tools/lane-precheck.mjs".
