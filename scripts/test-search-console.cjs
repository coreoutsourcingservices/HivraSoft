require('tsx/cjs');
const assert = require('node:assert/strict');
const { readSearchConsoleConfig, searchConsoleRange, buildSearchConsoleData, getSearchConsoleReport } = require('../backend/src/services/search-console.service.ts');
(async () => {
  assert.equal(readSearchConsoleConfig({}), null);
  assert.equal(readSearchConsoleConfig({ GOOGLE_CLIENT_ID: 'test', GOOGLE_CLIENT_SECRET: 'test' }), null, 'An OAuth secret alone does not grant data access');
  const json = JSON.stringify({ client_email: 'qa@example.invalid', private_key: 'line-one\\nline-two' });
  assert.equal(readSearchConsoleConfig({ GSC_SERVICE_ACCOUNT_JSON: Buffer.from(json).toString('base64') }).privateKey, 'line-one\nline-two');
  assert.throws(() => readSearchConsoleConfig({ GSC_SERVICE_ACCOUNT_JSON: 'invalid-json' }), error => error.code === 'invalid_config' && !error.message.includes('invalid-json'));
  const now = new Date('2026-12-21T10:00:00Z');
  const range = searchConsoleRange({ days: '7' }, now);
  assert.deepEqual(range, { startDate: '2026-12-12', endDate: '2026-12-18' });
  assert.throws(() => searchConsoleRange({ startDate: '2026-02-30', endDate: '2026-03-02' }, now));
  assert.throws(() => searchConsoleRange({ startDate: '2026-12-20', endDate: '2026-12-01' }, now));
  assert.throws(() => searchConsoleRange({ days: '999' }, now));
  const data = buildSearchConsoleData({ startDate: '2026-12-01', endDate: '2026-12-03' }, {
    total: [{ clicks: 11, impressions: 100, ctr: .11, position: 3.2 }],
    date: [{ keys: ['2026-12-01'], clicks: 5, impressions: 40, ctr: .125, position: 3 }],
    device: [{ keys: ['MOBILE'], clicks: 8, impressions: 80, ctr: .1, position: 3.3 }],
    page: [{ keys: ['https://hivrasoft.com/women'], clicks: 6, impressions: 30 }],
  });
  assert.equal(data.totals.ctr, .11, 'Use Google aggregate CTR rather than averaging dimension rows');
  assert.equal(data.totals.position, 3.2);
  assert.equal(data.daily.length, 3);
  assert.equal(data.daily[1].impressions, 0);
  assert.equal(data.daily[1].position, null);
  assert.equal(data.devices[0].label, 'MOBILE');
  const keys = ['GSC_SERVICE_ACCOUNT_JSON', 'GOOGLE_SERVICE_ACCOUNT_JSON', 'GSC_CLIENT_EMAIL', 'GOOGLE_CLIENT_EMAIL', 'GSC_PRIVATE_KEY', 'GOOGLE_PRIVATE_KEY', 'GOOGLE_APPLICATION_CREDENTIALS', 'GSC_OAUTH_CLIENT_ID', 'GOOGLE_CLIENT_ID', 'GSC_OAUTH_CLIENT_SECRET', 'GOOGLE_CLIENT_SECRET', 'GSC_OAUTH_REFRESH_TOKEN', 'GOOGLE_REFRESH_TOKEN'];
  const saved = new Map(keys.map(key => [key, process.env[key]]));
  keys.forEach(key => delete process.env[key]);
  const { JWT } = require('../backend/node_modules/google-auth-library');
  const originalClient = JWT.prototype.getAccessToken;
  const originalFetch = global.fetch;
  const site = process.env.GSC_SITE_URL;
  try {
    const report = await getSearchConsoleReport({ days: '28' });
    assert.equal(report.connected, false); assert.equal(report.configured, false); assert.equal(report.totals, undefined);
    process.env.GSC_SERVICE_ACCOUNT_JSON = JSON.stringify({ client_email: 'qa@example.invalid', private_key: 'not-a-real-key' });
    process.env.GSC_SITE_URL = 'sc-domain:hivrasoft.com';
    JWT.prototype.getAccessToken = async () => ({ token: 'local-qa-token' });
    let calls = 0;
    global.fetch = async (url, options) => {
      calls++;
      assert.ok(url.startsWith('https://www.googleapis.com/webmasters/v3/'), 'Only expected Google endpoint is called');
      assert.equal(options.headers.Authorization, 'Bearer local-qa-token');
      if (url.endsWith('/sites')) return new Response(JSON.stringify({ siteEntry: [{ siteUrl: 'sc-domain:hivrasoft.com', permissionLevel: 'siteOwner' }] }));
      const request = JSON.parse(options.body);
      assert.equal(request.dataState, 'final');
      if (request.dimensions[0] === 'query') return new Response('{}', { status: 503 });
      return new Response(JSON.stringify({ rows: [{ keys: request.dimensions[0] === 'date' ? [request.startDate] : ['MOBILE'], clicks: 5, impressions: 100, ctr: .05, position: 3 }] }));
    };
    const input = { startDate: '2026-12-01', endDate: '2026-12-03' };
    const [first, second] = await Promise.all([getSearchConsoleReport(input), getSearchConsoleReport(input)]);
    assert.equal(first.connected, true); assert.equal(second.connected, true);
    assert.equal(calls, 6, 'Concurrent reports share the same sites + five query requests');
    assert.equal(first.warnings.length, 1, 'Optional query failure must be visible');
    assert.equal(first.queries.length, 0);
    assert.equal((await getSearchConsoleReport(input)).cached, true);
    assert.equal(calls, 6, 'Fresh cached report avoids extra Google requests');
    await getSearchConsoleReport({ ...input, refresh: '1' });
    assert.equal(calls, 12, 'Manual refresh bypasses report cache');
    assert.ok(!JSON.stringify(first).includes('local-qa-token'));
    assert.ok(!JSON.stringify(first).includes('not-a-real-key'));
  } finally {
    global.fetch = originalFetch; JWT.prototype.getAccessToken = originalClient;
    for (const key of keys) { const value = saved.get(key); if (value === undefined) delete process.env[key]; else process.env[key] = value; }
    if (site === undefined) delete process.env.GSC_SITE_URL; else process.env.GSC_SITE_URL = site;
  }
  console.log('PASS: Google credential formats, date validation, aggregates, cache/deduplication, partial errors, secrets exclusion and setup state');
})().catch(error => { console.error(error); process.exitCode = 1; });
