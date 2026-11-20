# Rubric review — Study Sector architecture spine

**Verdict: Revise.** The spine is the right size for a class static mockup and several load-bearing pins are real, but two units one level down (the four HTML documents and the shared scripts) can still miss each other. Do not hand it to parallel page builders until the session handoff is bound and the tab-survival deferral is removed.

Stakes used for scaling: one static class mockup. Four HTML pages plus `seed.js`, `app.js`, and `styles.css`. No parent spine, no driving spec, greenfield with no application code. Spec capability coverage and brownfield ratification were not scored. The spine's `sources` list was not treated as a spec to audit.

Disposition key: **autofix** (clear edit, safe to apply without a product debate), **discuss** (real fork), **defer** (name it under Deferred so it stops being silent), **ignore** (considered, not a finding).

## Checklist

| Check | Result |
| --- | --- |
| Fixes the real divergence points for the four pages and shared JS, misses none | Fail. Session id handoff, append payload, script bindings, and Recommendation membership are open. |
| Every AD Rule is enforceable and actually prevents its stated divergence | Partial. AD-3, AD-5, AD-6, AD-7 hold. AD-1, AD-2, and AD-4 each leave a hole under the divergence they name. |
| Nothing under Deferred can let two units diverge | Fail. Tab survival reopens the store AD-2 already closed. The other three bullets do not. |
| Named tech is verified-current; no library pin is judged for honesty | Pass. See Stack. |
| Parent spine, driving spec, brownfield code | Not applicable. `binds: []`. No Inherited Invariants. Nothing to ratify. |
| Every feature-altitude dimension is decided, deferred, or an open question | Fail. Cross-document navigation is silent. The run envelope is incomplete. Deployment, environments, and provider strategy are not silent. |

## What holds

Keep these. They are doing the job.

- The paradigm (fixture-backed multi-page site) matches the unit split. One dependency picture is enough: pages load `app.js` and `styles.css`; `app.js` reads `seed.js` and `sessionStorage`.
- AD-2's named key, single origin, and `file://` ban are the right storage invariant. Same-tab navigation shares `sessionStorage` only on one HTTP origin. That is the non-obvious call and it is pinned.
- AD-6 (`kind` is the words `Official` or `Student-run`, rendered as text) is enforceable and blocks a color-only or list-only distinction.
- AD-7 plus "array order is Recently made order" is coherent. `when` and `where` stay display strings, so nobody sorts by parsing them. A new append is placed first. Do not "fix" this by introducing a `Date`.
- AD-3 (email is a constant in `seed.js`, painted, never sent) blocks a login form, a token, and a myBama request.
- AD-5's flag rule blocks the file and the question from selecting a different Session, and blocks that record from the opening Recommendation.
- Structural seed is minimal and right: `site/` is the release, no env vars, no secrets, no remote provider.
- Filename convention (`index.html`, `session.html`, `publish.html`, `schedule.html`) is a sufficient page discriminator. `app.js` can branch on those names. That seam does not need a second mechanism.

## Findings

### F1 — Critical — No channel carries a Session id across documents

**Disposition:** autofix.

Search and Session are different HTML documents. The only way to open one Session is to carry its `id` to `session.html`. AD-2 says the only write is the Publish append, and that opening a Session never writes. That correctly kills an in-memory handoff and a second `sessionStorage` key. It does not name the channel that remains legal.

Two builders can each pick a legal option and still fail to compose:

- `session.html?id=<id>`
- `session.html#<id>`
- a storage key (forbidden by a strict reading of AD-2, so a third builder will refuse it and have no replacement)

`publish.html` has the same seam if a card or a post-append link opens the new Session.

**Fix:** bind one rule. Any control that opens a Session uses a relative URL `session.html?id=<id>`, where `<id>` is that record's `id`. `app.js` on `session.html` reads the query and renders the matching record from the fixture plus appends, schedule sample included. Opening a Session still does not write. Do not add a path-per-session route.

The param name is the field already in the convention table. That is a clear fix, not a product fork. Hiding the schedule sample from direct id access would be a new product rule; do not invent it here.

### F2 — High — Deferred tab-survival reopens the store

**Disposition:** autofix.

Deferred says "Whether an append survives closing the tab." AD-2 already stored the append in `sessionStorage` under `study-sector.appended`. That API survives reload and same-tab navigation and dies when the tab closes. The other answer (survives close) is `localStorage`, IndexedDB, or a cookie: a second store, which is the divergence AD-2 names.

A builder who treats Deferred as the open choice will pick a second store and still believe they are inside the spine. The adopted rule and the deferral disagree. The rule is the one that prevents the divergence; the deferral hands the divergence back.

