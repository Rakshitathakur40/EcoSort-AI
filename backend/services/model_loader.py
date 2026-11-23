
import json
from functools import lru_cache

from tensorflow.keras.models import load_model

from config import settings


EXPECTED_CLASSES = {
    "plastic",
    "paper",
    "cardboard",
    "glass",
    "metal",
    "organic",
    "e_waste"
}


@lru_cache(maxsize=1)
def load_waste_model():
    """
    Load and validate the trained waste classification model.
    The model is loaded only once during the application process.
    """

    model_path = settings.MODEL_PATH
    classes_path = settings.CLASS_NAMES_PATH

    # Check whether model file exists
    if not model_path.is_file():
        raise FileNotFoundError(
            f"AI model not found: {model_path}"
        )

    # Check whether class names file exists
    if not classes_path.is_file():
        raise FileNotFoundError(
            f"Class names file not found: {classes_path}"
        )

    # Read class names
    with open(classes_path, "r", encoding="utf-8") as file:
        class_names = json.load(file)

    if not isinstance(class_names, list) or not class_names:
        raise ValueError(
            "class_names.json must contain a non-empty JSON list."
        )

    if not all(
        isinstance(name, str) and name.strip()
        for name in class_names
    ):
        raise ValueError(
            "Every class name must be a non-empty string."
        )

    # Normalize class names
    class_names = [
        name.strip().lower().replace("-", "_").replace(" ", "_")
        for name in class_names
    ]

    if len(class_names) != len(set(class_names)):
        raise ValueError(
            "Duplicate class names found in class_names.json."
        )

    # Verify the required seven categories
    if set(class_names) != EXPECTED_CLASSES:
        missing = EXPECTED_CLASSES - set(class_names)
        extra = set(class_names) - EXPECTED_CLASSES

        raise ValueError(
            "Model classes do not match the required seven categories. "
            f"Missing: {sorted(missing)}. "
            f"Extra: {sorted(extra)}."
        )

    # Load trained model
    model = load_model(
        str(model_path),
        compile=False
    )

    # Check model output dimensions
    output_shape = model.output_shape

    if isinstance(output_shape, list):
        raise ValueError(
            "Multiple model outputs are not supported."
        )

    output_classes = output_shape[-1]

    if output_classes != len(class_names):
        raise ValueError(
            f"Model has {output_classes} output classes, "
            f"but class_names.json has {len(class_names)} classes."
        )

    # Check image input dimensions
    input_shape = model.input_shape

    if isinstance(input_shape, list):
        raise ValueError(
            "Multiple model inputs are not supported."
        )

    if len(input_shape) != 4 or input_shape[-1] != 3:
        raise ValueError(
            "Expected model input shape like "
            "(None, height, width, 3) for RGB images."
        )

    print("Waste classification model loaded successfully.")
    print("Available classes:", class_names)
    print("Model input shape:", input_shape)
    print("Model output shape:", output_shape)

    return model, class_names
