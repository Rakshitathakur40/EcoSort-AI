
from fastapi import APIRouter, HTTPException

from database.database import get_dashboard_stats


router = APIRouter(
    prefix="/api",
    tags=["Dashboard Statistics"]
)


@router.get("/stats")
def fetch_dashboard_stats():
    """
    Fetch dashboard statistics from MySQL.
    """

    try:
        stats = get_dashboard_stats()

        # Extract category-wise scan counts
        category_distribution = stats["category_distribution"]

        # Convert category list into a dictionary
        category_counts = {
            item["category"]: item["total"]
            for item in category_distribution
        }

        # Calculate total scans
        total_scans = stats["total_scans"]

        return {
            "success": True,
            "total_scans": total_scans,
            "category_counts": category_counts,
            "category_distribution": category_distribution
        }

    except Exception as error:
        print("Dashboard statistics error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch dashboard statistics."
        ) from error
