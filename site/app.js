(function (global) {
  var APPENDED_KEY = "study-sector.appended";
  var RSVPS_KEY = "study-sector.rsvps";
  var RSVP_QUESTIONS_KEY = "study-sector.rsvp-questions";
  var SCHEDULE_KEY = "study-sector.schedule";
  var REPORTS_KEY = "study-sector.reports";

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

  function sessionNameOptions(data) {
    return classNames(data).slice().sort();
  }

  function fillPublishNames(root, data) {
    var select = root.querySelector("[data-publish-title]");
    if (!select || select.tagName !== "SELECT") return;
    var current = select.value;
    var names = sessionNameOptions(data);
    if (!names.length) return;
    var html = '<option value="">Select a class</option>';
    names.forEach(function (name) {
      html +=
        '<option value="' +
        escapeHtml(name) +
        '"' +
        (current === name ? " selected" : "") +
        ">" +
        escapeHtml(name) +
        "</option>";
    });
    select.innerHTML = html;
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
    var weekday = WEEKDAYS[weekdayIndexFromDate(date)];
    return (
      weekday +
      ", " +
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
    var course = ((root.querySelector("[data-publish-title]") || {}).value || "").trim();
    return {
      name: course,
      format: ((root.querySelector("[data-publish-format]") || {}).value || "").trim(),
      course: course,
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
    ["title", "name", "when", "where", "honor"].forEach(function (key) {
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
    if (!fields.name && !fields.course) fail("title", "The class is required.");
    if (!fields.course) fail("name", "The class is required.");
    if (!fields.date || !fields.start || !fields.end || !fields.ampm || !fields.when) {
      fail("when", "Date, start, end, and AM/PM are required.");
    }
    if (!fields.where) fail("where", "The location is required.");
    else if (fields.when && fields._locationAvailable === false) {
      fail("where", "That location is unavailable at this time.");
    }
    var honor = root && root.querySelector("[data-publish-honor]");
    if (honor && !honor.checked) {
      fail("honor", "Agree to the honor code before publishing.");
    }
    return ok;
  }

  function buildPublishedSession(fields, data) {
    return {
      id: newSessionId(data),
      kind: "Student-run",
      name: fields.name || fields.course,
      format:
        fields.format === "Overview" || fields.format === "Drop-in"
          ? fields.format
          : undefined,
      course: fields.course,
      when: fields.when,
      where: fields.where,
      topicOutline: fields.topicOutline || "",
      makerEmail: (data && data.email) || "",
      scheduleSample: false,
      updatedAt: "Nov 20, 2026",
    };
  }

  function sessionDisplayName(session) {
    if (!session) return "";
    var name = String(session.name || "").trim();
    if (name) return name;
    return String(session.course || "").trim();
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
      (sessionDisplayName(session) !== String(session.course || "").trim()
        ? '<p class="session-card__subject">' +
          escapeHtml(sessionDisplayName(session)) +
          "</p>"
        : "") +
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
      updatedAtHtml(session) +
      "</a>"
    );
  }

  function renderPublishedList(root, data) {
    var mount = root.querySelector("[data-published-list]");
    if (!mount) return;
    var mine = myPublishedSessions(data);
    if (mine.length === 0) {
      mount.innerHTML =
        '<p class="published-empty">Nothing posted yet. Post one above.</p>';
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

  function isSessionStarted(session, nowText) {
    var interval = parseWhen(session && session.when);
    var now = parseNow(nowText);
    if (!interval || !now) return false;
    return interval.start <= now.minutes;
  }

  function canReportSession(session, data) {
    return Boolean(
      session &&
        hasRsvp(session.id) &&
        isSessionStarted(session, data && data.now)
    );
  }

  function rsvpStatusLabel(session, data) {
    if (!session || !hasRsvp(session.id)) return null;
    if (isSessionOver(session, data && data.now)) return "You went";
    if (isSessionStarted(session, data && data.now)) return "In progress";
    return "You're going";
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
    /^(?:(Mon|Tue|Wed|Thu|Fri|Sat|Sun),?\s+)?(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{1,2}:\d{2})\s*[–-]\s*(\d{1,2}:\d{2})\s*(AM|PM)$/i;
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
      return m.toLowerCase() === dateMatch[2].toLowerCase();
    });
    if (!monthName) return null;
    var monthIndex = MONTHS.indexOf(monthName);
    var dayNum = parseInt(dateMatch[3], 10);
    // Seed catalog is fixed to Nov 2026 weekdays; don't drift with wall-clock year.
    var year = 2026;
    var date = new Date(year, monthIndex, dayNum, 12, 0, 0, 0);
    if (date.getMonth() !== monthIndex || date.getDate() !== dayNum) return null;
    var di2 = weekdayIndexFromDate(date);
    if (dateMatch[1]) {
      var labeled = WEEKDAYS.find(function (d) {
        return d.toLowerCase() === dateMatch[1].toLowerCase();
      });
      if (labeled && dayIndex(labeled) !== di2) return null;
    }
    var ampm2 = dateMatch[6];
    var start2 = clockToMinutes(dateMatch[4], ampm2);
    var end2 = clockToMinutes(dateMatch[5], ampm2);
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
      // Exclusive end: a Session starting exactly at `to` is outside the window.
      if (!(interval.start < to.minutes && interval.end > from.minutes)) {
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
  var SCHEDULE_MANUAL_NOTE = "Matches use the free times you entered.";
  var SCHEDULE_NEEDS_DAY = "Add a day, like Thursday.";
  var SCHEDULE_NEEDS_PHOTO =
    "Add a photo or enter free times to see sessions that fit.";
  var SCHEDULE_NO_MATCH = "No good match.";
  var SCHEDULE_DAY_TOKEN =
    "(Mon(?:day)?|Tue(?:sday)?|Wed(?:nesday)?|Thu(?:rsday)?|Fri(?:day)?|Sat(?:urday)?|Sun(?:day)?)";
  var SCHEDULE_ENDPOINT =
    SCHEDULE_DAY_TOKEN + "\\s+\\d{1,2}:\\d{2}\\s*(?:AM|PM)";
  // Demo free/busy from a schedule photo — keep Free windows covering Match fixtures.
  var DEMO_FREEBUSY = [
    { label: "Busy", detail: "Mon 9:00–11:00 AM" },
    { label: "Free", detail: "Mon 11:00 AM–2:00 PM" },
    { label: "Busy", detail: "Tue 2:00–4:00 PM" },
    { label: "Free", detail: "Tue 4:00–9:00 PM" },
    { label: "Free", detail: "Wed 5:00–9:00 PM" },
    { label: "Free", detail: "Thu 12:00–8:30 PM" },
    { label: "Free", detail: "Fri 12:00–4:00 PM" },
    { label: "Busy", detail: "Fri 4:00–5:30 PM" },
    { label: "Free", detail: "Fri 5:30–9:00 PM" },
  ];

  function readScheduleState() {
    try {
      var raw =
        global.sessionStorage && global.sessionStorage.getItem(SCHEDULE_KEY);
      if (!raw) return { mode: "photo", hasPhoto: false, manual: null };
      var parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object"
        ? parsed
        : { mode: "photo", hasPhoto: false, manual: null };
    } catch (err) {
      return { mode: "photo", hasPhoto: false, manual: null };
    }
  }

  function writeScheduleState(state) {
    if (!global.sessionStorage) return;
    global.sessionStorage.setItem(SCHEDULE_KEY, JSON.stringify(state || {}));
  }

  function clearScheduleState() {
    if (!global.sessionStorage) return;
    global.sessionStorage.removeItem(SCHEDULE_KEY);
  }

  function getReportedIds() {
    return readJsonArray(REPORTS_KEY);
  }

  function addReport(id) {
    if (!id) return getReportedIds();
    var ids = getReportedIds().filter(function (x) {
      return x !== id;
    });
    ids.unshift(id);
    if (!global.sessionStorage) return ids;
    global.sessionStorage.setItem(REPORTS_KEY, JSON.stringify(ids));
    return ids;
  }

  function hasReport(id) {
    return getReportedIds().indexOf(id) !== -1;
  }

  function scheduleWhyLine(question) {
    var q = String(question || "").trim();
    if (!q) return "Fits your free time.";
    return "Fits your free time: " + q;
  }

  var SCHEDULE_CLASH_LINE = "Overlaps a busy block";

  function myClasses(data) {
    var list = data && Array.isArray(data.classes) ? data.classes : [];
    return list
      .map(function (c) {
        return String(c || "").trim();
      })
      .filter(Boolean);
  }

  function sessionInMyClasses(session, data) {
    var roster = myClasses(data);
    if (roster.length === 0) return true;
    var course = String(session && session.course || "").trim();
    return roster.indexOf(course) !== -1;
  }

  function upcomingSessions(sessions, data) {
    var nowText = data && data.now;
    return (sessions || []).filter(function (session) {
      return session && !isSessionOver(session, nowText);
    });
  }

  // Discovery lists hide past Sessions, but keep ones the Student already RSVP'd to.
  function discoverySessions(sessions, data) {
    var nowText = data && data.now;
    return (sessions || []).filter(function (session) {
      if (!session || !String(session.course || "").trim()) return false;
      if (hasRsvp(session.id)) return true;
      return !isSessionOver(session, nowText);
    });
  }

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
        interval.start < constraint.to.minutes &&
        interval.end > constraint.from.minutes
      );
    }
    return false;
  }

  function intervalsOverlap(a, b) {
    return Boolean(a && b && a.start < b.end && a.end > b.start);
  }

  function parseFreeBusyDetail(detail) {
    var text = String(detail || "").trim();
    var match = text.match(
      new RegExp(
        "^" +
          SCHEDULE_DAY_TOKEN +
          "\\s+(\\d{1,2}:\\d{2})\\s*(AM|PM)?\\s*[\\u2013\\-]\\s*(\\d{1,2}:\\d{2})\\s*(AM|PM)$",
        "i"
      )
    );
    if (!match) return null;
    var dayName = normalizeScheduleDay(match[1]);
    if (!dayName) return null;
    var endAmpm = match[5];
    var startAmpm = match[3] || endAmpm;
    var startMins = clockToMinutes(match[2], startAmpm);
    var endMins = clockToMinutes(match[4], endAmpm);
    if (startMins == null || endMins == null) return null;
    var base = dayIndex(dayName) * 24 * 60;
    return { start: base + startMins, end: base + endMins };
  }

  function manualFreeWindow(manual) {
    if (!manual) return null;
    var from = parseScheduleEndpoint(manual.day + " " + manual.from);
    var to = parseScheduleEndpoint(manual.day + " " + manual.to);
    if (!from || !to || to.minutes <= from.minutes) return null;
    return { start: from.minutes, end: to.minutes };
  }

  function scheduleWindows(mode, manual) {
    if (mode === "manual") {
      var free = manualFreeWindow(manual);
      return { free: free ? [free] : [], busy: [] };
    }
    var free = [];
    var busy = [];
    DEMO_FREEBUSY.forEach(function (block) {
      var interval = parseFreeBusyDetail(block.detail);
      if (!interval) return;
      if (String(block.label || "").toLowerCase() === "busy") busy.push(interval);
      else free.push(interval);
    });
    return { free: free, busy: busy };
  }

  function sessionOverlapsBusy(session, busy) {
    var interval = parseWhen(session && session.when);
    if (!interval) return false;
    return (busy || []).some(function (block) {
      return intervalsOverlap(interval, block);
    });
  }

  function sessionFitsFreeWindows(session, free) {
    var interval = parseWhen(session && session.when);
    if (!interval) return false;
    if (!free || free.length === 0) return true;
    return free.some(function (block) {
      return intervalsOverlap(interval, block);
    });
  }

  function scheduleAvailabilityNote(mode) {
    return mode === "manual" ? SCHEDULE_MANUAL_NOTE : SCHEDULE_PHOTO_NOTE;
  }

  function scheduleView(data, question, hasSchedule, opts) {
    opts = opts || {};
    var mode = opts.mode === "manual" ? "manual" : "photo";
    var manual = opts.manual || null;
    var note = scheduleAvailabilityNote(mode);
    var asked = Boolean(String(question || "").trim());
    if (!hasSchedule) {
      return {
        sessions: [],
        clashes: [],
        message: asked ? SCHEDULE_NEEDS_PHOTO : null,
        note: null,
        why: null,
        clashLine: null,
      };
    }
    var constraint = parseScheduleQuestion(question);
    if (constraint.kind === "needs-day") {
      return {
        sessions: [],
        clashes: [],
        message: SCHEDULE_NEEDS_DAY,
        note: note,
        why: null,
        clashLine: null,
      };
    }
    var windows = scheduleWindows(mode, manual);
    var rosterPool = upcomingSessions(allSessions(data), data).filter(function (
      session
    ) {
      return (
        session &&
        String(session.course || "").trim() &&
        sessionInMyClasses(session, data)
      );
    });
    var sessions = rosterPool.filter(function (session) {
      return (
        sessionFitsSchedule(session, constraint) &&
        !sessionOverlapsBusy(session, windows.busy) &&
        sessionFitsFreeWindows(session, windows.free)
      );
    });
    var clashes = rosterPool.filter(function (session) {
      return sessionOverlapsBusy(session, windows.busy);
    });
    if (sessions.length === 0) {
      return {
        sessions: [],
        clashes: clashes,
        message: SCHEDULE_NO_MATCH,
        note: note,
        why: null,
        clashLine: clashes.length ? SCHEDULE_CLASH_LINE : null,
      };
    }
    return {
      sessions: sessions,
      clashes: clashes,
      message: null,
      note: note,
      why: scheduleWhyLine(question),
      clashLine: clashes.length ? SCHEDULE_CLASH_LINE : null,
    };
  }

  function freebusyHtml(mode, manual) {
    if (mode === "manual") {
      var free = manualFreeWindow(manual);
      if (!free || !manual) return "";
      var detail =
        manual.day + " " + manual.from + "–" + manual.to;
      return (
        "<li><strong>Free</strong> " + escapeHtml(detail) + "</li>"
      );
    }
    return DEMO_FREEBUSY.map(function (block) {
      return (
        "<li><strong>" +
        escapeHtml(block.label) +
        "</strong> " +
        escapeHtml(block.detail) +
        "</li>"
      );
    }).join("");
  }

  function readManualFreeTimes(root) {
    var day = ((root.querySelector("[data-schedule-free-day]") || {}).value || "").trim();
    var from = ((root.querySelector("[data-schedule-free-from]") || {}).value || "").trim();
    var to = ((root.querySelector("[data-schedule-free-to]") || {}).value || "").trim();
    if (!day || !from || !to) return null;
    return { day: day, from: from, to: to };
  }

  function manualQuestion(manual) {
    if (!manual) return "";
    return (
      "from " +
      manual.day +
      " " +
      manual.from +
      " to " +
      manual.day +
      " " +
      manual.to
    );
  }

  function renderSchedule(root, data) {
    var mount = root.querySelector("[data-schedule-results]");
    if (!mount) return;
    var needEl = root.querySelector("[data-schedule-need]");
    var photoEl = root.querySelector("[data-schedule-photo]");
    var freebusy = root.querySelector("[data-schedule-freebusy]");
    var freebusyList = root.querySelector("[data-schedule-freebusy-list]");
    var state = readScheduleState();
    var mode = state.mode === "manual" ? "manual" : "photo";
    var question = needEl ? needEl.value : "";
    var hasPhoto = Boolean(
      (photoEl && photoEl.files && photoEl.files.length > 0) || state.hasPhoto
    );
    var manual = mode === "manual" ? readManualFreeTimes(root) : null;
    if (mode === "manual" && manual && !String(question || "").trim()) {
      question = manualQuestion(manual);
    }
    var hasSchedule = mode === "manual" ? Boolean(manual) : hasPhoto;
    if (freebusy) {
      freebusy.hidden = !hasSchedule;
      if (freebusyList && hasSchedule) {
        freebusyList.innerHTML = freebusyHtml(mode, manual);
      }
    }
    var view = scheduleView(data, question, hasSchedule, {
      mode: mode,
      manual: manual,
    });
    var html = "";
    var roster = myClasses(data);
    if (roster.length && hasSchedule) {
      html +=
        '<p class="schedule-note">Checked against your classes: ' +
        escapeHtml(roster.join(", ")) +
        "</p>";
    }
    if (view.message) {
      html +=
        '<p class="schedule-message">' + escapeHtml(view.message) + "</p>";
    }
    if (view.sessions.length) {
      html += '<h2 class="section-title">Matches</h2>';
      html += view.sessions
        .map(function (session) {
          return cardHtml(session, new URLSearchParams(), null, view.why);
        })
        .join("");
    }
    if (view.clashes && view.clashes.length) {
      html += '<h2 class="section-title">Conflicts</h2>';
      html += view.clashes
        .map(function (session) {
          return cardHtml(session, new URLSearchParams(), null, null, {
            clash: true,
          });
        })
        .join("");
    }
    if (view.note) {
      html += '<p class="schedule-note">' + escapeHtml(view.note) + "</p>";
    }
    mount.innerHTML = html;
  }

  function setScheduleMode(root, mode) {
    var photoField = root.querySelector("[data-schedule-photo-field]");
    var manualField = root.querySelector("[data-schedule-manual-field]");
    var buttons = root.querySelectorAll("[data-schedule-mode]");
    var next = mode === "manual" ? "manual" : "photo";
    for (var i = 0; i < buttons.length; i++) {
      var pressed = buttons[i].getAttribute("data-schedule-mode") === next;
      buttons[i].setAttribute("aria-pressed", pressed ? "true" : "false");
    }
    if (photoField) photoField.hidden = next === "manual";
    if (manualField) manualField.hidden = next !== "manual";
    var state = readScheduleState();
    state.mode = next;
    writeScheduleState(state);
  }

  function bindSchedule(root, data) {
    var needEl = root.querySelector("[data-schedule-need]");
    var photoEl = root.querySelector("[data-schedule-photo]");
    var consent = root.querySelector("[data-schedule-consent-check]");
    var gated = root.querySelector("[data-schedule-gated]");
    var deleteBtn = root.querySelector("[data-schedule-delete]");
    var modeBtns = root.querySelectorAll("[data-schedule-mode]");
    var manualInputs = root.querySelectorAll(
      "[data-schedule-free-day], [data-schedule-free-from], [data-schedule-free-to]"
    );

    function refresh() {
      renderSchedule(root, data);
    }

    function applyConsent() {
      var ok = Boolean(consent && consent.checked);
      if (gated) gated.hidden = !ok;
      if (ok) refresh();
      else if (root.querySelector("[data-schedule-results]")) {
        root.querySelector("[data-schedule-results]").innerHTML = "";
      }
    }

    if (consent) {
      consent.addEventListener("change", applyConsent);
    }
    for (var m = 0; m < modeBtns.length; m++) {
      modeBtns[m].addEventListener("click", function (event) {
        var btn = event.currentTarget;
        setScheduleMode(root, btn.getAttribute("data-schedule-mode"));
        refresh();
      });
    }
    if (needEl) {
      needEl.addEventListener("input", refresh);
      needEl.addEventListener("change", refresh);
    }
    if (photoEl) {
      photoEl.addEventListener("change", function () {
        var state = readScheduleState();
        state.hasPhoto = Boolean(photoEl.files && photoEl.files.length > 0);
        state.mode = "photo";
        writeScheduleState(state);
        refresh();
      });
    }
    for (var i = 0; i < manualInputs.length; i++) {
      manualInputs[i].addEventListener("change", function () {
        var state = readScheduleState();
        state.mode = "manual";
        state.manual = readManualFreeTimes(root);
        writeScheduleState(state);
        refresh();
      });
    }
    if (deleteBtn) {
      deleteBtn.addEventListener("click", function () {
        clearScheduleState();
        if (photoEl) photoEl.value = "";
        var day = root.querySelector("[data-schedule-free-day]");
        var from = root.querySelector("[data-schedule-free-from]");
        var to = root.querySelector("[data-schedule-free-to]");
        if (day) day.value = "";
        if (from) from.value = "";
        if (to) to.value = "";
        setScheduleMode(root, "photo");
        refresh();
      });
    }

    var state = readScheduleState();
    setScheduleMode(root, state.mode || "photo");
    applyConsent();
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
        heading: "My RSVPs",
        sessions: rsvps
          .map(function (id) {
            return byId[id];
          })
          .filter(Boolean),
      };
    }

    var list = upcomingSessions(
      appendList.concat(
        sessions.filter(function (s) {
          return s && !s.scheduleSample;
        })
      ),
      data
    );

    return { heading: "Recently made", sessions: list.slice(0, 5) };
  }

  function allSessionsList(data) {
    return upcomingSessions(
      allSessions(data).filter(function (session) {
        return session && String(session.course || "").trim();
      }),
      data
    );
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
    var pool = upcomingSessions(allSessions(data), data).filter(function (
      session
    ) {
      return (
        session &&
        String(session.course || "").trim() &&
        sessionInMyClasses(session, data)
      );
    });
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
    var sessions = discoverySessions(applyFilters(pool, params), data);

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

  function updatedAtHtml(session) {
    if (!session || !session.updatedAt) return "";
    return (
      '<p class="session-updated">Last updated ' +
      escapeHtml(session.updatedAt) +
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
    var title = sessionDisplayName(session);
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
    var subject =
      title && title !== String(session.course || "").trim()
        ? '<p class="session-detail__subject">' + escapeHtml(title) + "</p>"
        : "";
    return (
      '<div class="session-detail">' +
      '<h1 class="page-title session-detail__title">' +
      escapeHtml(session.course) +
      "</h1>" +
      subject +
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
      updatedAtHtml(session) +
      "</div>"
    );
  }

  function cardHtml(session, params, statusLabel, whyLine, opts) {
    if (!session || !String(session.course || "").trim()) return "";
    opts = opts || {};
    var kindClass =
      session.kind === "Student-run"
        ? "session-card__chip--student-run"
        : "session-card__chip--official";
    var topic = topicHtml(session);
    var title = sessionDisplayName(session);
    var subject =
      title && title !== String(session.course || "").trim()
        ? '<p class="session-card__subject">' + escapeHtml(title) + "</p>"
        : "";
    var format =
      session.kind === "Official" &&
      (session.format === "Overview" || session.format === "Drop-in")
        ? '<span class="session-card__format">' +
          escapeHtml(session.format) +
          "</span>"
        : "";
    var clashLine = opts.clash
      ? '<p class="session-card__clash">' + escapeHtml(SCHEDULE_CLASH_LINE) + "</p>"
      : "";
    return (
      '<article class="session-card' +
      (opts.clash ? " session-card--clash" : "") +
      '">' +
      '<a class="session-card__link" href="' +
      sessionHref(session, params || new URLSearchParams()) +
      '">' +
      '<h2 class="session-card__title">' +
      escapeHtml(session.course) +
      "</h2>" +
      subject +
      '<span class="session-card__chip ' +
      kindClass +
      '">' +
      escapeHtml(session.kind) +
      "</span>" +
      format +
      (statusLabel
        ? '<p class="session-card__status">' + escapeHtml(statusLabel) + "</p>"
        : "") +
      clashLine +
      (whyLine
        ? '<p class="session-card__why">' + escapeHtml(whyLine) + "</p>"
        : "") +
      '<p class="session-card__when">' +
      escapeHtml(session.when) +
      "</p>" +
      '<p class="session-card__where">' +
      escapeHtml(session.where) +
      "</p>" +
      topic +
      updatedAtHtml(session) +
      "</a>" +
      "</article>"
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

  var REPORT_AFTER_START = "Report available after the session starts";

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

  function showToast(root, message) {
    var toast = root.querySelector("[data-toast]");
    if (!toast) return;
    toast.hidden = false;
    toast.textContent = message || "";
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
      "<div><dt>Class</dt><dd>" +
      escapeHtml(fields.course || fields.name || "") +
      "</dd></div><div><dt>Format</dt><dd>" +
      escapeHtml(fields.format || "") +
      "</dd></div><div><dt>When</dt><dd>" +
      escapeHtml(fields.when) +
      "</dd></div><div><dt>Location</dt><dd>" +
      escapeHtml(fields.where) +
      "</dd></div><div><dt>Details</dt><dd>" +
      escapeHtml(fields.topicOutline || "") +
      "</dd></div><div><dt>Session maker</dt><dd>" +
      escapeHtml(email || "") +
      "</dd></div>";
  }

  function attendedRowHtml(session, data) {
    if (!session || !String(session.course || "").trim()) return "";
    var label = rsvpStatusLabel(session, data) || "You went";
    var reported = hasReport(session.id);
    var actions;
    if (reported) {
      actions = '<p class="report-status">Report submitted</p>';
    } else if (canReportSession(session, data)) {
      actions =
        '<button type="button" class="btn btn-secondary" data-attended-report="' +
        escapeHtml(session.id) +
        '">Report</button>';
    } else {
      actions =
        '<p class="report-status">' + escapeHtml(REPORT_AFTER_START) + "</p>";
    }
    return (
      '<article class="attended-row" data-attended-id="' +
      escapeHtml(session.id) +
      '">' +
      '<div class="attended-row__body">' +
      '<h2 class="attended-row__title">' +
      escapeHtml(session.course) +
      "</h2>" +
      (sessionDisplayName(session) !== String(session.course || "").trim()
        ? '<p class="attended-row__subject">' +
          escapeHtml(sessionDisplayName(session)) +
          "</p>"
        : "") +
      '<p class="session-card__status">' +
      escapeHtml(label) +
      "</p>" +
      '<p class="session-card__when">' +
      escapeHtml(session.when) +
      "</p>" +
      '<p class="session-card__where">' +
      escapeHtml(session.where) +
      "</p>" +
      updatedAtHtml(session) +
      "</div>" +
      '<div class="attended-row__actions">' +
      '<a class="btn btn-secondary" href="' +
      sessionHref(session, new URLSearchParams()) +
      '">Open</a>' +
      actions +
      "</div>" +
      "</article>"
    );
  }

  function renderAttended(root, data) {
    var mount = root.querySelector("[data-attended-list]");
    if (!mount) return;
    var ids = getRsvpIds();
    if (ids.length === 0) {
      mount.innerHTML =
        '<p class="schedule-message">No RSVPs yet. RSVP from a session, then come back here to report if needed.</p>' +
        '<p class="schedule-search-note"><a href="search.html">Find a session</a></p>';
      return;
    }
    var rows = ids
      .map(function (id) {
        return findSessionById(data, id);
      })
      .filter(Boolean)
      .map(function (session) {
        return attendedRowHtml(session, data);
      });
    mount.innerHTML =
      (rows.length
        ? rows.join("")
        : '<p class="schedule-message">No RSVPs yet.</p>') +
      '<p class="schedule-search-note"><a href="search.html">Back to Find a session</a></p>';

    var buttons = mount.querySelectorAll("[data-attended-report]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        var id = event.currentTarget.getAttribute("data-attended-report");
        var session = findSessionById(data, id);
        if (!canReportSession(session, data)) return;
        var ok = global.confirm(
          "Report this Session for honor-code or safety concerns?"
        );
        if (!ok) return;
        addReport(id);
        showToast(root, "Report submitted");
        renderAttended(root, data);
      });
    }
  }

  function bindPublish(root, data) {
    var form = root.querySelector("[data-publish-form]");
    var dialog = root.querySelector("[data-publish-dialog]");
    if (!form || !dialog) return;
    var pending = null;

    fillPublishNames(root, data);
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
    } else if (page === "attended") {
      renderAttended(doc, data);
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
    isSessionStarted: isSessionStarted,
    canReportSession: canReportSession,
    REPORT_AFTER_START: REPORT_AFTER_START,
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
    SCHEDULE_MANUAL_NOTE: SCHEDULE_MANUAL_NOTE,
    SCHEDULE_NEEDS_DAY: SCHEDULE_NEEDS_DAY,
    SCHEDULE_NEEDS_PHOTO: SCHEDULE_NEEDS_PHOTO,
    SCHEDULE_NO_MATCH: SCHEDULE_NO_MATCH,
    SCHEDULE_CLASH_LINE: SCHEDULE_CLASH_LINE,
    DEMO_FREEBUSY: DEMO_FREEBUSY,
    scheduleWhyLine: scheduleWhyLine,
    scheduleWindows: scheduleWindows,
    freebusyHtml: freebusyHtml,
    sessionOverlapsBusy: sessionOverlapsBusy,
    myClasses: myClasses,
    sessionInMyClasses: sessionInMyClasses,
    upcomingSessions: upcomingSessions,
    discoverySessions: discoverySessions,
    addReport: addReport,
    hasReport: hasReport,
    clearScheduleState: clearScheduleState,
    readScheduleState: readScheduleState,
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
    sessionDisplayName: sessionDisplayName,
    attendedRowHtml: attendedRowHtml,
    renderAttended: renderAttended,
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
