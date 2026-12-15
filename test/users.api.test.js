const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const { createApp } = require('../src/app');
const { createMemoryUserRepository } = require('../src/repositories/user.repository.memory');

let app;
beforeEach(() => {
  // A fresh in-memory repository per test, so tests don't affect each other.
  app = createApp({ userRepository: createMemoryUserRepository() });
});

describe('GET /api/users', () => {
  test('returns the first page of seeded users with paging info', async () => {
    const res = await request(app).get('/api/users').expect(200);
    assert.equal(res.body.data.length, 10);
    assert.equal(res.body.total, 25);
    assert.equal(res.body.page, 1);
    assert.equal(res.body.pageSize, 10);
  });

  test('applies search, sort and paging from the query string', async () => {
    const res = await request(app).get('/api/users?search=a&sort=email&order=desc&page=2&pageSize=5').expect(200);
    assert.equal(res.body.page, 2);
    assert.ok(res.body.data.length <= 5);
    const emails = res.body.data.map((u) => u.email);
    assert.deepEqual(emails, [...emails].sort().reverse());
  });

  test('returns 400 with details for invalid query values', async () => {
    const res = await request(app).get('/api/users?sort=password').expect(400);
    assert.equal(res.body.details[0].field, 'sort');
  });
});

describe('user CRUD', () => {
  const newUser = { name: 'Test User', email: 'test.user@example.com', role: 'editor', status: 'active' };

  test('create, read, update and delete a user', async () => {
    const created = await request(app).post('/api/users').send(newUser).expect(201);
    const { id } = created.body;
    assert.equal(created.headers.location, `/api/users/${id}`);

    const fetched = await request(app).get(`/api/users/${id}`).expect(200);
    assert.equal(fetched.body.email, newUser.email);

    const updated = await request(app).put(`/api/users/${id}`).send({ ...newUser, role: 'admin' }).expect(200);
    assert.equal(updated.body.role, 'admin');

    await request(app).delete(`/api/users/${id}`).expect(204);
    await request(app).get(`/api/users/${id}`).expect(404);
  });

  test('POST returns 400 with field details for invalid input', async () => {
    const res = await request(app).post('/api/users').send({ name: '', email: 'bad' }).expect(400);
    assert.deepEqual(res.body.details.map((d) => d.field), ['name', 'email', 'role']);
  });

  test('POST returns 409 for an email already in use', async () => {
    await request(app).post('/api/users').send({ ...newUser, email: 'aarav.sharma@example.com' }).expect(409);
  });

  test('POST returns 400 for malformed JSON', async () => {
    await request(app).post('/api/users').set('Content-Type', 'application/json').send('{bad').expect(400);
  });

  test('POST with no body returns 400, not a crash', async () => {
    await request(app).post('/api/users').expect(400);
  });

  test('unknown ids return 404 for PUT and DELETE', async () => {
    await request(app).put('/api/users/nope').send(newUser).expect(404);
    await request(app).delete('/api/users/nope').expect(404);
  });
});

describe('static page', () => {
  test('serves the user list page at /', async () => {
    const res = await request(app).get('/').expect(200);
    assert.match(res.headers['content-type'], /html/);
    assert.match(res.text, /<h1>Users<\/h1>/);
  });

  test('unknown API routes return JSON 404', async () => {
    const res = await request(app).get('/api/nothing').expect(404);
    assert.equal(res.body.error, 'Not found');
  });
});
