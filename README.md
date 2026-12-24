# Ledger Expense Dashboard

A Next.js dashboard for personal expenses in Myanmar kyat. Register, sign in and add expenses. Each account sees its own records, monthly totals and category breakdown.

## Run locally

```bash
cp .env.example .env
docker compose up --build -d
```

Open http://127.0.0.1:3000 and create an account. Compose creates a private PostgreSQL service and a persistent volume. The app creates its tables at startup. To use a different local port, edit `APP_PORT` in `.env`.

## Deploy with Coolify

1. Create separate PostgreSQL databases for Staging and Production. Keep both on a private network reachable by their respective apps.
2. Create two applications from the same Git repository. Use the Dockerfile build pack and container port `3000`. Point Staging to the `staging` branch and Production to `main`.
3. Set these runtime variables for each application.

| Variable        | Value                                        |
| --------------- | -------------------------------------------- |
| `DATABASE_URL`  | Internal PostgreSQL URL for that environment |
| `APP_ENV_LABEL` | `Staging` or `Production`                    |
| `COOKIE_SECURE` | `true`                                       |

4. Assign an HTTPS domain to each app and enable GitHub Auto Deploy if desired. The database login needs permission to create the app's schema on first boot. Sessions use random opaque tokens stored as hashes in PostgreSQL.

## Recording demo

Register the same example account on both deployments. Add an expense on Staging and compare the two dashboards. Then change the dashboard heading on the staging branch, verify its deployment, and merge into main to show the UI change on Production.

# staging update
