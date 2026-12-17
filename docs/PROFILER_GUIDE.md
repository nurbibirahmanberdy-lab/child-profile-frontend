# How to take the React DevTools Profiler screenshots

The assignment asks for React DevTools Profiler evidence. The Profiler is a browser extension, so these
screenshots must be taken by you in your own Chrome. Do this for **baseline** and for **opt-3-lazy-loading**.

## 0. One-time setup
1. Install the "React Developer Tools" extension in Chrome.
2. Clone the repo and install: `git clone <your repo> && cd child-profile-frontend && npm install`

## 1. Run a version in development mode (the Profiler needs a dev or profiling build)
```bash
git checkout baseline            # later: git checkout opt-3-lazy-loading
VITE_MOCK_LATENCY=0 npm run dev  # open the printed URL
```
Sign in with `demo@childprofile.dev` / `demo123`, open **Registry**.

## 2. Record three scenarios (DevTools -> "Profiler" tab -> gear icon -> tick "Record why each component rendered")
| # | Scenario | What to do while recording | Screenshot to save |
|---|----------|----------------------------|--------------------|
| A | Mount | Start recording, reload the page on /records, stop when the table is visible | `profiler-<version>-A-mount.png` (Flamegraph) |
| B | Typing | Start recording, type `c-004` into Search, stop | `profiler-<version>-B-typing.png` (Ranked chart; note the commit count and duration) |
| C | Selecting | Start recording, tick 3 checkboxes, stop | `profiler-<version>-C-select.png` (select a `RecordRow` and show "Why did this render?") |

In the screenshot, make sure the commit duration (top right of the Profiler) and the number of commits are visible.

## 3. What you should expect to see (use it for your explanation, but report what YOUR screen shows)
- baseline: each keystroke or checkbox click re-renders `RecordsPage` and every `RecordRow` (5,000 rows); "Why did this render?" says the parent rendered / props changed (new `onToggle` function each time).
- opt-3: only the visible rows (about 20) exist; ticking a checkbox renders one row.

## 4. Browser DevTools (Performance tab), optional extra
Performance -> gear: CPU "4x slowdown" -> record while typing in the search box -> screenshot of the long tasks.

Save all screenshots in `docs/screenshots/` and reference them in the report.
