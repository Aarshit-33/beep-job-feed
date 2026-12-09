from pathlib import Path

from flask import Flask, request, send_from_directory

from jobfeed.feed import board_jobs, load, search


WEB_ROOT = Path(__file__).resolve().parents[1] / "dist"
app = Flask(__name__, static_folder=None)


@app.get("/")
@app.get("/index.html")
def index():
    return send_from_directory(WEB_ROOT, "index.html")


@app.get("/assets/<path:filename>")
def get_asset(filename):
    return send_from_directory(WEB_ROOT / "assets", filename)


@app.get("/jobs")
@app.get("/jobs.json", endpoint="job_board_feed")
def get_jobs():
    jobs = search(
        load(),
        city=request.args.get("city"),
        role_contains=request.args.get("q"),
    )
    return board_jobs(jobs) if request.endpoint == "job_board_feed" else jobs
