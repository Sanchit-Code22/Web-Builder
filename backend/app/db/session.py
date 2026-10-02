import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from app.core.config import settings
from app.core.logging import logger

Base = declarative_base()


def get_engine():
    if settings.USE_SQLITE_FALLBACK:
        backend_root = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
        db_path = os.path.join(backend_root, settings.SQLITE_DB_PATH)
        sqlite_url = f"sqlite:///{db_path}"
        logger.info(f"Connecting to SQLite database: {sqlite_url}")
        return create_engine(
            sqlite_url,
            connect_args={"check_same_thread": False}
        )
    else:
        logger.info(f"Connecting to PostgreSQL database: {settings.DATABASE_URL}")
        return create_engine(settings.DATABASE_URL, pool_pre_ping=True)


engine = get_engine()
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
