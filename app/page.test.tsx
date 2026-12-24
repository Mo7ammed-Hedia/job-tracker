// @vitest-environment jsdom
import { afterEach, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import Page from "./page";
import { addJob, listJobs, sampleJobs, type Job } from "../lib/jobs";
vi.mock("next/navigation", () => ({
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
  }: {
    href: string;
    children: React.ReactNode;
  }) => <a href={href}>{children}</a>,
}));
vi.mock("../lib/jobs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("../lib/jobs")>();
  return {
    ...actual,
    listJobs: vi.fn().mockResolvedValue([]),
    addJob: vi.fn().mockResolvedValue({}),
  };
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  window.history.replaceState({}, "", "/");
});
it("shows field errors and submits a valid application", async () => {
  render(<Page />);
  fireEvent.click(screen.getByRole("button", { name: "Add application" }));
  expect(
    screen.getByRole("textbox", {
      name: "Company",
      description: "Enter a company.",
    }),
  ).toBeTruthy();
  expect(screen.getByText("Enter a role.")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("Company"), {
    target: { value: "Example" },
  });
  fireEvent.change(screen.getByLabelText("Role"), {
    target: { value: "Developer" },
  });
  fireEvent.change(screen.getByLabelText("Date"), {
    target: { value: "2026-12-22" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add application" }));
  await waitFor(() =>
    expect(addJob).toHaveBeenCalledWith({
      company: "Example",
      role: "Developer",
      date: "2026-12-22",
      stage: "Saved",
    }),
  );
});
it("shows a load error and recovers on retry", async () => {
  vi.mocked(listJobs)
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValueOnce(sampleJobs);
  render(<Page />);
  expect((await screen.findByRole("alert")).textContent).toContain(
    "Could not load",
  );
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText(sampleJobs[1].company)).toBeTruthy();
});

it("keeps the latest search when an older load resolves last", async () => {
  let finish!: (jobs: Job[]) => void;
  vi.mocked(listJobs)
    .mockReturnValueOnce(
      new Promise<Job[]>((resolve) => {
        finish = resolve;
      }),
    )
    .mockResolvedValueOnce(sampleJobs);
  const view = render(<Page />);
  expect(screen.getByText("Loading applications...")).toBeTruthy();
  fireEvent.change(
    screen.getByRole("searchbox", { name: "Search company or role" }),
    { target: { value: sampleJobs[1].company } },
  );
  view.rerender(<Page />);
  fireEvent.change(screen.getByLabelText("Company"), {
    target: { value: "Example" },
  });
  fireEvent.change(screen.getByLabelText("Role"), {
    target: { value: "Developer" },
  });
  fireEvent.change(screen.getByLabelText("Date"), {
    target: { value: "2026-12-22" },
  });
  fireEvent.click(screen.getByRole("button", { name: "Add application" }));
  expect(await screen.findByText(sampleJobs[1].company)).toBeTruthy();
  await act(async () => {
    finish([sampleJobs[0]]);
  });
  expect(screen.getByText(sampleJobs[1].company)).toBeTruthy();
  expect(screen.queryByText(sampleJobs[0].company)).toBeNull();
});
