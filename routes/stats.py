
from fastapi import APIRouter, Depends, HTTPException

from database.connection import get_db_connection
from routes.auth import get_current_user


router = APIRouter(tags=["Statistics"])


@router.get("/api/admin/stats")
def get_admin_stats(
    current_user: dict = Depends(get_current_user)
):
    # Only admin can access these statistics
    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required."
        )

    connection = get_db_connection()
    cursor = connection.cursor(dictionary=True)

    try:
        # Total registered users
        cursor.execute("SELECT COUNT(*) AS total_users FROM users")
        total_users = cursor.fetchone()["total_users"]

        # Total recycling centers
        cursor.execute(
            "SELECT COUNT(*) AS total_centers FROM recycling_centers"
        )
        total_centers = cursor.fetchone()["total_centers"]

        # Total waste scans
        cursor.execute(
            "SELECT COUNT(*) AS total_scans FROM classifications"
        )
        total_scans = cursor.fetchone()["total_scans"]

        # Category-wise classification counts
        cursor.execute("""
            SELECT category, COUNT(*) AS total
            FROM classifications
            GROUP BY category
            ORDER BY total DESC
        """)
        category_counts = cursor.fetchall()

        return {
            "success": True,
            "total_users": total_users,
            "total_centers": total_centers,
            "total_scans": total_scans,
            "category_counts": category_counts
        }

    finally:
        cursor.close()
        connection.close()
