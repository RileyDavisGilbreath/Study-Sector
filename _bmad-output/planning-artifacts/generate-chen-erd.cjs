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
    hw: box.w / 2,
    hy: box.h / 2,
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
  const len = Math.hypot(dx, dy) || 1;
  let t = Infinity;
  if (dx !== 0) t = Math.min(t, ent.hw / Math.abs(dx));
  if (dy !== 0) t = Math.min(t, ent.hy / Math.abs(dy));
  return {
    x: ent.x + dx * t + (dx / len) * 7,
    y: ent.y + dy * t + (dy / len) * 7,
  };
}

// Crow's foot at the entity. Inner mark = maximum, outer mark = minimum.
// min: "0" circle, "1" bar. max: "1" bar, "N" foot.
function mark(ent, tx, ty, min, max) {
  const p = rim(ent, tx, ty);
  const dx = tx - ent.x;
  const dy = ty - ent.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len;
  const uy = dy / len;
  const px = -uy;
  const py = ux;
  const stroke = `stroke="#9E1B32" stroke-width="2.15" stroke-linecap="round"`;
  let svg = "";
  const barH = 9;

  function bar(d) {
    const x = p.x + ux * d;
    const y = p.y + uy * d;
    svg += `<line x1="${x - px * barH}" y1="${y - py * barH}" x2="${x + px * barH}" y2="${y + py * barH}" ${stroke}/>\n`;
  }
  function circle(d) {
    const x = p.x + ux * d;
    const y = p.y + uy * d;
    svg += `<circle cx="${x}" cy="${y}" r="5.5" fill="#fff" stroke="#9E1B32" stroke-width="2.15"/>\n`;
  }
  function foot(heel, toe) {
    const hx = p.x + ux * heel;
    const hy = p.y + uy * heel;
    for (const s of [-8, 0, 8]) {
      svg += `<line x1="${hx}" y1="${hy}" x2="${p.x + ux * toe + px * s}" y2="${p.y + uy * toe + py * s}" ${stroke}/>\n`;
    }
  }

  let outer;
  if (max === "N") {
    foot(18, 2);
    outer = 18;
  } else {
    bar(4);
    outer = 4;
  }
  if (min === "0") circle(outer + 13);
  else bar(outer + 12);
  outer += min === "0" ? 19 : 12;

  return { svg, x: p.x + ux * (outer + 6), y: p.y + uy * (outer + 6) };
}

const E = {};
let entitySvg = "";
function add(key, name, x, y, attrs, startDeg) {
  E[key] = drawEntity(name, x, y, attrs, startDeg);
  entitySvg += E[key].svg;
}

add("course", "COURSE", 460, 520, [{ label: "code", key: true }], 180);
add(
  "session",
  "SESSION",
  1280,
  520,
  [
    { label: "id", key: true },
    { label: "name" },
    { label: "kind" },
    { label: "format" },
    { label: "when" },
    { label: "topic" },
    { label: "maker" },
  ],
  -90
);
add("location", "LOCATION", 2140, 520, [{ label: "name", key: true }], 0);
add("student", "STUDENT", 1280, 1320, [{ label: "email", key: true }], 90);
add(
  "rsvp",
  "RSVP",
  520,
  1320,
  [
    { label: "student", key: true },
    { label: "session", key: true },
    { label: "question" },
  ],
  180
);
add("schedule", "SCHEDULE", 2040, 1320, [{ label: "mode" }], 0);
add(
  "block",
  "FREE / BUSY",
  2040,
  1860,
  [
    { label: "label" },
    { label: "start" },
    { label: "end" },
  ],
  0
);

const D = {
  enrolls: { x: 860, y: 980, label: "enrolls" },
  offers: { x: 870, y: 520, label: "offers" },
  at: { x: 1710, y: 520, label: "held at" },
  makes: { x: 1280, y: 920, label: "posts" },
  rsvps: { x: 900, y: 1320, label: "RSVPs" },
  about: { x: 700, y: 780, label: "about" },
  reports: { x: 1660, y: 980, label: "reports" },
  shares: { x: 1660, y: 1320, label: "shares" },
  has: { x: 2040, y: 1590, label: "has" },
};

let lineSvg = "";
let cardSvg = "";

function rel(a, b, d, minA, maxA, minB, maxB) {
  const ma = mark(E[a], d.x, d.y, minA, maxA);
  const mb = mark(E[b], d.x, d.y, minB, maxB);
  lineSvg += link(ma.x, ma.y, d.x, d.y) + link(mb.x, mb.y, d.x, d.y);
  cardSvg += ma.svg + mb.svg;
}

