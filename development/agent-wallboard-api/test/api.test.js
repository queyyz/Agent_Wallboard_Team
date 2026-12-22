const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise(resolve => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

async function request(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body)
  });
  return { status: res.status, body: await res.json() };
}

const newAgent = agentCode => ({ agentCode, name: 'Test Agent', email: 'test@example.com' });

async function createAgent(agentCode) {
  const res = await request('POST', '/api/agents', newAgent(agentCode));
  assert.equal(res.status, 201);
  return res.body.data;
}

test('health check responds', async () => {
  assert.equal((await request('GET', '/api/health')).body.status, 'OK');
});

test('lists agents and filters by status', async () => {
  const res = await request('GET', '/api/agents?status=Busy');
  assert.equal(res.status, 200);
  assert.ok(res.body.count > 0);
  assert.ok(res.body.data.every(agent => agent.status === 'Busy'));
});

test('rejects duplicate agent codes', async () => {
  await createAgent('T001');
  assert.equal((await request('POST', '/api/agents', newAgent('T001'))).status, 409);
});

test('rejects missing bodies and malformed JSON with 400', async () => {
  const { id } = await createAgent('T002');
  assert.equal((await request('POST', '/api/agents')).status, 400);
  assert.equal((await request('PUT', `/api/agents/${id}`)).status, 400);
  assert.equal((await request('PATCH', `/api/agents/${id}/status`)).status, 400);
  assert.equal((await request('POST', '/api/agents', '{bad')).status, 400);
});

test('validates updates and keeps fields that were not sent', async () => {
  const agent = await createAgent('T003');
  const path = `/api/agents/${agent.id}`;
  assert.equal((await request('PUT', path, { email: 'nope' })).status, 400);
  assert.equal((await request('PUT', path, { skills: 'abc' })).status, 400);

  const res = await request('PUT', path, { name: 'New Name' });
  assert.equal(res.status, 200);
  assert.equal(res.body.data.name, 'New Name');
  assert.equal(res.body.data.email, agent.email);
  assert.equal(res.body.data.department, agent.department);
});

test('enforces status transitions', async () => {
  const { id } = await createAgent('T004');
  const path = `/api/agents/${id}/status`;
  assert.equal((await request('PATCH', path, { status: 'Busy' })).status, 200);
  assert.equal((await request('PATCH', path, { status: 'Offline' })).status, 400);
});

test('deletes agents', async () => {
  const { id } = await createAgent('T005');
  assert.equal((await request('DELETE', `/api/agents/${id}`)).status, 200);
  assert.equal((await request('GET', `/api/agents/${id}`)).status, 404);
});
