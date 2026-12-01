"use strict";

/**
 * Study Sector — simplified Chen ERD (easy to read).
 * Keys + a few Session fields only. Roomy grid. Straight links.
 */
const fs = require("fs");
const path = require("path");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function ovalSize(label) {
  const w = Math.max(74, label.length * 8.2 + 22);
  return { rx: w / 2, ry: 16 };
}

function entityBox(label) {
  return { w: Math.max(136, label.length * 10 + 32), h: 44 };
}

function drawEntity(name, cx, cy, attrs, startDeg) {
  const box = entityBox(name);
  const n = Math.max(attrs.length, 1);
  const start = startDeg == null ? -90 : startDeg;
  const sized = attrs.map((a) => ({ ...a, ...ovalSize(a.label) }));
  const maxRx = Math.max.apply(
    null,
    sized.map((s) => s.rx)
  );
  let radius =
    n === 1
      ? maxRx + 52
      : Math.max((2 * maxRx + 30) / (2 * Math.sin(Math.PI / n)), maxRx + 58);

  function place(r) {
    return sized.map((a, i) => {
      const ang = ((start + (360 / n) * i) * Math.PI) / 180;
      return {
        ...a,
        x: cx + Math.cos(ang) * r,
        y: cy + Math.sin(ang) * r,
      };
    });
  }

  for (let t = 0; t < 50; t++) {
    const placed = place(radius);
    let ok = true;
    for (let i = 0; i < placed.length && ok; i++) {
      const o = placed[i];
      const hitsBox = !(
        o.x + o.rx < cx - box.w / 2 - 14 ||
        o.x - o.rx > cx + box.w / 2 + 14 ||
        o.y + o.ry < cy - box.h / 2 - 14 ||
        o.y - o.ry > cy + box.h / 2 + 14
      );
      if (hitsBox) ok = false;
      for (let j = i + 1; j < placed.length && ok; j++) {
        const b = placed[j];
        const dx = o.x - b.x;
        const dy = o.y - b.y;
        if (Math.sqrt(dx * dx + dy * dy) < o.rx + b.rx + 16) ok = false;
      }
    }
    if (ok) {
      radius += 10;
      break;
    }
    radius += 10;
  }

  const placed = place(radius);
  let svg = "";
  for (const a of placed) {
    svg += `<line x1="${cx}" y1="${cy}" x2="${a.x}" y2="${a.y}" stroke="#999" stroke-width="1.1"/>\n`;
  }
  for (const a of placed) {
    svg += `<ellipse cx="${a.x}" cy="${a.y}" rx="${a.rx}" ry="${a.ry}" fill="${a.key ? "#f6e6ea" : "#fffef6"}" stroke="#111" stroke-width="${a.key ? 1.85 : 1.35}"/>\n`;
    svg += `<text x="${a.x}" y="${a.y}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="${a.key ? 700 : 400}" ${a.key ? 'text-decoration="underline"' : ""} fill="#111">${esc(a.label)}</text>\n`;
  }
  svg += `<rect x="${cx - box.w / 2}" y="${cy - box.h / 2}" width="${box.w}" height="${box.h}" rx="3" fill="#fff" stroke="#111" stroke-width="2.5"/>\n`;
  svg += `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="700" fill="#111">${esc(name)}</text>\n`;

  return {
    svg,
    x: cx,
    y: cy,
    attach: Math.max(box.w, box.h) / 2 + 10,
    extent: radius + maxRx + 24,
  };
}

function drawDiamond(cx, cy, label) {
  const s = Math.max(46, label.length * 5.5 + 26);
  return (
    `<polygon points="${cx},${cy - s} ${cx + s},${cy} ${cx},${cy + s} ${cx - s},${cy}" fill="#e8eef8" stroke="#111" stroke-width="1.85"/>\n` +
    `<text x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#111">${esc(label)}</text>\n`
  );
}

function link(x1, y1, x2, y2) {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#222" stroke-width="1.75"/>\n`;
}

function rim(ent, tx, ty) {
  const dx = tx - ent.x;
  const dy = ty - ent.y;
  const len = Math.sqrt(dx * dx + dy * dy) || 1;
  return {
    x: ent.x + (dx / len) * ent.attach,
    y: ent.y + (dy / len) * ent.attach,
  };
}

function leg(ent, tx, ty) {
  const p = rim(ent, tx, ty);
  return link(p.x, p.y, tx, ty);
}

/*
        COURSE ----for---- SESSION ----hosts---- LOCATION
                         |
                       makes
                         |
  ENROLLMENT --enrolls-- STUDENT ----shares---- SCHEDULE_SHARE
                    /    |    \                      |
                RSVPs  reports \                    has
                  |      |      \                    |
                RSVP   REPORT    (shares)      FREE_BUSY_BLOCK
*/

