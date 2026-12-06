const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
// Transpile only project TypeScript for these Node-side regression checks.
require.extensions['.ts'] = (module, filename) => {
  const result = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
  });
  module._compile(result.outputText, filename);
};

async function main() {
  process.env.NODE_ENV = 'production';
  delete process.env.INVITE_SIGNING_SECRET;
  const access = require('../src/lib/invite-access.ts');
  assert.equal(access.canAccessInvite('family', ''), false);
  process.env.INVITE_SIGNING_SECRET = 'regression-secret';
  const token = access.inviteToken('family');
  assert(access.canAccessInvite('family', token));
  assert(!access.canAccessInvite('other-family', token));
  assert(!access.canAccessInvite('family', 'guess'));

  const { calendarTimestamp } = require('../src/lib/calendar.ts');
  assert.equal(calendarTimestamp('2027-01-16T16:30:00+06:00'), '20270116T103000Z');
  assert.equal(calendarTimestamp('2027-01-16T22:30:00+06:00'), '20270116T163000Z');

  const { authorizeDashboard } = require('../src/lib/dashboard-access.ts');
  delete process.env.HOST_PASSCODE;
  delete process.env.GROOM_PASSCODE;
  delete process.env.BRIDE_PASSCODE;
  const request = (code, ip = 'test') => new Request('https://example.test', { headers: { 'x-host-passcode': code, 'x-forwarded-for': ip } });
  assert.equal(authorizeDashboard(request('nikah2026')).role, null);
  process.env.GROOM_PASSCODE = 'groom-test';
  process.env.BRIDE_PASSCODE = 'bride-test';
  process.env.HOST_PASSCODE = 'host-test';
  assert.equal(authorizeDashboard(request('groom-test')).role, 'groom');
  assert.equal(authorizeDashboard(request('bride-test')).role, 'bride');
  assert.equal(authorizeDashboard(request('host-test')).role, 'all');
  for (let i = 0; i < 10; i++) authorizeDashboard(request('wrong', 'blocked'));
  assert(authorizeDashboard(request('host-test', 'blocked')).limited);

  const sandbox = { ContentService: { MimeType: { JSON: 'json' }, createTextOutput: text => ({ setMimeType: () => JSON.parse(text) }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: () => 'server-secret' }) } };
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(root, 'google-apps-script/Code.gs'), 'utf8'), sandbox);
  assert.equal(sandbox.doGet({ parameter: { action: 'listGuests' } }).error, 'Authenticated POST required');
  assert.equal(sandbox.doPost({ postData: { contents: JSON.stringify({ action: 'listGuests' }) } }).error, 'Unauthorized');
  assert.equal(sandbox.doPost({ postData: { contents: '{' } }).error, 'Invalid request');
  assert.equal(sandbox.literalText('=SUM(1)'), "'=SUM(1)");

  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'wedding-tests-'));
  const originalCwd = process.cwd();
  try {
    process.chdir(temp);
    process.env.NODE_ENV = 'development';
    delete process.env.GOOGLE_SCRIPT_URL;
    delete process.env.GOOGLE_SCRIPT_URL_GROOM;
    delete process.env.GOOGLE_SCRIPT_URL_BRIDE;
    const store = require('../src/lib/guest-store.ts');
    await store.createOrUpdateGuest({ slug: 'family', displayName: 'Family', side: 'groom', maxSeats: 4 });
    await Promise.all(Array.from({ length: 8 }, () => store.trackGuestOpen('family')));
    assert.equal((await store.getGuestBySlug('family')).openCount, 8);
    assert.equal(JSON.parse(fs.readFileSync('data/guests.json'))[0].openCount, 8);
    await store.submitGuestRsvp({ slug: 'family', attending: true, attendingCount: 99 });
    assert.equal((await store.getGuestBySlug('family')).attendingCount, 4);
    await assert.rejects(store.createOrUpdateGuest({ slug: 'family', displayName: 'Other', side: 'bride', maxSeats: 1 }), /other family/);
    process.env.NODE_ENV = 'production';
    await assert.rejects(store.trackGuestOpen('family'), /Connect Google Sheets/);
    assert.equal((await store.getGuestBySlug('family')).openCount, 8);
    process.env.GOOGLE_SCRIPT_URL_GROOM = 'https://example.test/script';
    await assert.rejects(store.listGuests(), /GOOGLE_SCRIPT_SECRET/);
  } finally {
    process.chdir(originalCwd);
    fs.rmSync(temp, { recursive: true, force: true });
  }
  console.log('Passed: signed invitations, role access/throttling, UTC calendar, Apps Script authorization, local concurrency/persistence, seat caps, family isolation and production save failures.');
}
main().catch(error => { console.error(error); process.exitCode = 1; });
