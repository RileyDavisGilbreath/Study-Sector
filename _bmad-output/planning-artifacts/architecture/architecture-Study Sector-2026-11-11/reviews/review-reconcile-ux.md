# Reconcile — UX

Inputs: `EXPERIENCE.md`, `DESIGN.md`. Compared to `ARCHITECTURE-SPINE.md`. Spine not edited.

**Verdict: gaps.**

The spine binds the paradigm the UX already assumed: four documents, one fixture, one append, kind as text, `when` / `where` as display strings, one `scheduleSample` record kept out of the Recommendation. It drops the read-context those documents have to carry. AD-1 makes every click a new document, which wipes in-memory state. AD-2 saves the append from that wipe and names no channel for the other two facts a multi-page hop destroys: which Session `session.html` paints, and which query Search restores. Two implementers can satisfy every Rule and still fail UJ-1, UJ-2, or UJ-3.

## Landed — do not reopen

- Four documents, `index.html` as Search, no embedded Session records, no framework, no bundler. AD-1. That already keeps Session a document, so DESIGN's "not a modal" does not need a second rule.
- The only Session write is the Publish append in `study-sector.appended`, read by every page, one HTTP origin, `file://` unsupported. Opening a Session does not mark it attended, because those pages never write. AD-2.
- A signed-in Crimson email constant, painted on every page, sent nowhere. AD-3. The attended branch stays off screen because an empty query is Recently made order. AD-4.
- Case-insensitive Topic outline match against the fixture plus appends. The query cannot change the email. AD-4.
- One `scheduleSample` record, excluded from the Recommendation, and the question or the file cannot select a different record. AD-5.
- `kind` rendered as Official or Student-run on every card and on the Session page. AD-6.
- `when` and `where` are not parsed. A new append is placed first. `makerEmail` is empty for Official. AD-7 and the conventions.
- CSS custom properties in `styles.css` carry the DESIGN.md tokens. No other stylesheet. Deferred token copy. Color, type, radius, shadow, focus ring, contrast, and chip colors stay there. Do not restate them in the spine.
- Tone and brand posture stay in the UX spines. Do not restate the voice-table bans ("vibe", "Picked for you", "Verified") or "calm campus utility."
- The 720px card grid, one column on Session / Publish / Schedule, page padding, and ink-versus-crimson for the current link. Layout and color. They do not fork the four documents. The exception is in finding 2: a bar that hides a sibling does fork reachability.

Filtered search may still return the schedule sample. AD-4 matches the whole fixture. AD-5 only removes that record from the Recommendation. The UX table says the same thing: PY 211 is off the opening Recommendation, not off Search. Leave that alone.

## Findings

### 1. Session identity is unnamed — critical — autofix

`session.html` has no rule for which record it paints. AD-1 forbids the page from embedding one. AD-2's in-memory list dies on the next document, and its Prevents line blocks a second store. The conventions make `app.js` the only reader and writer of `study-sector.appended`, so the selected id is not that key. Nothing names the remaining channel.

Implementer A links the card to `session.html?id=` and looks that id up in the fixture plus appends. Implementer B honors "no second store," keeps the click in memory, and on `session.html` paints the first row, the schedule sample, or nothing. Both obey every Rule. UJ-1's CH 101 climax and UJ-3's PY 211 card then diverge. The Schedule result is a Session card too (`EXPERIENCE.md` Information Architecture and Component Patterns), so the same lookup has to work from that page.

Bind: the card's URL carries the record `id`. `session.html` paints that id from the fixture plus appends. A missing id paints no Session. The append gets a new id that does not collide with the seed, so the new card can open.

Paint, on the Session page: `course`, `kind`, `when`, `where`, `topicOutline`, and `makerEmail` when `kind` is Student-run. AD-7 calls `when` and `where` display strings and never requires them on the page. AD-6 already requires the kind word. The schema has `course` and `makerEmail` and never requires either to be painted. UJ-1 names "the CH 101 card" and then reads Tue 5:00–8:00 PM, Lloyd 335, and the Topic outline. The Session surface shows the maker only for Student-run.

Paint, on the card, without opening: `course`, `kind`, `when`, `where`, and enough of `topicOutline` to scan. UJ-2 also shows the maker on the new Search card. One rule covers that: every Student-run card paints `makerEmail`. Do not make the spine pick the visual title. DESIGN already says the title is the Topic outline's first line.

### 2. Query lifetime and return target are unnamed — critical — discuss the return, autofix the query

Same hole as finding 1, for the query. AD-4 says what an empty query and a substring match do. It does not say where the query lives. A multi-page hop destroys an input.

The UX sets two lifetimes that one sessionStorage key gets wrong unless Publish adds a clear the spine never states:

- Back from a Search card returns to Search with the query still applied (`EXPERIENCE.md` Interaction Primitives).
- A successful Publish lands on Search with an empty query, so the Recommendation is showing and the new Session is in it (`EXPERIENCE.md` State Patterns, "Just published", and "land on Search").

Implementer A stores the query in the input only. Back to `index.html` clears it. Implementer B stores it under a second sessionStorage key. Back keeps it, and Publish then restores a stale query that can hide the new Session. Implementer C puts `q` on `index.html`. Back restores `index.html?q=`. Publish navigates to `index.html` with no `q`. Only C satisfies both lifetimes without a second store.

The return target is also unresolved inside the UX, so the spine should not paper over it:

- Information Architecture: "Back returns to the list the Student left." Session is opened from Search or from the Schedule result.
- Interaction Primitives: "Back returns to Search without clearing the query."

