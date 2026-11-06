// Process.sleep / Process.sleepBackground (external/process.js) on external/runtime.js.
//
// Run: node --test tests/js/*.test.js        (from the canopy/core package root)
//
// sleepBackground is sleep plus one call: the new timer's id goes to the test seam's
// `__canopy_backgroundTimer` when one is installed, so the seam reports it as ambient.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { loadRuntime } = require('./runtime-context');

const PROCESS_JS = fs.readFileSync(path.join(__dirname, '..', '..', 'external', 'process.js'), 'utf8');

// A runtime whose setTimeout/clearTimeout are a manual clock, with process.js evaluated in it.
function setup() {
  const rt = loadRuntime();
  const clock = { next: 1, pending: new Map(), cleared: [] };
  rt.setTimeout = (fn, ms) => { const id = clock.next++; clock.pending.set(id, { fn, ms }); return id; };
  rt.clearTimeout = (id) => { clock.cleared.push(id); clock.pending.delete(id); };
  vm.runInContext(PROCESS_JS, rt, { filename: 'process.js' });
  clock.fire = (id) => { const t = clock.pending.get(id); clock.pending.delete(id); t.fn(); };
  return { rt, clock };
}

// Spawn `task` and record its result.
function run(rt, task) {
  const out = { done: false };
  const proc = rt._Scheduler_rawSpawn(rt.A2(rt._Scheduler_andThen, (v) => {
    out.done = true;
    out.value = v;
    return rt._Scheduler_succeed(v);
  }, task));
  return { out, proc };
}

test('sleepBackground waits for its timer like sleep', () => {
  const { rt, clock } = setup();
  const { out } = run(rt, rt.sleepBackground(1500));
  assert.equal(clock.pending.size, 1);
  const [[id, t]] = clock.pending;
  assert.equal(t.ms, 1500);
  assert.equal(out.done, false, 'not before the timer fires');
  clock.fire(id);
  assert.equal(out.done, true);
  assert.deepEqual(out.value, rt._Utils_Tuple0);
});

test('sleepBackground hands its timer id to the seam hook; sleep does not', () => {
  const { rt, clock } = setup();
  const marked = [];
  rt.__canopy_backgroundTimer = (id) => marked.push(id);
  run(rt, rt.sleep(1500));
  run(rt, rt.sleepBackground(1500));
  const ids = [...clock.pending.keys()];
  assert.deepEqual(marked, [ids[1]], 'only the background timer, by its setTimeout id');
});

test('sleepBackground works without a seam and with a throwing hook', () => {
  const { rt, clock } = setup();
  const a = run(rt, rt.sleepBackground(10));
  rt.__canopy_backgroundTimer = () => { throw new Error('seam bug'); };
  const b = run(rt, rt.sleepBackground(10));
  for (const id of [...clock.pending.keys()]) clock.fire(id);
  assert.equal(a.out.done, true);
  assert.equal(b.out.done, true);
});

test('killing a sleepBackground clears its timer', () => {
  const { rt, clock } = setup();
  const { out, proc } = run(rt, rt.sleepBackground(1500));
  const [id] = clock.pending.keys();
  rt._Scheduler_rawSpawn(rt._Scheduler_kill(proc));
  assert.deepEqual(clock.cleared, [id]);
  assert.equal(out.done, false);
});
