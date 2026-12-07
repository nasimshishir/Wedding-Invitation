const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const exportsObject = {};
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/photo-tilt.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText, { exports: exportsObject });
const { createTiltMapper, requestOrientationAccess } = exportsObject;
const near = (a, b) => assert(Math.abs(a - b) < 1e-7, `${a} != ${b}`);
(async () => {
  const tilt = createTiltMapper();
  assert.equal(tilt.read({ beta: null, gamma: 1 }), null);
  assert.equal(tilt.read({ beta: NaN, gamma: 1 }), null);
  let value = tilt.read({ beta: 53, gamma: 12 });
  near(value.x, 0); near(value.y, 0);
  value = tilt.read({ beta: 64, gamma: 34 });
  near(value.x, 1); near(value.y, .5);
  value = tilt.read({ beta: -100, gamma: -80 });
  assert(Math.abs(value.x) <= 1 && Math.abs(value.y) <= 1, 'Large movement stays bounded');
  tilt.reset(); value = tilt.read({ beta: -50, gamma: 8 });
  near(value.x, 0); near(value.y, 0);
  value = tilt.read({ beta: 35, gamma: 12 }, 90);
  near(value.x, 0); near(value.y, 0); // Recalibrate on screen rotation.
  value = tilt.read({ beta: 57, gamma: 12 }, 90);
  near(value.x, 1); near(value.y, 0);
  tilt.reset(); tilt.read({ beta: 179, gamma: 0 });
  value = tilt.read({ beta: -179, gamma: 0 }); near(value.y, 2 / 22);

  let calls = 0;
  const api = { requestPermission() { assert.equal(this, api); calls++; return Promise.resolve('granted'); } };
  assert.equal(await requestOrientationAccess({ isSecureContext: true, DeviceOrientationEvent: api }), 'granted');
  assert.equal(calls, 1);
  assert.equal(await requestOrientationAccess({ isSecureContext: true, DeviceOrientationEvent: {} }), 'granted');
  assert.equal(await requestOrientationAccess({ isSecureContext: true, DeviceOrientationEvent: { requestPermission: async () => 'denied' } }), 'denied');
  assert.equal(await requestOrientationAccess({ isSecureContext: true, DeviceOrientationEvent: { requestPermission: async () => { throw Error('blocked'); } } }), 'denied');
  assert.equal(await requestOrientationAccess({ isSecureContext: false, DeviceOrientationEvent: api }), 'unavailable');
  assert.equal(calls, 1, 'Never request sensors in an insecure context');
  assert.equal(await requestOrientationAccess({ isSecureContext: true }), 'unavailable');
  console.log('Passed: phone-pose calibration, recentering, portrait/landscape mapping, angle wrap, bounded motion, sensor permission and fallback states.');
})().catch(error => { console.error(error); process.exitCode = 1; });
