// HTTP layer for /api/users: reads the request, calls the service, sends the response.
// Express 5 forwards rejected promises from async handlers to the error handler.

const { Router } = require('express');

function createUsersRouter(userService) {
  const router = Router();

  router.get('/', async (req, res) => {
    res.json(await userService.listUsers(req.query));
  });

  router.get('/:id', async (req, res) => {
    res.json(await userService.getUser(req.params.id));
  });

  router.post('/', async (req, res) => {
    const user = await userService.createUser(req.body);
    res.status(201).location(`/api/users/${user.id}`).json(user);
  });

  router.put('/:id', async (req, res) => {
    res.json(await userService.updateUser(req.params.id, req.body));
  });

  router.delete('/:id', async (req, res) => {
    await userService.deleteUser(req.params.id);
    res.status(204).end();
  });

  return router;
}

module.exports = { createUsersRouter };
