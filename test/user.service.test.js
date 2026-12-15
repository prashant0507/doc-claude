const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const { createUserService } = require('../src/services/user.service');
const { createMemoryUserRepository } = require('../src/repositories/user.repository.memory');
const { ValidationError, NotFoundError, ConflictError } = require('../src/errors');

const fixtures = [
  { id: '1', name: 'Charlie Brown', email: 'charlie@example.com', role: 'viewer', status: 'active', createdAt: '2026-01-03T00:00:00.000Z' },
  { id: '2', name: 'Alice Smith', email: 'alice@example.com', role: 'admin', status: 'active', createdAt: '2026-01-01T00:00:00.000Z' },
  { id: '3', name: 'Bob Jones', email: 'bob@sample.org', role: 'editor', status: 'inactive', createdAt: '2026-01-02T00:00:00.000Z' },
];

function makeService() {
  return createUserService(createMemoryUserRepository(fixtures));
}

describe('listUsers', () => {
  test('defaults to name ascending, page 1, page size 10', async () => {
    const result = await makeService().listUsers({});
    assert.deepEqual(result.data.map((u) => u.name), ['Alice Smith', 'Bob Jones', 'Charlie Brown']);
    assert.equal(result.total, 3);
    assert.equal(result.page, 1);
    assert.equal(result.pageSize, 10);
  });

  test('search matches name or email, case-insensitively', async () => {
    const service = makeService();
    assert.deepEqual((await service.listUsers({ search: 'ALICE' })).data.map((u) => u.id), ['2']);
    assert.deepEqual((await service.listUsers({ search: 'sample.org' })).data.map((u) => u.id), ['3']);
  });

  test('filters by role and status', async () => {
    const service = makeService();
    assert.deepEqual((await service.listUsers({ role: 'editor' })).data.map((u) => u.id), ['3']);
    assert.deepEqual((await service.listUsers({ status: 'active' })).data.map((u) => u.id), ['2', '1']);
  });

  test('sorts by any allowed field, in either direction', async () => {
    const result = await makeService().listUsers({ sort: 'createdAt', order: 'desc' });
    assert.deepEqual(result.data.map((u) => u.id), ['1', '3', '2']);
  });

  test('paginates and reports the total across all pages', async () => {
    const result = await makeService().listUsers({ page: '2', pageSize: '2' });
    assert.deepEqual(result.data.map((u) => u.name), ['Charlie Brown']);
    assert.equal(result.total, 3);
    assert.equal(result.page, 2);
  });

  test('rejects invalid query values', async () => {
    const service = makeService();
    for (const query of [{ page: '0' }, { pageSize: '500' }, { sort: 'password' }, { order: 'up' }, { role: 'owner' }]) {
      await assert.rejects(service.listUsers(query), ValidationError, JSON.stringify(query));
    }
  });
});

describe('createUser / updateUser / deleteUser', () => {
  test('creates a user with trimmed name and lowercased email, defaulting status to active', async () => {
    const service = makeService();
    const user = await service.createUser({ name: '  Dana White ', email: 'Dana@Example.com', role: 'viewer' });
    assert.equal(user.name, 'Dana White');
    assert.equal(user.email, 'dana@example.com');
    assert.equal(user.status, 'active');
    assert.ok(user.id);
    assert.ok(user.createdAt);
  });

  test('reports every invalid field at once', async () => {
    await assert.rejects(makeService().createUser({ name: '', email: 'nope', role: 'owner', status: 'gone' }), (err) => {
      assert.ok(err instanceof ValidationError);
      assert.deepEqual(err.details.map((d) => d.field), ['name', 'email', 'role', 'status']);
      return true;
    });
  });

  test('rejects a duplicate email, ignoring case', async () => {
    await assert.rejects(
      makeService().createUser({ name: 'Other Alice', email: 'ALICE@example.com', role: 'viewer' }),
      ConflictError,
    );
  });

  test('update keeps id and createdAt, and allows keeping the same email', async () => {
    const service = makeService();
    const updated = await service.updateUser('2', { name: 'Alice S.', email: 'alice@example.com', role: 'editor', status: 'inactive' });
    assert.equal(updated.id, '2');
    assert.equal(updated.createdAt, '2026-01-01T00:00:00.000Z');
    assert.equal(updated.role, 'editor');
  });

  test('update rejects taking another user\'s email', async () => {
    await assert.rejects(
      makeService().updateUser('2', { name: 'Alice', email: 'bob@sample.org', role: 'admin' }),
      ConflictError,
    );
  });

  test('get, update and delete report missing users', async () => {
    const service = makeService();
    await assert.rejects(service.getUser('nope'), NotFoundError);
    await assert.rejects(service.updateUser('nope', { name: 'X', email: 'x@example.com', role: 'viewer' }), NotFoundError);
    await assert.rejects(service.deleteUser('nope'), NotFoundError);
  });

  test('delete removes the user', async () => {
    const service = makeService();
    await service.deleteUser('1');
    await assert.rejects(service.getUser('1'), NotFoundError);
    assert.equal((await service.listUsers({})).total, 2);
  });
});
