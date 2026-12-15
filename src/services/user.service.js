// Business rules for users: input validation, query normalization, uniqueness.
// It talks only to the repository contract, never to storage directly.

const { ValidationError, NotFoundError, ConflictError } = require('../errors');

const ROLES = ['admin', 'editor', 'viewer'];
const STATUSES = ['active', 'inactive'];
const SORT_FIELDS = ['name', 'email', 'role', 'status', 'createdAt'];
const DEFAULT_PAGE_SIZE = 10;
const MAX_PAGE_SIZE = 100;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function toPositiveInt(value, fallback) {
  if (value === undefined || value === '') return fallback;
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : NaN;
}

function normalizeListQuery(query = {}) {
  const errors = [];
  const page = toPositiveInt(query.page, 1);
  const pageSize = toPositiveInt(query.pageSize, DEFAULT_PAGE_SIZE);
  const sort = query.sort || 'name';
  const order = query.order || 'asc';
  const role = query.role || undefined;
  const status = query.status || undefined;

  if (Number.isNaN(page)) errors.push({ field: 'page', message: 'must be a positive integer' });
  if (Number.isNaN(pageSize) || pageSize > MAX_PAGE_SIZE) {
    errors.push({ field: 'pageSize', message: `must be an integer from 1 to ${MAX_PAGE_SIZE}` });
  }
  if (!SORT_FIELDS.includes(sort)) errors.push({ field: 'sort', message: `must be one of ${SORT_FIELDS.join(', ')}` });
  if (!['asc', 'desc'].includes(order)) errors.push({ field: 'order', message: 'must be asc or desc' });
  if (role && !ROLES.includes(role)) errors.push({ field: 'role', message: `must be one of ${ROLES.join(', ')}` });
  if (status && !STATUSES.includes(status)) errors.push({ field: 'status', message: `must be one of ${STATUSES.join(', ')}` });
  if (errors.length) throw new ValidationError(errors);

  const search = typeof query.search === 'string' ? query.search.trim() : '';
  return { search, role, status, sort, order, page, pageSize };
}

function validateUserInput(body) {
  const errors = [];
  const input = body && typeof body === 'object' ? body : {};
  const name = typeof input.name === 'string' ? input.name.trim() : '';
  const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
  const role = input.role;
  const status = input.status ?? 'active';

  if (!name) errors.push({ field: 'name', message: 'is required' });
  else if (name.length > 100) errors.push({ field: 'name', message: 'must be at most 100 characters' });
  if (!EMAIL_PATTERN.test(email)) errors.push({ field: 'email', message: 'must be a valid email address' });
  if (!ROLES.includes(role)) errors.push({ field: 'role', message: `must be one of ${ROLES.join(', ')}` });
  if (!STATUSES.includes(status)) errors.push({ field: 'status', message: `must be one of ${STATUSES.join(', ')}` });
  if (errors.length) throw new ValidationError(errors);

  return { name, email, role, status };
}

function createUserService(repository) {
  async function assertEmailFree(email, exceptId) {
    const existing = await repository.findByEmail(email);
    if (existing && existing.id !== exceptId) {
      throw new ConflictError('Email is already in use', [{ field: 'email', message: 'is already in use' }]);
    }
  }

  return {
    async listUsers(rawQuery) {
      const q = normalizeListQuery(rawQuery);
      const { items, total } = await repository.list({
        search: q.search,
        role: q.role,
        status: q.status,
        sort: q.sort,
        order: q.order,
        offset: (q.page - 1) * q.pageSize,
        limit: q.pageSize,
      });
      return { data: items, total, page: q.page, pageSize: q.pageSize };
    },

    async getUser(id) {
      const user = await repository.getById(id);
      if (!user) throw new NotFoundError(`User ${id} not found`);
      return user;
    },

    async createUser(body) {
      const data = validateUserInput(body);
      await assertEmailFree(data.email);
      return repository.create(data);
    },

    async updateUser(id, body) {
      const data = validateUserInput(body);
      if (!(await repository.getById(id))) throw new NotFoundError(`User ${id} not found`);
      await assertEmailFree(data.email, id);
      return repository.update(id, data);
    },

    async deleteUser(id) {
      const removed = await repository.remove(id);
      if (!removed) throw new NotFoundError(`User ${id} not found`);
    },
  };
}

module.exports = { createUserService, ROLES, STATUSES, SORT_FIELDS };
