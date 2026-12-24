import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addJob,
  filterJobs,
  getJob,
  listJobs,
  sampleJobs,
  updateStage,
  validate,
  type Draft,
} from "./jobs";
beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
  });
});
describe("application rules", () => {
  it("requires company, role and a valid date", () => {
    const draft: Draft = { company: " ", role: "", date: "", stage: "Saved" };
    expect(validate(draft)).toMatchObject({
      company: expect.any(String),
      role: expect.any(String),
      date: expect.any(String),
    });
  });
  it("filters case-insensitively by text and stage without mutating source", () => {
    const original = structuredClone(sampleJobs);
    expect(
      filterJobs(sampleJobs, "REACT", "Interview", "Company").map((j) => j.id),
    ).toEqual([sampleJobs[1].id]);
    filterJobs(sampleJobs, "", "All", "Company");
    expect(sampleJobs).toEqual(original);
  });
  it("persists a new record with a stable ID and rejects a failed update", async () => {
    const job = await addJob({
      company: "Example",
      role: "Developer",
      stage: "Saved",
      date: "2026-12-22",
    });
    expect((await listJobs()).find((j) => j.id === job.id)).toEqual(job);
    await expect(updateStage(job.id, "Interview", true)).rejects.toThrow();
    expect((await getJob(job.id))?.stage).toBe("Saved");
    await updateStage(job.id, "Applied");
    expect((await getJob(job.id))?.stage).toBe("Applied");
  });
});
it("rejects invalid dates and handles empty or unmatched filters", () => {
  expect(
    validate({
      company: "Acme",
      role: "Developer",
      stage: "Saved",
      date: "2026-02-30",
    }).date,
  ).toBeTruthy();
  expect(filterJobs(sampleJobs, "", "All", "Date")).toHaveLength(
    sampleJobs.length,
  );
  expect(filterJobs(sampleJobs, "no-such-company", "All", "Date")).toEqual([]);
});
