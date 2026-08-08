# CanvasForge Backend

Minimal Django + Strawberry GraphQL persistence layer for CanvasForge.

The frontend works locally with `localStorage`; this backend scaffold mirrors the v1 API contract from `spec.md`:

- JWT-capable Django auth foundation.
- `Workspace` CRUD shape.
- PostgreSQL-ready `JSONField` storage for the schema tree.
- Version incrementing on save.
- Optimistic concurrency conflict via `expectedVersion`.

## Local sketch

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```
