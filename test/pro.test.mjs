import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../bin/pingroom.js', import.meta.url));
const LINK = {
  url: 'https://checkout.stripe.com/c/pay/cs_test_a1B2',
  interval: 'yearly',
  price: '$49.99',
  currency: 'USD',
  expires_at: '2026-12-06T10:00:00+00:00',
  is_pro: false,
};

function run(args, env = {}) {
  const home = mkdtempSync(join(tmpdir(), 'pingroom-pro-'));
  const cleanEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('PINGROOM_')));
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI, 'pro', ...args], {
      env: { ...cleanEnv, PINGROOM_HOME: home, PINGROOM_NO_UPDATE_CHECK: '1', ...env },
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (chunk) => { stdout += chunk; });
    child.stderr.on('data', (chunk) => { stderr += chunk; });
    child.on('error', reject);
    child.on('close', (status) => {
      rmSync(home, { recursive: true, force: true });
      resolve({ status, stdout, stderr });
    });
    child.stdin.end();
  });
}

async function serverFor(t, reply) {
  const requests = [];
  const server = createServer((req, res) => {
    let raw = '';
    req.on('data', (chunk) => { raw += chunk; });
    req.on('end', () => {
      requests.push({ method: req.method, path: req.url, authorization: req.headers.authorization, body: JSON.parse(raw || '{}') });
      reply(req, res);
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => { server.closeAllConnections(); server.close(); });
  return { baseUrl: `http://127.0.0.1:${server.address().port}`, requests };
}

function respond(res, json, status = 201) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(json));
}

const auth = (baseUrl) => ({ PINGROOM_TOKEN: 'agent-token', PINGROOM_API_URL: baseUrl });

test('pro help names both plans and says nothing is charged, without auth', async () => {
  const result = await run(['--help']);
  assert.equal(result.status, 0);
  assert.match(result.stdout, /pingroom pro --monthly/);
  assert.match(result.stdout, /pingroom pro --yearly/);
  assert.match(result.stdout, /Nothing is charged by this command/);
});

test('pro prints the link alone on stdout and the note on stderr', async (t) => {
  const { baseUrl, requests } = await serverFor(t, (_req, res) => respond(res, LINK));
  const result = await run(['--yearly'], auth(baseUrl));
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stdout, `${LINK.url}\n`);
  assert.match(result.stderr, /\$49\.99 per year/);
  assert.match(result.stderr, /works until 2026-12-06T10:00:00\+00:00/);
  assert.deepEqual(requests, [{
    method: 'POST', path: '/api/agent/billing/checkout-link', authorization: 'Bearer agent-token', body: { interval: 'yearly' },
  }]);
});

test('pro prints a link on stripe.com or one of its subdomains', async (t) => {
  for (const url of ['https://checkout.stripe.com/c/pay/cs_test_a1B2', 'https://buy.stripe.com/test_abc123']) {
    const { baseUrl } = await serverFor(t, (_req, res) => respond(res, { ...LINK, url }));
    const result = await run(['--yearly'], auth(baseUrl));
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, `${url}\n`);
  }
});

test('pro --json prints the link fields and sends --user as user_id', async (t) => {
  const { baseUrl, requests } = await serverFor(t, (_req, res) => respond(res, { ...LINK, interval: 'monthly', price: '$9.99', extra: 'dropped' }));
  const result = await run(['--monthly', '--user', 'u_7Hq2', '--json'], auth(baseUrl));
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(JSON.parse(result.stdout), { ...LINK, interval: 'monthly', price: '$9.99' });
  assert.deepEqual(requests[0].body, { interval: 'monthly', user_id: 'u_7Hq2' });
});

test('pro refuses bad usage before any request', async () => {
  for (const [args, pattern] of [
    [[], /choose a plan/],
    [['--monthly', '--yearly'], /choose one of/],
    [['--yearly', 'extra'], /no positional argument/],
    [['--yearly', '--user', 'not an id'], /--user takes the public User ID/],
  ]) {
    const result = await run(args, { PINGROOM_TOKEN: 'agent-token', PINGROOM_API_URL: 'http://127.0.0.1:9' });
    assert.equal(result.status, 2, args.join(' '));
    assert.match(result.stderr, pattern);
    assert.equal(result.stdout, '');
  }
});

test('pro reports API refusals with their code and prints no link', async (t) => {
  for (const [status, body, pattern] of [
    [409, { message: 'You already have an active subscription.', code: 'already_subscribed' }, /no payment link: You already have an active subscription\./],
    [403, { message: 'user_id is not the account this agent is connected to.', code: 'user_mismatch' }, /no payment link: user_id is not the account/],
    [503, { message: 'Web payments are unavailable right now.', code: 'stripe_unavailable' }, /no payment link: Web payments are unavailable/],
    [422, { message: 'The selected interval is invalid.', errors: { interval: ['The selected interval is invalid.'] } }, /no payment link: The selected interval is invalid/],
  ]) {
    const { baseUrl } = await serverFor(t, (_req, res) => respond(res, body, status));
    const result = await run(['--monthly'], auth(baseUrl));
    assert.equal(result.status, 1);
    assert.match(result.stderr, pattern);
    assert.equal(result.stdout, '');
  }
});

test('pro never prints a link that is not a Stripe page or is for the other plan', async (t) => {
  for (const body of [
    { ...LINK, url: 'https://example.com/pay' },
    { ...LINK, url: 'http://checkout.stripe.com/c/pay/cs_test' },
    { ...LINK, url: 'https://checkout.stripe.com.evil.example/c/pay' },
    { ...LINK, url: 'https://evilstripe.com/pay' },
    { ...LINK, url: 'https://notstripe.com/c/pay/cs_test' },
    { ...LINK, interval: 'monthly' },
    {},
  ]) {
    const { baseUrl } = await serverFor(t, (_req, res) => respond(res, body));
    const result = await run(['--yearly'], auth(baseUrl));
    assert.equal(result.status, 1, JSON.stringify(body));
    assert.match(result.stderr, /could not read a payment link/);
    assert.equal(result.stdout, '');
  }
});
