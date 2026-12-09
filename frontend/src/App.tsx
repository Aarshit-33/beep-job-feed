import { useEffect, useRef, useState } from "react";
import { BriefcaseBusiness } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";

type Job = {
  id: string;
  title: string;
  company: string;
  city: string;
  experience: string;
  work_type: string;
  minimum_years: number | null;
  posted_on?: string;
  url?: string;
};

type Feed = { status: "loading" | "error" } | { status: "ready"; jobs: Job[] };

type FilterSelectProps = {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
};

const pageSize = 12;
const emptyFilters = { query: "", city: "", workType: "", minimumExperience: "" };
const dates = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

function FilterSelect({ id, label, options, value, disabled, onChange }: FilterSelectProps) {
  return (
    <div className="grid min-w-0 gap-2">
      <Label htmlFor={id}>{label}</Label>
      <NativeSelect
        id={id}
        value={value}
        disabled={disabled}
        className="w-full [&_select]:h-11 [&_select]:text-base"
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <NativeSelectOption key={option.value} value={option.value}>
            {option.label}
          </NativeSelectOption>
        ))}
      </NativeSelect>
    </div>
  );
}

function JobCard({ job }: { job: Job }) {
  const applyUrl = job.url && /^https?:\/\//i.test(job.url) ? job.url : undefined;

  return (
    <Card className="h-full gap-3 rounded-2xl py-4 shadow-none sm:py-5">
      <CardHeader className="gap-1 px-4 sm:px-5">
        <h3 className="wrap-anywhere text-lg leading-tight font-semibold">{job.title}</h3>
        <p className="text-sm text-muted-foreground">{job.company}</p>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-1.5 px-4 sm:px-5">
        <Badge variant="secondary" className="rounded-md text-sm">{job.city}</Badge>
        {job.work_type && (
          <Badge variant="outline" className="rounded-md text-sm">{job.work_type}</Badge>
        )}
        <Badge className="rounded-md bg-accent text-sm text-accent-foreground">
          {job.experience}
        </Badge>
      </CardContent>
      {(job.posted_on || applyUrl) && (
        <CardFooter className="mt-auto flex-wrap gap-2 px-4 text-sm text-muted-foreground sm:px-5">
          {job.posted_on && (
            <time dateTime={job.posted_on}>{dates.format(new Date(job.posted_on))}</time>
          )}
          {applyUrl && (
            <Button asChild className="ml-auto h-11 px-4">
              <a
                href={applyUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Apply for ${job.title} at ${job.company} (opens in a new tab)`}
              >
                Apply
              </a>
            </Button>
          )}
        </CardFooter>
      )}
    </Card>
  );
}

export default function App() {
  const [feed, setFeed] = useState<Feed>({ status: "loading" });
  const [filters, setFilters] = useState(emptyFilters);
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const queryInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    async function loadJobs() {
      try {
        const response = await fetch("./jobs.json", { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Feed unavailable");
        }
        const jobs: Job[] = await response.json();
        if (!Array.isArray(jobs)) {
          throw new Error("Invalid feed");
        }
        setFeed({ status: "ready", jobs });
      } catch {
        if (!controller.signal.aborted) {
          setFeed({ status: "error" });
        }
      }
    }

    void loadJobs();
    return () => controller.abort();
  }, []);

  const jobs = feed.status === "ready" ? feed.jobs : [];
  const cities = [...new Set(jobs.map((job) => job.city))].sort();
  const workTypes = [...new Set(jobs.flatMap((job) => job.work_type ? [job.work_type] : []))].sort();
  const minimumYears = [...new Set(jobs.flatMap(
    (job) => typeof job.minimum_years === "number" ? [job.minimum_years] : [],
  ))].sort((first, second) => first - second);
  const { query, city, workType, minimumExperience } = filters;
  const role = query.trim().toLowerCase();
  const matches = jobs.filter(
    (job) =>
      job.title.toLowerCase().includes(role) &&
      (!city || job.city === city) &&
      (!workType || job.work_type === workType) &&
      (!minimumExperience || job.minimum_years === Number(minimumExperience)),
  );
  const count = matches.length;
  const countLabel = count === 1 ? "1 match" : `${count} matches`;
  const hasFilters = Object.values(filters).some(Boolean);
  const filtersDisabled = feed.status !== "ready";

  let status = count ? `${countLabel} · Newest first` : countLabel;
  if (feed.status === "loading") {
    status = "Loading jobs…";
  } else if (feed.status === "error") {
    status = "Could not load jobs";
  }

  function updateFilter(field: keyof typeof emptyFilters, value: string) {
    setFilters((previous) => ({ ...previous, [field]: value }));
    setVisibleCount(pageSize);
  }

  function clearFilters() {
    setFilters(emptyFilters);
    setVisibleCount(pageSize);
    queryInput.current?.focus();
  }

  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-8">
          <a className="flex items-center gap-2.5 font-bold" href="./">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <BriefcaseBusiness className="size-4" aria-hidden="true" />
            </span>
            Job Feed
          </a>
          <span className="text-sm text-muted-foreground">Sample listings</span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pt-5 pb-12 sm:px-8 sm:pt-8">
        <section
          aria-labelledby="page-title"
          className="rounded-2xl bg-linear-to-br from-[#13284b] via-[#182e52] to-[#28626f] p-6 text-white sm:p-12"
        >
          <h1 id="page-title" className="text-4xl font-bold tracking-tight sm:text-6xl">
            Find your first role.
          </h1>
          <p className="mt-3 max-w-lg text-base leading-relaxed text-slate-100">
            Browse internships and roles that accept zero to one year of experience.
          </p>
        </section>

        <form
          role="search"
          aria-label="Filter jobs"
          className="mt-4 mb-7 grid gap-3 rounded-2xl border bg-card p-4 min-[360px]:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]"
          onSubmit={(event) => event.preventDefault()}
        >
          <div className="grid min-w-0 gap-2 min-[360px]:col-span-2 lg:col-span-1">
            <Label htmlFor="query">Job title</Label>
            <Input
              ref={queryInput}
              id="query"
              type="search"
              autoComplete="off"
              placeholder="e.g. Data Analyst"
              value={query}
              disabled={filtersDisabled}
              className="h-11 text-base md:text-base"
              onChange={(event) => updateFilter("query", event.target.value)}
            />
          </div>
          <FilterSelect
            id="city"
            label="City"
            options={[
              { value: "", label: "All cities" },
              ...cities.map((name) => ({ value: name, label: name })),
            ]}
            value={city}
            disabled={filtersDisabled}
            onChange={(value) => updateFilter("city", value)}
          />
          <FilterSelect
            id="work-type"
            label="Work type"
            options={[
              { value: "", label: "All types" },
              ...workTypes.map((type) => ({ value: type, label: type })),
            ]}
            value={workType}
            disabled={filtersDisabled}
            onChange={(value) => updateFilter("workType", value)}
          />
          <div className="min-[360px]:col-span-2 lg:col-span-1">
            <FilterSelect
              id="experience"
              label="Minimum experience"
              options={[
                { value: "", label: "Any experience" },
                ...minimumYears.map((years) => ({
                  value: String(years),
                  label: years === 1 ? "1 year" : `${years} years`,
                })),
              ]}
              value={minimumExperience}
              disabled={filtersDisabled}
              onChange={(value) => updateFilter("minimumExperience", value)}
            />
          </div>
        </form>

        <section aria-labelledby="results-title">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 id="results-title" className="text-2xl font-bold tracking-tight sm:text-3xl">
                Fresher jobs
              </h2>
              <p role="status" className="mt-1 text-sm text-muted-foreground">{status}</p>
            </div>
            {hasFilters && (
              <Button type="button" variant="ghost" className="h-11" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>

          {feed.status === "error" && (
            <p className="rounded-xl border bg-card p-4">Refresh the page to try again.</p>
          )}
          {feed.status === "ready" && count === 0 && (
            <p className="rounded-xl border bg-card p-4">Try a different search or clear a filter.</p>
          )}

          <ul id="jobs" role="list" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {matches.slice(0, visibleCount).map((job) => (
              <li key={job.id}>
                <JobCard job={job} />
              </li>
            ))}
          </ul>

          {visibleCount < count && (
            <div className="mt-5 flex justify-center">
              <Button
                type="button"
                variant="outline"
                className="h-11"
                aria-controls="jobs"
                onClick={() => setVisibleCount((previous) => previous + pageSize)}
              >
                Show more jobs
              </Button>
            </div>
          )}
        </section>
      </main>
    </>
  );
}
