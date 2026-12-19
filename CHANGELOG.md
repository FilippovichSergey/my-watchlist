# Changelog

All notable changes to My Watchlist are documented in this file.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/);
this project uses [semantic versioning](https://semver.org/).

## [1.2.0] - 2026-12-20

### Changed
- Next.js 15.5 to 16.5 (builds with Turbopack) and React 19.3. An admin write now expires the public cache with `{ expire: 0 }`, which keeps the owner's change visible on the very next page load; the new default would have shown the old copy once more.
- The PostCSS override is gone: Next.js 16 ships a fixed one.

### Added
- ESLint 10 with a configuration of its own, run by CI. There was none before, so `npm run lint` checked nothing. `eslint-config-next` is not used, as the plugins it brings do not support ESLint 10 yet; the Next.js, React Hooks and TypeScript rules are.

### Fixed
- What the new rules found: the search and actor fields follow the address without an extra render, and an unused import is gone.

## [1.1.7] - 2026-12-19

### Changed
- The workflows use checkout 7.0.1, setup-java 6.3.0 and setup-node 7.2.0, which run on Node.js 24; version 4 targeted the retired Node.js 20. All of them are pinned to a commit, so a moved tag cannot change what runs, least of all in the backup job, which can write to the repository.

## [1.1.6] - 2026-12-19

### Added
- CI sends GitHub the backend's full dependency tree, so that Dependabot alerts also cover what Spring Boot brings along, such as Tomcat and Jackson; `pom.xml` alone does not name them.

### Security
- The other CI jobs run with a read-only token.

## [1.1.5] - 2026-12-19

### Security
- Spring Boot 4.1.1 to 4.1.4. It brings Tomcat 11.0.30 and Jackson 3.1.9 and clears the 11 advisories the OSV database listed for the backend's 149 dependencies (four critical ones in Tomcat's own login and TLS features, which this backend does not use).

## [1.1.4] - 2026-12-19

### Security
- Frontend dependencies updated; `npm audit` went from 15 known vulnerabilities to none. Four of them were in packages of the site itself, the rest in build and test tools. Next.js 15.5.29 to 15.5.31, Vitest 5.1.2, Vite 8.4.4.
- Next.js 15 pins an old PostCSS of its own (8.4.31), so `overrides` in `package.json` makes it use the project's. The override can go once Next.js ships a fixed one.

## [1.1.3] - 2026-12-19

Addresses the security audit of 1.1.2 (no confirmed vulnerability, three open questions).

### Fixed
- The admin page showed a random id made up by Auth.js as the "Google account id". Copied into `ADMIN_GOOGLE_SUBS` as the README advises, it would have locked the owner out once the e-mail entry was removed. The id now comes from Google's ID token. An id copied from the page before this version must be replaced.
- Countries on the list cards were in English in the Belarusian UI since 1.1.0: the cards are drawn in the browser, and browsers have no Belarusian country names. The names now come from the server, and so does the alphabetical order, which browsers got wrong around "ё".

### Changed
- The backend keeps the list in memory and answers the public reads from it, ids that do not exist included, so anonymous requests can no longer keep the billed database awake. Every write through the application shows at once; a change made directly in the database shows after a restart or within six hours.
- The public image optimizer accepts only TMDB posters of the size the site uses, in five widths and one quality, instead of any TMDB picture in 1,600 variants.
- Other sites can no longer show the pages in a frame (`frame-ancestors 'none'`, `X-Frame-Options: DENY`).

### Added
- Tests for the list kept in memory and for the account id: 54 backend tests and 68 frontend tests in all.

## [1.1.2] - 2026-11-22

Addresses `review/review_2026-11-22_v1.1.1.md`.

### Fixed
- **[P2] finding #1** — `restore_entries.py` dropped carriage returns from text, so a carriage return between `First` and `Second` came back as `FirstSecond`. A carriage return is written as an escape, like a line feed.
- **[P2] finding #2** — a TMDB search result in the admin page could only be chosen with the mouse. Each result is a button now, reachable with Tab and chosen with Enter or Space.
- **Rest of finding #1 of the 1.1.0 review** — a list read started before a "refresh all" run ended could still put the old list back. The end of the run counts as a change, so that read is made again.

### Added
- A test of the search results markup (with a vitest config that compiles JSX) and one more test of the restore tool; 65 frontend tests and 4 tool tests in all.

## [1.1.1] - 2026-11-22

Addresses `review/review_2026-11-22_v1.1.0.md`.

### Fixed
- **[P2] finding #1** — in the admin page the first read of the list could arrive after an entry had been added and put the old list back, hiding the new entry. A read that a change overtook is thrown away and made again.
- **[P2] finding #2** — the text `ALL` typed into the search or the actor filter was dropped from the address, so the list ignored it. Only the category treats `ALL` as "everything".

### Added
- Frontend tests for both (64 in all).

## [1.1.0] - 2026-11-22

### Changed
- Tabs, filters, search and the sort order are applied in the browser. The server sends the whole list once, still rendering a shared link already filtered; a change then only sets the address (`history.pushState`) and the list on the page is filtered and sorted from it, so nothing waits for the server and back, forward and shared links work as before. This removes the situation in which about one list navigation in ten stalled inside the framework's router on the deployed site; the cause of those stalls was never found.
- The list page receives slim entries, without overviews and feedback.

