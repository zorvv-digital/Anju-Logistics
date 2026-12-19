# Anju Logistics backend

FastAPI with PostgreSQL. This is only the skeleton: it has a health check and no app features yet. How the app should work is in [docs/product/features/](../docs/product/features/README.md).

## Run it

You need [uv](https://docs.astral.sh/uv/). Run these in `backend/`:

| To | Run |
|---|---|
| Install | `uv sync` |
| Set up settings | copy `.env.example` to `.env` and fill it in |
| Start | `uv run fastapi dev`, then open http://localhost:8000/docs |
| Test | `uv run pytest` |
| Lint | `uv run ruff check .` |
| Create a migration | `uv run alembic revision --autogenerate -m "what changed"` |
| Apply migrations | `uv run alembic upgrade head` |

The app starts without a database. Migrations need one.

## Where code goes

- `app/core/`: settings, database connection, login and roles.
- `app/features/<name>/`: one folder per area.
  - `router.py`: URLs. Calls the service.
  - `schemas.py`: what goes in and out.
  - `service.py`: business rules, reading and saving.
  - `models.py`: database tables.
- `migrations/`: database changes.

To add a feature, create its folder, add its router to `app/main.py`, and import its models in `migrations/env.py`.

Trips and bills have no folder yet. They are waiting on the [open questions](../docs/open-questions.md).
