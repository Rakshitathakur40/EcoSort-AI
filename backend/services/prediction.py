
import numpy as np
import cv2

from PIL import Image, UnidentifiedImageError

from services.model_loader import load_waste_model


IMAGE_SIZE = (224, 224)

# Blur detection threshold (initial value; tune using sample images)
BLUR_THRESHOLD = 150


def predict_waste(image_file):
    """
    Classify a waste image using the trained AI model.
    Rejects invalid and blurry images before prediction.
    """

    model, class_names = load_waste_model()

    try:
        # Open original image
        image = Image.open(image_file)
        image = image.convert("RGB")

        # --------------------------------
        # BLUR DETECTION
        # --------------------------------

        # Convert original image into NumPy array
        original_array = np.asarray(image)

        # Convert RGB image into grayscale
        gray_image = cv2.cvtColor(
            original_array,
            cv2.COLOR_RGB2GRAY
        )

        # Calculate image sharpness
        blur_score = cv2.Laplacian(
            gray_image,
            cv2.CV_64F
        ).var()
        print("IMAGE SIZE:", original_array.shape)
        print("BLUR SCORE:", blur_score)

        print(f"BLUR SCORE: {blur_score:.2f} | THRESHOLD: {BLUR_THRESHOLD}")

        # Reject blurry images
        if blur_score < BLUR_THRESHOLD:
            raise ValueError(
                "Blurry image detected. Please upload a clearer image."
            )

        # --------------------------------
        # IMAGE PREPROCESSING
        # --------------------------------

        image = image.resize(IMAGE_SIZE)

    except (UnidentifiedImageError, OSError, ValueError) as error:
        raise ValueError(str(error)) from error

    # Convert image into NumPy array
    image_array = np.asarray(image, dtype=np.float32)

    # Add batch dimension
    image_array = np.expand_dims(image_array, axis=0)

    # Model prediction
    predictions = model.predict(image_array, verbose=0)

    predictions = np.asarray(predictions)

    if predictions.ndim != 2 or predictions.shape[0] != 1:
        raise ValueError("Unexpected AI model prediction output.")

    if predictions.shape[1] != len(class_names):
        raise ValueError("Prediction output does not match class names.")

    scores = predictions[0]

    predicted_index = int(np.argmax(scores))
    predicted_category = class_names[predicted_index]

    confidence = float(scores[predicted_index]) * 100
        # --------------------------------
    # CONFIDENCE VALIDATION
    # --------------------------------

    MIN_CONFIDENCE = 30

    if confidence < MIN_CONFIDENCE:
        raise ValueError(
            "This image is not recognized as a supported waste category. "
            "Please upload an image of cardboard, e-waste, glass, metal, "
            "organic, paper, or plastic."
        )

    probabilities = {
        class_names[index]: round(float(scores[index]) * 100, 2)
        for index in range(len(class_names))
    }

    return {
        "category": predicted_category,
        "confidence": round(confidence, 2),
        "probabilities": probabilities
    }