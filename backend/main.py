from routes.auth import router as auth_router
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from database.database import initialize_database
from services.model_loader import load_waste_model

from routes.predict import router as predict_router
from routes.history import router as history_router
from routes.stats import router as stats_router
from routes.centers import router as centers_router



@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Initialize database and AI model when application starts.
    """

    app.state.database_ready = False
    app.state.model_ready = False
    app.state.model_error = None
    app.state.database_error = None

    # Initialize MySQL database
    try:
        initialize_database()
        app.state.database_ready = True
        print("MySQL database initialized successfully.")

    except Exception as error:
        app.state.database_error = str(error)
        print("Database initialization failed:", error)

    # Load AI model
    try:
        load_waste_model()
        app.state.model_ready = True
        print("AI model loaded successfully.")

    except Exception as error:
        app.state.model_error = str(error)
        print("AI model loading failed:", error)

    yield

    print("EcoSort AI application shutting down.")


# Create FastAPI application
app = FastAPI(
    title=settings.APP_NAME,
    description="AI-based waste classification and disposal recommendation system.",
    version=settings.APP_VERSION,
    lifespan=lifespan
)


# Configure frontend-backend communication
allowed_origins = [
    "http://127.0.0.1:5500",
    "http://localhost:5500",
    "http://127.0.0.1:5501",
    "http://localhost:5501",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register API routers
app.include_router(predict_router)
app.include_router(history_router)
app.include_router(stats_router)
app.include_router(centers_router)
app.include_router(auth_router)



# Root endpoint
@app.get("/")
def home():
    return {
        "success": True,
        "message": "Welcome to EcoSort AI API",
        "version": settings.APP_VERSION
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "database": (
            "connected"
            if app.state.database_ready
            else "not_ready"
        ),
        "model_ready": app.state.model_ready,
        "database_error": app.state.database_error,
        "model_error": app.state.model_error
    }
