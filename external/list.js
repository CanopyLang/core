// Canopy List FFI — List operations beyond the runtime primitives
//
// The core List primitives (_List_Nil, _List_Cons, _List_fromArray,
// _List_toArray) are in runtime.js as compiler infrastructure.
// This file provides the higher-level operations used by List.can.
//
// Imported in List.can via:
//   foreign import javascript "external/list.js" as ListFFI


/**
 * Prepend an element to the front of a list.
 * @canopy-type a -> List a -> List a
 * @name cons
 * @param {*} hd - Element to prepend
 * @param {Object} tl - Canopy List tail
 * @returns {Object} Canopy List with hd at the front
 */
var cons = _List_cons;


/**
 * Apply a function to every element of a list.
 * Builds the new list from front to back.
 * @canopy-type (a -> b) -> List a -> List b
 * @name map
 * @param {function} f - Function to apply
 * @param {Object} xs - Canopy List
 * @returns {Object} Canopy List of results
 */
var map = F2(function(f, xs)
{
	var start = { b: _List_Nil };
	for (var end = start; xs.b; xs = xs.b) // WHILE_CONS
	{
		end = end.b = _List_Cons(f(xs.a), _List_Nil);
	}
	return start.b;
});

/**
 * Keep the elements that satisfy a test.
 * @canopy-type (a -> Bool) -> List a -> List a
 * @name filter
 * @param {function} isGood - The test
 * @param {Object} xs - Canopy List
 * @returns {Object} Canopy List of the elements that satisfy the test
 */
var filter = F2(function(isGood, xs)
{
	var start = { b: _List_Nil };
	for (var end = start; xs.b; xs = xs.b) // WHILE_CONS
	{
		if (isGood(xs.a))
		{
			end = end.b = _List_Cons(xs.a, _List_Nil);
		}
	}
	return start.b;
});

/**
 * Put two lists together.
 * @canopy-type List a -> List a -> List a
 * @name append
 * @param {Object} xs - First Canopy List, which is copied
 * @param {Object} ys - Second Canopy List, which is shared
 * @returns {Object} Canopy List of all elements
 */
var append = F2(function(xs, ys)
{
	if (!ys.b)
	{
		return xs;
	}
	var start = { b: ys };
	for (var end = start; xs.b; xs = xs.b) // WHILE_CONS
	{
		end = end.b = _List_Cons(xs.a, ys);
	}
	return start.b;
});

/**
 * Reverse a list.
 * @canopy-type List a -> List a
 * @name reverse
 * @param {Object} xs - Canopy List
 * @returns {Object} Canopy List in the opposite order
 */
var reverse = function(xs)
{
	for (var out = _List_Nil; xs.b; xs = xs.b) // WHILE_CONS
	{
		out = _List_Cons(xs.a, out);
	}
	return out;
};

/**
 * Determine the length of a list.
 * @canopy-type List a -> Int
 * @name length
 * @param {Object} xs - Canopy List
 * @returns {number} How many elements it has
 */
var length = function(xs)
{
	for (var count = 0; xs.b; xs = xs.b) // WHILE_CONS
	{
		count++;
	}
	return count;
};

/**
 * Apply a function to pairs of elements from two lists.
 * Stops at the shorter list.
 * @canopy-type (a -> b -> result) -> List a -> List b -> List result
 * @name map2
 * @param {function} f - Combining function
 * @param {Object} xs - First Canopy List
 * @param {Object} ys - Second Canopy List
 * @returns {Object} Canopy List of results
 */
var map2 = F3(function(f, xs, ys)
{
	for (var arr = []; xs.b && ys.b; xs = xs.b, ys = ys.b) // WHILE_CONSES
	{
		arr.push(A2(f, xs.a, ys.a));
	}
	return _List_fromArray(arr);
});

/**
 * Apply a function to triples of elements from three lists.
 * Stops at the shortest list.
 * @canopy-type (a -> b -> c -> result) -> List a -> List b -> List c -> List result
 * @name map3
 * @param {function} f - Combining function
 * @param {Object} xs - First list
 * @param {Object} ys - Second list
 * @param {Object} zs - Third list
 * @returns {Object} Canopy List of results
 */
var map3 = F4(function(f, xs, ys, zs)
{
	for (var arr = []; xs.b && ys.b && zs.b; xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A3(f, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

/**
 * Apply a function to quadruples of elements from four lists.
 * Stops at the shortest list.
 * @canopy-type (a -> b -> c -> d -> result) -> List a -> List b -> List c -> List d -> List result
 * @name map4
 * @param {function} f - Combining function
 * @param {Object} ws - First list
 * @param {Object} xs - Second list
 * @param {Object} ys - Third list
 * @param {Object} zs - Fourth list
 * @returns {Object} Canopy List of results
 */
var map4 = F5(function(f, ws, xs, ys, zs)
{
	for (var arr = []; ws.b && xs.b && ys.b && zs.b; ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A4(f, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

/**
 * Apply a function to quintuples of elements from five lists.
 * Stops at the shortest list.
 * @canopy-type (a -> b -> c -> d -> e -> result) -> List a -> List b -> List c -> List d -> List e -> List result
 * @name map5
 * @param {function} f - Combining function
 * @param {Object} vs - First list
 * @param {Object} ws - Second list
 * @param {Object} xs - Third list
 * @param {Object} ys - Fourth list
 * @param {Object} zs - Fifth list
 * @returns {Object} Canopy List of results
 */
var map5 = F6(function(f, vs, ws, xs, ys, zs)
{
	for (var arr = []; vs.b && ws.b && xs.b && ys.b && zs.b; vs = vs.b, ws = ws.b, xs = xs.b, ys = ys.b, zs = zs.b) // WHILE_CONSES
	{
		arr.push(A5(f, vs.a, ws.a, xs.a, ys.a, zs.a));
	}
	return _List_fromArray(arr);
});

/**
 * Sort a list by a derived comparable value.
 * Uses JavaScript's native sort with a comparison wrapper.
 * @canopy-type (a -> comparable) -> List a -> List a
 * @name sortBy
 * @param {function} f - Function producing a comparable value
 * @param {Object} xs - Canopy List to sort
 * @returns {Object} Sorted Canopy List
 */
var sortBy = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		return _Utils_cmp(f(a), f(b));
	}));
});

/**
 * Sort a list using a custom comparison function.
 * The comparison function should return an Order (LT, EQ, GT).
 * @canopy-type (a -> a -> Order) -> List a -> List a
 * @name sortWith
 * @param {function} f - Comparison function returning Order
 * @param {Object} xs - Canopy List to sort
 * @returns {Object} Sorted Canopy List
 */
var sortWith = F2(function(f, xs)
{
	return _List_fromArray(_List_toArray(xs).sort(function(a, b) {
		var ord = A2(f, a, b);
		return ord === _Basics_EQ ? 0 : ord === _Basics_LT ? -1 : 1;
	}));
});
