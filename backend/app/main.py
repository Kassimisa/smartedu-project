from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import logging
from app.core.config import settings
from app.api.v1 import auth, documents, exams, akinator, stats

# Configuration du logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('logs/app.log'),
        logging.StreamHandler()
    ]
)

logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting SmartEdu API...")
    yield
    logger.info("Shutting down SmartEdu API...")

app = FastAPI(
    title="SmartEdu API",
    description="API pour la plateforme éducative SmartEdu",
    version="1.0.0",
    lifespan=lifespan
)

# Configuration CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routes
app.include_router(auth.router, prefix="/api/v1/auth", tags=["Authentication"])
app.include_router(documents.router, prefix="/api/v1/documents", tags=["Documents"])
app.include_router(exams.router, prefix="/api/v1/exams", tags=["Exams"])
app.include_router(akinator.router, prefix="/api/v1/akinator", tags=["Akinator"])
app.include_router(stats.router, prefix="/api/v1/stats", tags=["Statistics"])

@app.get("/health")
async def health_check():
    return {"status": "healthy", "version": "1.0.0"}

@app.get("/")
async def root():
    return {
        "message": "Welcome to SmartEdu API",
        "docs": "/docs",
        "health": "/health"
    }
