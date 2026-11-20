# Web verification — Study Sector architecture spine

Date checked: 2026-11-11. Spine not edited.

Checked record:

- `_bmad-output/planning-artifacts/architecture/architecture-Study Sector-2026-11-11/ARCHITECTURE-SPINE.md`
- same folder, `.memlog.md` (the causal sentence is here, not in the spine body)

## Verdict

The committed stack is a real refusal to pin a package, and that refusal still matches the HTML standard. The storage key is legal and works. The causal claim that Chromium gives each `file://` document its own origin, so `sessionStorage` cannot survive `publish.html` → `index.html`, is wrong on current Chromium.

`file://` can stay unsupported as a portability constraint. It cannot stay unsupported because of that Chromium mechanism. On the browser checked here, the append survives that hop.

## What was committed

Spine stack row: "Browser HTML, CSS, and classic scripts" / "no package pin". No framework, no bundler, no host pin.

AD-2 rule text: the only write is one append under `sessionStorage` key `study-sector.appended`. "The folder is served on one HTTP origin. `file://` is not a supported run."

The mechanism is not in the spine. It is the memlog constraint from the same decision:

> Chromium gives each file its own origin, so sessionStorage would not survive the hop from publish.html back to index.html.

That sentence is the claim under test. Deferred, correctly: which host, whether an append survives closing the tab, a token build step, any UI framework. No framework version was asserted. None is demanded here.

## 1. The origin claim is wrong

Same-tab navigation from `file:///…/publish.html` to `file:///…/index.html` in one directory (the `site/` layout) was run on Microsoft Edge 156.0.4314.58, headless, fresh profile, 2026-11-11. `chrome.exe` is not installed; this Edge build is the Chromium on the machine. Firefox is not installed and was not run.

Observed on `publish.html` before the hop:

- `sessionStorage.setItem("study-sector.appended", "from-publish")` returned normally. No `SecurityError`.
- `localStorage.setItem` also returned normally.
- `location.origin` was `"file://"`.
- `window.origin` was `"null"`.

Observed on `index.html` after `location.href` navigation in the same tab:

- `sessionStorage.getItem("study-sector.appended")` was `"from-publish"`.
- `localStorage` for the other key was also `"from-publish"`.
- `location.origin` was again `"file://"`. `window.origin` was again `"null"`.

So Chromium does not give these two files two storage origins. The storage key that `location.origin` exposes is one shared tuple, `file://`, with no path. `window.origin === "null"` is a different serialization of the same document, not evidence that storage was partitioned per file. `localStorage` surviving means this is not a `sessionStorage`-only quirk.

Current Blink, `third_party/blink/renderer/platform/weborigin/security_origin.cc` on `main` (fetched 2026-11-11), matches that split:

- `ShouldTreatAsOpaqueOrigin` does not treat a standard `file` URL as opaque. `SecurityOrigin::Create` builds a tuple origin.
- `ToRawString()` for protocol `file` returns `"file://"`.
- `SerializesAsNull()` is true for a local origin when `block_local_access_from_local_origin_` is set, so `ToString()` becomes `"null"` without the origin being opaque. That is the `window.origin` result. It is not a per-path origin.
- `url/origin.h` on HEAD still says a `file` GURL is parsed as `('file', '', 0)`, and its TODO says Blink "always creates an opaque origin." That TODO disagrees with `security_origin.cc` on `main` and with the live `location.origin`. Do not use the TODO as the current Blink rule.

