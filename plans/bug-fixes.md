# canopy/core — Upstream Bug Fixes

From elm-janitor/core stack-1.0.5. All fixes are non-breaking.

---

## String.foldr Infinite Loop (CRITICAL)

- [ ] **Fix `while (i--)` in String.foldr, String.any, String.all.** (elm/core#1137)
  These functions enter infinite loops on strings with surrogate pairs. The original `while (i--)` relies on `0` being falsy, but with surrogate pair handling `i` can go negative, and negative numbers are truthy.
  Fix: change `while (i--)` to `while (i-- > 0)` in three places in `String.js` (`_String_foldr`, `_String_any`, `_String_all`).
  **File:** `src/Elm/Kernel/String.js` (Kernel JS)

## Bytes Equality Broken (HIGH)

- [ ] **Fix `==` operator for `Bytes` values.** (elm/core#1092)
  Two `Bytes` values with identical content can compare as not equal. The `_Utils_eqHelp` function doesn't handle `DataView` instances.
  Fix: add a `DataView` instance check to `_Utils_eqHelp` in `Utils.js`. When both values are `DataView` instances, compare byte-by-byte using `getUint8`.
  **File:** `src/Elm/Kernel/Utils.js` (Kernel JS)

## Unicode-aware Char.isUpper/isLower (MEDIUM)

- [ ] **Make `Char.isUpper`, `Char.isLower`, `Char.isAlpha`, `Char.isAlphaNum` Unicode-aware.** (elm/core#970, elm/core#1138)
  These functions only work for ASCII (A-Z, a-z). Non-ASCII letters like `Σ` and `π` return `False`.
  Fix: replace ASCII code range checks with Unicode-aware logic: `(char == toUpper char) && (char /= toLower char)` for `isUpper` (and inverse for `isLower`). Leverages JS's Unicode-aware `String.prototype.toUpperCase/toLowerCase`.
  **File:** `src/Char.elm` (Elm source)

## Port Subscribe Type Check (LOW-MEDIUM)

- [ ] **Add type check to port subscribe.** (elm/core#952)
  Calling `elm.ports[portName].subscribe(undefined)` silently succeeds but throws an exception later when subscribers are invoked.
  Fix: add `typeof callback !== 'function'` check at the top of the `subscribe` function in `Platform.js`, throwing an immediate descriptive error.
  **File:** `src/Elm/Kernel/Platform.js` (Kernel JS)
