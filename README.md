# Job Feed

The search API serves a fresher job feed from 325 fictional listings in
`data/jobs.json`. A job qualifies if it accepts zero or one year of experience.

## Run the API

Run these commands from the repository root.

```sh
python -m pip install -r requirements.txt
python -m flask --app jobfeed.api run
```

On Windows, you can use `py` in place of `python`.

[Try the Pune analyst search](http://127.0.0.1:5000/jobs?city=Pune&q=analyst)
with the API running locally.

`GET /jobs` returns a JSON array sorted by posting date, newest first. The
optional `city` filter accepts aliases such as Bangalore for Bengaluru. The
optional `q` filter matches part of a job title. Both ignore case. A search
with no matches returns `[]`.

The Python function `jobfeed.feed.search` also accepts `fresher_only=False`
to include roles with higher or unspecified experience requirements.

## Run the tests

```sh
python -m pip install pytest
python -m pytest -q
```