The storage-key function in the DOM storage service was not read line by line. The live read-back is the evidence that the shelf is shared. It lines up with two Chromium/spec comments on the still-open WHATWG issue [whatwg/html#3099](https://github.com/whatwg/html/issues/3099): Matt Menke, 2020-06-24, that Chrome `localStorage` for `file` URLs is global because much of the origin code uses one `file://` origin; Shannon Booth, 2026-04-29, that engines allow `localStorage` / `sessionStorage` on `file` and that Chromium and WebKit look like they use a tuple file origin for the storage key.

## 2. Where the wrong claim comes from

The standards do say "opaque," and MDN repeats it. That text is not Chromium's `file://` storage behavior.

- [URL Standard](https://url.spec.whatwg.org/#origin), last updated 19 October 2026: the origin of a `file` URL "is left as an exercise to the reader. When in doubt, return a new opaque origin." The next sentence says those URLs cannot be same origin with themselves. Implementations are not required to take the "when in doubt" branch, and Chromium does not, for this storage case.
- [HTML, `sessionStorage` getter](https://html.spec.whatwg.org/multipage/webstorage.html#the-sessionstorage-attribute), living standard fetched 2026-11-11 (scripting section of the same standard is dated 11 November 2026): throw `SecurityError` if the document origin is an opaque origin, or if a policy blocks persistence. The getter steps call "obtain a session storage bottle map" and throw if that returns failure.
- [Storage Standard](https://storage.spec.whatwg.org/#obtain-a-storage-key), last updated 19 October 2026: "obtain a storage key" returns failure if the origin is opaque. A failure there is the `SecurityError`.
- [MDN `Window.sessionStorage`](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage), fetched 2026-11-11: `SecurityError` when "the origin is not a valid scheme/host/port tuple," and it names `file:` and `data:` as examples.

MDN describes the opaque-origin rule. Edge 156 did not throw, and the value was still there after the hop. Treating MDN or the URL standard's fallback as a description of Chromium is the mistake in the memlog.

## 3. What was not confirmed

These can still make `file://` a bad supported run. They were not re-checked, so they are not a replacement reason.

- Firefox and Safari `file://` storage in 2026. Not run. The open WHATWG issue's browser matrix is from 2017, with later comments through 2026-04-29, and it still says the behavior is not interoperable. A 2019 comment there says Firefox 68 made file origins unique ([Bugzilla 1500453](https://bugzilla.mozilla.org/show_bug.cgi?id=1500453), as cited in that issue, not re-read as a current test). Do not generalize the Edge result to every browser.
- `fetch` and cross-document DOM access between two `file://` pages on current Chromium. The 2017 issue says Chrome blocks both while sharing `localStorage`. Not retested.
- A second directory. Not run. `location.origin` was `"file://"` with no path, so this browser is not putting the path in that origin. That is not a substitute for a cross-directory storage test.
- Headed Edge or Chrome stable. Only headless Edge 156 was run. Same Blink storage code; still a different process configuration than a normal window.
- The `url/origin.h` TODO quoted above. It is in the tree and it is stale relative to `security_origin.cc` plus this run.

## 4. The decisions that do check out

**One HTTP origin, same tab.** Storage Standard, 19 October 2026: a traversable navigable holds the shed for all session storage. Same-tab navigation stays in that traversable. Two pages are the same storage key only when their origins are same origin. Serving the folder on one HTTP origin is the condition under which `study-sector.appended` is actually shared. That half of AD-2 matches the spec. It was not given a second live HTTP run; the disputed half was the `file://` hop, and that one was run.

**The key.** HTML `Storage.setItem(key, value)` takes a string key. There is no production that rejects `.` or `-`. The live `setItem` / `getItem` used `study-sector.appended` and round-tripped.

**Closing the tab is correctly left open.** Storage Standard §7.1: "Session storage buckets must be cleared as traversable navigables are closed." The next sentence says that if the user agent revives traversables (reopening them, or continuing them after restart), clearing "necessarily involves a more complex set of heuristics." MDN says both that closing the tab clears `sessionStorage` and that a page session "survives over page reloads and restores." The spine's deferred line, "Whether an append survives closing the tab," is the spec's own hole. Do not close it from training data.

**New tab is a copy, not a live share.** HTML, same `sessionStorage` section: "After creating a new auxiliary browsing context and document, the session storage is copied over." MDN: if the page has an `opener`, the new context starts as a copy, and later writes do not propagate. The memlog's "survives navigation back to Search" is the same-tab case, and that case is the one the spec guarantees for one HTTP origin. A `target=_blank` link is a different object. The spine does not claim otherwise.

**Classic scripts, no package pin.** HTML Standard, 11 November 2026, `script` element: omitting `type`, using the empty string, or using a JavaScript MIME type means a classic script. `type="module"` is a different script type and is fetched with CORS. The stack row records a refusal, not a version. Nothing in it is an unpinned-but-asserted framework release. Do not add a package version the spine refused to pin.

CSS custom properties, seed field names, and AD-3 through AD-7 are product rules. They do not assert a library version. They were not treated as registry claims.

## 5. What to do with AD-2

Leave the spine's rule that the folder is served on one HTTP origin. That part is confirmed.

The memlog sentence is the part that fails. On current Chromium, `sessionStorage` does survive `publish.html` → `index.html` on `file://`. `window.origin` being `"null"` does not mean each file has its own storage origin.

If `file://` stays unsupported, the honest reason is non-interoperability: the URL standard still refuses to define a `file` origin, MDN documents a throw that Chromium does not perform, and Firefox was not shown to match Edge. That is a portability ban. It is not "Chromium drops the append on navigation."
