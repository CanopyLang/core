// Canopy Char FFI — Character operation primitives
//
// Imported in Char.can via:
//   foreign import javascript "external/char.js" as CharFFI


/**
 * Get the Unicode code point of a character.
 * Handles surrogate pairs for characters outside the Basic Multilingual Plane.
 * @canopy-type Char -> Int
 * @name toCode
 * @param {string} char - Single character (may be a surrogate pair)
 * @returns {number} Unicode code point
 */
function toCode(char)
{
	return char.codePointAt(0);
}

/**
 * Create a character from a Unicode code point.
 * Returns the Unicode replacement character for out-of-range values.
 * @canopy-type Int -> Char
 * @name fromCode
 * @param {number} code - Unicode code point (0 to 0x10FFFF)
 * @returns {string} Character for the given code point
 */
function fromCode(code)
{
	return _Utils_chr(
		(code < 0 || 0x10FFFF < code)
			? '\uFFFD'
			:
		(code <= 0xFFFF)
			? String.fromCharCode(code)
			:
		(code -= 0x10000,
			String.fromCharCode(Math.floor(code / 0x400) + 0xD800, code % 0x400 + 0xDC00)
		)
	);
}

/**
 * The converted character, or the character itself when its conversion has
 * more than one: the upper case of a sharp s is SS.
 */
function _Char_single(char, converted)
{
	return _Utils_chr(converted.length === String.fromCodePoint(converted.codePointAt(0)).length ? converted : char.valueOf());
}

/**
 * Convert a character to upper case using Unicode rules.
 * @canopy-type Char -> Char
 * @name toUpper
 * @param {string} char - Input character
 * @returns {string} Uppercased character
 */
function toUpper(char)
{
	return _Char_single(char, char.toUpperCase());
}

/**
 * Convert a character to lower case using Unicode rules.
 * @canopy-type Char -> Char
 * @name toLower
 * @param {string} char - Input character
 * @returns {string} Lowercased character
 */
function toLower(char)
{
	return _Char_single(char, char.toLowerCase());
}

/**
 * Convert a character to upper case using locale-specific rules.
 * @canopy-type Char -> Char
 * @name toLocaleUpper
 * @param {string} char - Input character
 * @returns {string} Locale-uppercased character
 */
function toLocaleUpper(char)
{
	return _Char_single(char, char.toLocaleUpperCase());
}

/**
 * Convert a character to lower case using locale-specific rules.
 * @canopy-type Char -> Char
 * @name toLocaleLower
 * @param {string} char - Input character
 * @returns {string} Locale-lowercased character
 */
function toLocaleLower(char)
{
	return _Char_single(char, char.toLocaleLowerCase());
}
