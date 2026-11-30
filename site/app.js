(function (global) {
  var APPENDED_KEY = "study-sector.appended";
  var RSVPS_KEY = "study-sector.rsvps";
  var RSVP_QUESTIONS_KEY = "study-sector.rsvp-questions";

  function readJsonArray(key) {
    try {
      var raw = global.sessionStorage && global.sessionStorage.getItem(key);
      if (raw == null || raw === "") return [];
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function getAppendedSessions() {
    return readJsonArray(APPENDED_KEY);
  }

  function writeAppendedSessions(list) {
    if (!global.sessionStorage) return;
    global.sessionStorage.setItem(APPENDED_KEY, JSON.stringify(list || []));
  }

  function newSessionId(data) {
    var used = {};
    allSessions(data).forEach(function (s) {
      if (s && s.id) used[s.id] = true;
    });
    var n = 1;
    var id = "pub" + n;
    while (used[id]) {
      n += 1;
      id = "pub" + n;
    }
    return id;
  }

  var PUBLISH_LOCATIONS = [
    "Lloyd 335",
    "Lloyd 306",
    "Gorgas 205",
    "Gorgas 101",
    "Rogers Library 202",
    "Tutwiler 110",
    "Bidgood 150",
  ];

  function intervalsOverlap(a, b) {
    return a && b && a.start <= b.end && a.end >= b.start;
  }

  function locationAvailability(data, whenText) {
    var proposed = parseWhen(whenText);
    var booked = {};
    allSessions(data).forEach(function (session) {
      if (!session || !session.where) return;
      if (!proposed) return;
      var interval = parseWhen(session.when);
      if (!intervalsOverlap(proposed, interval)) return;
      booked[String(session.where).trim().toLowerCase()] = true;
    });
    return PUBLISH_LOCATIONS.map(function (name) {
      var unavailable = Boolean(proposed && booked[name.toLowerCase()]);
      return { name: name, available: !unavailable };
    });
  }

  function fillPublishLocations(root, data, selected) {
    var select = root.querySelector("[data-publish-where]");
    if (!select) return;
    var fields = readPublishForm(root);
    var options = locationAvailability(data, fields.when);
    var current = selected != null ? selected : select.value;
    var html = '<option value="">Select a location</option>';
    options.forEach(function (opt) {
      html +=
        '<option value="' +
        escapeHtml(opt.name) +
        '"' +
        (opt.available ? "" : " disabled") +
        (current === opt.name && opt.available ? " selected" : "") +
        ">" +
        escapeHtml(opt.name) +
        (opt.available ? "" : " (unavailable)") +
        "</option>";
    });
    select.innerHTML = html;
    if (current && !options.some(function (o) { return o.name === current && o.available; })) {
      select.value = "";
    } else if (current) {
      select.value = current;
    }
    var hint = root.querySelector("[data-location-hint]");
    if (hint) {
      hint.textContent = fields.when
        ? "Rooms marked unavailable already have a Session overlapping this time."
        : "Pick a time first — rooms already booked then are marked unavailable.";
    }
  }

  function composePublishWhen(dateValue, start, end, ampm) {
    dateValue = String(dateValue || "").trim();
    start = String(start || "").trim();
    end = String(end || "").trim();
    ampm = String(ampm || "").trim().toUpperCase();
    if (!dateValue || !start || !end || (ampm !== "AM" && ampm !== "PM")) return "";
    if (!/^\d{1,2}:\d{2}$/.test(start) || !/^\d{1,2}:\d{2}$/.test(end)) return "";
    var parts = dateValue.split("-");
    if (parts.length !== 3) return "";
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10);
    var dayNum = parseInt(parts[2], 10);
    if (!year || !month || !dayNum) return "";
    var date = new Date(year, month - 1, dayNum, 12, 0, 0, 0);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== dayNum) {
      return "";
    }
    return (
      MONTHS[month - 1] +
      " " +
      dayOrdinal(dayNum) +
      ", " +
      start +
      "\u2013" +
      end +
      " " +
      ampm
    );
  }

  function readPublishForm(root, data) {
    var dateValue = (root.querySelector("[data-publish-date]") || {}).value || "";
    var start = (root.querySelector("[data-publish-start]") || {}).value || "";
    var end = (root.querySelector("[data-publish-end]") || {}).value || "";
    var ampm = (root.querySelector("[data-publish-ampm]") || {}).value || "";
    var when = composePublishWhen(dateValue, start, end, ampm);
    var where = ((root.querySelector("[data-publish-where]") || {}).value || "").trim();
    var availability = data ? locationAvailability(data, when) : [];
    var match = availability.find(function (opt) {
      return opt.name === where;
    });
    return {
      course: ((root.querySelector("[data-publish-name]") || {}).value || "").trim(),
      date: dateValue,
      start: String(start).trim(),
      end: String(end).trim(),
      ampm: String(ampm).trim().toUpperCase(),
      when: when,
      where: where,
      topicOutline: ((root.querySelector("[data-publish-topic]") || {}).value || "").trim(),
      _locationAvailable: match ? match.available : !where,
    };
  }

  function clearPublishErrors(root) {
    ["name", "when", "where"].forEach(function (key) {
      var el = root.querySelector("[data-error-" + key + "]");
      if (!el) return;
      el.hidden = true;
      el.textContent = "";
    });
  }

  function validatePublishForm(fields, root) {
    clearPublishErrors(root);
    var ok = true;
    function fail(key, message) {
      var el = root.querySelector("[data-error-" + key + "]");
      if (el) {
        el.hidden = false;
        el.textContent = message;
      }
      ok = false;
    }
    if (!fields.course) fail("name", "The name is required.");
    if (!fields.date || !fields.start || !fields.end || !fields.ampm || !fields.when) {
      fail("when", "Date, start, end, and AM/PM are required.");
    }
    if (!fields.where) fail("where", "The location is required.");
    else if (fields.when && fields._locationAvailable === false) {
      fail("where", "That location is unavailable at this time.");
    }
    return ok;
  }

  function buildPublishedSession(fields, data) {
    return {
      id: newSessionId(data),
      kind: "Student-run",
      course: fields.course,
      when: fields.when,
      where: fields.where,
      topicOutline: fields.topicOutline || "",
      makerEmail: (data && data.email) || "",
      scheduleSample: false,
    };
  }

  function appendPublishedSession(session) {
    if (!session || !session.course || !session.when || !session.where) return null;
    var list = getAppendedSessions().slice();
    list.unshift(session);
    writeAppendedSessions(list);
    return session;
  }

  function signupCount(sessionId, data) {
    if (!sessionId) return 0;
    var base = 0;
    if (data && data.signups && typeof data.signups === "object") {
      var raw = data.signups[sessionId];
      base = typeof raw === "number" && raw > 0 ? Math.floor(raw) : 0;
    }
    return base + (hasRsvp(sessionId) ? 1 : 0);
  }

  function myPublishedSessions(data) {
    var email = data && data.email ? String(data.email).trim().toLowerCase() : "";
    if (!email) return [];
    return allSessions(data).filter(function (session) {
      return (
        session &&
        session.kind === "Student-run" &&
        String(session.makerEmail || "")
          .trim()
          .toLowerCase() === email
      );
    });
  }

  function formatSignupStat(count) {
    var n = typeof count === "number" && count > 0 ? Math.floor(count) : 0;
    if (n === 1) return "1 signed up";
    return n + " signed up";
  }

  function publishedStatCardHtml(session, data, params) {
    if (!session || !String(session.course || "").trim()) return "";
    var count = signupCount(session.id, data);
    var topic = topicHtml(session);
    return (
      '<a class="session-card session-card--published" href="' +
      sessionHref(session, params || new URLSearchParams()) +
      '">' +
      '<h3 class="session-card__title">' +
      escapeHtml(session.course) +
      "</h3>" +
      '<p class="session-card__stat">' +
      escapeHtml(formatSignupStat(count)) +
      "</p>" +
      '<p class="session-card__when">' +
      escapeHtml(session.when) +
      "</p>" +
      '<p class="session-card__where">' +
      escapeHtml(session.where) +
      "</p>" +
      topic +
      "</a>"
    );
  }

  function renderPublishedList(root, data) {
    var mount = root.querySelector("[data-published-list]");
    if (!mount) return;
    var mine = myPublishedSessions(data);
    if (mine.length === 0) {
      mount.innerHTML =
        '<p class="published-empty">No published sessions yet. Publish one above.</p>';
      return;
    }
    mount.innerHTML = mine
      .map(function (session) {
        return publishedStatCardHtml(session, data, new URLSearchParams());
      })
      .join("");
  }

  function getRsvpIds() {
    return readJsonArray(RSVPS_KEY);
  }

  function writeRsvpIds(ids) {
    if (!global.sessionStorage) return;
    global.sessionStorage.setItem(RSVPS_KEY, JSON.stringify(ids || []));
  }

  function addRsvp(id) {
    if (!id) return getRsvpIds();
    var ids = getRsvpIds().filter(function (x) {
      return x !== id;
    });
    ids.unshift(id);
    writeRsvpIds(ids);
    return ids;
  }

  function removeRsvp(id) {
    var ids = getRsvpIds().filter(function (x) {
      return x !== id;
    });
    writeRsvpIds(ids);
    return ids;
  }

  function hasRsvp(id) {
    return getRsvpIds().indexOf(id) !== -1;
  }

  function parseNow(nowText) {
    return parseEndpoint(nowText || "Thu 7:00 PM");
  }

  function isSessionOver(session, nowText) {
    var interval = parseWhen(session && session.when);
    var now = parseNow(nowText);
    if (!interval || !now) return false;
    return interval.end <= now.minutes;
  }

  function rsvpStatusLabel(session, data) {
    if (!session || !hasRsvp(session.id)) return null;
    return isSessionOver(session, data && data.now) ? "Attended" : "You're going";
  }

  var WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var MONTHS = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  var WHEN_RE =
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i;
  var WHEN_DATE_RE =
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i;
  var ENDPOINT_RE =
    /^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s+(\d{1,2}:\d{2})\s*(AM|PM)$/i;

  function dayIndex(day) {
    var i = WEEKDAYS.indexOf(day);
    return i;
  }

  function clockToMinutes(hmm, ampm) {
    var parts = String(hmm).split(":");
    var h = parseInt(parts[0], 10);
    var m = parseInt(parts[1], 10);
    if (isNaN(h) || isNaN(m)) return null;
    var ap = String(ampm).toUpperCase();
    if (ap === "AM") {
      if (h === 12) h = 0;
    } else if (ap === "PM") {
      if (h !== 12) h += 12;
    } else return null;
    return h * 60 + m;
  }

  function parseEndpoint(text) {
    var match = String(text || "").trim().match(ENDPOINT_RE);
    if (!match) return null;
    var dayName = WEEKDAYS.find(function (d) {
      return d.toLowerCase() === match[1].toLowerCase();
    });
    if (!dayName) return null;
    var mins = clockToMinutes(match[2], match[3]);
    if (mins == null) return null;
    return { day: dayName, minutes: dayIndex(dayName) * 24 * 60 + mins };
  }

  function dayOrdinal(n) {
    var v = n % 100;
    if (v >= 11 && v <= 13) return n + "th";
    switch (n % 10) {
      case 1:
        return n + "st";
      case 2:
        return n + "nd";
      case 3:
        return n + "rd";
      default:
        return n + "th";
    }
  }

  function weekdayIndexFromDate(date) {
    // JS: 0=Sun..6=Sat → Mon=0..Sun=6
    var js = date.getDay();
    return js === 0 ? 6 : js - 1;
  }

  function parseWhen(when) {
    var text = String(when || "").trim();
    var match = text.match(WHEN_RE);
    if (match) {
      var dayName = WEEKDAYS.find(function (d) {
        return d.toLowerCase() === match[1].toLowerCase();
      });
      if (!dayName) return null;
      var di = dayIndex(dayName);
      var ampm = match[4];
      var start = clockToMinutes(match[2], ampm);
      var end = clockToMinutes(match[3], ampm);
      if (start == null || end == null) return null;
      return {
        start: di * 24 * 60 + start,
        end: di * 24 * 60 + end,
      };
    }

    var dateMatch = text.match(WHEN_DATE_RE);
    if (!dateMatch) return null;
    var monthName = MONTHS.find(function (m) {
      return m.toLowerCase() === dateMatch[1].toLowerCase();
    });
    if (!monthName) return null;
    var monthIndex = MONTHS.indexOf(monthName);
    var dayNum = parseInt(dateMatch[2], 10);
    var year = new Date().getFullYear();
    var date = new Date(year, monthIndex, dayNum, 12, 0, 0, 0);
    if (date.getMonth() !== monthIndex || date.getDate() !== dayNum) return null;
    var di2 = weekdayIndexFromDate(date);
    var ampm2 = dateMatch[5];
    var start2 = clockToMinutes(dateMatch[3], ampm2);
    var end2 = clockToMinutes(dateMatch[4], ampm2);
    if (start2 == null || end2 == null) return null;
    return {
      start: di2 * 24 * 60 + start2,
      end: di2 * 24 * 60 + end2,
    };
  }

  function composeEndpoint(day, time) {
    day = String(day || "").trim();
    time = String(time || "").trim();
    if (!day || !time) return "";
    return day + " " + time;
  }

  function splitEndpoint(text) {
    var parsed = String(text || "").trim().match(ENDPOINT_RE);
    if (!parsed) return { day: "", time: "" };
    var day = WEEKDAYS.find(function (d) {
      return d.toLowerCase() === parsed[1].toLowerCase();
    });
    return { day: day || "", time: parsed[2] + " " + parsed[3].toUpperCase() };
  }

  function rangeActive(params) {
    params = params || {};
    return Boolean(parseEndpoint(params.from) && parseEndpoint(params.to));
  }

  function hasActiveFilters(params) {
    params = params || {};
    return Boolean(
      rangeActive(params) ||
        String(params.where || "").trim() ||
        params.kind ||
        params.format
    );
  }

  function sessionMatchesFilters(session, params) {
    params = params || {};
    if (rangeActive(params)) {
      var from = parseEndpoint(params.from);
      var to = parseEndpoint(params.to);
      if (to.minutes < from.minutes) return false;
      var interval = parseWhen(session.when);
      if (!interval) return false;
      if (!(interval.start <= to.minutes && interval.end >= from.minutes)) {
        return false;
      }
    }
    var where = String(params.where || "").trim().toLowerCase();
    if (where) {
      if (String(session.where || "").toLowerCase().indexOf(where) === -1) {
        return false;
      }
    }
    if (params.kind) {
      if (session.kind !== params.kind) return false;
    }
    if (params.format) {
      if (session.format !== params.format) return false;
    }
    return true;
  }

  function applyFilters(sessions, params) {
    params = params || {};
    if (rangeActive(params)) {
      var from = parseEndpoint(params.from);
      var to = parseEndpoint(params.to);
      if (to.minutes < from.minutes) return [];
    }
    return (sessions || []).filter(function (s) {
      return sessionMatchesFilters(s, params);
    });
  }

  var SCHEDULE_PHOTO_NOTE = "This match does not read the photo.";
  var SCHEDULE_NEEDS_DAY = "The schedule needs a day.";
  var SCHEDULE_NEEDS_PHOTO =
    "Add a schedule photo to see Sessions that fit your question.";
  var SCHEDULE_DAY_TOKEN =
    "(Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)";
  var SCHEDULE_ENDPOINT =
    SCHEDULE_DAY_TOKEN + "\\s+\\d{1,2}:\\d{2}\\s*(?:AM|PM)";

  function normalizeScheduleDay(token) {
    token = String(token || "").toLowerCase();
    if (token.indexOf("mon") === 0) return "Mon";
    if (token.indexOf("tue") === 0) return "Tue";
    if (token.indexOf("wed") === 0) return "Wed";
    if (token.indexOf("thu") === 0) return "Thu";
    if (token.indexOf("fri") === 0) return "Fri";
    if (token.indexOf("sat") === 0) return "Sat";
    if (token.indexOf("sun") === 0) return "Sun";
    return "";
  }

  function parseScheduleEndpoint(chunk) {
    var match = String(chunk || "")
      .trim()
      .match(
        new RegExp("^" + SCHEDULE_DAY_TOKEN + "\\s+(\\d{1,2}:\\d{2})\\s*(AM|PM)$", "i")
      );
    if (!match) return null;
    var dayName = normalizeScheduleDay(match[1]);
    if (!dayName) return null;
    var mins = clockToMinutes(match[2], match[3]);
    if (mins == null) return null;
    return { day: dayName, minutes: dayIndex(dayName) * 24 * 60 + mins };
  }

  function parseScheduleQuestion(raw) {
    var text = String(raw || "").trim();
    if (!text) return { kind: "needs-day" };

    var fromTo = text.match(
      new RegExp(
        "\\bfrom\\s+(" + SCHEDULE_ENDPOINT + ")\\s+to\\s+(" + SCHEDULE_ENDPOINT + ")\\b",
        "i"
      )
    );
    if (fromTo) {
      var fromEp = parseScheduleEndpoint(fromTo[1]);
      var toEp = parseScheduleEndpoint(fromTo[3]);
      if (fromEp && toEp) return { kind: "range", from: fromEp, to: toEp };
    }

    var before = text.match(
      new RegExp("\\bbefore\\s+(" + SCHEDULE_ENDPOINT + ")\\b", "i")
    );
    if (before) {
      var beforeEp = parseScheduleEndpoint(before[1]);
      if (beforeEp) return { kind: "before", endpoint: beforeEp };
    }

    var after = text.match(
      new RegExp("\\bafter\\s+(" + SCHEDULE_ENDPOINT + ")\\b", "i")
    );
    if (after) {
      var afterEp = parseScheduleEndpoint(after[1]);
      if (afterEp) return { kind: "after", endpoint: afterEp };
    }

    var dayOnly = text.match(new RegExp("\\b" + SCHEDULE_DAY_TOKEN + "\\b", "i"));
    if (dayOnly) {
      var dayName = normalizeScheduleDay(dayOnly[1]);
      if (dayName) {
        return { kind: "day", day: dayName, dayIndex: dayIndex(dayName) };
      }
    }

    return { kind: "needs-day" };
  }

  function sessionFitsSchedule(session, constraint) {
    if (!session || !constraint || constraint.kind === "needs-day") return false;
    var interval = parseWhen(session.when);
    if (!interval) return false;
    if (constraint.kind === "before") {
      return interval.end <= constraint.endpoint.minutes;
    }
    if (constraint.kind === "after") {
      return interval.start >= constraint.endpoint.minutes;
    }
    if (constraint.kind === "day") {
      var dayStart = constraint.dayIndex * 24 * 60;
      var dayEnd = dayStart + 24 * 60 - 1;
      return interval.start <= dayEnd && interval.end >= dayStart;
    }
    if (constraint.kind === "range") {
      if (constraint.to.minutes < constraint.from.minutes) return false;
      return (
        interval.start <= constraint.to.minutes &&
        interval.end >= constraint.from.minutes
      );
    }
    return false;
  }

  function scheduleView(data, question, hasFile) {
    var asked = Boolean(String(question || "").trim());
    if (!hasFile) {
      return {
        sessions: [],
        message: asked ? SCHEDULE_NEEDS_PHOTO : null,
        note: null,
      };
    }
    var constraint = parseScheduleQuestion(question);
    if (constraint.kind === "needs-day") {
      return {
        sessions: [],
        message: SCHEDULE_NEEDS_DAY,
        note: SCHEDULE_PHOTO_NOTE,
      };
    }
    var sessions = allSessions(data).filter(function (session) {
      return (
        session &&
        String(session.course || "").trim() &&
        sessionFitsSchedule(session, constraint)
      );
    });
    return { sessions: sessions, message: null, note: SCHEDULE_PHOTO_NOTE };
  }

  function renderSchedule(root, data) {
    var mount = root.querySelector("[data-schedule-results]");
    if (!mount) return;
    var needEl = root.querySelector("[data-schedule-need]");
    var photoEl = root.querySelector("[data-schedule-photo]");
    var question = needEl ? needEl.value : "";
    var hasFile = Boolean(
      photoEl && photoEl.files && photoEl.files.length > 0
    );
    var view = scheduleView(data, question, hasFile);
    var html = "";
    if (view.message) {
      html +=
        '<p class="schedule-message">' + escapeHtml(view.message) + "</p>";
    }
    html += view.sessions
      .map(function (session) {
        return cardHtml(session, new URLSearchParams());
      })
      .join("");
    if (view.note) {
      html += '<p class="schedule-note">' + escapeHtml(view.note) + "</p>";
    }
    mount.innerHTML = html;
  }

  function bindSchedule(root, data) {
    var needEl = root.querySelector("[data-schedule-need]");
    var photoEl = root.querySelector("[data-schedule-photo]");
    function refresh() {
      renderSchedule(root, data);
    }
    if (needEl) {
      needEl.addEventListener("input", refresh);
      needEl.addEventListener("change", refresh);
    }
    if (photoEl) {
      photoEl.addEventListener("change", refresh);
    }
    refresh();
  }

  function classNames(data) {
    var names = [];
    var seen = {};
    allSessions(data).forEach(function (s) {
      var course = s && String(s.course || "").trim();
      if (!course || seen[course]) return;
      seen[course] = true;
      names.push(course);
    });
    return names;
  }

  function matchingClassNames(data, q) {
    var names = classNames(data);
    var needle = String(q || "").trim().toLowerCase();
    if (!needle) return names;
    return names.filter(function (name) {
      return name.toLowerCase().indexOf(needle) !== -1;
    });
  }

  function sessionsForClasses(data, names) {
    var allow = {};
    names.forEach(function (n) {
      allow[n] = true;
    });
    return allSessions(data).filter(function (s) {
      return s && allow[String(s.course || "").trim()];
    });
  }

  function recommendationSessions(data, appended, rsvpIds, params) {
    var sessions = data && data.sessions ? data.sessions : [];
    var appendList = Array.isArray(appended) ? appended : [];
    var rsvps = Array.isArray(rsvpIds) ? rsvpIds : [];
    params = params || {};

    if (
      String(params.q || "").trim() ||
      String(params.ask || "").trim() ||
      hasActiveFilters(params)
    ) {
      return { heading: null, sessions: [] };
    }

    if (rsvps.length > 0) {
      var byId = {};
      appendList.concat(sessions).forEach(function (s) {
        if (s && s.id) byId[s.id] = s;
      });
      return {
        heading: "Attended",
        sessions: rsvps
          .map(function (id) {
            return byId[id];
          })
          .filter(Boolean),
      };
    }

    var list = appendList.concat(
      sessions.filter(function (s) {
        return s && !s.scheduleSample;
      })
    );

    return { heading: "Recently made", sessions: list.slice(0, 5) };
  }

  function allSessionsList(data) {
    return allSessions(data).filter(function (session) {
      return session && String(session.course || "").trim();
    });
  }

  var ASK_SUBJECT_ALIASES = [
    { re: /\bchem(?:istry)?\b/i, prefix: "CH" },
    { re: /\bmath(?:ematics)?\b/i, prefix: "MATH" },
    { re: /\bphysics\b/i, prefix: "PY" },
    { re: /\bmis\b/i, prefix: "MIS" },
  ];

  function askMentionsClass(askText, course) {
    var hay = String(askText || "").toLowerCase();
    var needle = String(course || "").trim().toLowerCase();
    if (!hay || !needle) return false;
    if (hay.indexOf(needle) !== -1) return true;
    var compact = needle.replace(/\s+/g, "");
    if (compact.length >= 3 && hay.replace(/\s+/g, "").indexOf(compact) !== -1) {
      return true;
    }
    for (var i = 0; i < ASK_SUBJECT_ALIASES.length; i++) {
      var alias = ASK_SUBJECT_ALIASES[i];
      if (
        alias.re.test(askText) &&
        String(course || "").toUpperCase().indexOf(alias.prefix) === 0
      ) {
        return true;
      }
    }
    var parts = needle.split(/\s+/);
    if (parts.length >= 2) {
      var subject = parts[0];
      if (subject.length >= 3) {
        var subjectRe = new RegExp("\\b" + subject.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
        if (subjectRe.test(askText)) return true;
      }
    }
    return false;
  }

  function sessionsForAsk(data, askText, params) {
    var constraint = parseScheduleQuestion(askText);
    var names = classNames(data);
    var mentioned = names.filter(function (name) {
      return askMentionsClass(askText, name);
    });
    var pool = allSessionsList(data);
    if (mentioned.length > 0) {
      pool = pool.filter(function (session) {
        return mentioned.indexOf(String(session.course || "").trim()) !== -1;
      });
    }
    if (constraint.kind !== "needs-day") {
      pool = pool.filter(function (session) {
        return sessionFitsSchedule(session, constraint);
      });
    }
    pool = applyFilters(pool, params || {});
    return {
      sessions: pool,
      mentioned: mentioned,
      constraint: constraint,
    };
  }

  function searchView(data, params) {
    params = params || {};
    var q = String(params.q || "").trim();
    var ask = String(params.ask || "").trim();
    var filtersOn = hasActiveFilters(params);
    var viewAll = String(params.view || "").trim().toLowerCase() === "all";

    if (ask) {
      var asked = sessionsForAsk(data, ask, params);
      var askPool = asked.sessions;
      if (q) {
        var askNames = matchingClassNames(data, q);
        if (askNames.length === 0) {
          return {
            heading: null,
            emptyMessage: "No sessions match that.",
            sessions: [],
            classOptions: [],
          };
        }
        askPool = askPool.filter(function (session) {
          return askNames.indexOf(String(session.course || "").trim()) !== -1;
        });
      }
      if (askPool.length === 0) {
        return {
          heading: null,
          emptyMessage: "No sessions match that.",
          sessions: [],
          classOptions: q ? matchingClassNames(data, q) : classNames(data),
        };
      }
      return {
        heading: ask,
        emptyMessage: null,
        sessions: askPool,
        classOptions: q ? matchingClassNames(data, q) : classNames(data),
      };
    }

    if (!q && !filtersOn) {
      if (viewAll) {
        return {
          heading: "All sessions",
          sessions: allSessionsList(data),
          classOptions: classNames(data),
        };
      }
      return recommendationSessions(
        data,
        getAppendedSessions(),
        getRsvpIds(),
        params
      );
    }

    var matchedNames = matchingClassNames(data, q);
    if (q && matchedNames.length === 0) {
      return {
        heading: null,
        emptyMessage: "No sessions match that.",
        sessions: [],
        classOptions: [],
      };
    }

    var pool = q
      ? sessionsForClasses(data, matchedNames)
      : allSessions(data);
    var sessions = applyFilters(pool, params);

    if (sessions.length === 0) {
      return {
        heading: null,
        emptyMessage: "No sessions match that.",
        sessions: [],
        classOptions: q ? matchedNames : classNames(data),
      };
    }

    return {
      heading: q || "Filtered",
      emptyMessage: null,
      sessions: sessions,
      classOptions: q ? matchedNames : classNames(data),
    };
  }

  function paintEmail(root, email) {
    var nodes = [];
    if (root.querySelectorAll) {
      nodes = root.querySelectorAll("[data-email]");
    } else if (root.querySelector) {
      var one = root.querySelector("[data-email]");
      if (one) nodes = [one];
    }
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = email || "";
    }
  }

  function allSessions(data) {
    return getAppendedSessions().concat(
      data && data.sessions ? data.sessions : []
    );
  }

  function findSessionById(data, id) {
    if (!id) return null;
    var list = allSessions(data);
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === id) return list[i];
    }
    return null;
  }

  function searchParamsFromLocation(search) {
    return new URLSearchParams(
      typeof search === "string" ? search : (global.location && global.location.search) || ""
    );
  }

  function filterQueryString(params) {
    var keys = ["q", "ask", "view", "from", "to", "where", "kind", "format"];
    var out = new URLSearchParams();
    keys.forEach(function (key) {
      var value = params.get(key);
      if (value != null && String(value) !== "") out.set(key, value);
    });
    var qs = out.toString();
    return qs ? "?" + qs : "";
  }

  function sessionHref(session, params) {
    var qs = filterQueryString(params);
    var href = "session.html?id=" + encodeURIComponent(session.id);
    if (qs) href += "&" + qs.slice(1);
    return href;
  }

  function backHref(params) {
    return "search.html" + filterQueryString(params);
  }

  function topicHtml(session) {
    if (!session || session.format === "Drop-in") return "";
    if (!session.topicOutline) return "";
    return (
      '<p class="session-card__topic">' +
      escapeHtml(session.topicOutline) +
      "</p>"
    );
  }

  function sessionDetailHtml(session) {
    if (!session || !String(session.course || "").trim()) return "";
    var kindClass =
      session.kind === "Student-run"
        ? "session-card__chip--student-run"
        : "session-card__chip--official";
    var topic = topicHtml(session);
    var format =
      session.kind === "Official" &&
      (session.format === "Overview" || session.format === "Drop-in")
        ? '<span class="session-card__format">' +
          escapeHtml(session.format) +
          "</span>"
        : "";
    var maker =
      session.kind === "Student-run" && session.makerEmail
        ? '<p class="session-detail__maker">Session maker ' +
          escapeHtml(session.makerEmail) +
          "</p>"
        : "";
    return (
      '<div class="session-detail">' +
      '<h1 class="page-title session-detail__title">' +
      escapeHtml(session.course) +
      "</h1>" +
      '<span class="session-card__chip ' +
      kindClass +
      '">' +
      escapeHtml(session.kind) +
      "</span>" +
      format +
      '<p class="session-card__when">' +
      escapeHtml(session.when) +
      "</p>" +
      '<p class="session-card__where">' +
      escapeHtml(session.where) +
      "</p>" +
      topic +
      maker +
      "</div>"
    );
  }

  function cardHtml(session, params, statusLabel) {
    if (!session || !String(session.course || "").trim()) return "";
    var kindClass =
      session.kind === "Student-run"
        ? "session-card__chip--student-run"
        : "session-card__chip--official";
    var topic = topicHtml(session);
    var format =
      session.kind === "Official" &&
      (session.format === "Overview" || session.format === "Drop-in")
        ? '<span class="session-card__format">' +
          escapeHtml(session.format) +
          "</span>"
        : "";
    return (
      '<a class="session-card" href="' +
      sessionHref(session, params || new URLSearchParams()) +
      '">' +
      '<h2 class="session-card__title">' +
      escapeHtml(session.course) +
      "</h2>" +
      '<span class="session-card__chip ' +
      kindClass +
      '">' +
      escapeHtml(session.kind) +
      "</span>" +
      format +
      (statusLabel
        ? '<p class="session-card__status">' + escapeHtml(statusLabel) + "</p>"
        : "") +
      '<p class="session-card__when">' +
      escapeHtml(session.when) +
      "</p>" +
      '<p class="session-card__where">' +
      escapeHtml(session.where) +
      "</p>" +
      topic +
      "</a>"
    );
  }

  function rsvpControlsHtml(session, data) {
    if (!session || !String(session.course || "").trim()) return "";
    var question = getRsvpQuestion(session.id);
    var field =
      '<div class="field rsvp-question">' +
      '<label for="rsvp-question">Is there anything you would like the instructor to go over?</label>' +
      '<textarea id="rsvp-question" name="rsvpQuestion" rows="3" data-rsvp-question>' +
      escapeHtml(question) +
      '</textarea>' +
      '</div>';
    if (hasRsvp(session.id)) {
      var label = rsvpStatusLabel(session, data);
      return (
        field +
        '<p class="rsvp-status">' +
        escapeHtml(label) +
        '</p><button type="button" class="btn btn-secondary" data-rsvp-cancel>Cancel RSVP</button>'
      );
    }
    return field + '<button type="button" class="btn" data-rsvp-add>RSVP</button>';
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fillClassOptions(root, names) {
    var menu = root.querySelector("[data-class-menu]");
    if (!menu) return;
    names = Array.isArray(names) ? names : [];
    if (names.length === 0) {
      menu.innerHTML = "";
      menu.hidden = true;
      return;
    }
    menu.innerHTML = names
      .map(function (name) {
        return (
          '<li role="option" class="class-combo__option" tabindex="-1" data-class-option="' +
          escapeHtml(name) +
          '">' +
          escapeHtml(name) +
          "</li>"
        );
      })
      .join("");
  }

  function setClassMenuOpen(root, open) {
    var menu = root.querySelector("[data-class-menu]");
    var input = root.querySelector("[data-class-input]");
    if (!menu || !input) return;
    var hasItems = menu.querySelectorAll("[data-class-option]").length > 0;
    var show = Boolean(open && hasItems);
    menu.hidden = !show;
    input.setAttribute("aria-expanded", show ? "true" : "false");
  }

  function bindClassCombo(root, data) {
    var input = root.querySelector("[data-class-input]");
    var menu = root.querySelector("[data-class-menu]");
    var combo = root.querySelector("[data-class-combo]");
    if (!input || !menu || !combo) return;

    function commitClass(value) {
      input.value = value;
      replaceQueryParam("q", value);
      setClassMenuOpen(root, false);
      renderSearch(root, data);
      setClassMenuOpen(root, false);
    }

    input.addEventListener("focus", function () {
      renderSearch(root, data);
      setClassMenuOpen(root, true);
    });

    input.addEventListener("input", function () {
      replaceQueryParam("q", input.value);
      renderSearch(root, data);
      setClassMenuOpen(root, true);
    });

    input.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        setClassMenuOpen(root, false);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setClassMenuOpen(root, true);
        var first = menu.querySelector("[data-class-option]");
        if (first) first.focus();
      }
    });

    menu.addEventListener("click", function (event) {
      var option = event.target && event.target.closest
        ? event.target.closest("[data-class-option]")
        : null;
      if (!option) return;
      commitClass(option.getAttribute("data-class-option") || option.textContent);
    });

    menu.addEventListener("keydown", function (event) {
      var option = event.target && event.target.closest
        ? event.target.closest("[data-class-option]")
        : null;
      if (!option) return;
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        commitClass(option.getAttribute("data-class-option") || option.textContent);
      }
      if (event.key === "Escape") {
        setClassMenuOpen(root, false);
        input.focus();
      }
    });

    if (global.document) {
      global.document.addEventListener("click", function (event) {
        if (!combo.contains(event.target)) setClassMenuOpen(root, false);
      });
    }
  }

  function replaceQueryParam(key, value) {
    if (!global.history || !global.location) return;
    var params = searchParamsFromLocation();
    if (value == null || String(value) === "") params.delete(key);
    else params.set(key, value);
    var qs = params.toString();
    var next =
      global.location.pathname +
      (qs ? "?" + qs : "") +
      (global.location.hash || "");
    global.history.replaceState(null, "", next);
  }

  function renderSearch(root, data) {
    var mount = root.querySelector("[data-search-results]");
    if (!mount) return;

    var urlParams = searchParamsFromLocation();
    var params = Object.fromEntries(urlParams);
    var input = root.querySelector("[data-class-input]");
    if (input && input.value !== (params.q || "")) {
      input.value = params.q || "";
    }
    var askInput = root.querySelector("[data-ask-input]");
    if (askInput && askInput.value !== (params.ask || "")) {
      askInput.value = params.ask || "";
    }
    syncFiltersFromUrl(root, urlParams);
    var disclosure = root.querySelector("[data-filters-disclosure]");
    if (disclosure && hasActiveFilters(params)) {
      disclosure.open = true;
    }

    var viewAllBtn = root.querySelector("[data-view-all]");
    if (viewAllBtn) {
      var allOn = String(params.view || "").trim().toLowerCase() === "all";
      viewAllBtn.setAttribute("aria-pressed", allOn ? "true" : "false");
      viewAllBtn.classList.toggle("is-active", allOn);
      viewAllBtn.textContent = allOn ? "Show recommendation" : "View all sessions";
    }

    var result = searchView(data, params);
    var options =
      result.classOptions ||
      matchingClassNames(data, params.q || "");
    fillClassOptions(root, options);

    if (result.emptyMessage) {
      mount.innerHTML =
        '<p class="empty-message">' + escapeHtml(result.emptyMessage) + "</p>";
      return;
    }

    if (!result.heading) {
      mount.innerHTML = "";
      return;
    }

    var cards = result.sessions
      .map(function (session) {
        return cardHtml(session, urlParams, rsvpStatusLabel(session, data));
      })
      .filter(Boolean)
      .join("");
    mount.innerHTML =
      '<h1 class="page-title">' +
      escapeHtml(result.heading) +
      '</h1><div class="session-grid">' +
      cards +
      "</div>";
  }

  function syncFiltersFromUrl(root, params) {
    var from = splitEndpoint(params.get("from"));
    var to = splitEndpoint(params.get("to"));
    var fromDay = root.querySelector("[data-from-day]");
    var fromTime = root.querySelector("[data-from-time]");
    var toDay = root.querySelector("[data-to-day]");
    var toTime = root.querySelector("[data-to-time]");
    var where = root.querySelector("[data-where]");
    var kind = root.querySelector("[data-kind]");
    if (fromDay) fromDay.value = from.day;
    if (fromTime) fromTime.value = from.time;
    if (toDay) toDay.value = to.day;
    if (toTime) toTime.value = to.time;
    var format = root.querySelector("[data-format]");
    if (where) where.value = params.get("where") || "";
    if (kind) kind.value = params.get("kind") || "";
    if (format) format.value = params.get("format") || "";
  }

  function writeFiltersToUrl(root) {
    var from = composeEndpoint(
      (root.querySelector("[data-from-day]") || {}).value,
      (root.querySelector("[data-from-time]") || {}).value
    );
    var to = composeEndpoint(
      (root.querySelector("[data-to-day]") || {}).value,
      (root.querySelector("[data-to-time]") || {}).value
    );
    var where = ((root.querySelector("[data-where]") || {}).value || "").trim();
    var kind = (root.querySelector("[data-kind]") || {}).value || "";
    var format = (root.querySelector("[data-format]") || {}).value || "";
    replaceQueryParam("from", from);
    replaceQueryParam("to", to);
    replaceQueryParam("where", where);
    replaceQueryParam("kind", kind);
    replaceQueryParam("format", format);
  }

  function bindSearchControls(root, data) {
    var marker = root.body || root;
    if (
      marker &&
      marker.getAttribute &&
      marker.getAttribute("data-search-bound") === "1"
    ) {
      return;
    }
    if (marker && marker.setAttribute) {
      marker.setAttribute("data-search-bound", "1");
    }

    bindClassCombo(root, data);

    var askInput = root.querySelector("[data-ask-input]");
    if (askInput) {
      askInput.addEventListener("input", function () {
        replaceQueryParam("ask", askInput.value);
        renderSearch(root, data);
      });
      askInput.addEventListener("change", function () {
        replaceQueryParam("ask", askInput.value);
        renderSearch(root, data);
      });
    }

    var filterNodes = root.querySelectorAll(
      "[data-from-day], [data-from-time], [data-to-day], [data-to-time], [data-where], [data-kind], [data-format]"
    );
    for (var i = 0; i < filterNodes.length; i++) {
      filterNodes[i].addEventListener("input", function () {
        writeFiltersToUrl(root);
        renderSearch(root, data);
      });
      filterNodes[i].addEventListener("change", function () {
        writeFiltersToUrl(root);
        renderSearch(root, data);
      });
    }

    var viewAllBtn = root.querySelector("[data-view-all]");
    if (viewAllBtn) {
      viewAllBtn.addEventListener("click", function () {
        var params = searchParamsFromLocation();
        if (String(params.get("view") || "").toLowerCase() === "all") {
          replaceQueryParam("view", "");
        } else {
          replaceQueryParam("view", "all");
        }
        renderSearch(root, data);
      });
    }
  }

  function renderSession(root, data) {
    var mount = root.querySelector("[data-session]");
    var rsvpMount = root.querySelector("[data-rsvp]");
    var back = root.querySelector("[data-back]");
    var urlParams = searchParamsFromLocation();
    if (back) back.setAttribute("href", backHref(urlParams));
    if (!mount) return;

    var id = urlParams.get("id");
    var session = findSessionById(data, id);
    mount.innerHTML = sessionDetailHtml(session);
    if (rsvpMount) {
      rsvpMount.innerHTML = rsvpControlsHtml(session, data);
      var questionField = rsvpMount.querySelector("[data-rsvp-question]");
      if (questionField) {
        questionField.addEventListener("input", function () {
          setRsvpQuestion(session.id, questionField.value);
        });
      }
      var addBtn = rsvpMount.querySelector("[data-rsvp-add]");
      var cancelBtn = rsvpMount.querySelector("[data-rsvp-cancel]");
      if (addBtn) {
        addBtn.addEventListener("click", function () {
          setRsvpQuestion(session.id, questionField ? questionField.value : "");
          addRsvp(session.id);
          renderSession(root, data);
        });
      }
      if (cancelBtn) {
        cancelBtn.addEventListener("click", function () {
          removeRsvp(session.id);
          setRsvpQuestion(session.id, "");
          renderSession(root, data);
        });
      }
    }
  }

  function fillConfirmList(root, fields, email) {
    var list = root.querySelector("[data-confirm-list]");
    if (!list) return;
    list.innerHTML =
      "<div><dt>Name</dt><dd>" +
      escapeHtml(fields.course) +
      "</dd></div><div><dt>When</dt><dd>" +
      escapeHtml(fields.when) +
      "</dd></div><div><dt>Location</dt><dd>" +
      escapeHtml(fields.where) +
      "</dd></div><div><dt>Topic outline</dt><dd>" +
      escapeHtml(fields.topicOutline || "") +
      "</dd></div><div><dt>Session maker</dt><dd>" +
      escapeHtml(email || "") +
      "</dd></div>";
  }

  function bindPublish(root, data) {
    var form = root.querySelector("[data-publish-form]");
    var dialog = root.querySelector("[data-publish-dialog]");
    if (!form || !dialog) return;
    var pending = null;

    fillPublishLocations(root, data, "");

    var whenInputs = root.querySelectorAll(
      "[data-publish-date], [data-publish-start], [data-publish-end], [data-publish-ampm]"
    );
    for (var i = 0; i < whenInputs.length; i++) {
      whenInputs[i].addEventListener("input", function () {
        fillPublishLocations(root, data);
      });
      whenInputs[i].addEventListener("change", function () {
        fillPublishLocations(root, data);
      });
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      fillPublishLocations(root, data);
      var fields = readPublishForm(root, data);
      if (!validatePublishForm(fields, root)) return;
      pending = fields;
      fillConfirmList(root, fields, data.email);
      if (typeof dialog.showModal === "function") dialog.showModal();
      else dialog.setAttribute("open", "");
    });

    var cancel = root.querySelector("[data-cancel]");
    if (cancel) {
      cancel.addEventListener("click", function () {
        pending = null;
        if (typeof dialog.close === "function") dialog.close();
        else dialog.removeAttribute("open");
      });
    }

    var confirm = root.querySelector("[data-confirm]");
    if (confirm) {
      confirm.addEventListener("click", function () {
        if (!pending) return;
        var session = buildPublishedSession(pending, data);
        appendPublishedSession(session);
        pending = null;
        if (typeof dialog.close === "function") dialog.close();
        global.location.href = "search.html";
      });
    }
  }

  function boot() {
    var doc = global.document;
    if (!doc) return;
    var data = global.STUDY_SECTOR;
    if (!data) return;

    paintEmail(doc, data.email);

    var page = doc.body && doc.body.getAttribute("data-page");
    if (page === "search") {
      bindSearchControls(doc, data);
      renderSearch(doc, data);
    } else if (page === "session") {
      renderSession(doc, data);
    } else if (page === "publish") {
      bindPublish(doc, data);
      renderPublishedList(doc, data);
    } else if (page === "schedule") {
      bindSchedule(doc, data);
    }
  }

  var api = {
    readJsonArray: readJsonArray,
    getAppendedSessions: getAppendedSessions,
    writeAppendedSessions: writeAppendedSessions,
    newSessionId: newSessionId,
    composePublishWhen: composePublishWhen,
    locationAvailability: locationAvailability,
    PUBLISH_LOCATIONS: PUBLISH_LOCATIONS,
    readPublishForm: readPublishForm,
    validatePublishForm: validatePublishForm,
    buildPublishedSession: buildPublishedSession,
    appendPublishedSession: appendPublishedSession,
    signupCount: signupCount,
    myPublishedSessions: myPublishedSessions,
    formatSignupStat: formatSignupStat,
    publishedStatCardHtml: publishedStatCardHtml,
    renderPublishedList: renderPublishedList,
    getRsvpIds: getRsvpIds,
    writeRsvpIds: writeRsvpIds,
    addRsvp: addRsvp,
    removeRsvp: removeRsvp,
    hasRsvp: hasRsvp,
    getRsvpQuestion: getRsvpQuestion,
    setRsvpQuestion: setRsvpQuestion,
    isSessionOver: isSessionOver,
    rsvpStatusLabel: rsvpStatusLabel,
    rsvpControlsHtml: rsvpControlsHtml,
    parseEndpoint: parseEndpoint,
    parseWhen: parseWhen,
    rangeActive: rangeActive,
    hasActiveFilters: hasActiveFilters,
    sessionMatchesFilters: sessionMatchesFilters,
    applyFilters: applyFilters,
    parseScheduleQuestion: parseScheduleQuestion,
    sessionFitsSchedule: sessionFitsSchedule,
    scheduleView: scheduleView,
    renderSchedule: renderSchedule,
    SCHEDULE_PHOTO_NOTE: SCHEDULE_PHOTO_NOTE,
    SCHEDULE_NEEDS_DAY: SCHEDULE_NEEDS_DAY,
    SCHEDULE_NEEDS_PHOTO: SCHEDULE_NEEDS_PHOTO,
    classNames: classNames,
    matchingClassNames: matchingClassNames,
    sessionsForClasses: sessionsForClasses,
    recommendationSessions: recommendationSessions,
    searchView: searchView,
    sessionsForAsk: sessionsForAsk,
    askMentionsClass: askMentionsClass,
    allSessionsList: allSessionsList,
    allSessions: allSessions,
    findSessionById: findSessionById,
    filterQueryString: filterQueryString,
    sessionHref: sessionHref,
    backHref: backHref,
    sessionDetailHtml: sessionDetailHtml,
    cardHtml: cardHtml,
    paintEmail: paintEmail,
    renderSearch: renderSearch,
    renderSession: renderSession,
    boot: boot,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  if (global.document) {
    if (global.document.readyState === "loading") {
      global.document.addEventListener("DOMContentLoaded", boot);
    } else {
      boot();
    }
  }

  function readRsvpQuestions() {
    try {
      var raw = global.sessionStorage && global.sessionStorage.getItem(RSVP_QUESTIONS_KEY);
      if (raw == null || raw === "") return {};
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (err) {
      return {};
    }
  }

  function getRsvpQuestion(id) {
    var questions = readRsvpQuestions();
    return id && questions[id] != null ? String(questions[id]) : "";
  }

  function setRsvpQuestion(id, question) {
    if (!id || !global.sessionStorage) return "";
    var questions = readRsvpQuestions();
    var value = String(question || "").trim();
    if (value) questions[id] = value;
    else delete questions[id];
    global.sessionStorage.setItem(RSVP_QUESTIONS_KEY, JSON.stringify(questions));
    return value;
  }
})(typeof window !== "undefined" ? window : globalThis);
