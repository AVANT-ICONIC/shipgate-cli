# Verification Protocol

This project is accepted only when this command passes:

    shipgate verify --fresh

Do not claim completion based only on local dev server behavior, partial tests, or non-fresh verification.

## Required Checks

- clean install
- typecheck
- lint if configured
- tests if configured
- production build
- app start if configured
- smoke flows
- no browser console errors
- no page errors
- no unexpected failed app requests

## Reports

Latest report:

    .shipgate/latest-report.md

Latest repair prompt:

    .shipgate/latest-repair-prompt.md
