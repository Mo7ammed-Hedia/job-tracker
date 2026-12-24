export const stages = [
  "Saved",
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
] as const;
export type Stage = (typeof stages)[number];
export type Job = {
  id: string;
  company: string;
  role: string;
  stage: Stage;
  date: string;
};
export type Draft = Omit<Job, "id">;
export function validate(d: Draft): Partial<Record<keyof Draft, string>> {
  const e: Partial<Record<keyof Draft, string>> = {};
  if (!d.company.trim()) e.company = "Enter a company.";
  if (!d.role.trim()) e.role = "Enter a role.";
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(d.date) ||
    Number.isNaN(Date.parse(d.date)) ||
    new Date(d.date).toISOString().slice(0, 10) !== d.date
  )
    e.date = "Enter a valid date.";
  if (!stages.includes(d.stage)) e.stage = "Choose a stage.";
  return e;
}
export function filterJobs(
  jobs: Job[],
  query: string,
  stage: string,
  sort: string,
): Job[] {
  const q = query.trim().toLowerCase();
  return jobs
    .filter(
      (j) =>
        (!q || (j.company + " " + j.role).toLowerCase().includes(q)) &&
        (stage === "All" || j.stage === stage),
    )
    .slice()
    .sort((a, b) =>
      sort === "Company"
        ? a.company.localeCompare(b.company)
        : b.date.localeCompare(a.date),
    );
}
export const sampleJobs: Job[] = [
  {
    id: "admin-1",
    company: "Google",
    role: "Junior Frontend Developer",
    stage: "Applied",
    date: "2026-12-23",
  },
  {
    id: "admin-2",
    company: "Meta",
    role: "React Developer",
    stage: "Interview",
    date: "2026-12-23",
  },
];
const key = "job-tracker.v1";
const delay = () => new Promise<void>((resolve) => setTimeout(resolve, 200));
function readJobs(): Job[] {
  const raw = localStorage.getItem(key);
  if (raw === null) {
    localStorage.setItem(key, JSON.stringify(sampleJobs));
    return sampleJobs;
  }
  const data: unknown = JSON.parse(raw);
  if (
    !Array.isArray(data) ||
    !data.every(
      (j) =>
        j &&
        typeof j.id === "string" &&
        typeof j.company === "string" &&
        typeof j.role === "string" &&
        typeof j.date === "string" &&
        stages.includes(j.stage),
    )
  )
    throw new Error("Saved data is invalid.");
  return data as Job[];
}
function writeJobs(jobs: Job[]): void {
  localStorage.setItem(key, JSON.stringify(jobs));
}
export async function listJobs(): Promise<Job[]> {
  await delay();
  return readJobs();
}
export async function getJob(id: string): Promise<Job | undefined> {
  return (await listJobs()).find((j) => j.id === id);
}
export async function addJob(draft: Draft): Promise<Job> {
  await delay();
  if (Object.keys(validate(draft)).length)
    throw new Error("Invalid application.");
  const job = {
    ...draft,
    company: draft.company.trim(),
    role: draft.role.trim(),
    id: crypto.randomUUID(),
  };
  writeJobs([...readJobs(), job]);
  return job;
}
export async function updateStage(
  id: string,
  stage: Stage,
  fail = false,
): Promise<Job> {
  await delay();
  if (fail) throw new Error("Simulated update failure.");
  if (!stages.includes(stage)) throw new Error("Invalid stage.");
  const jobs = readJobs();
  const old = jobs.find((j) => j.id === id);
  if (!old) throw new Error("Application not found.");
  const updated = { ...old, stage };
  writeJobs(jobs.map((j) => (j.id === id ? updated : j)));
  return updated;
}
export async function deleteJob(id: string): Promise<void> {
  await delay();
  const jobs = readJobs();
  if (!jobs.some((job) => job.id === id))
    throw new Error("Application not found.");
  writeJobs(jobs.filter((job) => job.id !== id));
}
