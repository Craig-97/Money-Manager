# Money-Manager

Front-end for web app built that tracks finances using React and GraphQL

## App Preview

https://craig-money-manager.netlify.app/


## Desktop Preview

### Dashboard

![Dashboard](docs/screenshots/dashboard.png)

<details>
<summary>Light mode</summary>

![Dashboard, light mode](docs/screenshots/dashboard-light.png)

</details>

### Recurring payments

![Recurring payments](docs/screenshots/recurring.png)

### Forecast

![Forecast](docs/screenshots/forecast.png)

### Accounts

![Accounts](docs/screenshots/accounts.png)

### Debts

![Debts](docs/screenshots/debts.png)

### Reminders

![Reminders](docs/screenshots/reminders.png)

## Mobile Preview

<p>
  <img src="docs/screenshots/mobile-dashboard.png" width="260" alt="Dashboard on mobile">
  <img src="docs/screenshots/mobile-forecast.png" width="260" alt="Forecast on mobile">
  <img src="docs/screenshots/mobile-debts.png" width="260" alt="Debts on mobile">
</p>

[See Back-end API here](https://github.com/Craig-97/Money-Manager-API)

## Testing

- `npm test` runs the unit and component tests (Vitest); `npm run typecheck`, `npm run lint` and `npm run format:check` are the other checks.
- `npm run test:e2e` runs one browser test (Playwright, Chromium) against the real API: it signs up, goes through setup, pays and undoes a bill, and gets to payday. It needs a checkout of [Money-Manager-API](https://github.com/Craig-97/Money-Manager-API) with its dependencies installed, and the built app:

  ```sh
  npx playwright install chromium   # once
  npm run build
  API_DIR=../Money-Manager-API npm run test:e2e
  ```

  It starts its own in-memory MongoDB, the API and `vite preview` on ports 4100 and 4173, with throwaway settings, so it never touches a real database or your `.env`. Set `API_DIR` in PowerShell with `$env:API_DIR = '../Money-Manager-API'`.
