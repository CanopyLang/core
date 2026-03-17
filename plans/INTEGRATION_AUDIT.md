# Integration Audit: canopy/core <-> Compiler

## Status: Needs Attention

This document captures integration issues between `packages/canopy/core` and the `compiler`.

---

## 1. Compiler's Own canopy.json Still References `elm/*`

**Severity: Medium**
**File:** `compiler/canopy.json`

The compiler's own project file still uses legacy Elm package names:

```json
"dependencies": {
    "direct": {
        "elm/core": "1.0.5",    // should be canopy/core
        "elm/html": "1.0.0",    // should be canopy/html
        "elm/json": "1.1.3"     // should be canopy/json
    },
    "indirect": {
        "elm/virtual-dom": "1.0.3"  // should be canopy/virtual-dom
    }
}
```

The compiler already has an `Upgrade.hs` module (`canopy-terminal/src/Upgrade.hs`) that converts `elm/core` -> `canopy/core` for user projects. The compiler should eat its own dog food.

### Action
- [ ] Run the compiler's own `upgrade` command on `compiler/canopy.json`
- [ ] Or manually update all `elm/*` references to `canopy/*`
- [ ] Verify the compiler still self-compiles after the change

---

## 2. Runtime Error Messages Reference Elm URLs

**Severity: Medium**
**File:** `compiler/packages/canopy-core/src/Generate/JavaScript/Runtime.hs`

Lines 764 and 797 contain hardcoded Elm URLs:
- `https://package.elm-lang.org/packages/elm/core/latest/Basics#==`
- `https://github.com/elm/core/blob/1.0.0/hints/`

### Action
- [ ] Replace with Canopy-equivalent URLs or documentation references
- [ ] Audit all of `Runtime.hs` for other Elm references

---

## 3. Kernel Discovery Maps `canopy/kernel` -> `elm/core`

**Severity: Low (by design)**
**File:** `compiler/packages/canopy-core/src/Canopy/Kernel/Discovery.hs:221`

The kernel discovery module maps `canopy/kernel` to `elm/core` at runtime. This is likely intentional for backward compatibility, but should be documented.

### Action
- [ ] Confirm this is intentional and add a comment explaining the rationale
- [ ] Consider whether this should map to `canopy/core` instead

---

## 4. Core Package Version Alignment

**Severity: Info**

- Core package declares: `"canopy-version": "0.19.0 <= v < 0.20.0"`
- Compiler declares: `"canopy-version": "0.19.1"`

These are compatible, but as the language evolves, ensure the core package version range stays in sync with compiler releases.

### Action
- [ ] Establish a versioning policy: when the compiler bumps, does core need to update its range?
- [ ] Consider automating this check in CI

---

## 5. Package Name in `isCore` Check

**Severity: Info**
**File:** `compiler/packages/canopy-core/src/Canopy/Package.hs:107-108`

`isCore` checks for `canopy/core` and `zokka/core-1-0` but **not** `elm/core`. If legacy `elm/core` references exist (they do in `compiler/canopy.json`), they won't be recognized as the core package by `isCore`.

### Action
- [ ] Determine if `elm/core` references should also be considered "core" during a transition period
- [ ] Or ensure all `elm/core` references are fully migrated (preferred)

---

## 6. Default Imports Hardcoded in Compiler

**Severity: Info**

Default imports (Basics, List, Maybe, Result, String, Char, Tuple, Debug, Platform, Platform.Cmd, Platform.Sub) are hardcoded in the compiler's canonicalization phase. The core package's `canopy.json` exposed-modules list is separate.

### Action
- [ ] Ensure any new modules added to core's exposed-modules are also added to the compiler's default import list if appropriate
- [ ] Consider deriving default imports from the core package metadata rather than hardcoding