rel("course", "session", D.offers, "1", "1", "0", "N");
rel("session", "location", D.at, "0", "N", "1", "1");
rel("student", "course", D.enrolls, "0", "N", "0", "N");
rel("student", "session", D.makes, "0", "1", "0", "N");
rel("student", "rsvp", D.rsvps, "1", "1", "0", "N");
rel("rsvp", "session", D.about, "0", "N", "1", "1");
rel("student", "session", D.reports, "0", "N", "0", "N");
rel("student", "schedule", D.shares, "1", "1", "0", "1");
rel("schedule", "block", D.has, "1", "1", "0", "N");

let diamondSvg = "";
for (const d of Object.values(D)) diamondSvg += drawDiamond(d.x, d.y, d.label);

const all = Object.values(E);
const svgW = Math.ceil(
  Math.max.apply(
    null,
    all.map((e) => e.x + e.extent)
  ) + 80
);
const svgH =
  Math.ceil(
    Math.max.apply(
      null,
      all.map((e) => e.y + e.extent)
    )
  ) + 210;

const assumptions = [
  "Assumptions",
  "Official sessions have no maker. Student-run sessions have one. Overview or Drop-in is only for Official sessions.",
  "A student may RSVP with a note for the person running the session. A schedule share is optional and is not required to find, post, or reserve a session.",
  "The schedule photo is not stored. A share keeps free and busy times only — not a name, campus ID, or classrooms.",
  "The demo signs in one student. This model allows many.",
];
let note = "";
assumptions.forEach((line, i) => {
  note += `<text x="48" y="${svgH - 150 + i * 28}" font-family="Segoe UI, Arial, sans-serif" font-size="${i === 0 ? 16 : 15}" font-weight="${i === 0 ? 700 : 400}" fill="#111">${esc(line)}</text>\n`;
});

function legendSvg() {
  const y = 112;
  const stroke = `stroke="#9E1B32" stroke-width="2.15" stroke-linecap="round"`;
  function sample(x, min, max, label) {
    let s = `<line x1="${x}" y1="${y}" x2="${x + 8}" y2="${y}" stroke="#222" stroke-width="1.75"/>\n`;
    let cursor = x + 16;
    if (min === "0") {
      s += `<circle cx="${cursor}" cy="${y}" r="5.5" fill="#fff" stroke="#9E1B32" stroke-width="2.15"/>\n`;
      cursor += 14;
    } else {
      s += `<line x1="${cursor}" y1="${y - 9}" x2="${cursor}" y2="${y + 9}" ${stroke}/>\n`;
      cursor += 12;
    }
    if (max === "N") {
      const heel = cursor;
      const toe = cursor + 16;
      for (const off of [-8, 0, 8]) {
        s += `<line x1="${heel}" y1="${y}" x2="${toe}" y2="${y + off}" ${stroke}/>\n`;
      }
      cursor = toe + 8;
    } else {
      s += `<line x1="${cursor}" y1="${y - 9}" x2="${cursor}" y2="${y + 9}" ${stroke}/>\n`;
      cursor += 10;
    }
    s += `<text x="${cursor}" y="${y}" dominant-baseline="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" fill="#333">${esc(label)}</text>\n`;
    return s;
  }
  return (
    sample(48, "1", "1", "exactly one") +
    sample(310, "0", "1", "zero or one") +
    sample(580, "1", "N", "one or many") +
    sample(890, "0", "N", "zero or many")
  );
}

const svg =
  `<?xml version="1.0" encoding="UTF-8"?>\n` +
  `<svg xmlns="http://www.w3.org/2000/svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}">\n` +
  `<rect width="${svgW}" height="${svgH}" fill="#fff"/>\n` +
  `<text x="40" y="46" font-family="Segoe UI, Arial, sans-serif" font-size="28" font-weight="700" fill="#111">Study Sector — ER diagram</text>\n` +
  `<text x="40" y="78" font-family="Segoe UI, Arial, sans-serif" font-size="15" fill="#444">Rectangle = entity. Diamond = relationship. Underlined oval = key. Marks sit on the line at the entity: inner = maximum, outer = minimum.</text>\n` +
  legendSvg() +
  lineSvg +
  diamondSvg +
  entitySvg +
  cardSvg +
  note +
  `</svg>\n`;

fs.writeFileSync(path.join(__dirname, "erd-chen-full.svg"), svg, "utf8");
console.log("wrote erd-chen-full.svg", svgW + "x" + svgH);

try {
  const os = require("os");
  const { Resvg } = require(
    path.join(os.tmpdir(), "chen-resvg/node_modules/@resvg/resvg-js")
  );
  const r = new Resvg(svg, { fitTo: { mode: "width", value: 3400 } });
  const png = r.render().asPng();
  const dest = path.join(__dirname, "erd-chen-full.png");
  try {
    fs.writeFileSync(dest, png);
    console.log("wrote erd-chen-full.png");
  } catch (e) {
    const alt = path.join(__dirname, "erd-chen.png");
    fs.writeFileSync(alt, png);
    console.log("erd-chen-full.png locked, wrote", alt);
  }
} catch (err) {
  console.log("png skipped:", err.message);
}
