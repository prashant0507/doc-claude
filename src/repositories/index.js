// Chooses the user repository implementation from the USER_REPO env var.
// Phase 1 only has "memory". Phase 2 adds "db" here; nothing else changes.

const { createMemoryUserRepository } = require('./user.repository.memory');

function createUserRepository(kind = process.env.USER_REPO || 'memory') {
  switch (kind) {
    case 'memory':
      return createMemoryUserRepository();
    default:
      throw new Error(`Unknown USER_REPO "${kind}". Supported: memory`);
  }
}

module.exports = { createUserRepository };
