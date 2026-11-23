
import mysql.connector
from mysql.connector import Error

from config import settings


def get_db_connection():
    """
    Create and return a MySQL database connection.
    """

    try:
        connection = mysql.connector.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            database=settings.DB_NAME,
            charset="utf8mb4",
            use_unicode=True,
            connection_timeout=10
        )

        if connection.is_connected():
            return connection

        raise RuntimeError("MySQL connection could not be established.")

    except Error as error:
        raise RuntimeError(
            f"MySQL database connection failed: {error}"
        ) from error
