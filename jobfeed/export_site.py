"""Build the static jobs page and its feed into dist/."""

import json
from pathlib import Path
from shutil import copytree

from jobfeed.feed import load, search


def main():
    destination = Path("dist")
    copytree(Path(__file__).with_name("web"), destination, dirs_exist_ok=True)
    with (destination / "jobs.json").open("w", encoding="utf-8") as file:
        json.dump(search(load()), file, ensure_ascii=False)
        file.write("\n")


if __name__ == "__main__":
    main()
