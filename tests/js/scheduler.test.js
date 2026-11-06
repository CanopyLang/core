// Scheduler semantics tests for external/runtime.js.
//
// Run: node --test tests/js/*.test.js        (from the canopy/core package root)
//
// The runtime is evaluated in a fresh vm context (runtime-context.js) and the
// scheduler is driven directly.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadRuntime } = require('./runtime-context');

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

// A step that throws must not strand the processes queued behind it: the
// queue keeps draining, the first error is rethrown to the caller once it is
// empty, and any later error is reported on its own stack (never swallowed).
// Regression: the throw escaped _Scheduler_enqueue with _Scheduler_working
// still true, so every process queued after it waited for some later enqueue.
function spawnInsideOneDrain(rt, tasks) {
  return rt._Scheduler_rawSpawn(A2(rt, rt._Scheduler_andThen, function() {
    tasks.forEach(function(task) { rt._Scheduler_rawSpawn(task); });
    return rt._Scheduler_succeed(null);
  }, rt._Scheduler_succeed(null)));
}

function throwing(rt, error) {
  return A2(rt, rt._Scheduler_andThen, function() { throw error; }, rt._Scheduler_succeed(null));
}

function recording(rt, seen, value) {
  return A2(rt, rt._Scheduler_andThen, function() {
    seen.push(value);
    return rt._Scheduler_succeed(null);
  }, rt._Scheduler_succeed(null));
}

test('a throwing step still runs the processes queued behind it, then rethrows', () => {
  const rt = loadRuntime();
  const seen = [];
  const boom = new Error('boom');

  assert.throws(() => spawnInsideOneDrain(rt, [throwing(rt, boom), recording(rt, seen, 'after')]),
    (e) => e === boom);
  assert.deepEqual(seen, ['after'], 'the process queued behind the throwing one ran in the same drain');

  rt._Scheduler_rawSpawn(recording(rt, seen, 'later'));
  assert.deepEqual(seen, ['after', 'later'], 'the scheduler is not left marked as working');
});

test('a second throwing step in one drain is reported later, not swallowed', () => {
  const rt = loadRuntime();
  const reported = [];
  rt.setTimeout = function(fn) { reported.push(fn); };
  const first = new Error('first');
  const second = new Error('second');
  const seen = [];

  assert.throws(() => spawnInsideOneDrain(rt, [throwing(rt, first), throwing(rt, second), recording(rt, seen, 'last')]),
    (e) => e === first);
  assert.deepEqual(seen, ['last']);
  assert.equal(reported.length, 1, 'the second error is scheduled for reporting');
  assert.throws(() => reported[0](), (e) => e === second);
});
