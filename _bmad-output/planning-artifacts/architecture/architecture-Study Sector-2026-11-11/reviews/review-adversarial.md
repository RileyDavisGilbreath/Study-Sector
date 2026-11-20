# Adversarial — architecture spine

Target: `ARCHITECTURE-SPINE.md`. Spine not edited.

**Verdict: holes.** The spine does not hold.

Method: for each seam between the level-below units (`index.html`, `session.html`, `publish.html`, `schedule.html`, `seed.js`, `app.js`), two implementations that satisfy AD-1 through AD-7 and the conventions, then the line where wiring them together breaks. Product copy, the demo rows, and the empty-field gate are not in this list. Those are product rules. The pages can share one pipe without them.

## Held

These seams cannot be split without breaking an AD or a convention.

- Four documents, filenames, no embedded Session, no framework, no bundler. AD-1. The structural seed.
- One storage key, `study-sector.appended`, one HTTP origin, `file://` refused. Opening a Session and Schedule do not write. AD-2. A second key for the open Session is already illegal, so the address has to leave the document. The grammar of that address is hole 3; the ban on a second store holds.
- `kind` is `Official` or `Student-run` and is painted as those words. AD-6.
- `when` and `where` are display strings. No parser. AD-7.
- `scheduleSample: true` on exactly one seed record. Search drops that record from the Recommendation only. Schedule's compliant read is the seed row with the flag, so a flagged append does not become the sample unless the reader ignores "that record." AD-5.
- `makerEmail` empty on Official. Newest append rendered first. Conventions.
- The folder is the release, so it is the origin root. Document-relative `seed.js` / `app.js` / `styles.css` and root-absolute paths both resolve there. Not a split.
- Query survival across Back, the sample sentence, "No sessions match that.", and blocking an empty Publish are product lifetimes. A and B can each keep them inside one page and still share records. Left to the UX reconcile.

## Holes

### 1. seed.js and app.js do not share a binding — critical

AD-3 puts the email constant in `seed.js`. AD-1 loads classic scripts. The stack forbids modules, so there is no `export`. No AD names the binding those scripts share. Classic scripts share one global lexical environment. A top-level `const` is visible to a later script as a bare name and is not a `window` property. A second `const` with the same name is a redeclaration SyntaxError.

**Seed** (`seed.js`):

```javascript
const sessions = [];
const signedInEmail = "jlee@crimson.ua.edu";
```

**App** (`app.js`):

```javascript
const { sessions, signedInEmail } = window.studySector;
```

Divergence: `const sessions` versus `window.studySector`. Seed never assigns `window.studySector`. App throws. Both files obey every AD. Same crash if App declares `const sessions` again after Seed.

Close: one assignment, `window.studySector = { sessions, signedInEmail }`, and `app.js` only reads it.

### 2. Script order is free — critical

AD-1 says each document loads `seed.js` and `app.js`. It does not say order, and it does not forbid `async` or `defer`.

**Document** (`index.html`):

```html
<script src="app.js"></script>
<script src="seed.js"></script>
```

**EagerRead** (`app.js`), first line:

```javascript
const sessions = window.studySector.sessions;
```

Divergence: `app.js` is the first script and reads the binding at top level. Seed has not run. `window.studySector` is undefined. The same pair races if both tags are `async`.

Close on the same rule as hole 1: `seed.js`, then `app.js`, classic, neither `async` nor `defer`.

### 3. Two addresses for one Session — critical

AD-1 forbids embedding the record in `session.html`. AD-2 forbids a write on open, and the convention makes `app.js` the only reader of `study-sector.appended`, so the clicked id cannot ride in that key. The URL is the only channel left. Nothing says the URL carries `id`, or what the query or hash is called. `id` is only "a stable string."

**SearchHref** (card paint, used by Search and by the Schedule result card):

```javascript
anchor.href = "session.html?id=" + encodeURIComponent(session.id);
```

**SessionHash** (`session.html` paint):

```javascript
const id = location.hash.slice(1);
const hit = merged.find((row) => row.id === id);
```

Divergence: `?id=` versus `location.hash`. The card navigates. Hash is empty. `hit` is undefined. The Session document paints no record. Both obey AD-1 and AD-2.

A second legal pair is `?id=` versus `URLSearchParams.get("session")`. Same failure.

Close: the card URL is `session.html?id=<id>`. `session.html` paints the row with that `id` from the fixture plus appends. A missing id paints no Session. Schedule's card uses the same URL.

### 4. The append payload is an object or an array — high

AD-2: "`app.js` stores that append" (one session). The convention: "A new append is placed first," and AD-4 matches "the fixture plus appends." Both readings obey the AD.

**PublishObject** (submit on `publish.html`):

```javascript
sessionStorage.setItem("study-sector.appended", JSON.stringify(record));
```

**SearchArray** (read on `index.html`):

```javascript
const appended = JSON.parse(sessionStorage.getItem("study-sector.appended") || "[]");
const merged = appended.concat(sessions);
```