### Removed
- The watchdog of 1.0.7 (retry, then full page load) and the progress bar: there is no navigation left to watch.

### Added
- `lib/list.ts` with tests of the filtering (60 frontend tests in all).

## [1.0.8] - 2026-11-22

### Changed
- Next.js 15.5.27 to 15.5.29, to see whether the framework's own fixes end the stalled list navigations. Switching the home loading skeleton off for one deployment did not: the stalls stayed, and the skeleton is back.

## [1.0.7] - 2026-11-22

### Changed
- 1.0.5 and 1.0.6 did not cure the frozen list either: on the deployed site about one list-to-list navigation in seven still stalls, with a plain link and a bare `router.push` alike, and the cause in the framework is not found. Until it is, a filter navigation is watched: if the address has not changed after 1.2 s the navigation is asked for again, and after 2.6 s the page is loaded the plain way.

## [1.0.6] - 2026-11-22

### Fixed
- 1.0.5 did not cure the frozen list. The navigation was not lost but stalled: the answer had arrived, and the new list appeared only when a later React update came, which in 1.0.5 was its own ten-second timer. The stall is set off by a React state update of the app at the moment of the click, next to the router's transition. The progress bar is now an attribute on `<html>` shown by CSS, and a filter change updates no React state.

## [1.0.5] - 2026-11-22

### Fixed
- Switching tabs or the sort order sometimes froze the list on the deployed site: the address did not change and the progress bar stayed until the next click. Filter navigations called `router.push` inside a transition of the app's own, and in production the router then dropped about one navigation in six when it followed the previous one closely. `router.push` is now called directly, and the progress bar is derived from the address not having reached its target yet, with a ten-second limit.

## [1.0.4] - 2026-11-18

Addresses `review/review_2026-11-18_v1.0.3.md`.

### Fixed
- **[P2] finding #1** — the editor of an existing entry stayed editable while its changes were being saved and closed on success, so text typed meanwhile was lost. Its fields are locked until the answer arrives, as in the add form.
- **[P2] finding #2** — a second TMDB search could start by Enter while the first was still running, and the answer that came last replaced the results, even when it belonged to the older query. One search runs at a time, and only the newest search may show its answer.
- **Rest of finding #1 of the 1.0.1 review** — a category tab followed at once by another filter lost the category: the tab was a plain link outside the shared navigation. On the list a tab is now one more filter change.

### Added
- Frontend tests for the newest-answer rule and for a tab followed by a score (55 in all).

## [1.0.3] - 2026-11-18

Addresses `review/review_2026-11-18_v1.0.2.md`.

### Fixed
- **[P2] finding #1** — the add form stayed editable while the new entry was being saved and was cleared on success, so feedback typed meanwhile was lost. The form, the search field and the result list are locked until the answer arrives.
- **[P2] finding #2** — "Newest first" compared the creation dates as text, which misorders dates with a different fraction length or time-zone offset. They are compared as times.
- **Rest of finding #1 of the 1.0.1 review** — the category tabs and a quick second click on a score still built on the last finished view. Both now build on the navigation in flight: a search followed at once by a tab keeps the search, and two quick scores make a range.
- The README named the old 16 KiB body limit; it says 64 KiB now.

### Added
- Frontend tests for date order and for quick successive changes (53 in all).

## [1.0.2] - 2026-11-18

Addresses `review/review_2026-11-18_v1.0.1.md`.

### Fixed
- **[P2] finding #1** — two filter changes made in quick succession lost the first one: each change was built on the values of the last server render, so a search committed by leaving the field was overwritten by the click that took the focus. A change is now laid over the navigation still in flight.
- **[P2] finding #2** — the list URL was remembered only when the list was first shown, so "back to the list" forgot filters chosen afterwards; and with any earlier history the link stepped back blindly, possibly to another site. The URL is stored on every change, and the link steps back in history only when the title was opened from the list, otherwise it goes to the remembered list by address.
- **[P2] finding #3** — an edit with every field filled to its allowed length in non-Latin text could exceed the 16 KiB body limit and be refused with 413. The limit is 64 KiB, sized from the field limits.
- **[P2] finding #4** — `restore_entries.py ... > restore.sql` produced UTF-16 in Windows PowerShell 5.1. The tool takes the output file as a second argument and writes UTF-8 itself; standard output is UTF-8 as well.

### Added
- Frontend tests for the three fixes (51 in all), `backend/tools/test_restore_entries.py` (3 tests) and a CI step that runs it.

## [1.0.1] - 2026-11-18

### Fixed
- The backend kept the serverless database awake around the clock: the connection pool held idle connections and pinged them, so Neon never suspended the compute and the free monthly allowance was 80% used in two weeks. The pool now keeps no idle connections and sends no keepalive query, so the database sleeps while nobody reads the list.

## [1.0.0] - 2026-11-13

The first numbered version: the site as it is deployed today. The history before it is in the git log.

### Added
- `VERSION` and this changelog, so that a review can name the version it looked at and its fixes can be told apart.
