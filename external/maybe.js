// Canopy Maybe FFI — Helpers for Maybe functions that need operators or list
// manipulation unavailable in the core module group.
//
// Maybe.can compiles before List and Basics operators are available, so these
// functions bridge to the runtime primitives directly.
//
// Imported in Maybe.can via:
//   foreign import javascript "external/maybe.js" as MaybeFFI


// -- EQUALITY & ARITHMETIC --

/**
 * Structural equality check.
 * @canopy-type a -> a -> Bool
 * @name equal
 */
var equal = _Utils_equal;

/**
 * Floating-point division.
 * @canopy-type Float -> Float -> Float
 * @name fdiv
 */
var fdiv = _Basics_fdiv;

/**
 * Integer division, truncating toward zero.
 * @canopy-type Int -> Int -> Int
 * @name idiv
 */
var idiv = _Basics_idiv;

/**
 * Modular arithmetic (result always non-negative for positive modulus).
 * @canopy-type Int -> Int -> Int
 * @name modBy
 */
var modBy = _Basics_modBy;

/**
 * Remainder after division (result has the sign of the dividend).
 * @canopy-type Int -> Int -> Int
 * @name remainderBy
 */
var remainderBy = _Basics_remainderBy;


// -- LIST HELPERS --
// These use the runtime list representation directly since Maybe.can
// cannot import List (it would create a dependency cycle).

/**
 * Extract all Just values from a list of Maybes, preserving order.
 * @canopy-type List (Maybe a) -> List a
 * @name values
 */
var values = function(list) {
    var result = [];
    for (var xs = list; xs.b; xs = xs.b) {
        if ('a' in xs.a) {
            result.push(xs.a.a);
        }
    }
    return _List_fromArray(result);
};

/**
 * If every Maybe in the list is Just, return Just of the list of values.
 * If any is Nothing, return Nothing.
 * @canopy-type List (Maybe a) -> Maybe (List a)
 * @name combine
 */
var combine = function(list) {
    var result = [];
    for (var xs = list; xs.b; xs = xs.b) {
        if (!('a' in xs.a)) {
            return _Maybe_Nothing;
        }
        result.push(xs.a.a);
    }
    return _Maybe_Just(_List_fromArray(result));
};

/**
 * Map a function over a list and combine the results. If any application
 * returns Nothing, the entire result is Nothing.
 * @canopy-type (a -> Maybe b) -> List a -> Maybe (List b)
 * @name traverseList
 */
var traverseList = F2(function(func, list) {
    var result = [];
    for (var xs = list; xs.b; xs = xs.b) {
        var mapped = func(xs.a);
        if (!('a' in mapped)) {
            return _Maybe_Nothing;
        }
        result.push(mapped.a);
    }
    return _Maybe_Just(_List_fromArray(result));
});

/**
 * Convert a Maybe to a list: Just x becomes [x], Nothing becomes [].
 * @canopy-type Maybe a -> List a
 * @name toList
 */
var toList = function(maybe) {
    if ('a' in maybe) {
        return _List_Cons(maybe.a, _List_Nil);
    }
    return _List_Nil;
};

/**
 * Prepend a value to a list if it is Just, otherwise return the list unchanged.
 * @canopy-type Maybe a -> List a -> List a
 * @name cons
 */
var cons = F2(function(maybe, list) {
    if ('a' in maybe) {
        return _List_Cons(maybe.a, list);
    }
    return list;
});

/**
 * Return the first Just value from a list of Maybes, or Nothing if all are Nothing.
 * @canopy-type List (Maybe a) -> Maybe a
 * @name firstJust
 */
var firstJust = function(list) {
    for (var xs = list; xs.b; xs = xs.b) {
        if ('a' in xs.a) {
            return xs.a;
        }
    }
    return _Maybe_Nothing;
};
