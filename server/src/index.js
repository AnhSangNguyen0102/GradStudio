import { config, requireJwtSecret } from './config.js';

try {
  requireJwtSecret();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

// Loaded only now, so a missing secret stops the server at once, before the app and its packages.
const { createApp } = await import('./app.js');
const app = createApp();

// No host argument: listens on every interface, as the PA#4 rubric requires.
app.listen(config.port, () => {
  console.log(`GradStudio API listening on port ${config.port}`);
});
