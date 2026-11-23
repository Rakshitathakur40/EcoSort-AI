from fastapi import APIRouter, HTTPException, Query
from database.connection import get_db_connection
import json

router = APIRouter(
    prefix="/api",
    tags=["Recycling Centres"]
)


@router.get("/centers")
def get_recycling_centers(
    city: str = Query(..., min_length=2)
):
    connection = None
    cursor = None

    try:
        connection = get_db_connection()
        cursor = connection.cursor(dictionary=True)

        cursor.execute("""
            SELECT
                id,
                name,
                address,
                waste_types,
                phone,
                website,
                latitude,
                longitude,
                verified,
                city
            FROM recycling_centers
            WHERE LOWER(city) = LOWER(%s)
            ORDER BY name ASC
        """, (city.strip(),))

        centers = cursor.fetchall()

        for center in centers:
            if center["latitude"] is not None:
                center["latitude"] = float(center["latitude"])

            if center["longitude"] is not None:
                center["longitude"] = float(center["longitude"])

            if isinstance(center["waste_types"], str):
                center["waste_types"] = json.loads(
                    center["waste_types"]
                )

            center["verified"] = bool(center["verified"])

        return {
            "success": True,
            "city": city.strip(),
            "total_centers": len(centers),
            "centers": centers
        }

    except Exception as error:
        print("Recycling centres error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to fetch recycling centres."
        ) from error

    finally:
        if cursor is not None:
            cursor.close()

        if connection is not None:
            connection.close()