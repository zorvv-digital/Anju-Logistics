from collections.abc import Iterator
from typing import Annotated

from fastapi import Depends
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from app.core.config import settings

# Connects on first use, so the app starts even when the database is down
engine = create_engine(settings.database_url, pool_pre_ping=True)


class Base(DeclarativeBase):
    """Every table extends this."""


def get_session() -> Iterator[Session]:
    """One session per request. Services commit; anything uncommitted is rolled back."""
    with Session(engine) as session:
        yield session


SessionDep = Annotated[Session, Depends(get_session)]
