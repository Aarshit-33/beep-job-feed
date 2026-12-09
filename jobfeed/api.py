from pathlib import Path

from flask import Flask, request

from jobfeed.feed import load, search


app = Flask(__name__)
DATA_PATH = Path(__file__).resolve().parents[1] / "data" / "jobs.json"


@app.get("/jobs")
def get_jobs():
    return search(
        load(DATA_PATH),
        city=request.args.get("city"),
        role_contains=request.args.get("q"),
    )
