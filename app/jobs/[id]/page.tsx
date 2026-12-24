"use client";
import { deleteJob } from "../../../lib/jobs";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  getJob,
  stages,
  updateStage,
  type Job,
  type Stage,
} from "../../../lib/jobs";
export default function Details() {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | undefined>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [fail, setFail] = useState(false);
  const request = useRef(0);
  async function handleDelete() {
    if (!job || pending || !window.confirm("Delete this application?")) return;
    setPending(true);
    setError("");
    setMessage("");
    try {
      await deleteJob(id);
      window.location.assign("/");
    } catch {
      setError("Could not delete this application.");
      setPending(false);
    }
  }
  const load = useCallback(async () => {
    const current = ++request.current;
    setLoading(true);
    setError("");
    setPending(false);
    setMessage("");
    try {
      const result = await getJob(id);
      if (current === request.current) setJob(result);
    } catch {
      if (current === request.current)
        setError("Could not load this application.");
    } finally {
      if (current === request.current) setLoading(false);
    }
  }, [id]);
  useEffect(() => {
    const requestRef = request;
    void load();
    return () => {
      requestRef.current++;
    };
  }, [load]);
  async function changeStage(next: Stage) {
    if (!job || pending || next === job.stage) return;
    const previous = job;
    const current = ++request.current;
    setJob({ ...job, stage: next });
    setPending(true);
    setMessage("");
    try {
      const saved = await updateStage(job.id, next, fail);
      if (current === request.current) {
        setJob(saved);
        setMessage("Stage saved.");
      }
    } catch {
      if (current === request.current) {
        setJob(previous);
        setMessage(
          "Update failed. The previous stage was restored. Try again.",
        );
      }
    } finally {
      if (current === request.current) {
        setPending(false);
        setFail(false);
      }
    }
  }
  return (
    <main className="shell detail-shell">
      <Link href="/" className="back-link">
        ← Back to applications
      </Link>
      {loading ? (
        <p className="state" role="status">
          Loading application...
        </p>
      ) : error ? (
        <section className="panel state" role="alert">
          <p>{error}</p>
          <button onClick={() => void load()}>Retry</button>
        </section>
      ) : !job ? (
        <section className="panel state">
          <h1>Application not found</h1>
          <p>This ID does not match an application in this browser.</p>
          <Link href="/">Return to the list</Link>
        </section>
      ) : (
        <section className="panel detail">
          <p className="eyebrow">APPLICATION DETAILS</p>
          <h1>{job.role}</h1>
          <p className="detail-company">{job.company}</p>
          <dl>
            <div>
              <dt>Applied / saved date</dt>
              <dd>
                <time dateTime={job.date}>{job.date}</time>
              </dd>
            </div>
            <div>
              <dt>Current stage</dt>
              <dd>
                <span className="badge">{job.stage}</span>
              </dd>
            </div>
          </dl>
          <div className="stage-control">
            <label htmlFor="change-stage">Update stage</label>
            <select
              id="change-stage"
              value={job.stage}
              disabled={pending}
              onChange={(e) => void changeStage(e.target.value as Stage)}
            >
              {stages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <p role="status">{pending ? "Saving..." : message}</p>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
            }}
          >
            <label className="check">
              <input
                type="checkbox"
                checked={fail}
                disabled={pending}
                onChange={(e) => setFail(e.target.checked)}
              />{" "}
              Simulate a failed next update
            </label>
            <button
              type="button"
              disabled={pending}
              onClick={() => void handleDelete()}
              style={{
                padding: "5px 10px",
                fontSize: "12px",
                border: "1px solid #b42318",
                borderRadius: "6px",
                background: "#b42318",
                color: "fff",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Delete
            </button>
          </div>
          <p className="hint">
            For testing rollback: select this, then change the stage.
          </p>
        </section>
      )}
    </main>
  );
}
