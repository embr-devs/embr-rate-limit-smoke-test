const http = require('node:http');

const DEFAULT_DELAY_MS = 100;
const MAX_DELAY_MS = 30_000;

function parseDelay(value) {
  if (value === null || value === '') {
    return DEFAULT_DELAY_MS;
  }

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) {
    return DEFAULT_DELAY_MS;
  }

  return Math.min(Math.max(parsed, 0), MAX_DELAY_MS);
}

function writeJson(res, statusCode, body) {
  const content = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(content),
  });
  res.end(content);
}

function createServer() {
  return http.createServer((req, res) => {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

    if (req.method === 'GET' && url.pathname === '/health') {
      writeJson(res, 200, { status: 'healthy' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/fast') {
      writeJson(res, 200, { status: 'ok' });
      return;
    }

    if (req.method === 'GET' && url.pathname === '/delay') {
      const delayMs = parseDelay(url.searchParams.get('ms'));
      const timer = setTimeout(() => writeJson(res, 200, { delayMs }), delayMs);
      res.on('close', () => clearTimeout(timer));
      return;
    }

    writeJson(res, 404, { error: 'not found' });
  });
}

if (require.main === module) {
  const port = Number.parseInt(process.env.PORT, 10) || 3000;
  createServer().listen(port, '0.0.0.0', () => {
    console.log(`Embr rate-limit smoke-test app listening on ${port}`);
  });
}

module.exports = {
  DEFAULT_DELAY_MS,
  MAX_DELAY_MS,
  createServer,
  parseDelay,
};
