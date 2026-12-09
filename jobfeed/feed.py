"""Load, clean, and search the job feed."""

import json
import re


CITY_ALIASES = {
    "bangalore": "Bengaluru",
    "gurgaon": "Gurugram",
    "delhi": "New Delhi",
    "navi mumbai": "Mumbai",
}

def load(path="data/jobs.json"):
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


def fresher_feed(jobs):
    eligible = (job for job in jobs if is_fresher(job))
    return [dict(job, city=normalize_city(job["city"])) for job in dedupe(eligible)]
