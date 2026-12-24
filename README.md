# Job Tracker
A fictional job application tracker for a junior developer, built with Next.js App Router, React, TypeScript and CSS. No real company or personal data is included.
## User stories
1. As a junior developer, I can add a company, role, date and stage and see the record in the list after a reload.
2. I can open a record, move it between stages and see the saved stage after a reload; a failed update restores the previous value.
3. I can search and filter by stage, copy the URL and return to the same view on this browser.
## Sketches
Desktop:
```
+----------------------------------------------------------+
| JOB TRACKER                                      count   |
+----------------------------------------------------------+
| ADD  [company] [role] [date] [stage]  [Add application]  |
+----------------------------------------------------------+
| APPLICATIONS                                            |
| [search................] [stage.....] [sort.............] |
| role / company                         stage  date   >   |
| Empty: No applications yet. Add one above to get started.|
+----------------------------------------------------------+
```
Phone:
```
+-------------------------+
| JOB TRACKER             |
| count                   |
| ADD                     |
| [company]               |
| [role]                  |
| [date] [stage]          |
| [Add application]       |
| APPLICATIONS            |
| [search]                |
| [stage] [sort]          |
| role / company          |
| stage  date        >    |
| Empty: No applications  |
| yet. Add one above.     |
+-------------------------+
```
## Data and behavior
The Job contract in lib/jobs.ts has an immutable string ID, company, role, stage and ISO date. Stages are Saved, Applied, Interview, Offer and Rejected. A mock async service starts with two fictional records and stores changes in localStorage. Data remains in this browser and is not synced across devices or users. Clearing browser storage removes it. This is a demo, not a backend.
The list derives a filtered and sorted copy rather than mutating stored records. Query, stage and sort are in the URL. Loading, empty, errors and retry are displayed. Request counters ignore obsolete responses. Stage changes are optimistic; the detail page can simulate a failure and restores the previous value. The update control is disabled while saving.
## Run from a clean copy
Prerequisites: Node.js 22, npm and Google Chrome for the browser test. In this folder:
```
npm ci
npm run dev
```
On Windows PowerShell, use npm.cmd instead of npm if script execution is blocked. Open http://localhost:3000. For production use npm run build then npm start.
## Verify
```
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
```
The browser test uses port 3004 and requires Google Chrome. Stop any unrelated service on that port before testing. The unit tests cover validation, filtering without mutation, persistence and failed updates. The component tests cover accessible field errors, successful submission, load error and retry, and an old response arriving after a newer load and search. The browser test exercises add, URL search, reload, detail, rollback, successful change and a missing ID at phone width. The workflow in .github/workflows/verify.yml runs these checks on Node 22 in GitHub Actions. It uses Chrome on the runner. The workflow is provided but has not yet been run on GitHub Actions.
Manual review: use Tab and Shift+Tab to navigate the form and list; submit empty fields; add a fictional record; filter and reload the URL; open details and simulate a failed stage update; retry a successful update; visit an unknown path. Check both phone and desktop widths.
## Demo outline
Show the list and empty/filter states, add a fictional application, copy a filtered URL, reload, open details, simulate a failed update and then succeed. Explain the localStorage tradeoff, validation, request guards and tests. A live presentation and questions still need to be performed by the presenter.
## Review notes
Trade-off: localStorage keeps the demo simple and private to one browser, but does not sync across devices and can be cleared. Accessibility: labels and aria-describedby connect field errors to the relevant input; a role-and-description test verifies that connection. Bug fixed: loading a new detail resets pending state, and request counters prevent an obsolete response from replacing newer results. The rollback test verifies the previous stage is restored on a simulated failure.
## Screenshots
- [Desktop](screenshots/desktop.png)
- [Mobile](screenshots/mobile.png)
