# canopy/core — TODO

## Status: Production Ready (v1.0.5)

The foundational package. All standard modules (Basics, String, Char, List, Dict, Set, Array, Maybe, Result, Tuple, Bitwise, Platform, Task, Process, Debug) are fully implemented with excellent test coverage (17 test files).

Canopy-specific additions (FFI, FFI.Validator) provide runtime type validation at JS boundaries.

---

## Plans

- [Bug Fixes](bug-fixes.md) — 4 upstream bugs from elm-janitor (includes CRITICAL String.foldr infinite loop)
- [Extras](extras.md) — Batteries-included additions from community "extras" packages
- [Tests](tests.md) — Test coverage improvements
- [Documentation](documentation.md) — FFI docs and extras philosophy

## Other Bugs

- [ ] Minor: `Test/Basics.can` line 62 has a TODO comment — investigate and resolve

## References

- elm-janitor/core stack-1.0.5: 4 patches (String.foldr infinite loop, Bytes equality, Unicode Char, port subscribe)
- elm-janitor Google Sheets tracker: ~150+ rows tracking PRs across all elm/* repos
