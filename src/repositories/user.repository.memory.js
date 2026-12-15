// In-memory user repository (phase 1).
//
// Repository contract (a phase-2 database repository must implement the same methods):
//   list({ search, role, status, sort, order, offset, limit }) -> { items, total }
//   getById(id)            -> user | null
//   findByEmail(email)     -> user | null
//   create(data)           -> user
//   update(id, data)       -> user | null
//   remove(id)             -> boolean
//
// All methods are async so callers don't change when a real database is used.
// The query arguments arrive already validated and normalized by the service.

const { randomUUID } = require('node:crypto');
const { seedUsers } = require('../data/seed-users');

function createMemoryUserRepository(initialUsers = seedUsers) {
  const users = new Map(initialUsers.map((u) => [u.id, { ...u }]));

  return {
    async list({ search, role, status, sort, order, offset, limit }) {
      let items = [...users.values()];

      if (search) {
        const term = search.toLowerCase();
        items = items.filter(
          (u) => u.name.toLowerCase().includes(term) || u.email.toLowerCase().includes(term),
        );
      }
      if (role) items = items.filter((u) => u.role === role);
      if (status) items = items.filter((u) => u.status === status);

      const direction = order === 'desc' ? -1 : 1;
      items.sort((a, b) => String(a[sort]).localeCompare(String(b[sort])) * direction);

      return {
        items: items.slice(offset, offset + limit).map((u) => ({ ...u })),
        total: items.length,
      };
    },

    async getById(id) {
      const user = users.get(id);
      return user ? { ...user } : null;
    },

    async findByEmail(email) {
      const target = email.toLowerCase();
      for (const user of users.values()) {
        if (user.email === target) return { ...user };
      }
      return null;
    },

    async create(data) {
      const user = { id: randomUUID(), ...data, createdAt: new Date().toISOString() };
      users.set(user.id, user);
      return { ...user };
    },

    async update(id, data) {
      const existing = users.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...data, id, createdAt: existing.createdAt };
      users.set(id, updated);
      return { ...updated };
    },

    async remove(id) {
      return users.delete(id);
    },
  };
}

module.exports = { createMemoryUserRepository };
