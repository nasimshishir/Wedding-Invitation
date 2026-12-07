const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');

function setup(initialState = 'running') {
  const contexts = [], intervals = new Map(), cleanups = [], states = [];
  let nextInterval = 1;
  class AudioContext {
    constructor() { this.state = initialState; this.currentTime = 10; this.destination = {}; this.notes = []; contexts.push(this); }
    createOscillator() {
      const n = { frequency: { setValueAtTime() {} }, connect() {}, disconnect() { n.disconnected = true; }, start(at) { n.started = at; }, stop(at) { if (at === undefined) n.cancelled = true; } };
      this.notes.push(n); return n;
    }
    createGain() { return { gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {}, disconnect() {} }; }
    createBiquadFilter() { return { frequency: { setValueAtTime() {} }, connect() {}, disconnect() {} }; }
    resume() { return new Promise((resolve, reject) => { this.allowResume = () => { this.state = 'running'; resolve(); }; this.rejectResume = reject; }); }
    close() { this.state = 'closed'; return Promise.resolve(); }
  }
  const react = { useRef: current => ({ current }), useCallback: fn => fn, useState: value => [value, next => states.push(next)], useEffect: fn => cleanups.push(fn()) };
  const module = { exports: {} };
  const js = ts.transpileModule(fs.readFileSync('src/components/AmbientChime.tsx', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 } }).outputText;
  vm.runInNewContext(js, { exports: module.exports, module, window: { AudioContext }, require: name => name === 'react' ? react : {}, setInterval: fn => { const id = nextInterval++; intervals.set(id, fn); return id; }, clearInterval: id => intervals.delete(id) });
  return { audio: module.exports.useAmbientChime(), contexts, intervals, cleanups, states };
}

(async () => {
  const a = setup();
  await a.audio.start();
  const notes = a.contexts[0].notes;
  assert(notes.length > 0 && notes.some(n => n.started > 10), 'Music schedules future notes');
  a.audio.stop();
  assert(notes.every(n => n.cancelled && n.disconnected), 'Stop immediately cancels every audible and pending note');
  assert.equal(a.intervals.size, 0, 'Stop removes the repeating music loop');
  await a.audio.start(); await a.audio.start();
  assert.equal(a.intervals.size, 1, 'Repeated Play does not layer multiple loops');
  a.cleanups[0]();
  assert.equal(a.intervals.size, 0);
  assert.equal(a.contexts[0].state, 'closed');

  const b = setup('suspended');
  const pending = b.audio.start(); b.audio.stop(); b.contexts[0].allowResume(); await pending;
  assert.equal(b.contexts[0].notes.length, 0, 'A pending browser resume cannot restart music after Stop');
  assert.equal(b.intervals.size, 0);
  const c = setup('suspended');
  const blocked = c.audio.start(); c.contexts[0].rejectResume(new Error('blocked')); await blocked;
  assert.equal(c.states.at(-1), false, 'Blocked audio is never reported as playing');
  assert.equal(c.intervals.size, 0);
  console.log('Passed: immediate music stop, pending-note cancellation, single playback loop, delayed resume cancellation, blocked playback and cleanup.');
})().catch(error => { console.error(error); process.exitCode = 1; });
