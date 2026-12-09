"""Export the fresher feed for the static frontend build."""

import json
from pathlib import Path

from jobfeed.feed import board_jobs, load, search


def main():
    destination = Path(__file__).resolve().parents[1] / "dist"
    if not (destination / "index.html").is_file():
        raise SystemExit("Build the frontend first with npm run build --prefix frontend.")
    with (destination / "jobs.json").open("w", encoding="utf-8") as file:
        json.dump(board_jobs(search(load())), file, ensure_ascii=False)
        file.write("\n")


if __name__ == "__main__":
    main()
