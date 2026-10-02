from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.db.session import engine, Base, SessionLocal
from app.db.models import Document
from app.ingestion.pipeline import ingestion_pipeline
from app.api.v1 import (
    health,
    chat,
    search,
    compliance,
    standards,
    qcos,
    sources,
    admin
)

# Initialize database schema tables
try:
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables initialized successfully.")
except Exception as e:
    logger.error(f"Error initializing database tables: {e}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Auto-seed regulatory documents if database is empty
    db = SessionLocal()
    try:
        doc_count = db.query(Document).count()
        if doc_count == 0:
            logger.info("Database is empty. Seeding verified MVP regulatory documents...")
            seed_stats = ingestion_pipeline.seed_mvp_knowledge_base(db)
            logger.info(f"Knowledge base seeded: {seed_stats}")
        else:
            logger.info(f"Knowledge base already contains {doc_count} documents.")
    except Exception as e:
        logger.error(f"Error checking/seeding knowledge base: {e}")
    finally:
        db.close()
    yield
    # Shutdown logic (if any)


app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Smart India Hackathon 2026 (PS ID 26107): AI-Powered Intelligent Assistant for Indian Standards & BIS Services",
    version="1.0.0",
    docs_url=f"{settings.API_V1_STR}/docs",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    lifespan=lifespan,
)

# CORS Middleware setup - permissive for seamless local & cloud frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API v1 Routers under /api
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(chat.router, prefix=settings.API_V1_STR, tags=["Chat"])
app.include_router(search.router, prefix=settings.API_V1_STR, tags=["Search"])
app.include_router(compliance.router, prefix=settings.API_V1_STR, tags=["Compliance"])
app.include_router(standards.router, prefix=settings.API_V1_STR, tags=["Standards"])
app.include_router(qcos.router, prefix=settings.API_V1_STR, tags=["QCOs"])
app.include_router(sources.router, prefix=settings.API_V1_STR, tags=["Sources"])
app.include_router(admin.router, prefix=settings.API_V1_STR, tags=["Admin"])


@app.get("/")
def root():
    return {
        "project": settings.PROJECT_NAME,
        "status": "online",
        "docs": f"{settings.API_V1_STR}/docs",
        "version": "1.0.0"
    }


@app.get("/health")
def root_health():
    return {"status": "ok", "project": settings.PROJECT_NAME}


@app.get("/ready")
def root_ready():
    return {"ready": True}


@app.get("/live")
def root_live():
    return {"live": True}

