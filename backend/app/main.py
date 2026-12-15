from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings
from app.features.auth.router import router as auth_router
from app.features.lrs.router import router as lrs_router
from app.features.parties.router import router as parties_router
from app.features.trucks.router import router as trucks_router

app = FastAPI(title="Anju Logistics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

for router in (auth_router, parties_router, trucks_router, lrs_router):
    app.include_router(router)


@app.get("/health", tags=["health"])
def health() -> dict[str, str]:
    """Says the app is running. Does not check the database."""
    return {"status": "ok"}