**Fix:** delete that bullet. Lifetime is decided. A later product ask for survival across tab close is a new AD that replaces `sessionStorage` on purpose, not an open option beside it.

The other Deferred bullets do not leak:

- Which static host serves the folder. Safe once F5 lands. The host is not a page-level choice.
- Hand-copy DESIGN.md tokens into `styles.css`. One stylesheet. No second unit.
- Any UI framework. Restates AD-1's ban. Agreeing duplicate, not a fork.

### F3 — High — The append payload has no schema

**Disposition:** autofix. Leave the id algorithm deferred.

AD-2 says Publish appends one Student-run Session and every page reads the fixture plus `study-sector.appended`. The convention table labels the field list "Seed fields" and only says a new append is placed first. `id` is "a stable string." `makerEmail` is "a Crimson email or empty for Official."

Publish, Search, and Session can each assume a different JSON value:

- a bare array versus a wrapper object
- a missing key as `[]` versus a thrown read
- publish-form names (`topic`, `time`) versus `topicOutline` and `when`
- `makerEmail` typed by the student versus the signed-in constant (header and card then disagree)
- an append with `scheduleSample: true`, so AD-5's "exactly one seed record" no longer identifies a single Schedule target
- an append `id` that collides with a fixture `id`, so F1's lookup is ambiguous

**Fix:** bind the payload, not the mint algorithm.

- The key's value is a JSON array of Session records, newest first. A missing key reads as `[]`.
- Each element uses the same fields as the fixture: `id`, `kind`, `course`, `when`, `where`, `topicOutline`, `makerEmail`, `scheduleSample`.
- `kind` is `Student-run`. `makerEmail` is the signed-in constant. `scheduleSample` is false or absent.
- `app.js` mints `id`. It is unique across the fixture and the array.
- How the id string is generated stays Deferred.

AD-7 already forces `when` and `where` to be the display strings inside that payload. No extra date rule.

### F4 — Medium — "The Recommendation" has no membership rule

**Disposition:** autofix if the set is the full remainder; otherwise discuss. Do not invent a curated subset without a product answer.

AD-4: an empty query renders the Recommendation in Recently made order. AD-5: Search excludes the schedule sample from the Recommendation. Nothing else defines membership. A non-empty query is a case-insensitive substring of `topicOutline` against the fixture plus appends, and the sample exclusion is not repeated there.

Two Search implementations can show, on an empty query, "every row except the sample, array order" or "a curated subset" (official only, first three, a flag that does not exist). Both satisfy the written rule. The exclusion is enforceable; the set it excludes from is not. AD-4 therefore does not fully prevent its own empty-query divergence.

The natural rule, and the one to autofix unless product says otherwise: the Recommendation is the fixture plus appends, minus the schedule sample, in array order. A non-empty query is the substring match over the fixture plus appends and may include the sample. Matching stays in `app.js`.

The query changing the signed-in email is already prevented by AD-3. No gap there.

### F5 — Medium — `seed.js` and `app.js` have no named bindings

**Disposition:** discuss the two names, then autofix. Any stable names work.

The stack says classic scripts. No bundler, no modules, so the fixture and the email constant cross the file boundary as globals. The storage key was named (`study-sector.appended`). The globals were not. Independently built `seed.js` and `app.js` will not connect. A `const` name in a classic script is visible to the next classic script; `type=module` or `async` breaks that. AD-1 lists `seed.js` then `app.js` but does not ban `async` or `type=module`.

**Fix:** pick the names and bind the load. Classic scripts, `seed.js` then `app.js`, neither `async` nor `type=module`. One global for the fixture array, one for the signed-in email. Pages do not read those globals; `app.js` does.

This is medium rather than high because the structural seed already forces both files to exist and the shared lexical scope is implied by "classic scripts." It is still a real seam, and it is the seam the storage-key naming shows the spine knows how to close.

### F6 — Medium — The run envelope never pins document root or URL shape

**Disposition:** autofix.

This dimension is incomplete, not silent. Already decided: `site/` is the release; no environment variables; no secrets; no remote provider; one environment; one HTTP origin; `file://` is not a run. Already deferred, correctly: which static host.

Missing from decided, deferred, and open questions: the server's document root is the `site/` directory, and page, stylesheet, and script URLs are relative sibling paths (`session.html`, `styles.css`, `seed.js`, `app.js`). Root-absolute paths (`/session.html`) diverge as soon as the deferred host uses a subpath. AD-1 names the files and does not pin path shape. F1's handoff URL has to be relative for the same reason.

