# CI & Tooling Modernization Plan

## Status: Outdated — Needs Migration

---

## 1. Migrate from Travis CI to GitHub Actions

**Severity: High**
**File:** `.travis.yml`

The core package uses Travis CI with Elm-specific tooling:

```yaml
language: elm
elm:
  - latest
elm_test: latest
elm_format: latest
script:
  - bash tests/run-tests.sh
```

Problems:
- Travis CI is largely deprecated for open-source
- References `elm` language, not `canopy`
- References `elm_test` and `elm_format` instead of Canopy equivalents
- GitHub Actions workflows already exist but only handle issue/PR expectations, not CI

### Action
- [ ] Create `.github/workflows/ci.yml` with:
  - Build step using the Canopy compiler
  - Run `tests/run-tests.sh` or equivalent Canopy test command
  - Lint/format check using Canopy's `fmt` command
- [ ] Remove `.travis.yml` after migration
- [ ] Update test runner script to use `canopy test` instead of `elm-test`

---

## 2. Test Runner Script

**Severity: Medium**
**File:** `tests/run-tests.sh` (referenced by Travis but may need updating)

The test runner likely still invokes Elm tooling. It should use the Canopy compiler's built-in test runner (`canopy test`).

### Action
- [ ] Audit `tests/run-tests.sh` for Elm references
- [ ] Update to use `canopy test` command
- [ ] Ensure all 17 test files are discovered and executed
- [ ] Add exit code handling for CI failure detection

---

## 3. Add Canopy Format Check

**Severity: Low**

The compiler has a `fmt` command. Core package should enforce consistent formatting.

### Action
- [ ] Add `canopy fmt --check` to CI pipeline
- [ ] Run initial format pass on all `.can` files
- [ ] Document formatting expectations in CONTRIBUTING.md
