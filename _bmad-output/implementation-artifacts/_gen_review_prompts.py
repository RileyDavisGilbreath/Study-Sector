from pathlib import Path

root = Path(r"C:\Users\riley\MIS430\Study Sector")
art = root / "_bmad-output" / "implementation-artifacts"
diff = (art / "review-diff-1-1.diff").read_text(encoding="utf-8")
spec = (art / "spec-1-1-see-recently-made-sessions.md").read_text(encoding="utf-8")
prompt_root = (
    root
    / "_bmad/render/bmad-build/study-sector-5a5dfccec824/7397af37f5d76afa257f/review-prompts"
)
edge_inst = (prompt_root / "edge-case-hunter.md").read_text(encoding="utf-8")
ver_inst = (prompt_root / "verification-gap.md").read_text(encoding="utf-8")
refs = prompt_root / "references"
deletion = (
    (refs / "deletion-check.md").read_text(encoding="utf-8")
    if (refs / "deletion-check.md").exists()
    else ""
)
claims = (
    (refs / "claims-check.md").read_text(encoding="utf-8")
    if (refs / "claims-check.md").exists()
    else ""
)

blind = f"""Conduct a review of CONTENT.
Look for what's missing, not only what's wrong.
Compute your finding floor N from the diff file's size: N = min(floor(sqrt(kB) + 1), 10), where kB is the file's size in kilobytes. State the arithmetic in one line, then find at least N issues to fix or improve.
Output a Markdown list of findings only — no severity, priority, or ranking.
If the content is empty, stop and say so.
If you have zero findings, re-check and keep thinking; do not stop with an empty list.

CONTENT: the unified diff below.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.

===== BEGIN DIFF =====
{diff}
===== END DIFF =====
"""

edge = f"""Follow these review instructions exactly:

===== BEGIN EDGE-CASE-HUNTER INSTRUCTIONS =====
{edge_inst}

===== BEGIN deletion-check.md =====
{deletion}
===== END deletion-check.md =====

===== BEGIN claims-check.md =====
{claims}
===== END claims-check.md =====
===== END EDGE-CASE-HUNTER INSTRUCTIONS =====

claims_file contents (leave unread until Step 5 of the instructions):

===== BEGIN CLAIMS / SPEC =====
{spec}
===== END CLAIMS / SPEC =====

Review content: the unified diff below.

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.

===== BEGIN DIFF =====
{diff}
===== END DIFF =====
"""

ver = f"""Follow these review instructions exactly:

===== BEGIN VERIFICATION-GAP INSTRUCTIONS =====
{ver_inst}
===== END VERIFICATION-GAP INSTRUCTIONS =====

Review content: the unified diff below. Also search/read tests under the project if needed; the test file content from the diff is included. Project root for reference: Study Sector. Key test path from diff: tests/story-1-1.test.cjs

Do not invoke any skill, and do not spawn subagents of your own — you are the reviewer. Return your findings as text in your final message; do not route them through any findings-reporting tool the host may offer.

===== BEGIN DIFF =====
{diff}
===== END DIFF =====
"""

(art / "review-prompt-blind-hunter-1-1.md").write_text(blind, encoding="utf-8")
(art / "review-prompt-edge-case-hunter-1-1.md").write_text(edge, encoding="utf-8")
(art / "review-prompt-verification-gap-1-1.md").write_text(ver, encoding="utf-8")
print("wrote 3 prompts", len(blind), len(edge), len(ver))
