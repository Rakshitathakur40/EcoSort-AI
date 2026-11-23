
from pathlib import Path
from collections import Counter

from PIL import Image


# Dataset locations
BASE_DIR = Path(__file__).resolve().parent.parent

DATASET_DIR = BASE_DIR / "dataset"

DATASET_SOURCES = {
    "MWCD": DATASET_DIR / "raw" / "mwcd",
    "TrashBox": DATASET_DIR / "raw" / "trashbox"
}


# Required seven categories
REQUIRED_CLASSES = {
    "plastic",
    "paper",
    "cardboard",
    "glass",
    "metal",
    "organic",
    "e_waste"
}


# Supported image formats
SUPPORTED_EXTENSIONS = {
    ".jpg",
    ".jpeg",
    ".png",
    ".webp"
}


def normalize_class_name(name):
    """
    Normalize folder names for consistent comparison.
    """

    return (
        name.strip()
        .lower()
        .replace("-", "_")
        .replace(" ", "_")
    )


def check_dataset():
    print("\n========== ECOSORT AI DATASET CHECK ==========\n")

    combined_counts = Counter()

    for source_name, source_path in DATASET_SOURCES.items():

        print(f"\nDataset: {source_name}")
        print("-" * 45)

        if not source_path.exists():
            print(f"Dataset folder not found: {source_path}")
            continue

        class_folders = [
            folder for folder in source_path.iterdir()
            if folder.is_dir()
        ]

        if not class_folders:
            print("No class folders found.")
            continue

        for class_folder in sorted(class_folders):

            class_name = normalize_class_name(class_folder.name)

            image_files = [
                file for file in class_folder.rglob("*")
                if file.is_file()
                and file.suffix.lower() in SUPPORTED_EXTENSIONS
            ]

            valid_count = 0
            invalid_count = 0

            for image_path in image_files:
                try:
                    # Verify that image can be opened
                    with Image.open(image_path) as image:
                        image.verify()

                    valid_count += 1

                except Exception:
                    invalid_count += 1

            combined_counts[class_name] += valid_count

            print(
                f"{class_name:15} "
                f"Valid: {valid_count:6} "
                f"Invalid: {invalid_count:5}"
            )

    print("\n========== COMBINED DATASET SUMMARY ==========\n")

    for class_name in sorted(REQUIRED_CLASSES):
        count = combined_counts[class_name]

        print(f"{class_name:15} : {count} images")

    missing_classes = REQUIRED_CLASSES - set(combined_counts.keys())

    print("\nMissing required classes:")

    if missing_classes:
        for class_name in sorted(missing_classes):
            print("-", class_name)
    else:
        print("None")

    print("\nTotal valid images:", sum(combined_counts.values()))

    print("\n========== DATASET CHECK COMPLETED ==========\n")


if __name__ == "__main__":
    check_dataset()
