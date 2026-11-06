// Effect-manager dispatch order for external/runtime.js.
//
// Run: node --test tests/js/*.test.js        (from the canopy/core package root)
//
// Regression: _Platform_insert conses, so each manager used to receive its
// Cmds (and Subs) newest-first: `Cmd.batch [ flush, stopMic, send ]` ran
// send, stopMic, flush. onEffects must see them in source order.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { loadRuntime } = require('./runtime-context');

function toArray(list) {
  const out = [];
  for (; list.b; list = list.b) out.push(list.a);
  return out;
}

// Registers a manager under `home` that records every onEffects call as
// { cmds, subs } arrays, and returns the record log.
function recordingManager(rt, home) {
  const calls = [];
  const keep = rt.F2(function(tagger, value) { return value; });
  rt._Platform_effectManagers[home] = rt._Platform_createManager(
    rt._Scheduler_succeed(null),
    rt.F4(function(router, cmds, subs, state) {
      calls.push({ cmds: toArray(cmds), subs: toArray(subs) });
      return rt._Scheduler_succeed(state);
    }),
    rt.F3(function(router, msg, state) { return rt._Scheduler_succeed(state); }),
    keep,
    keep
  );
  return calls;
}

function boot(rt) {
  const managers = {};
  rt._Platform_setupEffects(managers, function() {});
  return managers;
}

function batch(rt, bags) { return rt._Platform_batch(rt._List_fromArray(bags)); }

for (const debug of [true, false]) {
  const mode = debug ? 'dev' : 'optimized';

  test(`${mode}: Cmd.batch reaches a manager in source order`, () => {
    const rt = loadRuntime(debug);
    const calls = recordingManager(rt, 'T');
    const managers = boot(rt);
    const leaf = rt._Platform_leaf('T');
    const tag = function(x) { return x; };
    const cmd = batch(rt, [
      leaf('flush'),
      batch(rt, [leaf('stopMic'), rt.A2(rt._Platform_map, tag, leaf('mapped'))]),
      batch(rt, []),
      leaf('send')
    ]);

    rt._Platform_enqueueEffects(managers, cmd, batch(rt, []));

    assert.deepEqual(calls, [{ cmds: ['flush', 'stopMic', 'mapped', 'send'], subs: [] }]);
  });

  test(`${mode}: Sub.batch reaches a manager in source order`, () => {
    const rt = loadRuntime(debug);
    const calls = recordingManager(rt, 'T');
    const managers = boot(rt);
    const leaf = rt._Platform_leaf('T');

    rt._Platform_enqueueEffects(managers, batch(rt, []), batch(rt, [leaf(1), batch(rt, [leaf(2), leaf(3)])]));

    assert.deepEqual(calls, [{ cmds: [], subs: [1, 2, 3] }]);
  });

  test(`${mode}: each manager keeps its own source order in a mixed batch`, () => {
    const rt = loadRuntime(debug);
    const a = recordingManager(rt, 'A');
    const b = recordingManager(rt, 'B');
    const managers = boot(rt);
    const leafA = rt._Platform_leaf('A');
    const leafB = rt._Platform_leaf('B');

    rt._Platform_enqueueEffects(managers,
      batch(rt, [leafA('a1'), leafB('b1'), leafA('a2'), leafB('b2'), leafA('a3')]),
      batch(rt, []));

    assert.deepEqual(a, [{ cmds: ['a1', 'a2', 'a3'], subs: [] }]);
    assert.deepEqual(b, [{ cmds: ['b1', 'b2'], subs: [] }]);
  });

  test(`${mode}: a manager without effects still gets empty lists`, () => {
    const rt = loadRuntime(debug);
    const calls = recordingManager(rt, 'T');
    recordingManager(rt, 'Other');
    const managers = boot(rt);

    rt._Platform_enqueueEffects(managers, rt._Platform_leaf('Other')('x'), batch(rt, []));

    assert.deepEqual(calls, [{ cmds: [], subs: [] }]);
  });
}
