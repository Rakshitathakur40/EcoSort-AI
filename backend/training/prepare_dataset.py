
import random
import shutil
from pathlib import Path

# Project folders
BASE_DIR = Path(__file__).resolve().parent.parent

SOURCE_DIR = Path.home() / "Downloads" / "final_merged_dataset"
DATASET_DIR = BASE_DIR / "dataset"

# Original folder -> Project class
CLASS_MAPPING = {
    "paper": "paper",
    "plastic": "plastic",
    "metal": "metal",
    "glass": "glass",
    "cardboard": "cardboard",
    "organic": "organic",
    "battery": "e_waste"
}

IMAGE_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp", ".bmp"}

RANDOM_SEED = 42


def prepare_dataset():
    # Check original dataset
    if not SOURCE_DIR.exists():
        raise FileNotFoundError(
            f"Dataset not found: {SOURCE_DIR}"
        )

    # Prevent accidental overwriting
    for split in ["train", "validation", "test"]:
        split_dir = DATASET_DIR / split

        if split_dir.exists():
            existing_files = list(split_dir.rglob("*"))
            if any(path.is_file() for path in existing_files):
                raise RuntimeError(
                    f"{split_dir} is not empty. "
                    "Stopping to protect existing files."
                )

    random_generator = random.Random(RANDOM_SEED)

    total_copied = 0

    for source_class, target_class in CLASS_MAPPING.items():

        source_folder = SOURCE_DIR / source_class

        if not source_folder.exists():
            raise FileNotFoundError(
                f"Missing class folder: {source_folder}"
            )

        images = [
            path for path in source_folder.rglob("*")
            if path.is_file()
            and path.suffix.lower() in IMAGE_EXTENSIONS
        ]

        random_generator.shuffle(images)

        total = len(images)

        if total < 3:
            raise ValueError(
                f"Not enough images in {source_class}"
            )

        train_end = int(total * 0.70)
        val_end = train_end + int(total * 0.15)

        splits = {
            "train": images[:train_end],
            "validation": images[train_end:val_end],
            "test": images[val_end:]
        }

        print(f"\nClass: {target_class}")
        print(f"Total images: {total}")

        for split_name, split_images in splits.items():

            destination = (
                DATASET_DIR / split_name / target_class
            )
            destination.mkdir(parents=True, exist_ok=True)

            for image_path in split_images:
                shutil.copy2(
                    image_path,
                    destination / image_path.name
                )

            print(
                f"{split_name}: {len(split_images)} images"
            )

            total_copied += len(split_images)

    print("\nDataset preparation completed!")
    print(f"Total images copied: {total_copied}")


if __name__ == "__main__":
    prepare_dataset()
