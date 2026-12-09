const filters = document.querySelector("#filters");
const query = document.querySelector("#query");
const city = document.querySelector("#city");
const status = document.querySelector("#status");
const notice = document.querySelector("#notice");
const list = document.querySelector("#jobs");
const card = document.querySelector("#card");
const reset = document.querySelector("#reset");
const more = document.querySelector("#more");
const pageSize = 12;
const dates = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

let jobs = [];
let matches = [];
let shown = 0;

function showMore() {
  const batch = matches.slice(shown, shown + pageSize);
  const fragment = document.createDocumentFragment();

  for (const job of batch) {
    const entry = card.content.cloneNode(true);
    entry.querySelector(".job-title").textContent = job.title;
    entry.querySelector(".company").textContent = job.company;
    entry.querySelector(".job-city").textContent = job.city;
    entry.querySelector(".experience").textContent = job.experience;
    const posted = entry.querySelector(".posted");
    posted.dateTime = job.posted_on || "";
    posted.hidden = !job.posted_on;
    if (job.posted_on) {
      posted.textContent = dates.format(new Date(job.posted_on + "T00:00:00Z"));
    }
    fragment.append(entry);
  }

  list.append(fragment);
  shown += batch.length;
  more.hidden = shown >= matches.length;
}

function applyFilters() {
  const role = query.value.trim().toLowerCase();
  const selectedCity = city.value;
  matches = jobs.filter((job) =>
    (!selectedCity || job.city === selectedCity) && job.title.toLowerCase().includes(role)
  );

  const count = matches.length;
  status.textContent = count
    ? count + (count === 1 ? " match" : " matches") + " · Newest first"
    : "0 matches";
  notice.hidden = count > 0;
  notice.textContent = count ? "" : "Try a different job title or city.";
  reset.hidden = !query.value && !selectedCity;
  list.replaceChildren();
  shown = 0;
  showMore();
}

async function loadJobs() {
  try {
    const response = await fetch("./jobs.json");
    if (!response.ok) {
      throw new Error("Feed unavailable");
    }
    jobs = await response.json();
    const cities = [...new Set(jobs.map((job) => job.city))].sort();
    for (const name of cities) {
      city.add(new Option(name, name));
    }
    query.disabled = false;
    city.disabled = false;
    applyFilters();
  } catch {
    status.textContent = "Could not load jobs";
    notice.hidden = false;
    notice.textContent = "Refresh the page to try again.";
  }
}

filters.addEventListener("submit", (event) => event.preventDefault());
query.addEventListener("input", applyFilters);
city.addEventListener("change", applyFilters);
more.addEventListener("click", showMore);
reset.addEventListener("click", () => {
  query.value = "";
  city.value = "";
  applyFilters();
  query.focus();
});

loadJobs();
