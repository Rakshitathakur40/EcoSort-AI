from io import BytesIO
from fastapi import APIRouter, UploadFile, File, HTTPException

from config import settings
from services.prediction import predict_waste
from services.recommendations import get_recommendation
from database.database import save_classification


router = APIRouter(
    prefix="/api",
    tags=["Waste Prediction"]
)


@router.post("/predict")
async def predict_image(file: UploadFile = File(...)):
    """
    Receive an image and predict its waste category.
    """

    # Validate file type
    if file.content_type not in settings.ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG and WEBP images are allowed."
        )

    # Read uploaded image
    image_data = await file.read()

    # Validate file size
    if not image_data:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty."
        )

    if len(image_data) > settings.MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must not exceed 5 MB."
        )

    try:
        # Pass image data to prediction service
        prediction = predict_waste(BytesIO(image_data))

        # Generate disposal recommendation
        recommendation = get_recommendation(
            prediction["category"]
        )

        # Save prediction in MySQL
        record_id = save_classification(
            filename=file.filename or "uploaded_image",
            category=prediction["category"],
            confidence=prediction["confidence"],
            recommendation=recommendation["action"]
        )

        # Return response to frontend
        return {
            "success": True,
            "message": "Waste image classified successfully.",
            "record_id": record_id,
            "filename": file.filename,
            "category": prediction["category"],
            "confidence": prediction["confidence"],
            "probabilities": prediction["probabilities"],
            "recommendation": recommendation
        }

    except ValueError as error:
        raise HTTPException(
            status_code=400,
            detail=str(error)
        ) from error

    except HTTPException:
        raise

    except Exception as error:
        print("Prediction error:", error)

        raise HTTPException(
            status_code=500,
            detail="Unable to classify image. Please try again."
        ) from error

    finally:
        await file.close()
