# Shopfront — project constitution

*Version 1.*

Shopfront is a web shop for coffee gear, with a mobile app, built from five repos. What
the product does is in `prd/`; what was decided is in `decisions.md`. If this file
doesn't cover something, follow the repo's own constitution (`repos/<repo>/`), then the
existing code. If that doesn't cover it either, stop and ask.

## 1. Stack

Each repo keeps the build tool, framework and libraries it has. Add no alternative to one
that is there.

| Repo | Stack |
|---|---|
| orders-service | Java, Spring Boot, Gradle |
| catalog-service | Java, Spring Boot, Maven |
| web | React, TypeScript, Vite, npm |
| mobile | Flutter |
| dev-env | Docker Compose, the seed data |

## 2. Between the repos

- The services publish OpenAPI specs. web and mobile keep copies in `openapi/` and
  generate their clients from them: never edit generated code.
- An API change ships with the clients that use it, in one release.
- A change that only adds to an API keeps older clients working. One that removes or
  renames needs the plan to say so.

## 3. Data

- A schema change is a new Flyway migration. Never edit one that is merged.
- Money is an amount with its currency. Never compute with floating point.
- Prices are always those of the moment an order is placed.

## 4. Users and text

- There are no accounts and no login. The web is the customer `web-customer`, the app
  `demo-customer`.
- The product's text is English, written in the code for now: no repo has a localization
  mechanism, and none is added without an issue that asks for it.
- What is new on a screen can be used with the keyboard and read by a screen reader, and
  fits a phone 390 px wide.

## 5. Testing

- Each acceptance criterion has a test that fails without the change.
- Unit tests never call a real service: the API is mocked as the repo does today.
- E2E tests run against the dev-env stack with its seed.

## 6. What CI checks

Each repo's own commands, named in its constitution: build, lint and tests.

## 7. Never

- Fix a repo's known debts along the way: only when an issue asks for it.
- Put a secret or a real person's data into a repo.
