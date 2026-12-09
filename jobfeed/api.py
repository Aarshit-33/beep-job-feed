from pathlib import Path

from flask import Flask, request

from jobfeed.feed import board_jobs, load, search


app = Flask(
    __name__,
    static_folder=Path(__file__).resolve().parents[1] / "dist",
    static_url_path="",
)


@app.get("/")
def index():
    return app.send_static_file("index.html")


@app.get("/jobs")
@app.get("/jobs.json", endpoint="job_board_feed")
def get_jobs():
    jobs = search(
        load(),
        city=request.args.get("city"),
        role_contains=request.args.get("q"),
    )
    return board_jobs(jobs) if request.endpoint == "job_board_feed" else jobs
