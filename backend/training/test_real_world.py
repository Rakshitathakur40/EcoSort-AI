import json
import numpy as np
import tensorflow as tf
from pathlib import Path
from PIL import Image

# Backend folder ka path
BASE_DIR = Path(__file__).resolve().parent.parent

# Model aur class names load karo
MODEL_PATH = BASE_DIR / "models" / "waste_classifier.keras"
CLASSES_PATH = BASE_DIR / "models" / "class_names.json"
TEST_DIR = BASE_DIR / "dataset" / "real_world_test"

model = tf.keras.models.load_model(MODEL_PATH)

with open(CLASSES_PATH, "r") as file:
    class_names = json.load(file)

correct = 0
total = 0

print("\n REAL WORLD TESTING RESULTS\n")

# Har category ka folder check karo
for actual_class in class_names:

    folder = TEST_DIR / actual_class

    for image_path in folder.iterdir():

        if image_path.suffix.lower() not in [".jpg", ".jpeg", ".png", ".webp"]:
            continue

        # Image load aur resize
        image = Image.open(image_path).convert("RGB")
        image = image.resize((224, 224))

        # Model ke liye preprocessing
        image_array = np.array(image, dtype=np.float32)
        image_array = np.expand_dims(image_array, axis=0)
        # Prediction
        predictions = model.predict(image_array, verbose=0)[0]

        predicted_index = int(np.argmax(predictions))
        predicted_class = class_names[predicted_index]
        confidence = float(predictions[predicted_index]) * 100

        total += 1

        if predicted_class == actual_class:
            correct += 1
            result = "CORRECT"
        else:
            result = "INCORRECT"

        print(f"Image: {image_path.name}")
        print(f"Actual: {actual_class}")
        print(f"Predicted: {predicted_class}")
        print(f"Confidence: {confidence:.2f}%")
        print(f"Result: {result}")
        print("-" * 35)

# Final accuracy
if total > 0:
    accuracy = (correct / total) * 100

    print("\nFINAL RESULTS")
    print(f"Total Images: {total}")
    print(f"Correct Predictions: {correct}")
    print(f"Incorrect Predictions: {total - correct}")
    print(f"Real World Accuracy: {accuracy:.2f}%")
else:
    print("No test images found. Check your folders.")