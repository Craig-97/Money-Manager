import startStack from './globalSetup';

/* `npm run stack`: the browser test's app and API, left running to click through until Ctrl+C */
void startStack().then(stop => {
  console.log('App on http://localhost:4173 against a local API with an in-memory database.');
  // Write milliseconds into it to move the API's clock, e.g. to a payday
  console.log(`The API's clock offset is read from ${process.env.E2E_CLOCK_FILE}`);
  process.on('SIGINT', () => void stop().then(() => process.exit()));
});