No localhost port, no process manager, no CI. At these stakes that is the whole operational envelope: static files, one origin, no runtime. Do not add observability or a pipeline.

### F7 — Low — AD-1 does not fully stop a second painter

**Disposition:** autofix.

Prevents: "hand-written session cards." Rule: "No page embeds a Session record in its markup." A page can still ship an inline script that paints its own cards from a copy of the data, or a second script file. The paradigm says `app.js` paints. That sentence is not a Rule.

**Fix:** one clause on AD-1. The only scripts on a page are the two shared classic scripts. `app.js` is the only code that paints Sessions or reads the fixture.

### F8 — Low — AD-2's Binds list is narrower than its Rule

**Disposition:** autofix.

Binds says `publish, search`. The rule makes every page read the fixture plus the key, and forbids writes from Session and Schedule. A Schedule-only builder can skip the AD. Set Binds to all four pages.

### F9 — Low — Two screen states are silent

**Disposition:** defer. Do not design them in this spine.

- Schedule before a file is chosen. AD-5 constrains the post-choice render only. One builder can show the sample on load; another can show only the file control.
- `session.html` with a missing or unknown `id`, and a publish that submits empty fields.

Name both under Deferred with a revisit of "when a page story specifies the empty state." They are one screen's behavior, not a cross-page contract, which is why they stay low. Leaving them unmentioned is still a silent sliver.

## AD enforceability

| AD | Rule enforceable as written? | Prevents the divergence it names? |
| --- | --- | --- |
| AD-1 | Yes for document count, shared files, no framework, no bundler, no Session markup | Partial. Inline second painter remains (F7). |
| AD-2 | Yes for the key, the single append write, one origin, and the `file://` ban | Yes, until Deferred reopens lifetime (F2). Does not itself specify the id channel it forces into the URL (F1). |
| AD-3 | Yes | Yes |
| AD-4 | Yes for "substring of `topicOutline` in `app.js`" | Partial. Empty-query result set is unnamed (F4). Email mutation is already closed by AD-3. |
| AD-5 | Yes. One flag, exclusion, post-choice render | Yes. Pre-choice Schedule state is a separate, smaller gap (F9), not a failure of this prevent. |
| AD-6 | Yes | Yes |
| AD-7 | Yes | Yes |

No duplicate ids. Each AD has Binds, Prevents, and Rule. No placeholders. Those mechanical checks are clean; the misses above are semantic.

## Dimension sweep

| Dimension | State |
| --- | --- |
| Paradigm and dependency direction | Decided |
| Shared data ownership (fixture vs append) | Decided, payload schema open (F3) |
| State mutation | Decided, then reopened by Deferred (F2) |
| Cross-document navigation | Silent (F1). This is the feature-altitude miss. |
| Identity | Decided (AD-3), append email open inside F3 |
| Search matching | Decided, Recommendation set open (F4) |
| Schedule selection | Decided (AD-5) |
| Naming and record fields | Decided for the fixture, not for the append |
| Script boundary | Stack implies classic globals; names silent (F5) |
| Stack | Decided. Honest non-pin. |
| Tree | Decided (`site/` seed) |
| Deployment | Decided artifact plus deferred host. Not silent. |
| Environments | Decided. One environment, no vars, no secrets. |
| Infra / provider | Decided. No remote provider. |
| How the folder is run | Origin and `file://` decided. Document root and relative URLs silent (F6). |
| Operations | Collapses to static hosting at these stakes. Not a silent platform dimension. |
| Error and empty states | Silent at low stakes (F9). Defer, do not design. |

## Stack

Pass. The stack table names "Browser HTML, CSS, and classic scripts" at "no package pin." That is an honest claim that this mockup has no library, not a missing version on a library it pretended to adopt. `sessionStorage`, CSS custom properties, and classic scripts are platform behavior. They do not take a package version, and inventing one would be the dishonest pin. AD-1's "no framework and no bundler" matches the table. Do not treat the absent framework as a finding, and do not add a starter to satisfy the tech check.

## Considered and ignored

- File-input contents on Schedule. AD-5 already stops the file from choosing the Session. Showing or discarding the bytes is one page's rendering. Not a cross-unit contract.
- Whether the Search query lives in `index.html`'s own URL. One page owns it. AD-4 keeps matching in `app.js`.
- Tests, accessibility, i18n, CI, logging, auth beyond AD-3. Wrong altitude for this mockup. Adding them would inflate the spine.
- Token values inside the single stylesheet. One file cannot diverge from itself.
- Page detection beyond the four filenames. Already in the structural seed.
