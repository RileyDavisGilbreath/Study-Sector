"use strict";

/**
 * Study Sector — crow's-foot block ERD.
 * Entity = rectangle. PK and attributes inside. Relationships = lines.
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

const boxes = {};

function add(key, name, x, y, rows, minH) {
  const labels = rows.map((r) => r.label + (r.fk ? "  (FK)" : ""));
  const w = Math.max(
    200,
    name.length * 12 + 48,
    ...labels.map((l) => l.length * 9 + 44)
  );
  const h = Math.max(minH || 0, 36 + rows.length * 24 + 10);
  boxes[key] = { key, name, x, y, w, h, rows };
}

add("course", "COURSE", 110, 210, [{ label: "code", pk: true }]);
add("session", "SESSION", 470, 180, [
  { label: "id", pk: true },
  { label: "name" },
  { label: "kind" },
  { label: "format" },
  { label: "when" },
  { label: "topic" },
  { label: "course code", fk: true },
  { label: "building", fk: true },
  { label: "room", fk: true },
  { label: "maker email", fk: true },
]);
add("location", "LOCATION", 1020, 210, [
  { label: "building", pk: true },
  { label: "room", pk: true },
]);
add("enrollment", "ENROLLMENT", 110, 400, [
  { label: "student email", pk: true, fk: true },
  { label: "course code", pk: true, fk: true },
]);
add("rsvp", "RSVP", 500, 640, [
  { label: "student email", pk: true, fk: true },
  { label: "session id", pk: true, fk: true },
  { label: "question" },
]);
add("report", "REPORT", 820, 640, [
  { label: "student email", pk: true, fk: true },
  { label: "session id", pk: true, fk: true },
]);
add("student", "STUDENT", 110, 640, [{ label: "email", pk: true }], 118);
add("schedule", "SCHEDULE", 110, 900, [
  { label: "student email", pk: true, fk: true },
  { label: "mode" },
]);
add("block", "FREE / BUSY", 110, 1100, [
  { label: "id", pk: true },
  { label: "student email", fk: true },
  { label: "label" },
  { label: "start" },
  { label: "end" },
]);

function port(box, side, t) {
  const x = box.x;
  const y = box.y;
  if (side === "top") return { x: x + box.w * t, y, ux: 0, uy: -1 };
  if (side === "bottom") return { x: x + box.w * t, y: y + box.h, ux: 0, uy: 1 };
  if (side === "left") return { x, y: y + box.h * t, ux: -1, uy: 0 };
  return { x: x + box.w, y: y + box.h * t, ux: 1, uy: 0 };
}

const CRIM = "#9E1B32";

function marks(p, min, max) {
  const { ux, uy } = p;
  const px = -uy;
  const py = ux;
  const stroke = `stroke="${CRIM}" stroke-width="2.2" stroke-linecap="round"`;
  let svg = "";
  function bar(d) {
    const x = p.x + ux * d;
    const y = p.y + uy * d;
    svg += `<line x1="${x - px * 9}" y1="${y - py * 9}" x2="${x + px * 9}" y2="${y + py * 9}" ${stroke}/>\n`;
  }
  function circle(d) {
    const x = p.x + ux * d;
    const y = p.y + uy * d;
    svg += `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="${CRIM}" stroke-width="2.2"/>\n`;
  }
  function foot(heel, toe) {
    const hx = p.x + ux * heel;
    const hy = p.y + uy * heel;
    for (const s of [-9, 0, 9]) {
      svg += `<line x1="${hx}" y1="${hy}" x2="${p.x + ux * toe + px * s}" y2="${p.y + uy * toe + py * s}" ${stroke}/>\n`;
    }
  }
  let outer;
  if (max === "N") {
    foot(20, 3);
    outer = 20;
  } else {
    bar(5);
    outer = 5;
  }
  if (min === "0") circle(outer + 14);
  else bar(outer + 13);
  outer += min === "0" ? 20 : 13;
  return { svg, x: p.x + ux * (outer + 8), y: p.y + uy * (outer + 8), ux, uy };
}

function poly(pts) {
  const clean = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = clean[clean.length - 1];
    if (Math.hypot(pts[i].x - a.x, pts[i].y - a.y) > 0.5) clean.push(pts[i]);
  }
  let s = "";
  for (let i = 1; i < clean.length; i++) {
    s += `<line x1="${clean[i - 1].x}" y1="${clean[i - 1].y}" x2="${clean[i].x}" y2="${clean[i].y}" stroke="#222" stroke-width="1.7"/>\n`;
  }
  return s;
}

function along(box, side, coord) {
  if (side === "left" || side === "right") return (coord - box.y) / box.h;
  return (coord - box.x) / box.w;
}

let lineSvg = "";
let labelSvg = "";

function rel(aKey, aSide, aAt, bKey, bSide, bAt, minA, maxA, minB, maxB, label, bends, labelAt) {
  const A = boxes[aKey];
  const B = boxes[bKey];
  const ma = marks(port(A, aSide, along(A, aSide, aAt)), minA, maxA);
  const mb = marks(port(B, bSide, along(B, bSide, bAt)), minB, maxB);
  lineSvg += ma.svg + mb.svg + poly([ma, ...(bends || []), mb]);
  const lx = labelAt.x;
  const ly = labelAt.y;
  labelSvg += `<text x="${lx}" y="${ly}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="12" fill="#333">${esc(label)}</text>\n`;
}

const C = boxes.course;
const S = boxes.session;
const L = boxes.location;
const N = boxes.enrollment;
const R = boxes.rsvp;
const P = boxes.report;
const U = boxes.student;
const H = boxes.schedule;
const F = boxes.block;

const offerY = C.y + C.h / 2;
const listX = C.x + C.w / 2;
const enrollX = listX;
const rsvpX = S.x + S.w * 0.42;
const postY = S.y + S.h * 0.62;
const studentMidY = U.y + U.h / 2;
const shareX = U.x + U.w / 2;
const hasX = shareX;

rel("course", "right", offerY, "session", "left", offerY, "1", "1", "0", "N", "offers", null, {
  x: (C.x + C.w + S.x) / 2,
  y: offerY - 14,
});
rel("location", "left", offerY, "session", "right", offerY, "1", "1", "0", "N", "held at", null, {
  x: (S.x + S.w + L.x) / 2,
  y: offerY - 14,
});
rel("course", "bottom", listX, "enrollment", "top", listX, "1", "1", "0", "N", "lists", null, {
  x: listX + 28,
  y: (C.y + C.h + N.y) / 2,
});
rel("student", "top", enrollX, "enrollment", "bottom", enrollX, "1", "1", "0", "N", "enrolls", null, {
  x: enrollX + 36,
  y: (N.y + N.h + U.y) / 2,
});
rel("session", "bottom", rsvpX, "rsvp", "top", rsvpX, "1", "1", "0", "N", "for", null, {
  x: rsvpX + 26,
  y: (S.y + S.h + R.y) / 2,
});
rel("student", "right", studentMidY, "rsvp", "left", studentMidY, "1", "1", "0", "N", "RSVPs", null, {
  x: (U.x + U.w + R.x) / 2,
  y: studentMidY - 16,
});
rel(
  "student",
  "bottom",
  shareX,
  "schedule",
  "top",
  shareX,
  "1",
  "1",
  "0",
  "1",
  "shares",
  null,
  { x: shareX + 32, y: (U.y + U.h + H.y) / 2 }
);
rel("schedule", "bottom", hasX, "block", "top", hasX, "1", "1", "0", "N", "has", null, {
  x: hasX + 24,
  y: (H.y + H.h + F.y) / 2,
});

const aboutX = P.x + P.w * 0.45;
rel(
  "session",
  "bottom",
  S.x + S.w * 0.82,
  "report",
  "top",
  aboutX,
  "1",
  "1",
  "0",
  "N",
  "about",
  [
    { x: S.x + S.w * 0.82, y: 520 },
    { x: aboutX, y: 520 },
  ],
  { x: (S.x + S.w * 0.82 + aboutX) / 2, y: 508 }
);

const fileY = F.y + F.h + 48;
const fileX = P.x + P.w / 2;
rel(
  "student",
  "left",
  U.y + U.h * 0.72,
  "report",
  "bottom",
  fileX,
  "1",
  "1",
  "0",
  "N",
  "files",
  [
    { x: 36, y: U.y + U.h * 0.72 },
    { x: 36, y: fileY },
    { x: fileX, y: fileY },
  ],
  { x: 640, y: fileY - 8 }
);

const postDropX = S.x - 70;
const postTopX = U.x + U.w * 0.78;
rel(
  "session",
  "left",
  postY,
  "student",
  "top",
  postTopX,
  "0",
  "N",
  "0",
  "1",
  "posts",
  [
    { x: postDropX, y: postY },
    { x: postDropX, y: 590 },
    { x: postTopX, y: 590 },
  ],
  { x: postDropX + 36, y: 500 }
);

function drawBox(b) {
  let s = "";
  s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" fill="#fff" stroke="#111" stroke-width="2"/>\n`;
  s += `<rect x="${b.x}" y="${b.y}" width="${b.w}" height="32" fill="#f6e6ea" stroke="#111" stroke-width="2"/>\n`;
  s += `<text x="${b.x + b.w / 2}" y="${b.y + 21}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" fill="#111">${esc(b.name)}</text>\n`;
  b.rows.forEach((r, i) => {
    const y = b.y + 50 + i * 24;
    const text = r.label + (r.fk ? "  (FK)" : "");
    s += `<text x="${b.x + 12}" y="${y}" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="${r.pk ? 700 : 400}" ${r.pk ? 'text-decoration="underline"' : ""} fill="#111">${esc(text)}</text>\n`;
  });
  return s;
}

function legend() {
  const y = 108;
  const stroke = `stroke="${CRIM}" stroke-width="2.2" stroke-linecap="round"`;
  function sample(x, min, max, label) {
    let s = `<line x1="${x}" y1="${y}" x2="${x + 8}" y2="${y}" stroke="#222" stroke-width="1.7"/>\n`;
    let cursor = x + 18;
    if (min === "0") {
      s += `<circle cx="${cursor}" cy="${y}" r="5.5" fill="#fff" stroke="${CRIM}" stroke-width="2.2"/>\n`;
      cursor += 16;
    } else {
      s += `<line x1="${cursor}" y1="${y - 9}" x2="${cursor}" y2="${y + 9}" ${stroke}/>\n`;
      cursor += 14;
    }
    if (max === "N") {
      const heel = cursor;
      const toe = cursor + 16;
      for (const off of [-8, 0, 8]) {
        s += `<line x1="${heel}" y1="${y}" x2="${toe}" y2="${y + off}" ${stroke}/>\n`;
      }
      cursor = toe + 10;
    } else {
      s += `<line x1="${cursor}" y1="${y - 9}" x2="${cursor}" y2="${y + 9}" ${stroke}/>\n`;
      cursor += 12;
    }
    s += `<text x="${cursor}" y="${y + 1}" dominant-baseline="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" fill="#333">${esc(label)}</text>\n`;
    return s;
  }
  return (
    sample(48, "1", "1", "exactly one") +
    sample(250, "0", "1", "zero or one") +
    sample(470, "1", "N", "one or many") +
    sample(720, "0", "N", "zero or many")
  );
}

let boxSvg = "";
for (const b of Object.values(boxes)) boxSvg += drawBox(b);

const right = Math.max(...Object.values(boxes).map((b) => b.x + b.w));
const svgW = Math.max(1320, right + 80);
const svgH = boxes.block.y + boxes.block.h + 96;

const svg =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">\n` +
  `<rect width="100%" height="100%" fill="#fff"/>\n` +
  `<text x="48" y="42" font-family="Segoe UI, Arial, sans-serif" font-size="26" font-weight="700" fill="#111">Study Sector — ER diagram</text>\n` +
  `<text x="48" y="72" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#444">Block = entity. Underlined = primary key. (FK) = foreign key. Marks sit on the line at the entity: inner = maximum, outer = minimum.</text>\n` +
  legend() +
  lineSvg +
  boxSvg +
  labelSvg +
  `</svg>\n`;

const outSvg = path.join(__dirname, "erd-block.svg");
fs.writeFileSync(outSvg, svg, "utf8");
console.log("wrote erd-block.svg", svgW + "x" + svgH);

try {
  const os = require("os");
  const { Resvg } = require(path.join(os.tmpdir(), "chen-resvg/node_modules/@resvg/resvg-js"));
  const png = new Resvg(svg, { fitTo: { mode: "width", value: 2400 } }).render().asPng();
  const dest = path.join(__dirname, "erd-block.png");
  fs.writeFileSync(dest, png);
  console.log("wrote erd-block.png");
} catch (err) {
  console.log("png skipped:", err.message);
}
