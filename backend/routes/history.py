
from fastapi import APIRouter, HTTPException, Query

from database.database import get_history


router = APIRouter(
    prefix="/api",
    tags=["Scan History"]
)


@router.get("/history")
def fetch_history(
    limit: int = Query(default=100, ge=1, le=500)
):
    """
    Fetch previous waste classification records.
    """

    try:
        records = get_history(limit=limit)

        # Convert database datetime into JSON-friendly string
        history = []

        for record in records:
            history.append({
                "id": record["id"],
                "filename": record["filename"],
                "category": record["category"],
                "confidence": float(record["confidence"]),
                "recommendation": record["recommendation"],
                "created_at": (
                    record["created_at"].isoformat()
                    if record["created_at"]
                    else None
                )
            })

        return {
            "success": True,
            "total_records": len(history),
            "history": history
        }

    except Exception as error:
        print("History error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch scan history."
        ) from error
