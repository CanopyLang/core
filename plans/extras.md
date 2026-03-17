# canopy/core — Extras

Canopy ships batteries-included, eliminating the need for community "extras" packages (like Elm's elm-community/list-extra, elm-community/maybe-extra, etc.).

---

## List (from list-extra)

- [ ] `unique : List a -> List a` — Remove duplicates (preserving first occurrence)
- [ ] `uniqueBy : (a -> comparable) -> List a -> List a` — Remove duplicates by key
- [ ] `find : (a -> Bool) -> List a -> Maybe a` — Find first matching element
- [ ] `findIndex : (a -> Bool) -> List a -> Maybe Int` — Find index of first match
- [ ] `elemIndex : a -> List a -> Maybe Int` — Find index of element
- [ ] `groupBy : (a -> comparable) -> List a -> Dict comparable (List a)` — Group elements by key
- [ ] `groupWhile : (a -> a -> Bool) -> List a -> List (List a)` — Group consecutive matching elements
- [ ] `zip : List a -> List b -> List (a, b)` — Zip two lists into pairs
- [ ] `zip3 : List a -> List b -> List c -> List (a, b, c)` — Zip three lists
- [ ] `unzip3 : List (a, b, c) -> (List a, List b, List c)` — Unzip triples
- [ ] `scanl : (a -> b -> b) -> b -> List a -> List b` — Left scan (running fold)
- [ ] `scanr : (a -> b -> b) -> b -> List a -> List b` — Right scan
- [ ] `iterate : Int -> (a -> a) -> a -> List a` — Generate by repeated application
- [ ] `init : List a -> Maybe (List a)` — All but last element
- [ ] `last : List a -> Maybe a` — Last element
- [ ] `getAt : Int -> List a -> Maybe a` — Safe index access
- [ ] `setAt : Int -> a -> List a -> List a` — Set element at index
- [ ] `removeAt : Int -> List a -> List a` — Remove element at index
- [ ] `updateAt : Int -> (a -> a) -> List a -> List a` — Update element at index
- [ ] `insertAt : Int -> a -> List a -> List a` — Insert at index
- [ ] `swapAt : Int -> Int -> List a -> List a` — Swap two elements
- [ ] `splitAt : Int -> List a -> (List a, List a)` — Split at index
- [ ] `splitWhen : (a -> Bool) -> List a -> (List a, List a)` — Split at first match
- [ ] `takeWhile : (a -> Bool) -> List a -> List a` — Take while predicate holds
- [ ] `dropWhile : (a -> Bool) -> List a -> List a` — Drop while predicate holds
- [ ] `span : (a -> Bool) -> List a -> (List a, List a)` — takeWhile + dropWhile combined
- [ ] `break : (a -> Bool) -> List a -> (List a, List a)` — Split at first match
- [ ] `interweave : List a -> List a -> List a` — Interleave two lists
- [ ] `transpose : List (List a) -> List (List a)` — Transpose matrix
- [ ] `subsequences : List a -> List (List a)` — All subsequences
- [ ] `permutations : List a -> List (List a)` — All permutations
- [ ] `count : (a -> Bool) -> List a -> Int` — Count matching elements
- [ ] `cycle : Int -> List a -> List a` — Repeat list n times
- [ ] `lift2 : (a -> b -> c) -> List a -> List b -> List c` — Applicative lift
- [ ] `andMap : List a -> List (a -> b) -> List b` — Applicative apply
- [ ] `reverseMap : (a -> b) -> List a -> List b` — Map then reverse (single pass)
- [ ] `mapAccuml : (a -> acc -> (b, acc)) -> acc -> List a -> (List b, acc)` — Map with accumulator (left)
- [ ] `mapAccumr : (a -> acc -> (b, acc)) -> acc -> List a -> (List b, acc)` — Map with accumulator (right)
- [ ] `indexedFoldl : (Int -> a -> b -> b) -> b -> List a -> b` — Fold with index
- [ ] `indexedFoldr : (Int -> a -> b -> b) -> b -> List a -> b` — Fold with index (right)
- [ ] `minimumBy : (a -> comparable) -> List a -> Maybe a` — Min by function
- [ ] `maximumBy : (a -> comparable) -> List a -> Maybe a` — Max by function
- [ ] `minimumWith : (a -> a -> Order) -> List a -> Maybe a` — Min by comparator
- [ ] `maximumWith : (a -> a -> Order) -> List a -> Maybe a` — Max by comparator

## Maybe (from maybe-extra)

- [ ] `join : Maybe (Maybe a) -> Maybe a` — Flatten nested Maybe
- [ ] `isJust : Maybe a -> Bool` — Check if Just
- [ ] `isNothing : Maybe a -> Bool` — Check if Nothing
- [ ] `unwrap : b -> (a -> b) -> Maybe a -> b` — Fold/catamorphism
- [ ] `unpack : (() -> b) -> (a -> b) -> Maybe a -> b` — Lazy unwrap
- [ ] `values : List (Maybe a) -> List a` — Filter out Nothings
- [ ] `combine : List (Maybe a) -> Maybe (List a)` — All-or-nothing
- [ ] `traverseList : (a -> Maybe b) -> List a -> Maybe (List b)` — Map then combine
- [ ] `toList : Maybe a -> List a` — Nothing=[], Just x=[x]
- [ ] `cons : Maybe a -> List a -> List a` — Prepend if Just
- [ ] `orElse : Maybe a -> Maybe a -> Maybe a` — Fallback chain
- [ ] `orElseLazy : (() -> Maybe a) -> Maybe a -> Maybe a` — Lazy fallback
- [ ] `or : List (Maybe a) -> Maybe a` — First Just from list
- [ ] `filter : (a -> Bool) -> Maybe a -> Maybe a` — Filter Maybe value
- [ ] `toTask : x -> Maybe a -> Task x a` — Convert to Task

## Result (from result-extra)

- [ ] `isOk : Result e a -> Bool` — Check if Ok
- [ ] `isErr : Result e a -> Bool` — Check if Err
- [ ] `extract : (e -> a) -> Result e a -> a` — Extract with error handler
- [ ] `unwrap : a -> Result e a -> a` — Extract with default
- [ ] `combine : List (Result e a) -> Result e (List a)` — All-or-nothing
- [ ] `combineMap : (a -> Result e b) -> List a -> Result e (List b)` — Map then combine
- [ ] `partition : List (Result e a) -> (List e, List a)` — Split into errors and values
- [ ] `filter : (a -> Bool) -> e -> Result e a -> Result e a` — Filter with error
- [ ] `toTask : Result e a -> Task e a` — Convert to Task
- [ ] `orElse : Result e a -> Result e a -> Result e a` — Fallback chain
- [ ] `orElseLazy : (() -> Result e a) -> Result e a -> Result e a` — Lazy fallback
- [ ] `merge : Result a a -> a` — Extract when both types match

## String (from string-extra)

- [ ] `toSentenceCase : String -> String` — First char upper, rest lower
- [ ] `toTitleCase : String -> String` — Capitalize each word
- [ ] `toCamelCase : String -> String` — camelCase conversion
- [ ] `toKebabCase : String -> String` — kebab-case conversion
- [ ] `toSnakeCase : String -> String` — snake_case conversion
- [ ] `toPascalCase : String -> String` — PascalCase conversion
- [ ] `classify : String -> String` — PascalCase for class names
- [ ] `dasherize : String -> String` — Replace underscores/spaces with dashes
- [ ] `underscore : String -> String` — Replace dashes/spaces with underscores
- [ ] `humanize : String -> String` — Convert to human readable
- [ ] `decapitalize : String -> String` — First char lower
- [ ] `surround : String -> String -> String` — Wrap with string
- [ ] `wrap : Int -> String -> String` — Word wrap at width
- [ ] `softWrap : Int -> String -> String` — Soft word wrap
- [ ] `wrapWith : String -> Int -> String -> String` — Word wrap with custom separator
- [ ] `ellipsis : Int -> String -> String` — Truncate with ellipsis
- [ ] `softEllipsis : Int -> String -> String` — Truncate at word boundary
- [ ] `clean : String -> String` — Collapse whitespace
- [ ] `isBlank : String -> Bool` — Only whitespace
- [ ] `insertAt : Int -> String -> String -> String` — Insert at position
- [ ] `removeAt : Int -> Int -> String -> String` — Remove range
- [ ] `replaceSlice : String -> Int -> Int -> String -> String` — Replace range
- [ ] `break : Int -> String -> (String, String)` — Split at position
- [ ] `countOccurrences : String -> String -> Int` — Count substring occurrences
- [ ] `stripTags : String -> String` — Remove HTML tags
- [ ] `nonEmpty : String -> Maybe String` — Nothing if empty
- [ ] `nonBlank : String -> Maybe String` — Nothing if blank

## Dict (from dict-extra)

- [ ] `groupBy : (a -> comparable) -> List a -> Dict comparable (List a)` — Group by key
- [ ] `filterMap : (comparable -> a -> Maybe b) -> Dict comparable a -> Dict comparable b` — Filter + map
- [ ] `mapKeys : (comparable -> comparable2) -> Dict comparable a -> Dict comparable2 a` — Transform keys
- [ ] `removeWhen : (comparable -> a -> Bool) -> Dict comparable a -> Dict comparable a` — Remove by predicate
- [ ] `removeMany : Set comparable -> Dict comparable a -> Dict comparable a` — Remove set of keys
- [ ] `insertDedupe : (a -> a -> a) -> comparable -> a -> Dict comparable a -> Dict comparable a` — Insert with merge
- [ ] `find : (comparable -> a -> Bool) -> Dict comparable a -> Maybe (comparable, a)` — Find first match
- [ ] `any : (comparable -> a -> Bool) -> Dict comparable a -> Bool` — Any match
- [ ] `all : (comparable -> a -> Bool) -> Dict comparable a -> Bool` — All match
- [ ] `invert : Dict comparable1 comparable2 -> Dict comparable2 comparable1` — Swap keys/values
- [ ] `frequencies : List comparable -> Dict comparable Int` — Count occurrences

## Array (from array-extra)

- [ ] `removeAt : Int -> Array a -> Array a` — Remove at index
- [ ] `insertAt : Int -> a -> Array a -> Array a` — Insert at index
- [ ] `update : Int -> (a -> a) -> Array a -> Array a` — Update at index
- [ ] `getUnsafe : Int -> Array a -> a` — (use with caution, for internal perf)
- [ ] `mapToList : (a -> b) -> Array a -> List b` — Map to list directly
- [ ] `indexedMapToList : (Int -> a -> b) -> Array a -> List b` — Indexed map to list
- [ ] `member : a -> Array a -> Bool` — Membership check
- [ ] `reverse : Array a -> Array a` — Reverse array
- [ ] `intersperse : a -> Array a -> Array a` — Intersperse element
- [ ] `apply : Array (a -> b) -> Array a -> Array b` — Applicative apply

## Basics (from basics-extra)

- [ ] `flip : (a -> b -> c) -> b -> a -> c` — Flip argument order
- [ ] `curry : ((a, b) -> c) -> a -> b -> c` — Curry a tuple function
- [ ] `uncurry : (a -> b -> c) -> (a, b) -> c` — Uncurry to tuple function
- [ ] `swap : (a, b) -> (b, a)` — Swap tuple elements
- [ ] `safeDivide : Float -> Float -> Maybe Float` — Division that handles 0
- [ ] `safeIntegerDivide : Int -> Int -> Maybe Int` — Integer division that handles 0
- [ ] `safeModBy : Int -> Int -> Maybe Int` — Mod that handles 0
- [ ] `safeRemainderBy : Int -> Int -> Maybe Int` — Remainder that handles 0
- [ ] `isSafeInteger : Int -> Bool` — Check JS safe integer range

## Tuple (from tuple-extra)

- [ ] `apply : (a -> b -> c) -> (a, b) -> c` — Apply function to tuple
- [ ] `flip : (a, b) -> (b, a)` — Swap tuple elements (alias of Basics.swap)

## Char (from char-extra)

- [ ] `isSpace : Char -> Bool` — Is whitespace
- [ ] `isLatin : Char -> Bool` — Is Latin character
- [ ] `isPunctuation : Char -> Bool` — Is punctuation
