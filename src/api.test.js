import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { resolveApiBaseUrl, ApiError, session, getCourseVideos } from './api.js';

test('1. Valid production HTTPS API URL accepted', () => {
  const prodUrl = 'https://novalearn-backend-bjdm.onrender.com/api';
  const resolved = resolveApiBaseUrl({
    PROD: true,
    VITE_API_URL: prodUrl,
  });
  assert.equal(resolved, prodUrl);
});

test('2. Production HTTP URL rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'http://novalearn-backend-bjdm.onrender.com/api' }),
    /Configuration error: Production VITE_API_URL must use HTTPS protocol\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'http://api.example.com/api' }),
    /Configuration error: Production VITE_API_URL must use HTTPS protocol\./
  );
});

test('3. Missing production API URL rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true }),
    /Configuration error: VITE_API_URL must be explicitly defined in production environment\./
  );
});

test('4. Empty production API URL rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: '' }),
    /Configuration error: VITE_API_URL must be explicitly defined in production environment\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: '   ' }),
    /Configuration error: VITE_API_URL must be explicitly defined in production environment\./
  );
});

test('5. Malformed production URL rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'not-a-url' }),
    /Configuration error: VITE_API_URL must be a valid, absolute URL\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: '/api/relative-only' }),
    /Configuration error: VITE_API_URL must be a valid, absolute URL\./
  );
});

test('6. Production localhost and IPv4 loopback rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://localhost:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://sub.localhost/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://127.0.0.1:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://127.0.1.1:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://127.255.255.255:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://0.0.0.0:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
});

test('7. Production IPv6 loopback and mapped loopback rejected', () => {
  // Bracketed IPv6 loopback [::1]
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://[::1]:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  // IPv6 unspecified [::]
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://[::]:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  // IPv4-mapped IPv6 loopback [::ffff:127.0.0.1]
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://[::ffff:127.0.0.1]:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  // IPv4-mapped loopback in 127.0.0.0/8 range
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://[::ffff:127.0.1.1]:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
  // Direct hex normalized representation [::ffff:7f00:1]
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://[::ffff:7f00:1]:5000/api' }),
    /Configuration error: Production VITE_API_URL cannot target localhost or loopback addresses\./
  );
});

test('7b. Production URL credentials rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://user:password@example.com/api' }),
    /Configuration error: Production VITE_API_URL must not contain credentials\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://user@example.com/api' }),
    /Configuration error: Production VITE_API_URL must not contain credentials\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://:pass@example.com/api' }),
    /Configuration error: Production VITE_API_URL must not contain credentials\./
  );
});

test('7c. Production URL query parameters and fragments rejected', () => {
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://example.com/api?v=1' }),
    /Configuration error: Production VITE_API_URL must not contain query parameters or fragments\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://example.com/api?key=value&other=1' }),
    /Configuration error: Production VITE_API_URL must not contain query parameters or fragments\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://example.com/api#section' }),
    /Configuration error: Production VITE_API_URL must not contain query parameters or fragments\./
  );
  assert.throws(
    () => resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://example.com/api?query=1#hash' }),
    /Configuration error: Production VITE_API_URL must not contain query parameters or fragments\./
  );
});

test('7d. Valid external HTTPS domains including non-loopback IPv6 accepted', () => {
  const prodDomain = 'https://novalearn-backend-bjdm.onrender.com/api';
  assert.equal(resolveApiBaseUrl({ PROD: true, VITE_API_URL: prodDomain }), prodDomain);

  const ipv6Domain = 'https://[2001:db8::1]:5000/api';
  assert.equal(resolveApiBaseUrl({ PROD: true, VITE_API_URL: ipv6Domain }), ipv6Domain);

  const ipv4MappedNonLoop = 'https://[::ffff:192.168.1.1]:5000/api';
  assert.equal(resolveApiBaseUrl({ PROD: true, VITE_API_URL: ipv4MappedNonLoop }), ipv4MappedNonLoop);
});

