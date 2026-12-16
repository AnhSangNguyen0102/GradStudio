import { createApp } from './app.js';
import { config } from './config.js';

const app = createApp();

// No host argument: listens on every interface, as the PA#4 rubric requires.
app.listen(config.port, () => {
  console.log(`GradStudio API listening on port ${config.port}`);
});
