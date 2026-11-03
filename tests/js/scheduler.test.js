// Scheduler semantics tests for external/runtime.js.
//
// Run: node --test tests/js/*.test.js        (from the canopy/core package root)
//
// runtime.js is compiler infrastructure, not a CommonJS module: it expects the
// F2/A2 currying helpers and a __canopy_debug flag as globals. We evaluate it
// in a fresh vm context with those shims and drive the scheduler directly.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const RUNTIME = fs.readFileSync(
  process.env.CANOPY_RUNTIME_JS || path.join(__dirname, '..', '..', 'external', 'runtime.js'), 'utf8');

const SHIMS = `
var __canopy_debug = true;
function F(arity, fun, wrapper) { wrapper.a = arity; wrapper.f = fun; return wrapper; }
function F2(fun) { return F(2, fun, function(a) { return function(b) { return fun(a, b); }; }); }
function F3(fun) { return F(3, fun, function(a) { return function(b) { return function(c) { return fun(a, b, c); }; }; }); }
function F4(fun) { return F(4, fun, function(a) { return function(b) { return function(c) { return function(d) { return fun(a, b, c, d); }; }; }; }); }
function A2(fun, a, b) { return fun.a === 2 ? fun.f(a, b) : fun(a)(b); }
function A3(fun, a, b, c) { return fun.a === 3 ? fun.f(a, b, c) : fun(a)(b)(c); }
function A4(fun, a, b, c, d) { return fun.a === 4 ? fun.f(a, b, c, d) : fun(a)(b)(c)(d); }
`;

function loadRuntime() {
  const ctx = vm.createContext({ console, setTimeout, clearTimeout });
  vm.runInContext(SHIMS + RUNTIME, ctx, { filename: 'runtime.js' });
  return ctx;
}

// A binding that records every time its callback runs (i.e. every time the
// effect is issued) and exposes resolve/kill hooks, like a native call.
function nativeCall(rt, log) {
  return rt._Scheduler_binding(function(callback) {
    const call = { id: log.calls.length + 1, resolve: callback, killed: false };
    log.calls.push(call);
    return function() { call.killed = true; };
  });
}

// An effect-manager-shaped process: wait on a native call, then drain the
// mailbox with receive, recording each message.
function managerLoop(rt, log) {
  const loop = function() {
    return rt._Scheduler_receive(function(msg) {
      log.received.push(msg);
      return A2(rt, rt._Scheduler_andThen, loop, rt._Scheduler_succeed(null));
    });
  };
  return A2(rt, rt._Scheduler_andThen, function(result) {
    log.result = result;
    return loop();
  }, nativeCall(rt, log));
}

function A2(rt, fun, a, b) { return rt.A2(fun, a, b); }

test('a message sent to a process blocked on a binding does not re-run the binding', () => {
  const rt = loadRuntime();
  const log = { calls: [], received: [], result: undefined };
  const proc = rt._Scheduler_rawSpawn(managerLoop(rt, log));

  assert.equal(log.calls.length, 1, 'binding issued once on first step');

  rt._Scheduler_rawSend(proc, 'a');
  rt._Scheduler_rawSend(proc, 'b');

  assert.equal(log.calls.length, 1, 'sends while blocked must not re-issue the call');
  assert.deepEqual(log.received, [], 'mailbox is not drained while blocked');

  log.calls[0].resolve(rt._Scheduler_succeed('done'));

  assert.equal(log.result, 'done');
  assert.deepEqual(log.received, ['a', 'b'], 'queued messages delivered in order after resume');
  assert.equal(log.calls.length, 1);
});

test('a binding callback is honoured at most once', () => {
  const rt = loadRuntime();
  const log = { calls: [], received: [], result: undefined };
  const proc = rt._Scheduler_rawSpawn(managerLoop(rt, log));

  log.calls[0].resolve(rt._Scheduler_succeed('first'));
  log.calls[0].resolve(rt._Scheduler_succeed('second'));
  rt._Scheduler_rawSend(proc, 'x');

  assert.equal(log.result, 'first');
  assert.deepEqual(log.received, ['x']);
});

test('a synchronously resolving binding continues the process', () => {
  const rt = loadRuntime();
  const seen = [];
  const sync = rt._Scheduler_binding(function(callback) {
    callback(rt._Scheduler_succeed(1));
  });
  rt._Scheduler_rawSpawn(A2(rt, rt._Scheduler_andThen, function(n) {
    seen.push(n);
    return A2(rt, rt._Scheduler_andThen, function(m) {
      seen.push(m);
      return rt._Scheduler_succeed(null);
    }, sync);
  }, sync));
  assert.deepEqual(seen, [1, 1]);
});

test('kill cancels the pending binding and ignores its late callback', () => {
  const rt = loadRuntime();
  const log = { calls: [], received: [], result: undefined };
  const proc = rt._Scheduler_rawSpawn(managerLoop(rt, log));

  rt._Scheduler_rawSpawn(rt._Scheduler_kill(proc));

  assert.equal(log.calls[0].killed, true, 'kill function of the pending binding ran');
  log.calls[0].resolve(rt._Scheduler_succeed('late'));
  assert.equal(log.result, undefined, 'late callback after kill is ignored');
  assert.equal(proc.__root, null);
});

test('killing an already-killed process is harmless', () => {
  const rt = loadRuntime();
  const log = { calls: [], received: [], result: undefined };
  const proc = rt._Scheduler_rawSpawn(managerLoop(rt, log));
  rt._Scheduler_rawSpawn(rt._Scheduler_kill(proc));
  assert.doesNotThrow(() => rt._Scheduler_rawSpawn(rt._Scheduler_kill(proc)));
});

test('_Scheduler_send to a blocked process queues the message', () => {
  const rt = loadRuntime();
  const log = { calls: [], received: [], result: undefined };
  const proc = rt._Scheduler_rawSpawn(managerLoop(rt, log));

  rt._Scheduler_rawSpawn(A2(rt, rt._Scheduler_send, proc, 'hello'));
  assert.equal(log.calls.length, 1);

  log.calls[0].resolve(rt._Scheduler_succeed('ok'));
  assert.deepEqual(log.received, ['hello']);
});