test('8. Development localhost remains supported', () => {
  // When unconfigured, development mode falls back to localhost:5000/api
  const unconfigured = resolveApiBaseUrl({ PROD: false });
  assert.equal(unconfigured, 'http://localhost:5000/api');

  // When explicitly configured in development, HTTP and localhost are accepted
  const explicitDev = resolveApiBaseUrl({ PROD: false, VITE_API_URL: 'http://localhost:8000/api' });
  assert.equal(explicitDev, 'http://localhost:8000/api');

  const customDev = resolveApiBaseUrl({ PROD: false, VITE_API_URL: 'http://127.0.0.1:5000/api' });
  assert.equal(customDev, 'http://127.0.0.1:5000/api');
});

test('9. Trailing slash normalization remains correct in production and development', () => {
  const prodWithSlashes = 'https://novalearn-backend-bjdm.onrender.com/api////';
  assert.equal(
    resolveApiBaseUrl({ PROD: true, VITE_API_URL: prodWithSlashes }),
    'https://novalearn-backend-bjdm.onrender.com/api'
  );

  const devWithSlashes = 'http://custom-dev:5000/api///';
  assert.equal(
    resolveApiBaseUrl({ PROD: false, VITE_API_URL: devWithSlashes }),
    'http://custom-dev:5000/api'
  );
});

test('10. Existing /api path behavior remains correct', () => {
  const base = resolveApiBaseUrl({ PROD: true, VITE_API_URL: 'https://novalearn-backend-bjdm.onrender.com/api' });
  assert.equal(base.endsWith('/api'), true);

  const testEndpoints = ['/auth/login', '/auth/signup', '/learning-journeys', '/focus/sessions'];
  for (const ep of testEndpoints) {
    const fullUrl = base + ep;
    assert.equal(fullUrl.startsWith('https://novalearn-backend-bjdm.onrender.com/api/'), true);
    assert.equal(fullUrl.endsWith(ep), true);
  }
});

test('11. vercel.json configuration includes expected SPA rewrites', () => {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const vercelConfigPath = path.resolve(__dirname, '..', 'vercel.json');
  assert.equal(fs.existsSync(vercelConfigPath), true, 'vercel.json must exist in frontend root');

  const raw = fs.readFileSync(vercelConfigPath, 'utf8');
  const config = JSON.parse(raw);
  assert.ok(Array.isArray(config.rewrites), 'vercel.json must define a rewrites array');
  const spaRewrite = config.rewrites.find(
    (r) => r.source === '/(.*)' && (r.destination === '/' || r.destination === '/index.html')
  );
  assert.ok(spaRewrite, 'vercel.json must include rewrite from /(.*) to /');
});

test('12. Correct endpoint construction and ApiError structure', () => {
  const err = new ApiError(403, 'forbidden_access', 'Access denied to learner', { reason: 'unauthorized_guardian' });
  assert.equal(err.status, 403);
  assert.equal(err.code, 'forbidden_access');
  assert.equal(err.message, 'Access denied to learner');
  assert.equal(err.details.reason, 'unauthorized_guardian');
});

test('13. Session storage helper functions manage tokens safely', () => {
  session.set({ token: 'mock-jwt-token-12345', user: { id: 1, role: 'learner' } });
  session.clear();
});

test('14. getCourseVideos calls /courses/:id/videos with limit and auth header', async () => {
  const prevFetch = globalThis.fetch;
  const prevStorage = globalThis.localStorage;
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const calls = [];
  session.set({ token: 'test-jwt-token', user: { id: 1, role: 'learner' } });
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    return {
      ok: true,
      status: 200,
      headers: { get: () => 'application/json' },
      json: async () => ({ videos: [{ video_id: 'abc123', video_url: 'https://www.youtube.com/watch?v=abc123' }] }),
    };
  };
  try {
    const res = await getCourseVideos(7, 3);
    assert.equal(calls.length, 1);
    assert.equal(calls[0].url.endsWith('/courses/7/videos?limit=3'), true);
    assert.equal(calls[0].init.headers.Authorization, 'Bearer test-jwt-token');
    assert.equal(res.videos[0].video_id, 'abc123');
  } finally {
    globalThis.fetch = prevFetch;
    globalThis.localStorage = prevStorage;
  }
});
