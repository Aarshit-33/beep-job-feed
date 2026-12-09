"""Load, clean, and search the job feed."""

import json
import re
from pathlib import Path


DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "jobs.json"
CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}


def load(path=DATA_PATH):
    with open(path, encoding="utf-8") as file:
        return json.load(file)


def normalize_city(city):
    city = city.strip()
    return CITY_ALIASES.get(city.casefold(), city.title())


def min_years(experience):
    """Smallest number of years a post accepts. 'Fresher'/'Internship' = 0."""
    experience = (experience or "").casefold()
    if "fresher" in experience or "intern" in experience:
        return 0
    return min(map(int, re.findall(r"\d+", experience)), default=None)


def is_fresher(job):
    """A post is for freshers if it accepts zero or one year of experience."""
    years = min_years(job.get("experience"))
    return years is not None and years <= 1


def dedupe(jobs):
    """Keep the first post for each normalized company, title, and city."""
    seen = set()
    unique = []
    for job in jobs:
        key = (
            job["company"].strip().casefold(),
            job["title"].strip().casefold(),
            normalize_city(job["city"]).casefold(),
        )
        if key not in seen:
            seen.add(key)
            unique.append(job)
    return unique


def _clean_feed(jobs):
    return [dict(job, city=normalize_city(job["city"])) for job in dedupe(jobs)]


def fresher_feed(jobs):
    return _clean_feed(job for job in jobs if is_fresher(job))


def search(jobs, city=None, role_contains=None, fresher_only=True):
    """Return matching jobs with normalized cities, newest first."""
    city = normalize_city(city or "").casefold()
    role = (role_contains or "").strip().casefold()
    newest_first = sorted(jobs, key=lambda job: job.get("posted_on") or "", reverse=True)
    feed = fresher_feed(newest_first) if fresher_only else _clean_feed(newest_first)
    return [
        job for job in feed
        if (not city or job["city"].casefold() == city)
        and role in job["title"].casefold()
    ]


def board_jobs(jobs):
    """Add the job board's display fields to a list of search results."""
    listings = []
    for job in jobs:
        experience = job.get("experience") or ""
        internship = re.search(
            r"\bintern(?:ship)?s?\b", f"{job['title']} {experience}", re.IGNORECASE
        )
        listings.append(
            dict(
                job,
                work_type="Internship" if internship else "Full-time",
                minimum_years=min_years(experience),
            )
        )
    return listings
