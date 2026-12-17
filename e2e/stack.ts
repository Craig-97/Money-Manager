import startStack from './globalSetup';

/* `npm run stack`: the browser test's app and API, left running to click through until Ctrl+C */
void startStack().then(stop => {
  console.log('App on http://localhost:4173 against a local API with an in-memory database.');
  process.on('SIGINT', () => void stop().then(() => process.exit()));
});
