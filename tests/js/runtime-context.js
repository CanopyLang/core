// Loads external/runtime.js into a fresh vm context for the node:test suites.
//
// runtime.js is compiler infrastructure, not a CommonJS module: it expects the
// F2/A2 currying helpers and a __canopy_debug flag as globals. Each call gives
// an isolated runtime (its own scheduler queue and effect managers).
// CANOPY_RUNTIME_JS points the suites at another copy of the runtime.
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RUNTIME = fs.readFileSync(
  process.env.CANOPY_RUNTIME_JS || path.join(__dirname, '..', '..', 'external', 'runtime.js'), 'utf8');

const SHIMS = `
function F(arity, fun, wrapper) { wrapper.a = arity; wrapper.f = fun; return wrapper; }
function F2(fun) { return F(2, fun, function(a) { return function(b) { return fun(a, b); }; }); }
function F3(fun) { return F(3, fun, function(a) { return function(b) { return function(c) { return fun(a, b, c); }; }; }); }
function F4(fun) { return F(4, fun, function(a) { return function(b) { return function(c) { return function(d) { return fun(a, b, c, d); }; }; }; }); }
function A2(fun, a, b) { return fun.a === 2 ? fun.f(a, b) : fun(a)(b); }
function A3(fun, a, b, c) { return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c); }
function A4(fun, a, b, c, d) { return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d); }
`;

// debug: the value of __canopy_debug (true = dev build, false = --optimize).
function loadRuntime(debug = true) {
  const ctx = vm.createContext({ console, setTimeout, clearTimeout });
  vm.runInContext(`var __canopy_debug = ${debug ? 'true' : 'false'};\n` + SHIMS + RUNTIME, ctx, { filename: 'runtime.js' });
  return ctx;
}

module.exports = { loadRuntime };
