# Best Practices Audit: canopy/core

## Overall Assessment: Strong Foundation, Some Gaps

The core package is well-implemented with excellent code quality. This document identifies areas where it can be elevated to true best-practice status.

---

## 1. FFI Module Documentation

**Priority: High**
**Files:** `src/FFI.can`, `src/FFI/Validator.can`

These are Canopy-specific additions not found in Elm. They lack the comprehensive documentation that other core modules have.

### Current State
- FFI.can has basic doc comments but lacks examples
- FFI/Validator.can has minimal documentation
- Validator combinators (int, float, string, etc.) are kernel-replaced — this is not documented for users

### Action
- [ ] Add usage examples to every exported function in FFI.can
- [ ] Add module-level documentation explaining when/why to use FFI validation
- [ ] Document the "kernel-replaced" pattern in FFI/Validator.can — explain that some functions have placeholder source but are compiler-substituted
- [ ] Add a guide/hint file explaining FFI best practices (similar to existing hints/0.md through hints/11.md)

---

## 2. Process Module Completeness

**Priority: Medium**
**File:** `src/Process.can`

The Process module is explicitly documented as incomplete with planned Erlang-style concurrency features.

### Current State
- Only provides: spawn, sleep, kill
- Missing: message passing, supervisors, process linking
- Documented as future work

### Action
- [ ] Define the roadmap for Process module expansion
- [ ] Determine which features are blocked by compiler support vs. can be implemented now
- [ ] At minimum, document the current limitations prominently in module docs
- [ ] Consider adding `isAlive : Id -> Task x Bool` if the runtime supports it

---

## 3. Kernel File Naming Convention

**Priority: Low**
**Files:** `src/Elm/Kernel/*.js.txt`

Kernel files use `.js.txt` extension and live under `src/Elm/Kernel/` — both reference the Elm heritage.

### Action
- [ ] Evaluate renaming `src/Elm/Kernel/` to `src/Canopy/Kernel/` (requires compiler changes to kernel discovery)
- [ ] The `.js.txt` extension is unconventional but functional — document why it exists (prevents bundler/linter confusion)
- [ ] This is a lower priority since it requires coordinated compiler changes

---

## 4. External JS File Documentation

**Priority: Medium**
**Files:** `external/*.js` (16 files)

These JavaScript files implement the runtime FFI bindings. They have minimal or no JSDoc documentation.

### Action
- [ ] Add JSDoc comments to each exported function in external JS files
- [ ] Document the contract between `.can` FFI declarations and their JS implementations
- [ ] Add a README or comment block explaining the relationship between:
  - `src/*.can` (Canopy source)
  - `external/*.js` (FFI implementations)
  - `src/Elm/Kernel/*.js.txt` (kernel implementations)

---

## 5. Test Infrastructure

**Priority: Medium**

### Current State
- 17 test files with good coverage
- Test harness in `Test/Main.can`
- Line 62 in `Test/Basics.can` has a TODO (noted in TODO.md)

### Action
- [ ] Fix the TODO on line 62 of Test/Basics.can (record field name ordering in toString)
- [ ] Add negative/edge case tests:
  - [ ] Dict: behavior with very large maps (>10000 entries)
  - [ ] Array: boundary conditions at branching factor boundaries (32, 1024, 32768)
  - [ ] String: Unicode edge cases (emoji, combining characters, zero-width chars)
  - [ ] List: stack safety tests with very large lists (>100000 elements)
- [ ] Add performance regression tests for critical paths (Dict insert/lookup, Array get/set)

---

## 6. Error Messages in Core Modules

**Priority: Low**

Some core modules produce error messages that reference Elm instead of Canopy.

### Action
- [ ] Search all `.can` and `.js` files for "Elm" references in user-facing strings
- [ ] Replace with "Canopy" where appropriate
- [ ] Keep Elm references only in historical/attribution contexts

---

## 7. Exposed Module Categories

**Priority: Low**
**File:** `canopy.json`

The exposed-modules categories are good but missing FFI:

```json
"exposed-modules": {
    "Primitives": ["Basics", "String", "Char", "Bitwise", "Tuple"],
    "Collections": ["List", "Dict", "Set", "Array"],
    "Error Handling": ["Maybe", "Result"],
    "Debug": ["Debug"],
    "Effects": ["Platform.Cmd", "Platform.Sub", "Platform", "Process", "Task"]
}
```

FFI and FFI.Validator are not in the exposed-modules list despite being core Canopy features.

### Action
- [ ] Add FFI category to exposed-modules:
  ```json
  "FFI": ["FFI", "FFI.Validator"]
  ```
- [ ] Verify the compiler handles this category correctly in documentation generation

---

## 8. Changelog Currency

**Priority: Low**
**File:** `changelog.md`

The changelog documents changes from v0.14 to v0.15 (Elm era). No entries for the Canopy fork or v1.0.x releases.

### Action
- [ ] Add changelog entries for the Canopy fork
- [ ] Document what changed from Elm's core to Canopy's core (FFI additions, capability-based security, etc.)
- [ ] Establish a changelog discipline for future releases