const E = {};
let entitySvg = "";
function add(key, name, x, y, attrs, startDeg) {
  E[key] = drawEntity(name, x, y, attrs, startDeg);
  entitySvg += E[key].svg;
}

add("course", "COURSE", 240, 200, [{ label: "code", key: true }], -90);
add("session", "SESSION", 860, 200, [
  { label: "id", key: true },
  { label: "name" },
  { label: "kind" },
], -90);
add("location", "LOCATION", 1480, 200, [{ label: "name", key: true }], -90);

add(
  "enrollment",
  "ENROLLMENT",
  240,
  620,
  [
    { label: "student_email", key: true },
    { label: "course_code", key: true },
  ],
  180
);
add("student", "STUDENT", 860, 620, [{ label: "email", key: true }], 180);

add(
  "rsvp",
  "RSVP",
  400,
  1000,
  [
    { label: "student_email", key: true },
    { label: "session_id", key: true },
  ],
  0
);
add(
  "report",
  "REPORT",
  860,
  1000,
  [
    { label: "student_email", key: true },
    { label: "session_id", key: true },
  ],
  0
);
add(
  "schedule",
  "SCHEDULE_SHARE",
  1320,
  1000,
  [
    { label: "id", key: true },
    { label: "mode" },
  ],
  180
);

add(
  "freebusy",
  "FREE_BUSY_BLOCK",
  1320,
  1360,
  [
    { label: "id", key: true },
    { label: "label" },
  ],
  0
);

const D = {
  for: { x: 550, y: 200, label: "for" },
  hosts: { x: 1170, y: 200, label: "hosts" },
  makes: { x: 860, y: 400, label: "makes" },
  enrolls: { x: 550, y: 620, label: "enrolls" },
  rsvps: { x: 630, y: 810, label: "RSVPs" },
  reports: { x: 860, y: 810, label: "reports" },
  shares: { x: 1090, y: 810, label: "shares" },
  has: { x: 1320, y: 1180, label: "has" },
};

let lineSvg = "";

// Top
lineSvg += leg(E.course, D.for.x, D.for.y) + leg(E.session, D.for.x, D.for.y);
lineSvg += leg(E.session, D.hosts.x, D.hosts.y) + leg(E.location, D.hosts.x, D.hosts.y);

// makes (vertical under SESSION ↔ STUDENT)
lineSvg += leg(E.session, D.makes.x, D.makes.y) + leg(E.student, D.makes.x, D.makes.y);

// enrolls: STUDENT ↔ ENROLLMENT (course is the course_code key on ENROLLMENT)
lineSvg += leg(E.enrollment, D.enrolls.x, D.enrolls.y);
lineSvg += leg(E.student, D.enrolls.x, D.enrolls.y);

// RSVP / REPORT hang off STUDENT (session is the session_id key — no crossing line)
lineSvg += leg(E.student, D.rsvps.x, D.rsvps.y) + leg(E.rsvp, D.rsvps.x, D.rsvps.y);
lineSvg +=
  leg(E.student, D.reports.x, D.reports.y) + leg(E.report, D.reports.x, D.reports.y);

lineSvg += leg(E.student, D.shares.x, D.shares.y) + leg(E.schedule, D.shares.x, D.shares.y);

lineSvg += leg(E.schedule, D.has.x, D.has.y) + leg(E.freebusy, D.has.x, D.has.y);

let diamondSvg = "";
for (const d of Object.values(D)) diamondSvg += drawDiamond(d.x, d.y, d.label);

const all = Object.values(E);
const svgW = Math.ceil(Math.max.apply(null, all.map((e) => e.x + e.extent)) + 50);
const svgH = Math.ceil(Math.max.apply(null, all.map((e) => e.y + e.extent)) + 50);

const svg =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">\n` +
  `<rect width="${svgW}" height="${svgH}" fill="#fff"/>\n` +
  `<text x="36" y="44" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#111">Study Sector — Chen ER Diagram</text>\n` +
  `<text x="36" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#555">Simplified view — pink underlined ovals are keys; Session shows a few extra fields</text>\n` +
  lineSvg +
  diamondSvg +
  entitySvg +
  `</svg>\n`;

fs.writeFileSync(path.join(__dirname, "erd-chen-full.svg"), svg, "utf8");
console.log("wrote erd-chen-full.svg", svgW + "x" + svgH);

try {
  const os = require("os");
  const { Resvg } = require(
    path.join(os.tmpdir(), "chen-resvg/node_modules/@resvg/resvg-js")
  );
  const r = new Resvg(svg, { fitTo: { mode: "width", value: 3400 } });
  fs.writeFileSync(path.join(__dirname, "erd-chen-full.png"), r.render().asPng());
  console.log("wrote erd-chen-full.png");
} catch (err) {
  console.log("png skipped:", err.message);
}
