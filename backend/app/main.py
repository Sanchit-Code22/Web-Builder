from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import logger
from app.db.session import engine, Base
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

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Smart India Hackathon 2026 (PS ID 26107): AI-Powered Intelligent Assistant for Indian Standards & BIS Services",
    version="1.0.0",
    docs_url=f"{settings.API_V1_STR}/docs",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
)

# CORS Middleware setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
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
