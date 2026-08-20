const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

const {
  DEFAULT_DELAY_MS,
  MAX_DELAY_MS,
  createServer,
  parseDelay,
} = require('./server');

let baseUrl;
let server;

before(async () => {
  server = createServer();
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('health and fast endpoints return immediately', async () => {
  const [health, fast] = await Promise.all([
    fetch(`${baseUrl}/health`),
    fetch(`${baseUrl}/fast`),
  ]);

  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: 'healthy' });
  assert.equal(fast.status, 200);
  assert.deepEqual(await fast.json(), { status: 'ok' });
});

test('delay endpoint waits for the requested bounded duration', async () => {
  const startedAt = performance.now();
  const response = await fetch(`${baseUrl}/delay?ms=50`);
  const elapsedMs = performance.now() - startedAt;

  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { delayMs: 50 });
  assert.ok(elapsedMs >= 40, `expected at least 40 ms, observed ${elapsedMs}`);
});

test('delay parsing uses safe defaults and bounds', () => {
  assert.equal(parseDelay(null), DEFAULT_DELAY_MS);
  assert.equal(parseDelay('invalid'), DEFAULT_DELAY_MS);
  assert.equal(parseDelay('-1'), 0);
  assert.equal(parseDelay('4000'), 4000);
  assert.equal(parseDelay('999999'), MAX_DELAY_MS);
});

test('unknown routes and methods return 404', async () => {
  const [missing, wrongMethod] = await Promise.all([
    fetch(`${baseUrl}/missing`),
    fetch(`${baseUrl}/fast`, { method: 'POST' }),
  ]);

  assert.equal(missing.status, 404);
  assert.equal(wrongMethod.status, 404);
});
