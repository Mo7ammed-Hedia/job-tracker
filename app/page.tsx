"use client";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  addJob,
  filterJobs,
  listJobs,
  stages,
  validate,
  type Draft,
  type Job,
  type Stage,
} from "../lib/jobs";
const blank: Draft = { company: "", role: "", date: "", stage: "Saved" };
function Dashboard() {
  const params = useSearchParams();
  const query = params.get("q") ?? "";
  const stage = params.get("stage") ?? "All";
  const sort = params.get("sort") ?? "Date";
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [draft, setDraft] = useState<Draft>(blank);
  const [errors, setErrors] = useState<Partial<Record<keyof Draft, string>>>(
    {},
  );
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const request = useRef(0);
  const reload = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setError("");
    try {
      const result = await listJobs();
      if (current === request.current) setJobs(result);
    } catch {
      if (current === request.current)
        setError("Could not load applications. Please retry.");
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, []);
  useEffect(() => {
    const requestRef = request;
    void reload();
    return () => {
      requestRef.current++;
    };
  }, [reload]);
  function updateURL(key: string, value: string) {
    const next = new URLSearchParams(window.location.search);
    if (
      !value ||
      (key === "stage" && value === "All") ||
      (key === "sort" && value === "Date")
    )
      next.delete(key);
    else next.set(key, value);
    const search = next.toString();
    window.history.replaceState(null, "", search ? `?${search}` : "/");
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const found = validate(draft);
    setErrors(found);
    setNotice("");
    if (Object.keys(found).length) return;
    setSaving(true);
    try {
      await addJob(draft);
      setDraft(blank);
      setNotice("Application added.");
      await reload();
    } catch {
      setNotice("Could not save. Please try again.");
    } finally {
      setSaving(false);
    }
  }
  const visible = filterJobs(jobs, query, stage, sort);
  return (
    <main className="shell">
      <header className="hero">
        <div>
          <p className="eyebrow">YOUR SEARCH, ORGANIZED</p>
          <h1>Job Tracker</h1>
          <p>Keep fictional applications in one clear place.</p>
        </div>
        <span className="hero-count">{jobs.length} applications</span>
      </header>
      <section className="panel" aria-labelledby="add-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">START HERE</p>
            <h2 id="add-heading">Add an application</h2>
          </div>
          <p>All fields are required.</p>
        </div>
        <form onSubmit={submit} noValidate className="form-grid">
          <div>
            <label htmlFor="company">Company</label>
            <input
              id="company"
              required
              value={draft.company}
              onChange={(e) => setDraft({ ...draft, company: e.target.value })}
              aria-invalid={!!errors.company}
              aria-describedby={errors.company ? "company-error" : undefined}
              placeholder="e.g. Northstar Studio"
            />
            {errors.company && (
              <p className="field-error" id="company-error">
                {errors.company}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="role">Role</label>
            <input
              id="role"
              required
              value={draft.role}
              onChange={(e) => setDraft({ ...draft, role: e.target.value })}
              aria-invalid={!!errors.role}
              aria-describedby={errors.role ? "role-error" : undefined}
              placeholder="e.g. Frontend developer"
            />
            {errors.role && (
              <p className="field-error" id="role-error">
                {errors.role}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="date">Date</label>
            <input
              id="date"
              type="date"
              required
              value={draft.date}
              onChange={(e) => setDraft({ ...draft, date: e.target.value })}
              aria-invalid={!!errors.date}
              aria-describedby={errors.date ? "date-error" : undefined}
            />
            {errors.date && (
              <p className="field-error" id="date-error">
                {errors.date}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="new-stage">Stage</label>
            <select
              id="new-stage"
              required
              value={draft.stage}
              onChange={(e) =>
                setDraft({ ...draft, stage: e.target.value as Stage })
              }
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button disabled={saving}>
              {saving ? "Saving..." : "Add application"}
            </button>
            <p role="status">{notice}</p>
          </div>
        </form>
      </section>
      <section className="panel" aria-labelledby="list-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">YOUR PIPELINE</p>
            <h2 id="list-heading">Applications</h2>
          </div>
          <p>{visible.length} shown</p>
        </div>
        <div className="filters">
          <div>
            <label htmlFor="search">Search company or role</label>
            <input
              id="search"
              type="search"
              value={query}
              onChange={(e) => updateURL("q", e.target.value)}
              placeholder="Search applications"
            />
          </div>
          <div>
            <label htmlFor="filter-stage">Stage</label>
            <select
              id="filter-stage"
              value={stage}
              onChange={(e) => updateURL("stage", e.target.value)}
            >
              <option>All</option>
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="sort">Sort by</label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => updateURL("sort", e.target.value)}
            >
              <option>Date</option>
              <option>Company</option>
            </select>
          </div>
        </div>
        {loading ? (
          <p className="state" role="status">
            Loading applications...
          </p>
        ) : error ? (
          <div className="state" role="alert">
            <p>{error}</p>
            <button onClick={() => void reload()}>Retry</button>
          </div>
        ) : visible.length === 0 ? (
          <p className="state">
            {jobs.length
              ? "No applications match these filters."
              : "No applications yet. Add one above to get started."}
          </p>
        ) : (
          <ul className="job-list">
            {visible.map((job) => (
              <li key={job.id}>
                <Link
                  href={`/jobs/${encodeURIComponent(job.id)}`}
                  className="job-link"
                >
                  <div>
                    <strong>{job.role}</strong>
                    <span>{job.company}</span>
                  </div>
                  <div className="job-meta">
                    <span className="badge">{job.stage}</span>
                    <time dateTime={job.date}>{job.date}</time>
                    <span aria-hidden="true">→</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="footnote">Thanks for using my website.</p>
    </main>
  );
}
export default function Page() {
  return (
    <Suspense
      fallback={
        <main className="shell">
          <p role="status">Loading...</p>
        </main>
      }
    >
      <Dashboard />
    </Suspense>
  );
}
