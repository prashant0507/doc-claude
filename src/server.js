// Entry point: starts the HTTP server. The app itself is built in app.js.
const { createApp } = require('./app');

const port = Number(process.env.PORT) || 3000;

createApp().listen(port, () => {
  console.log(`User list POC running at http://localhost:${port}`);
});
