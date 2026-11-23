
from datetime import datetime, timedelta, timezone

import bcrypt
import jwt

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, EmailStr, Field

from config import settings
from database.connection import get_db_connection


router = APIRouter(
    prefix="/api/auth",
    tags=["Authentication"]
)


# Request model for signup
class SignupRequest(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


# Request model for login
class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=72)


# Hash password using bcrypt
def hash_password(password: str) -> str:
    password_bytes = password.encode("utf-8")
    hashed = bcrypt.hashpw(
        password_bytes,
        bcrypt.gensalt()
    )
    return hashed.decode("utf-8")


# Verify password
def verify_password(password: str, password_hash: str) -> bool:
    try:
        return bcrypt.checkpw(
            password.encode("utf-8"),
            password_hash.encode("utf-8")
        )
    except (ValueError, TypeError):
        return False


# Generate JWT access token
def create_access_token(user_id: int, role: str) -> str:
    if not settings.JWT_SECRET_KEY:
        raise HTTPException(
            status_code=500,
            detail="Authentication is not configured."
        )

    expires_at = datetime.now(timezone.utc) + timedelta(
        minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES
    )

    payload = {
        "sub": str(user_id),
        "role": role,
        "exp": expires_at
    }

    return jwt.encode(
        payload,
        settings.JWT_SECRET_KEY,
        algorithm="HS256"
    )


# SIGNUP API
@router.post("/signup", status_code=status.HTTP_201_CREATED)
def signup(data: SignupRequest):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        email = str(data.email).strip().lower()

        # Check whether email already exists
        cursor.execute(
            "SELECT id FROM users WHERE email = %s",
            (email,)
        )

        if cursor.fetchone():
            raise HTTPException(
                status_code=409,
                detail="An account with this email already exists."
            )

        # Hash password before saving
        password_hash = hash_password(data.password)

        cursor.execute(
            """
            INSERT INTO users (name, email, password_hash)
            VALUES (%s, %s, %s)
            """,
            (data.name.strip(), email, password_hash)
        )

        user_id = cursor.lastrowid
        
        connection.commit()
        role = "user"

        access_token = create_access_token(
            user_id,
            role
        )

        return {
            "success": True,
            "message": "Account created successfully.",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user_id,
                "name": data.name.strip(),
                "email": email,
                "role": role
            }
        }
    except HTTPException:
        connection.rollback()
        raise

    except Exception:
        connection.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to create account."
        )

    finally:
        cursor.close()
        connection.close()


# LOGIN API
@router.post("/login")
def login(data: LoginRequest):

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        email = str(data.email).strip().lower()

        cursor.execute(
            """
            SELECT id, name, email, password_hash, role
            FROM users
            WHERE email = %s
            """,
            (email,)
        )

        user = cursor.fetchone()

        if not user or not verify_password(
            data.password,
            user["password_hash"]
        ):
            raise HTTPException(
                status_code=401,
                detail="Invalid email or password."
            )

        access_token = create_access_token(
            user["id"],
            user["role"]
        )

        return {
            "success": True,
            "message": "Login successful.",
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "name": user["name"],
                "email": user["email"],
                "role": user["role"]
            }
        }

    except HTTPException:
        raise

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Unable to login."
        )

    finally:
        cursor.close()
        connection.close()
