
from pathlib import Path
import json
import csv

import numpy as np
import tensorflow as tf

from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix
)


# --------------------------------
# 1. PROJECT PATHS
# --------------------------------

BASE_DIR = Path(__file__).resolve().parent.parent

TEST_DIR = BASE_DIR / "dataset" / "test"

MODEL_PATH = BASE_DIR / "models" / "waste_classifier.keras"

CLASS_NAMES_PATH = BASE_DIR / "models" / "class_names.json"

REPORT_DIR = BASE_DIR / "reports"


# --------------------------------
# 2. SETTINGS
# --------------------------------

IMAGE_SIZE = (224, 224)
BATCH_SIZE = 32


# --------------------------------
# 3. CHECK REQUIRED FILES
# --------------------------------

if not TEST_DIR.is_dir():
    raise FileNotFoundError(
        f"Test dataset not found: {TEST_DIR}"
    )

if not MODEL_PATH.is_file():
    raise FileNotFoundError(
        f"Trained model not found: {MODEL_PATH}"
    )

if not CLASS_NAMES_PATH.is_file():
    raise FileNotFoundError(
        f"Class names file not found: {CLASS_NAMES_PATH}"
    )


# --------------------------------
# 4. LOAD CLASS NAMES
# --------------------------------

with open(
    CLASS_NAMES_PATH,
    "r",
    encoding="utf-8"
) as file:

    class_names = json.load(file)

if not isinstance(class_names, list) or len(class_names) != 7:
    raise ValueError("Expected exactly seven class names.")


# --------------------------------
# 5. LOAD TEST DATASET
# --------------------------------

test_dataset = tf.keras.utils.image_dataset_from_directory(
    TEST_DIR,
    class_names=class_names,
    image_size=IMAGE_SIZE,
    batch_size=BATCH_SIZE,
    label_mode="int",
    shuffle=False
)


# --------------------------------
# 6. LOAD TRAINED MODEL
# --------------------------------

model = tf.keras.models.load_model(
    MODEL_PATH,
    compile=False
)

if model.output_shape[-1] != len(class_names):
    raise ValueError(
        "Model output count does not match class names."
    )


# --------------------------------
# 7. GET TRUE LABELS
# --------------------------------

true_labels = np.concatenate([
    labels.numpy()
    for _, labels in test_dataset
])


# --------------------------------
# 8. GET MODEL PREDICTIONS
# --------------------------------

predictions = model.predict(
    test_dataset,
    verbose=1
)

predicted_labels = np.argmax(
    predictions,
    axis=1
)


# --------------------------------
# 9. CALCULATE ACCURACY
# --------------------------------

accuracy = accuracy_score(
    true_labels,
    predicted_labels
)


# --------------------------------
# 10. CLASSIFICATION REPORT
# --------------------------------

report = classification_report(
    true_labels,
    predicted_labels,
    labels=list(range(len(class_names))),
    target_names=class_names,
    output_dict=True,
    zero_division=0
)


# --------------------------------
# 11. CONFUSION MATRIX
# --------------------------------

matrix = confusion_matrix(
    true_labels,
    predicted_labels,
    labels=list(range(len(class_names)))
)


# --------------------------------
# 12. CREATE REPORT FOLDER
# --------------------------------

REPORT_DIR.mkdir(
    parents=True,
    exist_ok=True
)


# --------------------------------
# 13. SAVE CLASSIFICATION REPORT
# --------------------------------

report_path = REPORT_DIR / "classification_report.json"

with open(
    report_path,
    "w",
    encoding="utf-8"
) as file:

    json.dump(
        report,
        file,
        indent=4
    )


# --------------------------------
# 14. SAVE CONFUSION MATRIX
# --------------------------------

matrix_path = REPORT_DIR / "confusion_matrix.csv"

with open(
    matrix_path,
    "w",
    newline="",
    encoding="utf-8"
) as file:

    writer = csv.writer(file)

    writer.writerow(["Actual / Predicted"] + class_names)

    for class_name, row in zip(class_names, matrix):
        writer.writerow([class_name] + row.tolist())


# --------------------------------
# 15. PRINT RESULTS
# --------------------------------

print("\n========== MODEL EVALUATION ==========")

print(f"\nTest Accuracy: {accuracy * 100:.2f}%")

print("\nClassification Report:")

for class_name in class_names:

    metrics = report[class_name]

    print(f"\n{class_name.upper()}")

    print(
        f"Precision: {metrics['precision']:.4f}"
    )

    print(
        f"Recall: {metrics['recall']:.4f}"
    )

    print(
        f"F1-score: {metrics['f1-score']:.4f}"
    )

print("\nConfusion Matrix:")

print(matrix)

print("\nReports saved in:", REPORT_DIR)

print("\n========== EVALUATION COMPLETED ==========")
