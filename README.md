# Job Feed

The React job board and Flask search API use 325 fictional listings in
`data/jobs.json`. A job qualifies if it accepts zero or one year of experience.
The frontend uses Tailwind CSS and shadcn/ui.

The job board filters by title, city, work type, and minimum experience.
The sample data spells out internships in the title or experience text.
The board treats the other listings as full-time. Apply links open the sample
URLs supplied with the listings.

## Local setup

Use Python 3.10 or newer and Node.js 24 with npm. Run the commands from the
repository root, the folder containing `requirements.txt` and `frontend/`.
These examples use Windows PowerShell.

### 1. Create the Python environment and install Flask

```powershell
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

If `py` cannot find Python, create the environment using the full path to the
installed `python.exe`. For a standard per-user Python 3.10 installation, use
the following path. Adjust it if you installed Python elsewhere.

```powershell
$installedPython = Join-Path $env:LOCALAPPDATA 'Programs\Python\Python310\python.exe'
& $installedPython -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

The commands below call the project’s Python directly, so you can run them
without activating the virtual environment.

### 2. Install and build the frontend

```powershell
npm.cmd ci --prefix frontend
npm.cmd run build --prefix frontend
```

The build writes the browser-ready files to `dist/`. Run the build again
after frontend changes to see them on the Flask-served page.

### 3. Start Flask

```powershell
.\.venv\Scripts\python.exe -m flask --app jobfeed.api run
```

Wait for `Running on http://127.0.0.1:5000` and leave the terminal open.
Then open the [job board](http://127.0.0.1:5000/) or
[try the Pune analyst API search](http://127.0.0.1:5000/jobs?city=Pune&q=analyst).
Press **Ctrl+C** in that terminal to stop Flask. Once setup is complete, use
this step to start the app again.

On macOS or Linux, use `python3 -m venv .venv` to create the environment,
`.venv/bin/python` to run Python commands, and `npm` in place of `npm.cmd`.

## Frontend development

With Flask running on port 5000, run this command from a second terminal
in the repository root.

```powershell
npm.cmd run dev --prefix frontend
```

Open the local URL that Vite prints. Vite reloads the page as you edit it and
forwards requests for the job feed to Flask.

## Search API

`GET /jobs` returns a JSON array sorted by posting date, newest first. The
optional `city` filter accepts aliases such as Bangalore for Bengaluru. The
optional `q` filter matches part of a job title. Both ignore case. A search
with no matches returns `[]`.

The Python function `jobfeed.feed.search` also accepts `fresher_only=False`
to include roles with higher or unspecified experience requirements.

## Build the static job board

```powershell
npm.cmd run build --prefix frontend
.\.venv\Scripts\python.exe -m jobfeed.export_site
npm.cmd run preview --prefix frontend
```

Open the local URL that Vite prints. This preview serves the compiled page and
its exported job data from `dist/`. The GitHub Pages workflow builds the same
files on pushes to `main`.

## Deploy the job board and API on Vercel

Import the repository using the **Flask** preset and the repository root
as the Root Directory. `pyproject.toml` declares Flask and points Vercel to
`jobfeed.api:app`. `vercel.json` builds the React page into `dist/`.
Flask serves the compiled page at `/` and its files under `/assets/`.
The hosted page loads data from Flask at `/jobs.json`. Try the search API
on the same domain at `/jobs?city=Pune&q=analyst`.

## Run the tests

```powershell
.\.venv\Scripts\python.exe -m pip install pytest
.\.venv\Scripts\python.exe -m pytest -q
```
