# dev-env — repository constitution

Runs the whole Shopfront product on one machine with Docker Compose: Postgres,
catalog-service, orders-service and the web. It holds no product code.

- **Commands:** `docker compose up -d --build --wait`, then `./seed.sh`. `docker compose
  down -v` takes it down with its data.
- **Ports** are bound to 127.0.0.1 and come from variables, so that two stacks fit on one
  machine. Never write a port into a file without its variable.
- **Seed data** (`seed/catalog.sql`, `seed.sh`) is made up and safe to run twice. Its IDs
  are fixed: the orders in `seed.sh` and the E2E tests rely on them. Add rows, don't
  renumber.
- `globuli.yaml` is the maintainer's.