History back plus a URL query satisfies the first always, and the second whenever the previous document is Search. A hardcoded link to `index.html` satisfies the second sentence's destination, drops the query, and throws away the Schedule result. Discuss that reading before freezing it. The query channel itself is not optional.

Bind with the reading above: `q` lives on `index.html` only. Publish assigns a bare `index.html`. The shared bar on every document, including `session.html`, links Search, Publish, and Schedule. Those three stay visible under 720px. A disclosure control that hides Schedule forks the information architecture. Do not restate ink versus crimson. Session is not a fourth bar link.

### 3. The demo fixture is unpinned — high — autofix

The conventions name fields. They do not name the rows UJ-1 and UJ-3 walk. AD-3 says the email is a constant and does not set the value. AD-5 says one record is `scheduleSample: true` and does not say which course that is.

Any of these fixtures pass AD-1 through AD-7:

- The UX table: `jlee@crimson.ua.edu`; CH 101 Official, Tue 5:00–8:00 PM, Lloyd 335, "Stoichiometry and limiting reactant for exam 2."; MATH 125 Student-run, Wed 7:00–8:30 PM, Gorgas 205, "Related rates. Bring the homework set.", maker `alex@crimson.ua.edu`; PY 211 Official, Thu 6:00–8:00 PM, Lloyd 306, "Newton's laws problem set.", `scheduleSample: true`, off the Recommendation.
- Two other courses, a different Crimson email, and a third record flagged `scheduleSample`.

The graded path is "no extra explanation." UJ-1 says open the CH 101 card and read those strings. UJ-3 says PY 211 appears and CH 101 and MATH 125 do not swap in. A frontmatter source link is not that pin. Jordan's given name is not on-screen copy. The constant is the email.

Bind that table as the seed, in that row order, so Recently made order is CH 101 then MATH 125. The row order is the only order the UX gives. `scheduleSample` is the PY 211 row only. The signed-in constant is `jlee@crimson.ua.edu`.

### 4. The sample can still look like it worked — high — autofix

AD-5 selects the record and stops the question or the file from selecting a different one. It does not say the result area is empty before a file is chosen, and it does not require the sentence that tells the reviewer the photo was not read.

`EXPERIENCE.md` State Patterns: before a file is chosen, the result area is empty. After a file is chosen, one Session that is not on the opening Recommendation, plus the sample sentence. Voice and Tone: "This match is a sample. It does not read the photo." is required. "The feature must not look like it worked." The Don't column (spinner, confidence score, "Analyzing…") is the reason that sentence exists. It is not brand tone.

Implementer A shows the flagged record only after a file is chosen, with that sentence. Implementer B renders the flagged record on load, or after the question is typed, with a spinner. Both render "that record and no other." UJ-3 step 1 and the climax sentence diverge.

Bind: the Schedule result stays empty until a file is chosen. The question does not reveal it. Replacing the file still paints the same record. The page paints the exact sentence "This match is a sample. It does not read the photo." The file input's name is "Schedule photo". No progress state.

Search state copy is the same class of hole. AD-4 never says what a non-matching query paints. Bind: empty query heading is "Recently made". A non-empty query's heading is the query text. Zero matches paint "No sessions match that." and do not leave the Recommendation up behind it. UJ-1's failure beat is the word "poetry" and that sentence.

### 5. Publish can append an empty Session, or someone else's email — high — autofix

AD-2 says the append is one Student-run Session. It does not say the form can refuse, and it does not say `makerEmail` is the signed-in constant.

`EXPERIENCE.md` Publish form: start time, location, Topic outline. The maker is the signed-in email and is not a field. Submit is blocked while any of the three is empty. The empty field is named under itself. The failure beat stays on the form and adds nothing to Search.

Implementer A blocks the empty Topic outline and stores `makerEmail: "jlee@crimson.ua.edu"`. Implementer B appends a blank outline, or a maker the form let the student type. Both performed the one allowed write. UJ-2's climax (Student-run, maker `jlee@crimson.ua.edu`, first on the Recommendation) and its failure beat diverge.

Bind: the form has those three fields, labeled Start time, Location, and Topic outline. Submit with any of them empty does not write. Each empty field is named under itself. `kind` is Student-run. `makerEmail` is the seed constant. `scheduleSample` is not set. Navigation after a real submit is finding 2.

## Tail

- **Medium — autofix.** The list updates from the text already in the field. There is no Search button (`EXPERIENCE.md` Interaction Primitives). AD-4 allows a submit control that runs the same match. Fold it into the query rule when finding 2 is applied.
- **Low — autofix.** `study-sector.appended` is described as one append and as something "placed first." One stored object and a prepended array both fit. The graded path publishes once. Call it an array so a second submit does not replace the first.
- **Low — ignore on the spine.** Visible labels "Search sessions", "Publish session", and "What do you need" are vocabulary in DESIGN.md. Field-naming that the error and the file input depend on is already in findings 4 and 5.
- **Low — ignore on the spine.** No ratings, interview counts, or attendance chrome. The schema does not have those fields, and AD-2 already blocks recording attendance on open.
- **Low — ignore on the spine.** No keyboard-shortcut layer. Tab order follows the bar, then the page. Visible labels rather than placeholder-only. Contrast and focus color stay in DESIGN.md.

## Source conflict to settle before autofix

Only finding 2's return target. "The list the Student left" and "Back returns to Search" disagree when the card was the Schedule result. The query channel, the empty query after Publish, the session id, the seed rows, the sample sentence, and the publish gate are stated once in the UX and absent from the Rules.
