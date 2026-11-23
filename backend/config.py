
import os
from pathlib import Path
from dotenv import load_dotenv

# Backend folder ka absolute path
BASE_DIR = Path(__file__).resolve().parent

# .env file load karna
load_dotenv(BASE_DIR / ".env")


class Settings:

    # Application settings
    APP_NAME = "EcoSort AI"
    APP_VERSION = "1.0.0"

    # Database configuration
    DB_HOST = os.getenv("DB_HOST", "localhost")
    DB_PORT = int(os.getenv("DB_PORT", "3306"))
    DB_USER = os.getenv("DB_USER", "root")
    DB_PASSWORD = os.getenv("DB_PASSWORD", "")
    DB_NAME = os.getenv("DB_NAME", "coding")

    # AI model paths
    MODEL_PATH = BASE_DIR / "models" / "waste_classifier.keras"
    CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

    # Image upload settings
    MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

    ALLOWED_IMAGE_TYPES = {
        "image/jpeg",
        "image/png",
        "image/webp"
    }

        # Frontend URL
    FRONTEND_URL = os.getenv(
        "FRONTEND_URL",
        "http://127.0.0.1:5500"
    )

    # Authentication settings
    JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "")
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES = int(
        os.getenv("JWT_ACCESS_TOKEN_EXPIRE_MINUTES", "30")
    )

settings = Settings()