Divergence: `JSON.stringify(record)` versus `appended.concat`. After one Publish, `appended` is an object. `concat` throws. Search never shows the session Publish stored. A reader that wraps a non-array would hide this. The spine does not require that wrap, and it does not say a second Publish keeps the first.

Close: the key holds a JSON array of records, newest at index 0. Publish replaces the key with `[record, ...previous]`. Search and Session read that array and then the fixture.

### 5. Append ids may reuse seed ids — high

The convention says `id` is a stable string. It does not say an append id is disjoint from the seed.

**SeedId** (`seed.js`):

```javascript
{ id: "1", kind: "Official", course: "CH 101", when: "Tue 5:00–8:00 PM", where: "Lloyd 335", topicOutline: "Stoichiometry and limiting reactant for exam 2.", makerEmail: "", scheduleSample: false }
```

**AppendId** (`app.js` on submit):

```javascript
const record = { id: "1", kind: "Student-run", course: "", when, where, topicOutline, makerEmail, scheduleSample: false };
```

**Lookup** (with hole 4's array, appends first, and hole 3's `?id=`):

```javascript
const hit = merged.find((row) => row.id === id);
```

Divergence: both ids are the stable string `"1"`. The append is placed first, so `find` returns the published row. The Official card and the new card open the same Session. Both implementations obey the id rule.

Close: append ids are unique against the seed and against earlier appends.

### 6. Two owners of the signed-in email — high

AD-3: the painted email is a constant in `seed.js`. The convention: `makerEmail` is a Crimson email or empty for Official. Nothing says the append copies the constant.

**PaintedEmail** (every page, from the seed constant):

```javascript
header.textContent = signedInEmail; // jlee@crimson.ua.edu
```

**AppendMaker** (the one write):

```javascript
record.makerEmail = "alex@crimson.ua.edu";
```

Divergence: `signedInEmail` versus the literal on `record.makerEmail`. Header shows `jlee@crimson.ua.edu`. The new Session shows `alex@crimson.ua.edu`. AD-3 is satisfied because the page painted the constant. The convention is satisfied because the maker is a Crimson email. `alex@crimson.ua.edu` on a seed row is a different student. On the append it is a second owner of the signed-in one.

Close: the append's `makerEmail` is the seed constant. `app.js` does not introduce another email literal. `kind` is `Student-run`. `scheduleSample` is omitted.

### 7. topicOutline has no type — high

AD-7 types `when` and `where` because two representations would diverge. AD-4 says the query is a case-insensitive substring of Topic outline, matched in `app.js`. It never says `topicOutline` is a string. Substring is what the matcher does, not what the seed must store.

**SeedLines** (`seed.js`):

```javascript
topicOutline: ["Stoichiometry and limiting reactant for exam 2."]
```

**MatchString** (`app.js`):

```javascript
session.topicOutline.toLowerCase().includes(query.toLowerCase())
```

Divergence: an array versus `toLowerCase`. The matcher obeys AD-4. The seed obeys the field name. Search throws on the first keystroke. `course` is untyped too, and nothing matches on it, so it does not break the pipe.

Close: `topicOutline` is a string.

### 8. No mount contract between the documents and app.js — high

The paradigm says `app.js` paints the page. AD-1 says the documents exist and do not embed a Session. That allows a shell (app.js builds the form) and a filled document (app.js binds a form the page already has). Neither names a selector.

**PublishMarkup** (`publish.html`):

```html
<form id="publish">
  <input name="when">
  <input name="where">
  <input name="topicOutline">
</form>
```

**BindOtherId** (`app.js`):

```javascript
document.querySelector("#publish-form").addEventListener("submit", (event) => {
  event.preventDefault();
  // the only write
});
```

Divergence: `#publish` versus `#publish-form`. The listener never attaches. Submit reloads the document. `study-sector.appended` stays empty. Search, Session, and Schedule have the same split (`#sessions` versus `#session-list`, `#schedule-file` versus `#file`). No AD is broken: the page embeds no Session, and the write still lives in `app.js`.

Close: the documents are shells. `app.js` builds the markup into `document.body`. It does not query a page-authored id. Pair with hole 9's `data-page` if the shell still needs a hook.

### 9. Search is index.html and also / — high

The naming convention says Search is `index.html`. AD-2 requires one HTTP origin. A static server of that folder serves `index.html` for `/`, and the location bar does not contain the filename. Links are unpinned, so `/` and `index.html` are both legal names for that document.

**SearchLink** (the bar):

```html
<a href="/">Search</a>
```

**FilenameGate** (`app.js`):

```javascript
if (location.pathname.endsWith("index.html")) paintSearch();
```

Divergence: `href="/"` versus `endsWith("index.html")`. Opening the origin, and clicking Search, both load `index.html` with pathname `/`. The gate is false. The opening document stays blank. `publish.html`, `session.html`, and `schedule.html` do not have a directory-index alias, so only Search splits.

Close: each document sets `data-page` to `search`, `session`, `publish`, or `schedule`. `app.js` branches on that attribute. `/` and `/index.html` are the same page because both documents carry `data-page="search"`.
