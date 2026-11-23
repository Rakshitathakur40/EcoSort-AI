
from database.connection import get_db_connection


def initialize_database():
    """
    Create EcoSort AI database tables if they do not exist.
    """

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        # 1. Users table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(255) NOT NULL UNIQUE,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(20) NOT NULL DEFAULT 'user',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        # 2. Classifications table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS classifications (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                user_id BIGINT UNSIGNED NULL,
                filename VARCHAR(255) NOT NULL,
                category VARCHAR(50) NOT NULL,
                confidence DECIMAL(7, 6) NOT NULL,
                recommendation TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

                INDEX idx_category (category),
                INDEX idx_created_at (created_at),
                INDEX idx_user_id (user_id)
            )
        """)

        # Support an existing classifications table:
        # add user_id if it is not already present.
        cursor.execute("""
            SHOW COLUMNS FROM classifications LIKE 'user_id'
        """)

        if cursor.fetchone() is None:
            cursor.execute("""
                ALTER TABLE classifications
                ADD COLUMN user_id BIGINT UNSIGNED NULL
            """)

            cursor.execute("""
                CREATE INDEX idx_user_id
                ON classifications (user_id)
            """)

        # 3. Recycling centers table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS recycling_centers (
                id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(150) NOT NULL,
                address VARCHAR(500) NOT NULL,
                city VARCHAR(100),
                waste_types VARCHAR(255),
                phone VARCHAR(30),
                latitude DECIMAL(10, 7),
                longitude DECIMAL(10, 7),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)

        connection.commit()
        print("EcoSort AI database tables initialized successfully.")

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def save_classification(
    filename,
    category,
    confidence,
    recommendation,
    user_id=None
):
    """
    Save one AI classification result in MySQL.
    """

    connection = get_db_connection()
    cursor = connection.cursor()

    try:
        query = """
            INSERT INTO classifications
            (user_id, filename, category, confidence, recommendation)
            VALUES (%s, %s, %s, %s, %s)
        """

        values = (
            user_id,
            filename,
            category,
            confidence,
            recommendation
        )

        cursor.execute(query, values)
        connection.commit()

        return cursor.lastrowid

    except Exception:
        connection.rollback()
        raise

    finally:
        cursor.close()
        connection.close()


def get_history(limit=100, user_id=None):
    """
    Fetch the latest classification records.
    """

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        limit = max(1, min(int(limit), 500))

        if user_id is not None:
            query = """
                SELECT id, filename, category, confidence,
                       recommendation, created_at
                FROM classifications
                WHERE user_id = %s
                ORDER BY created_at DESC
                LIMIT %s
            """

            cursor.execute(query, (user_id, limit))

        else:
            query = """
                SELECT id, filename, category, confidence,
                       recommendation, created_at
                FROM classifications
                ORDER BY created_at DESC
                LIMIT %s
            """

            cursor.execute(query, (limit,))

        return cursor.fetchall()

    finally:
        cursor.close()
        connection.close()


def get_dashboard_stats(user_id=None):
    """
    Get total scans and category-wise classification counts.
    """

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        if user_id is not None:
            cursor.execute("""
                SELECT
                    COUNT(*) AS total_scans
                FROM classifications
                WHERE user_id = %s
            """, (user_id,))

            total_result = cursor.fetchone()

            cursor.execute("""
                SELECT
                    category,
                    COUNT(*) AS total
                FROM classifications
                WHERE user_id = %s
                GROUP BY category
                ORDER BY total DESC
            """, (user_id,))

        else:
            cursor.execute("""
                SELECT COUNT(*) AS total_scans
                FROM classifications
            """)

            total_result = cursor.fetchone()

            cursor.execute("""
                SELECT
                    category,
                    COUNT(*) AS total
                FROM classifications
                GROUP BY category
                ORDER BY total DESC
            """)

        category_results = cursor.fetchall()

        return {
            "total_scans": total_result["total_scans"],
            "category_distribution": category_results
        }

    finally:
        cursor.close()
        connection.close()
