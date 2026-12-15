// Builds the Express app. Kept separate from server.js so tests can create an app
// with their own repository and without opening a port.

const path = require('node:path');
const express = require('express');
const { createUserRepository } = require('./repositories');
const { createUserService } = require('./services/user.service');
const { createUsersRouter } = require('./routes/users.routes');
const { AppError } = require('./errors');

function createApp({ userRepository = createUserRepository() } = {}) {
  const app = express();
  const userService = createUserService(userRepository);

  app.use(express.json());
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.use('/api/users', createUsersRouter(userService));

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err instanceof AppError) {
      return res.status(err.status).json({ error: err.message, details: err.details });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Request body is not valid JSON' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  });

  return app;
}

module.exports = { createApp };
