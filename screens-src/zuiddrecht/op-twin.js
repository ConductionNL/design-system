/* The OpenProject twin's shared runtime (9 November 2026, ADR 0039). OpHeader loads it on every OpenProject board,
   after op-registry.js (window.OPREG: every project and work item of Schleswig-Holstein, built from
   registry/op-registry.json).
   - A store: a work item's status, due date and iteration as people change them, kept in this browser
     (localStorage), so a card dragged on one board shows its new place and state on every other board, list and page.
   - Links: every work item key on a page opens that work item in its project (OpWorkItem), and a project name in an
     empty link opens its project page (its own page, or PfProject).
   - Drag: a board marks its cards with data-wi="KEY" and its columns with data-drop-status, data-drop-iter or
     data-drop-due; OPT.board(root) makes the cards draggable, files them where the store says, and saves every drop.
   - Sync: an element with data-wi-field="status" (or "due", "iter") and data-wi="KEY" shows the stored value. */
(function () {
  if (window.OPT) return;
  // Three worlds with their own keys: the European Commission's boards (OpEc...) and those of the Ministry of Digital
  // Affairs (OpMin..., 12 November 2026) use their own registry and store. The ministry is an EC-like world: its pages
  // have the same rules, with OpMin in place of OpEc.
  var MIN = /\/OpMin[A-Z]/.test(location.pathname);
  var EC = MIN || /\/OpEc[A-Z]/.test(location.pathname);
  var PFX = MIN ? 'OpMin' : 'OpEc';
  var REG = (MIN ? window.OPREG_MIN : EC ? window.OPREG_EC : window.OPREG) || { projects: {}, items: {} };
  var KEY = MIN ? 'op-twin-items-min' : EC ? 'op-twin-items-ec' : 'op-twin-items';
  var PAGES = { OpWorkItem: PFX + 'WorkItem', PfProject: PFX + 'Project', PfProjectBoard: PFX + 'ProjectBoard', PfProjectModule: PFX + 'ProjectModule', OpAllWorkItems: PFX + 'WorkItems', PfPortfolios: PFX + 'Portfolios' };
  var ME0 = MIN ? 'Sophia Kovač' : EC ? 'Henrik Lund' : 'Olivia Brandt';
  var EXT = /\.dc\.html$/.test(location.pathname) ? '.dc.html' : '.html';
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { return {}; } }
  function save(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private window: changes last this page */ } }
  var mem = load();
  // Work items made with Create work item: kept in this browser, part of the registry from then on.
  var NEW = KEY + '-new';
  function loadNew() { try { return JSON.parse(localStorage.getItem(NEW) || '{}') || {}; } catch (e) { return {}; } }
  (function () { var made = loadNew(); Object.keys(made).forEach(function (k) { if (!REG.items[k]) REG.items[k] = made[k]; }); })();
  // Projects made with New project, kept the same way.
  var NEWP = KEY + '-projects';
  function loadNewP() { try { return JSON.parse(localStorage.getItem(NEWP) || '{}') || {}; } catch (e) { return {}; } }
  // A project made here with the name and kind of one the registry got later (My tasks, 14 November 2026) is that one:
  // its work items move into it, and it is not listed twice.
  var SAMEP = {};
  (function () {
    var byNK = {}; Object.keys(REG.projects).forEach(function (k) { var q = REG.projects[k]; byNK[q.name + '|' + q.kind] = q.id; });
    var made = loadNewP(); Object.keys(made).forEach(function (k) { var tw = byNK[made[k].name + '|' + made[k].kind]; if (tw && String(tw) !== k) { SAMEP[k] = tw; return; } if (!REG.projects[k]) REG.projects[k] = made[k]; });
    Object.keys(REG.items).forEach(function (k) { var it = REG.items[k]; if (SAMEP[String(it.project)]) it.project = SAMEP[String(it.project)]; });
  })();
  // OpenProject's numbers (#58412) stand for keys on boards drawn before the keys: the registry knows both.
  var NUMS = {}; Object.keys(REG.nums || {}).forEach(function (n) { NUMS[n] = REG.nums[n]; });
  Object.keys(REG.items).forEach(function (k) { if (REG.items[k].num) NUMS[String(REG.items[k].num)] = k; });
  function keyOf(v) { v = String(v || '').trim(); var m = /^#?(\d{5})$/.exec(v); return m ? (NUMS[m[1]] || '') : v; }
  function normalise(root) {
    if (!root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-wi]'), function (c) {
      var k = keyOf(c.getAttribute('data-wi'));
      if (k !== c.getAttribute('data-wi')) c.setAttribute('data-wi', k);
    });
  }
  var listeners = [];

  // Statuses as boards show them: every status of the registry falls in one column.
  var COLUMNS = ['New', 'In development', 'In review', 'On hold', 'Done'];
  function column(raw) {
    var s = String(raw || '').toLowerCase();
    if (!s) return 'New';
    if (/done|closed|accepted|^met|decided|approved|resolved|live|100 %/.test(s)) return 'Done';
    if (/hold|blocked|clarification|late|risk/.test(s)) return 'On hold';
    if (/review|waiting|approval|scoring|ready for decision/.test(s)) return 'In review';
    if (/develop|progress|implement|analy|% done|executing|track|open|owned|mitigat/.test(s)) return 'In development';
    return 'New';
  }
  function page(name, q) { return (EC && PAGES[name] ? PAGES[name] : name) + EXT + (q ? '?' + q : ''); }
  function project(id) { return REG.projects[String(id)] || null; }
  // The pages show at 90 % (9 November 2026): the root is zoomed, so pointer and box measures, which come in screen
  // pixels, are divided by the zoom before they become CSS pixels.
  // the ministry at 100 % (20 November 2026, ADR 0039): closer to classic OpenProject, text at 15px instead of 13.5px
  var ZOOM = 1;
  function Z() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }
  function item(key) {
    var base = REG.items[key];
    if (!base) return null;
    var o = {}; for (var k in base) o[k] = base[k];
    var ch = fresh(key, mem[key]) || {};
    for (var c in ch) o[c] = ch[c];
    // a work item may name its column in the registry (14 November 2026): where its own status word (Waiting, Open)
    // reads otherwise, the board follows the OpenProject status of Work items
    o.column = ch.status ? column(ch.status) : (base.column || column(base.status));
    o.changed = !!mem[key];
    return o;
  }
  // Activity (11 November 2026): every change through set() is written to a log, field, old and new value, who and
  // when, so the Activity tab of the work item pane can show it as OpenProject's journal does.
  var LOG = KEY + '-log', TRACKED = { title: 'Subject', status: 'Status', assignee: 'Assignee', accountable: 'Accountable', desc: 'Description', priority: 'Priority', start: 'Start', due: 'Due', iter: 'Iteration', sprint: 'Sprint', bucket: 'Backlog bucket', type: 'Type', work: 'Work', remaining: 'Remaining work', done: '% Complete', spent: 'Spent time' };
  var MEN = ME0;
  function loadLog() { try { return JSON.parse(localStorage.getItem(LOG) || '{}') || {}; } catch (e) { return {}; } }
  function logOf(key) { return loadLog()[key] || []; }
  function set(key, patch) {
    mem = load();
    var cur = mem[key] || {};
    var before = item(key) || {}, lg = loadLog(), when = new Date().toISOString();
    Object.keys(patch).forEach(function (f) {
      if (!TRACKED[f]) return;
      var was = f === 'status' ? (before.status || before.column) : before[f];
      if (String(was || '') === String(patch[f] || '')) return;
      (lg[key] = lg[key] || []).push({ at: when, by: MEN, f: f, from: was || '', to: patch[f] || '' });
    });
    try { localStorage.setItem(LOG, JSON.stringify(lg)); } catch (e) {}
    for (var k in patch) cur[k] = patch[k];
    cur.at = new Date().toISOString();
    mem[key] = cur; save(mem);
    listeners.forEach(function (fn) { try { fn(key, cur); } catch (e) {} });
    sync(document);
  }
  function reset(key) { mem = load(); if (key) delete mem[key]; else mem = {}; save(mem); listeners.forEach(function (fn) { fn(key); }); sync(document); }
  function on(fn) { listeners.push(fn); }
  function changes(key) { return fresh(key, load()[key]) || null; }
  // The registry wins over an older change in this browser (14 November 2026): a registry item may say which fields
  // were set again on purpose, and when (edited: { at, fields }); a change made here before then no longer counts for
  // those fields. So the key results' quarters show even where someone dragged them earlier.
  function fresh(key, ch) {
    var ed = (REG.items[key] || {}).edited; if (!ch || !ed || !ed.at || !ch.at || ch.at >= ed.at) return ch;
    var o = {}; for (var k in ch) if ((ed.fields || []).indexOf(k) === -1) o[k] = ch[k]; return o;
  }
  window.addEventListener('storage', function (e) { if (e.key === KEY) { mem = load(); listeners.forEach(function (fn) { fn(null); }); sync(document); } });

  function projectHref(id) {
    var p = project(id);
    if (!p) return '#';
    return p.page ? p.page.replace(/\.dc\.html$/, EXT) : page('PfProject', 'p=' + p.id);
  }
  function itemHref(key) { return page('OpWorkItem', 'key=' + encodeURIComponent(key)); }
  function boardHref(id) { return page('PfProjectBoard', 'p=' + id); }
  function children(key) { return Object.keys(REG.items).filter(function (k) { return REG.items[k].parent === key; }).sort(byKey); }
  function ancestors(key) { var out = [], k = (REG.items[key] || {}).parent; while (k && REG.items[k] && out.length < 12) { out.unshift(k); k = REG.items[k].parent; } return out; }
  function projectChain(id) { var out = [], p = project(id); while (p && out.length < 8) { out.unshift(p); p = p.parent ? project(p.parent) : null; } return out; }
  function subprojects(id) { return Object.keys(REG.projects).map(function (k) { return REG.projects[k]; }).filter(function (p) { return String(p.parent) === String(id); }); }
  function below(id) { var all = [Number(id)]; subprojects(id).forEach(function (p) { all = all.concat(below(p.id)); }); return all; }
  // ---- Delivery of a project and the projects under it (16 November 2026, ADR 0039): one row per project with its
  // next release, open pull requests, pipelines, tests, alerts, deploys and what is in production. The ministry's
  // delivery comes from its registry (REG.delivery, as the global Delivery page has it); a project it does not name, and
  // the other worlds, are drawn from the plan as before. Used by a project's Delivery page and the Delivery widgets.
  var DVMON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function dvDate(v) {
    v = String(v || ''); var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(v); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(v); if (m && DVMON[m[2]] !== undefined) return new Date(m[3] ? +m[3] : (DVMON[m[2]] < 6 ? 2027 : 2026), DVMON[m[2]], +m[1]);
    m = /^I(\d)$/.exec(v); if (m) return new Date(2026, 9, 23 + (m[1] - 1) * 14);
    m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(v); if (m && DVMON[m[1]] !== undefined) return new Date(+m[2], DVMON[m[1]] + 1, 0);
    return null;
  }
  function dvFmt(x) { return x ? x.getDate() + ' ' + Object.keys(DVMON)[x.getMonth()] + (x.getFullYear() !== 2026 ? ' ' + x.getFullYear() : '') : '–'; }
  function dvHash(t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 9973; return n; }
  function mdaRepo(q) { return 'mda/' + ({ 'Workplace': 'workplace', 'Mail and calendar': 'mail', 'Identity and access': 'identity', 'Sovereign platform': 'platform', 'Chat and video': 'chat', 'Operations and support': 'operations' }[q.name] || q.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')); }
  function deliveryRows(pid) {
    var TD = new Date(2026, 10, 12), WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], OV = MIN && REG.delivery ? REG.delivery.ov || {} : {}, rows = [];
    (function walk(id, level) {
      var q = project(id); if (!q) return;
      var own = itemsOf(id, false), classic = /Waterfall|PRINCE2|PM²/.test(q.way || '') && !/Agile/.test(q.way || ''), h = dvHash(q.name);
      var rel = own.filter(function (it) { return (it.type === 'Milestone' || /release|go-live|cut-over|launch/i.test(it.title)) && dvDate(it.due) && dvDate(it.due) >= TD; }).sort(function (a, b) { return dvDate(a.due) - dvDate(b.due); })[0];
      var state = classic ? (h % 2 ? 'No pipeline' : 'Rehearsal planned') : ['Healthy', 'Healthy', '1 failing', 'Running'][h % 4];
      var started = !classic && state !== 'Running' || h % 3 === 0;
      var r = { q: q, level: level, classic: classic, rel: rel, relLabel: rel ? rel.title + ' · ' + WD[dvDate(rel.due).getDay()] + ' ' + dvFmt(dvDate(rel.due)) : '–',
        prs: classic ? 0 : h % 7, state: state, tests: started && !classic ? 70 + h % 28 : null, alerts: state === '1 failing' ? 1 : 0,
        deploys: classic ? 'Cut-overs' : /Kanban/.test(q.way || '') ? 'Twice a week' : /team|train/i.test(q.kind) || /Scrum|SAFe/.test(q.way || '') ? 'Every 2 weeks' : 'Monthly',
        prod: classic ? (h % 2 ? 'old system' : 'None yet') : (h % 3 ? (q.code || q.name.split(' ')[0]).toLowerCase() + '-' + (1 + h % 3) + '.' + (h % 9) : 'None yet'),
        repo: MIN ? mdaRepo(q) : (EC ? 'digit/' : 'schleswig-holstein/') + q.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') };
      var o = OV[String(q.id)];
      if (o) { r.relLabel = o[0]; r.prs = o[1]; r.state = o[2]; r.tests = /^\d/.test(o[3]) ? parseInt(o[3], 10) : null; r.alerts = o[4]; r.deploys = o[5]; r.prod = o[6]; r.classic = false; r.fromRegistry = true; }
      rows.push(r);
      subprojects(id).forEach(function (c) { walk(c.id, level + 1); });
    })(pid, 0);
    return rows;
  }
  // ---- Budgets of 2026 (16 November 2026, ADR 0039), as the global Finances page has them (REG.finance, in thousands of
  // euros): budget, spent and forecast, what is left after the forecast, and the state by the rule of Finances: over budget
  // when the forecast is over the budget, tight when less than 2 % is left.
  function financeOf(pid) {
    var f = MIN && REG.finance && REG.finance[String(pid)]; if (!f) return null;
    var left = f[1] - f[3], state = left < 0 ? 'Over budget' : left / f[1] < 0.02 ? 'Tight' : 'On track';
    return { id: Number(pid), fund: f[0], budget: f[1], spent: f[2], forecast: f[3], left: left, state: state, why: f[4] || '' };
  }
  // ---- The ministry's notifications (16 November 2026, ADR 0039), for Sophia Kovač: the ones in the registry and a date
  // alert for every open work item she holds or watches that is due within five days or overdue. What you read is kept in
  // this browser. OpMinNotifications draws them; the bell in the header says how many are new.
  var NREAD = KEY + '-min-notes';
  function notesRead() { try { return JSON.parse(localStorage.getItem(NREAD) || '{}') || {}; } catch (e) { return {}; } }
  // the Commission has its own too (20 November 2026), for Henrik Lund, drawn by OpEcNotifications
  function minNotes() {
    if (!EC) return [];
    var TD = new Date(2026, 10, 12), rd = notesRead(), W = REG.watching || [], DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var out = (REG.notifications || []).map(function (x) { var o = {}; for (var k in x) o[k] = x[k]; return o; });
    Object.keys(REG.items).forEach(function (k) {
      var it = item(k); if (!it || it.column === 'Done' || /^(Done|Closed|Decided|Resolved)$/.test(it.status || '')) return;
      if (it.assignee !== ME0 && W.indexOf(k) === -1) return;
      var d = dvDate(it.due); if (!d) return;
      var days = Math.round((d - TD) / 864e5); if (days > 5) return;
      out.push({ id: 'date-' + k, reason: 'date', product: 'OpenProject', by: 'Date alert', item: k, title: days < 0 ? 'Overdue by ' + (-days) + (days === -1 ? ' day' : ' days') : days === 0 ? 'Due today' : 'Due in ' + days + (days === 1 ? ' day' : ' days'),
        text: it.title + ' is due on ' + DAYS[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()] + '.', day: '2026-11-12', time: '07:00', action: 'Open', read: false, alert: true });
    });
    out.forEach(function (o) { if (rd[o.id] !== undefined) o.read = !!rd[o.id]; });
    return out.sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : a.time < b.time ? 1 : -1; });
  }
  function setNoteRead(ids, on) { var rd = notesRead(); [].concat(ids).forEach(function (i) { rd[i] = on; }); try { localStorage.setItem(NREAD, JSON.stringify(rd)); } catch (e) {} bell(); try { notesWidgets(true); } catch (e) {} }
  // ---- The activity of a ministry project (28 November 2026, ADR 0039): what its Activity page shows, the work items,
  // meetings, wiki and time of the project and the projects under it, newest first; a closed project's ends on the day
  // it closed. One source for the Activity page and the Notifications widget on the project's page.
  var ACT_TODAY = new Date(2026, 10, 12), ACT_CLOSED = { 601: '24 Apr 2026', 602: '17 Jul 2026', 604: '30 Sep 2026' };
  var ACT_MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function actDate(s) { var m = /(\d{1,2}) ([A-Z][a-z]{2})[a-z]* (\d{4})/.exec(s || ''); return m ? new Date(+m[3], ACT_MON[m[2]], +m[1]) : ACT_TODAY; }
  function actHash(s) { var n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973; return n; }
  function actWiki(pid) { try { return JSON.parse(localStorage.getItem('op-min-wiki-' + pid) || '{}') || {}; } catch (e) { return {}; } }
  function activityOf(pid) {
    var p = project(pid); if (!p) return [];
    var items = itemsOf(pid, true);
    var ev = [];
    // a closed project (12 November 2026): its activity ends on the day it closed, with the closing on top
    var cl = ACT_CLOSED[String(p.id)], T0 = cl ? actDate(cl) : ACT_TODAY;
    if (T0 < ACT_TODAY) { var dc = new Date(T0.getTime()); dc.setHours(17, 30); ev.push({ k: 'wiki', d: dc, title: 'Closure report', who: p.lead, what: 'Published', lines: [p.name + ' closed at its last gate', 'Lessons learned handed to the portfolio'] }); }
    items.forEach(function (it) { var c = changes(it.key); if (c) ev.push({ k: 'item', d: new Date(c.at), it: it, who: 'You', what: 'Updated', lines: Object.keys(c).filter(function (x) { return x !== 'at'; }).map(function (x) { return (x === 'status' ? 'Status' : x) + ' changed to ' + c[x]; }) }); });
    var STATES = ['New', 'In development', 'In review', 'On hold', 'Done'];
    items.slice().sort(function (a, b) { return actHash(b.key) - actHash(a.key); }).slice(0, 14).forEach(function (it, i) {
      var day = Math.floor(i / 3), d = new Date(T0.getTime() - (day + (T0 < ACT_TODAY && T0.getDay() === 5 ? 0 : 0)) * 864e5); d.setHours(16 - (i % 3) * 3, (actHash(it.key) % 6) * 10);
      var from = STATES[Math.max(0, STATES.indexOf(it.column) - 1)];
      ev.push({ k: 'item', d: d, it: it, who: it.assignee || p.lead, what: 'Updated', lines: [from !== it.column ? 'Status changed from ' + from.toLowerCase() + ' to ' + String(it.column).toLowerCase() : 'Description changed'], note: i % 4 === 0 ? 'Can someone check this before the next ' + (/train|team/i.test(p.kind) ? 'sync' : 'review') + '? @' + (p.lead || 'the lead') : '' });
      if (i % 5 === 1) { var d2 = new Date(d.getTime() - 3600e3); ev.push({ k: 'time', d: d2, title: (1 + actHash(it.key) % 4) + ' h on ' + it.key, who: it.assignee || p.lead, what: 'Logged', lines: [it.title] }); }
    });
    [['meeting', (/Portfolio/.test(p.kind) ? 'Portfolio sync' : /train/.test(p.kind) ? 'ART sync' : 'Project review'), 'Created', 'Thursday, 10:00, ' + (4 + actHash(p.name) % 5) + ' participants', 1], ['wiki', 'Ways of working', 'Edited', 'Version ' + (3 + actHash(p.name) % 6) + ': meetings and board updated', 0]].forEach(function (x) {
      var d = new Date(T0.getTime() - x[4] * 864e5); d.setHours(9, 40); ev.push({ k: x[0], d: d, title: x[1], who: p.lead, what: x[2], lines: [x[3]] });
    });
    // Digital Sovereignty (13 November 2026): what happened in the portfolio these days, from its work items, meetings,
    // documents and wiki; your own changes to work items come on top of it.
    if (MIN && String(p.id) === '600') {
      ev = ev.filter(function (e) { return e.who === 'You'; });
      var at = function (dd, hh, mi) { return new Date(2026, 10, dd, hh, mi); };
      [[12, 16, 20, 'item', 'E-11', 'Marek Wójcik', 'Updated', ['Status changed from in development to on hold'], 'Waiting for CR-3: if the board agrees, the pilot mailboxes move one sprint later.'],
        [12, 14, 5, 'doc', 'March rollout plan.odt', 'Daniel Novak', 'Uploaded', ['Plan · linked to M-4', 'In /Ministry/Digital Sovereignty/Migration program']],
        [12, 10, 55, 'meeting', 'Portfolio sync', 'Sophia Kovač', 'Minutes published', ['KR-1 on track for the pilot of 30 November', 'CR-3 goes to the ART sync of 17 November']],
        [12, 9, 30, 'time', '3 h on M-8', 'Daniel Novak', 'Logged', ['Pilot go-live checklist with the five teams']],
        [11, 17, 10, 'item', 'CR-3', 'Marek Wójcik', 'Created', ['Start the mail move for March one sprint later', 'Impact: the mail move for March starts on 15 March instead of 1 March']],
        [11, 15, 0, 'item', 'US-7', 'Jan Kowalski', 'Updated', ['Status changed from in development to on hold']],
        [11, 11, 20, 'item', 'F-8', 'Anna Bauer', 'Updated', ['Status changed from in development to in review'], 'Ready for the sprint review on Friday 13 November.'],
        [10, 16, 45, 'item', 'CR-2', 'Claire Dubois', 'Updated', ['Cost estimate added: € 240k', 'Goes to the portfolio board of 26 November']],
        [10, 10, 0, 'wiki', 'Agifall: how we work', 'Sophia Kovač', 'Edited', ['Version 9: tolerances for the go-lives added']],
        [9, 15, 30, 'item', 'M-9', 'Hanna Virtanen', 'Updated', ['260 of 420 pilot staff trained']],
        [9, 9, 15, 'item', 'R-2', 'Marek Wójcik', 'Updated', ['Likelihood raised from medium to high'], 'The first 40 mailboxes took twice as long as planned.'],
        [9, 9, 0, 'meeting', 'Portfolio board', 'Sophia Kovač', 'Agenda set', ['Thursday 26 November, 14:00 · E-4, CR-2, CR-1, E-5']]].forEach(function (x) {
        var it = x[3] === 'item' ? item(x[4]) : null; if (x[3] === 'item' && !it) return;
        ev.push({ k: x[3], d: at(x[0], x[1], x[2]), it: it, title: it ? null : x[4], who: x[5], what: x[6], lines: x[7], note: x[8] });
      });
      // wiki pages and project settings you changed here
      var ws = actWiki(p.id); Object.keys(ws.md || {}).forEach(function (t) { ev.push({ k: 'wiki', d: new Date(), title: t, who: 'You', what: 'Edited', lines: ['Saved in this browser'] }); });
    }
    ev.sort(function (a, b) { return b.d - a.d; });
    return ev;
  }
  // The Notifications widget (28 November 2026, ADR 0039), put there and taken off with Add widget. On Home: the newest
  // of Notifications, the unread ones first; a click marks one read and opens its work item. On a project's page: the
  // newest of the project's Activity page, who did what and when; a click opens the work item or the Activity page.
  function actWidget(host, pid) {
    var q = project(pid), ev = activityOf(pid).slice(0, 6), DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function E(t, css, kids) { var e = document.createElement(t); if (css) e.style.cssText = css; (kids || []).forEach(function (k) { if (k !== null && k !== undefined) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return e; }
    function two(n) { return (n < 10 ? '0' : '') + n; }
    function when(d) { var dd = Math.round((new Date(2026, 10, 12) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 864e5); return (dd <= 0 ? '' : dd === 1 ? 'Yesterday, ' : DW[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()] + (d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : '') + ', ') + two(d.getHours()) + ':' + two(d.getMinutes()); }
    var page = String(pid) === '600' ? 'OpMinDsActivity' + EXT : 'OpMinProjectModule' + EXT + '?p=' + pid + '&m=activity';
    host.innerHTML = ''; host.setAttribute('data-notes-on', '');
    if (!ev.length) { host.appendChild(E('p', 'margin:0;padding:14px 20px;font-size:14px;color:var(--sc-work-muted,#5e6168)', ['Nothing happened in ' + (q ? q.name : 'the project') + ' yet.'])); return; }
    var ul = E('ul', 'list-style:none;margin:0;padding:0');
    ev.forEach(function (e, i) {
      var a = E('a', 'display:flex;align-items:flex-start;gap:10px;padding:10px 20px;color:var(--sc-work-ink,#1b1c1d);text-decoration:none' + (i ? ';border-top:1px solid var(--sc-work-soft,#eef0f3)' : ''));
      a.href = e.it ? itemHref(e.it.key) : page; a.setAttribute('data-activity-note', ''); a.setAttribute('data-no-link', '');
      a.addEventListener('mouseenter', function () { a.style.background = '#f6f7f9'; }); a.addEventListener('mouseleave', function () { a.style.background = ''; });
      var who = e.who || 'Someone', ini = who === 'You' ? 'SK' : who.split(' ').map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase();
      var av = E('span', 'flex:none;width:28px;height:28px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78)', [ini]); av.title = who;
      var what = who + ' · ' + String(e.what || '').toLowerCase() + ' ' + (e.it ? e.it.key + ' ' + e.it.title : e.title || '');
      var top = E('span', 'display:flex;align-items:baseline;gap:8px;min-width:0', [E('span', 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600', [what]), E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', [when(e.d)])]);
      var line = E('span', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--sc-work-text,#3d4047)', [(e.lines || [])[0] || '']);
      a.appendChild(av); a.appendChild(E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px', [top, line]));
      ul.appendChild(E('li', '', [a]));
    });
    host.appendChild(ul);
    var foot = E('a', 'display:block;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;font-weight:600;color:var(--sc-link, var(--sc-primary,#3669a5));text-decoration:none', ['All activity of ' + (q ? q.name : 'the project')]);
    foot.href = page; foot.setAttribute('data-no-link', ''); host.appendChild(foot);
  }
  function notesWidget(host, pid) {
    if (pid) return actWidget(host, pid);
    var list = minNotes(), q = null;
    var DW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    function when(n) { if (n.day === '2026-11-12') return n.time; var p = n.day.split('-'), d = new Date(+p[0], +p[1] - 1, +p[2]); return (n.day === '2026-11-11' ? 'Yesterday' : DW[d.getDay()] + ' ' + d.getDate() + ' ' + MO[d.getMonth()]) + ', ' + n.time; }
    function E(t, css, kids) { var e = document.createElement(t); if (css) e.style.cssText = css; (kids || []).forEach(function (k) { if (k !== null && k !== undefined) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return e; }
    var page = 'OpMinNotifications' + EXT;
    host.innerHTML = ''; host.setAttribute('data-notes-on', '');
    var shown = list.filter(function (n) { return !n.read; }).concat(list.filter(function (n) { return n.read; })).slice(0, 6);
    if (!shown.length) { host.appendChild(E('p', 'margin:0;padding:14px 20px;font-size:14px;color:var(--sc-work-muted,#5e6168)', [q ? 'No notifications about ' + q.name + '.' : 'No notifications.'])); return; }
    var ul = E('ul', 'list-style:none;margin:0;padding:0');
    shown.forEach(function (n, i) {
      var it = n.item && item(n.item);
      var a = E('a', 'display:flex;align-items:flex-start;gap:10px;padding:10px 20px;color:var(--sc-work-ink,#1b1c1d);text-decoration:none' + (i ? ';border-top:1px solid var(--sc-work-soft,#eef0f3)' : ''));
      a.href = it ? itemHref(n.item) : page; a.setAttribute('data-note', n.id); a.setAttribute('data-no-link', '');
      a.addEventListener('click', function () { setNoteRead(n.id, true); });
      a.addEventListener('mouseenter', function () { a.style.background = '#f6f7f9'; }); a.addEventListener('mouseleave', function () { a.style.background = ''; });
      var ini = n.alert ? '' : String(n.by || '').split(' ').map(function (w) { return w[0] || ''; }).join('').slice(0, 2).toUpperCase();
      var av = E('span', 'flex:none;width:28px;height:28px;border-radius:14px;display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;background:' + (n.alert ? '#fff4de' : '#eaf0f7') + ';color:' + (n.alert ? '#7a4f00' : '#234a78'), [ini]);
      if (n.alert) av.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
      var top = E('span', 'display:flex;align-items:baseline;gap:8px;min-width:0', [E('span', 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:' + (n.read ? 400 : 700), [n.title]), E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', [when(n)])]);
      var txt = E('span', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--sc-work-text,#3d4047)', [it ? n.item + ' ' + it.title : n.text]);
      a.appendChild(E('span', 'flex:none;width:8px;padding-top:10px;display:flex;justify-content:center', [E('span', 'width:8px;height:8px;border-radius:4px;background:' + (n.read ? 'transparent' : '#3669a5'))]));
      a.appendChild(av); a.appendChild(E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:2px', [top, txt]));
      ul.appendChild(E('li', '', [a]));
    });
    host.appendChild(ul);
    var nNew = list.filter(function (n) { return !n.read; }).length;
    var foot = E('a', 'display:block;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;font-weight:600;color:var(--sc-link, var(--sc-primary,#3669a5));text-decoration:none', [(nNew ? nNew + ' new · ' : '') + 'All ' + list.length + ' notifications' + (q ? ' of ' + q.name : '')]);
    foot.href = page; foot.setAttribute('data-no-link', ''); host.appendChild(foot);
  }
  function notesWidgets(again) {
    if (!MIN) return;
    // a project page's Notifications widget: the card Add widget puts there, filled for the project of the page
    Array.prototype.forEach.call(document.querySelectorAll('.op-w[data-key="notifications"] .op-pw-generic'), function (g) {
      var body = g.parentNode; body.setAttribute('data-notes-widget', String(here() || '')); body.style.padding = '0'; g.remove();
    });
    // its head opens the project's Activity page (put back when the head is drawn again)
    Array.prototype.forEach.call(document.querySelectorAll('[data-notes-widget]'), function (h) {
      var pid = h.getAttribute('data-notes-widget'), w = h.closest('.op-w'), hd = w && w.firstElementChild; if (!pid || !hd || hd === h || hd.querySelector('[data-head-link]')) return;
      var a = document.createElement('a'); a.setAttribute('data-head-link', ''); a.textContent = 'Activity'; a.href = pid === '600' ? 'OpMinDsActivity' + EXT : 'OpMinProjectModule' + EXT + '?p=' + pid + '&m=activity';
      a.style.cssText = 'margin-left:auto;font-size:14px;font-weight:700;color:var(--sc-link, var(--sc-primary,#3669a5));text-decoration:none'; hd.appendChild(a);
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-notes-widget]' + (again ? '' : ':not([data-notes-on])')), function (h) {
      notesWidget(h, h.getAttribute('data-notes-widget'));
      // the card grows to what it holds, as the other widgets
      var w = h.closest('.op-w'), g = document.querySelector('.op-widgets'); if (w && g && g.opFit) setTimeout(function () { g.opFit(w); }, 0);
    });
  }
  if (MIN) {
    var nwT = null;
    var nwStart = function () { notesWidgets(false); new MutationObserver(function () { clearTimeout(nwT); nwT = setTimeout(function () { notesWidgets(false); }, 60); }).observe(document.body, { childList: true, subtree: true }); };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', nwStart); else setTimeout(nwStart, 0);
    window.addEventListener('storage', function (e) { if (e.key === NREAD) notesWidgets(true); });
  }
  // the bell of the ministry opens its own Notifications and shows whether something is new
  function bell() {
    if (!EC) return;
    var n = minNotes().filter(function (o) { return !o.read; }).length;
    Array.prototype.forEach.call(document.querySelectorAll('a.op-hd-btn[aria-label^="Notifications"]'), function (a) {
      a.setAttribute('href', (MIN ? 'OpMinNotifications' : 'OpEcNotifications') + EXT); a.setAttribute('aria-label', 'Notifications, ' + n + ' new');
      var dot = a.querySelector('span'); if (dot) dot.style.display = n ? '' : 'none';
    });
  }
  // the ministry's releases, pull requests, pipeline runs and test plans of a project and the projects under it
  function deliveryOf(pid) {
    var D = MIN && REG.delivery, ids = below(pid);
    if (!D) return null;
    var rels = D.releases.filter(function (x) { return ids.indexOf(Number(x[2])) !== -1; });
    var relOf = function (name) { return D.releases.filter(function (x) { return x[0].indexOf(name) === 0; })[0]; };
    var mine = function (name, key) { var rl = relOf(name), it = key && REG.items[key]; return (rl && ids.indexOf(Number(rl[2])) !== -1) || (it && ids.indexOf(Number(it.project)) !== -1); };
    return { releases: rels, prs: D.prs.filter(function (x) { return mine(x[4], x[2]); }), runs: D.runs.filter(function (x) { return mine(x[1]); }),
      plans: D.plans.filter(function (x) { return ids.indexOf(Number(x[2])) !== -1; }), date: dvDate, fmt: dvFmt };
  }
  function itemsOf(id, deep) {
    var ids = deep ? below(id) : [Number(id)];
    return Object.keys(REG.items).filter(function (k) { return ids.indexOf(Number(REG.items[k].project)) !== -1; }).sort(byKey).map(item);
  }
  var ORDER = ['G', 'KR', 'REQ', 'E', 'C', 'F', 'US', 'T', 'B', 'M', 'DL', 'IM', 'RA', 'SD', 'R', 'I', 'D', 'CR'];
  function byKey(a, b) {
    var pa = a.split('-'), pb = b.split('-');
    var oa = ORDER.indexOf(pa[0]), ob = ORDER.indexOf(pb[0]);
    if (oa !== ob) return oa - ob;
    return parseFloat(pa[1]) - parseFloat(pb[1]);
  }

  // ---- links: keys open their work item; empty links named after a project open it
  var keys = Object.keys(REG.items).sort(function (a, b) { return b.length - a.length; });
  var RE = keys.length ? new RegExp('(^|[^\\w#.-])(' + keys.map(function (k) { return k.replace(/\./g, '\\.'); }).join('|') + ')(?![\\w.-]|\\.\\d)', 'g') : null;
  var NAMES = {};
  Object.keys(REG.projects).forEach(function (k) { var p = REG.projects[k]; NAMES[p.name] = p.id; NAMES['#' + p.id] = p.id; });
  // Project settings that were saved (13 November 2026, ADR 0039), on the ministry: name, description, status and its
  // explanation, lead and way of working, kept in this browser, change the project wherever it shows.
  var PEKEY = KEY + '-projedit', PEORIG = {};
  function projEdits() { try { return JSON.parse(localStorage.getItem(PEKEY) || '{}') || {}; } catch (e) { return {}; } }
  function applyEdits() {
    if (!MIN) return;
    var all = projEdits();
    Object.keys(all).forEach(function (id) {
      var pr = REG.projects[id], e = all[id]; if (!pr) return;
      if (!PEORIG[id]) PEORIG[id] = { name: pr.name, desc: pr.desc, status: pr.status };
      if (e.Name) { pr.name = e.Name; NAMES[e.Name] = pr.id; }
      if (e.Description !== undefined) pr.desc = e.Description;
      if (e.Status) pr.status = e.Status === 'Finished' ? 'Done' : e.Status;
      if (e['Status explanation'] !== undefined) pr.statusText = e['Status explanation'];
      if (e.Lead || e['Project manager'] || e['Portfolio owner'] || e['Product owner']) pr.lead = e.Lead || e['Project manager'] || e['Portfolio owner'] || e['Product owner'];
      if (e['Way of working']) pr.way = e['Way of working'];
    });
  }
  applyEdits();
  var SKIP = { SCRIPT: 1, STYLE: 1, BUTTON: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1, OPTION: 1, TITLE: 1, svg: 1, SVG: 1, CODE: 1, PRE: 1 };
  function empty(a) { var h = a.getAttribute('href'); return h === null || h === '' || h === '#'; }
  function link(root) {
    if (!RE || !root || !root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('a'), function (a) {
      if (!empty(a)) return;
      var t = (a.textContent || '').trim();
      if (NAMES[t] !== undefined) { a.setAttribute('href', projectHref(NAMES[t])); return; }
      RE.lastIndex = 0; var m = RE.exec(t);
      if (m) { a.setAttribute('href', itemHref(m[2])); a.classList.add('op-wi-link'); }
    });
    // A title that links nowhere, in a row whose key links to a work item, opens that work item too (9 November 2026).
    Array.prototype.forEach.call(root.querySelectorAll('li, tr, [role="row"]'), function (row) {
      var key = row.querySelector('a.op-wi-link[href]'); if (!key) return;
      Array.prototype.forEach.call(row.querySelectorAll('a'), function (a) { if (empty(a)) a.setAttribute('href', key.getAttribute('href')); });
    });
    var walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n, list = [];
    while ((n = walk.nextNode())) {
      if (!/[A-Z]-\d/.test(n.nodeValue)) continue;
      var p = n.parentNode, bad = false;
      for (var e = p; e && e !== document.body; e = e.parentNode) { if (SKIP[e.nodeName] || e.nodeName === 'A' || (e.getAttribute && (e.getAttribute('contenteditable') === 'true' || e.hasAttribute('data-no-link')))) { bad = true; break; } }
      if (!bad) list.push(n);
    }
    list.forEach(function (t) {
      var text = t.nodeValue, last = 0, frag = null, m;
      RE.lastIndex = 0;
      while ((m = RE.exec(text))) {
        frag = frag || document.createDocumentFragment();
        var start = m.index + m[1].length;
        frag.appendChild(document.createTextNode(text.slice(last, start)));
        var a = document.createElement('a');
        a.href = itemHref(m[2]); a.className = 'op-wi-link'; a.textContent = m[2];
        a.style.color = 'inherit'; a.style.textDecoration = 'none'; a.style.fontWeight = 'inherit';
        frag.appendChild(a);
        last = start + m[2].length;
      }
      if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); t.parentNode.replaceChild(frag, t); }
    });
  }
  // A card that is a link to nothing, carrying a work item, opens it.
  function linkCards(root) {
    if (!root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-wi]'), function (c) {
      if (c.nodeName === 'A' && empty(c) && REG.items[c.getAttribute('data-wi')]) c.setAttribute('href', itemHref(c.getAttribute('data-wi')));
    });
  }

  // ---- sync: shown values follow the store
  function sync(root) {
    if (!root.querySelectorAll) return;
    Array.prototype.forEach.call(root.querySelectorAll('[data-wi-field]'), function (el) {
      var it = item(el.getAttribute('data-wi')); if (!it) return;
      var f = el.getAttribute('data-wi-field');
      var v = f === 'status' ? (mem[it.key] && mem[it.key].status ? mem[it.key].status : el.getAttribute('data-wi-orig') || el.textContent) : (mem[it.key] && mem[it.key][f]);
      if (!el.hasAttribute('data-wi-orig')) el.setAttribute('data-wi-orig', el.textContent);
      if (v !== undefined && v !== null && el.textContent !== String(v)) el.textContent = v;
    });
    boards.forEach(place);
  }

  // ---- drag: cards [data-wi] between zones [data-drop-status | data-drop-iter | data-drop-due]
  var boards = [];
  function zoneOf(root, c) {
    var key = c.getAttribute('data-wi'), st = mem[key] || {};
    var zones = root.querySelectorAll('[data-drop-status],[data-drop-iter],[data-drop-due]');
    for (var i = 0; i < zones.length; i++) {
      var z = zones[i], lane = z.getAttribute('data-drop-lane');
      if (lane && lane !== (c.getAttribute('data-lane') || lane)) continue;
      if (z.hasAttribute('data-drop-status') && st.status && (z.getAttribute('data-drop-status') === st.status || z.getAttribute('data-drop-column') === column(st.status))) return z;
      if (z.hasAttribute('data-drop-iter') && st.iter && z.getAttribute('data-drop-iter') === st.iter) return z;
      if (z.hasAttribute('data-drop-due') && st.due && z.getAttribute('data-drop-due') === st.due) return z;
    }
    return null;
  }
  function place(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-wi][draggable="true"]'), function (c) {
      var z = zoneOf(root, c);
      if (z && c.parentNode !== z) (z.querySelector('[data-drop-list]') || z).appendChild(c);
    });
    if (root.__opCount) root.__opCount();
  }
  function mark(root) {
    Array.prototype.forEach.call(root.querySelectorAll('[data-wi]'), function (c) {
      if (c.getAttribute('data-drag') === 'false' || !c.getAttribute('data-wi')) return;
      c.setAttribute('draggable', 'true'); c.style.cursor = 'grab';
    });
  }
  function board(root, opts) {
    if (!root) return;
    if (root.__opBoard) { mark(root); place(root); return; }
    root.__opBoard = true; opts = opts || {};
    boards.push(root);
    root.__opCount = function () {
      Array.prototype.forEach.call(root.querySelectorAll('[data-drop-count]'), function (n) {
        var z = n.closest('[data-drop-status],[data-drop-iter],[data-drop-due]') || root.querySelector('[data-drop-status="' + n.getAttribute('data-drop-count') + '"]');
        if (z) n.textContent = z.querySelectorAll('[data-wi][draggable="true"]').length;
      });
      if (opts.counted) opts.counted(root);
    };
    mark(root);
    var dragged = null;
    root.addEventListener('dragstart', function (e) {
      var c = e.target.closest && e.target.closest('[data-wi][draggable="true"]');
      if (!c) return;
      dragged = c; c.style.opacity = '0.5';
      try { e.dataTransfer.setData('text/plain', c.getAttribute('data-wi')); e.dataTransfer.effectAllowed = 'move'; } catch (x) {}
    });
    root.addEventListener('dragend', function () { if (dragged) dragged.style.opacity = ''; dragged = null; Array.prototype.forEach.call(root.querySelectorAll('.op-drop-on'), function (z) { z.classList.remove('op-drop-on'); }); });
    function zoneAt(e) { var z = e.target.closest && e.target.closest('[data-drop-status],[data-drop-iter],[data-drop-due]'); return z && root.contains(z) ? z : null; }
    root.addEventListener('dragover', function (e) {
      var z = zoneAt(e); if (!z || !dragged) return;
      var lane = z.getAttribute('data-drop-lane');
      if (lane && dragged.getAttribute('data-lane') && lane !== dragged.getAttribute('data-lane')) return;
      e.preventDefault(); z.classList.add('op-drop-on');
    });
    root.addEventListener('dragleave', function (e) { var z = zoneAt(e); if (z && !z.contains(e.relatedTarget)) z.classList.remove('op-drop-on'); });
    root.addEventListener('drop', function (e) {
      var z = zoneAt(e); if (!z || !dragged) return;
      e.preventDefault(); z.classList.remove('op-drop-on');
      var home = dragged.parentNode, next = dragged.nextSibling, card = dragged;
      (z.querySelector('[data-drop-list]') || z).appendChild(dragged);
      var key = dragged.getAttribute('data-wi'), patch = {};
      if (z.hasAttribute('data-drop-status')) patch.status = z.getAttribute('data-drop-status');
      if (z.hasAttribute('data-drop-iter')) patch.iter = z.getAttribute('data-drop-iter');
      if (z.hasAttribute('data-drop-due')) patch.due = z.getAttribute('data-drop-due');
      if (z.hasAttribute('data-drop-iter-due')) patch.due = z.getAttribute('data-drop-iter-due');
      var before = mem[key] ? JSON.parse(JSON.stringify(mem[key])) : null;
      set(key, patch);
      if (opts.dropped) opts.dropped(key, patch, z);
      setTimeout(function () { renderAllDeps(); warnDeps(key, before, function () { home.insertBefore(card, next && next.parentNode === home ? next : null); if (root.__opCount) root.__opCount(); }); }, 0);
    });
    place(root);
  }


  // ---- Create work item: the green + in the top bar opens it over the page you are on
  var PREFIX = { 'Retro action': 'RA', Task: 'T', 'User story': 'US', Feature: 'F', Epic: 'E', Bug: 'B', Milestone: 'M', Deliverable: 'DL', Risk: 'R', Issue: 'I' };
  var TYPES = ['Task', 'User story', 'Feature', 'Epic', 'Bug', 'Milestone', 'Deliverable', 'Risk', 'Issue'];
  var FIELD = "width:100%;height:40px;box-sizing:border-box;padding:0 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius-lg, 10px);background:#ffffff;font:400 15px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
  var LABEL = 'display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600;min-width:0';
  function nextKey(prefix) {
    // after the highest ordinary number (keys made from OpenProject's numbers stay below 1000), never one in use
    var n = 0;
    Object.keys(REG.items).forEach(function (k) { var m = new RegExp('^' + prefix + '-(\\d+)$').exec(k); if (m && +m[1] < 1000) n = Math.max(n, +m[1]); });
    while (REG.items[prefix + '-' + (n + 1)]) n++;
    return prefix + '-' + (n + 1);
  }
  function here() {
    var sw = document.querySelector('nav[aria-label="Project menu"] .op-proj-switch strong');
    var id = sw && NAMES[(sw.textContent || '').trim()];
    var q = new URLSearchParams(location.search);
    if (id === undefined && q.get('p')) id = q.get('p');
    if (id === undefined && q.get('key') && REG.items[q.get('key')]) id = REG.items[q.get('key')].project;
    return id !== undefined ? String(id) : Object.keys(REG.projects).sort(function (a, b) { return REG.projects[a].name.localeCompare(REG.projects[b].name); })[0];
  }
  function people() {
    var set = {};
    Object.keys(REG.items).forEach(function (k) { var a = REG.items[k].assignee; if (a && /^[A-ZÀ-Ž][^ ]+ (?:(?:de|van|von|der|den|la|le) )*[A-ZÀ-Ž]/.test(a) && a.length < 30) set[a] = 1; });
    Object.keys(REG.projects).forEach(function (k) { var l = REG.projects[k].lead; if (l) set[l] = 1; });
    return Object.keys(set).sort();
  }
  function opt(sel, value, text, on) { var o = document.createElement('option'); o.value = value; o.textContent = text; if (on) o.selected = true; sel.appendChild(o); }
  var dlg = null, opener = null;
  function field(label, node) { var l = document.createElement('label'); l.style.cssText = LABEL; l.appendChild(document.createTextNode(label)); l.appendChild(node); return l; }
  function select(id) { var s = document.createElement('select'); s.id = id; s.style.cssText = FIELD + ';appearance:auto'; return s; }
  function input(id, type) { var i = document.createElement('input'); i.id = id; i.type = type || 'text'; i.style.cssText = FIELD; return i; }
  function row(cols) { var d = document.createElement('div'); d.style.cssText = 'display:grid;grid-template-columns:repeat(' + cols.length + ',minmax(0,1fr));gap:16px'; cols.forEach(function (c) { d.appendChild(c); }); return d; }
  function fillParents(pid, keep) {
    var sel = dlg.querySelector('#op-cw-parent'); sel.innerHTML = '';
    opt(sel, '', 'None');
    var ids = projectChain(pid).map(function (q) { return Number(q.id); });
    Object.keys(REG.items).filter(function (k) { return ids.indexOf(Number(REG.items[k].project)) !== -1 && !/^(R|I|D|CR|SC|RA|IM|SD)-/.test(k); }).sort(byKey)
      .forEach(function (k) { opt(sel, k, k + ' ' + REG.items[k].title, k === keep); });
  }
  // A date field (9 November 2026): type dd/mm/yyyy, or click for a small calendar. Shared by Create work item.
  function datePicker(input, opts) {
    opts = opts || {};
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var fmt = function (d) { return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); };
    function parse(v) {
      v = String(v || '').trim(); if (!v) return null;
      var m = /^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2}|\d{4})$/.exec(v);
      if (m) { var y = +m[3] < 100 ? 2000 + +m[3] : +m[3], d = new Date(y, +m[2] - 1, +m[1]); return d.getDate() === +m[1] && d.getMonth() === +m[2] - 1 ? d : undefined; }
      m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
      m = /^(\d{1,2}) ([A-Za-z]{3})[a-z]* (\d{4})$/.exec(v);
      if (m) { var i = MONTHS.map(function (x) { return x.slice(0, 3).toLowerCase(); }).indexOf(m[2].toLowerCase()); if (i !== -1) return new Date(+m[3], i, +m[1]); }
      return undefined;
    }
    input.setAttribute('placeholder', 'dd/mm/yyyy'); input.setAttribute('autocomplete', 'off'); input.setAttribute('inputmode', 'numeric');
    input.setAttribute('aria-haspopup', 'dialog');
    var wrap = input.parentNode; if (getComputedStyle(wrap).position === 'static') wrap.style.position = 'relative';
    var pop = document.createElement('div'); pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Choose a date'); pop.hidden = true;
    pop.style.cssText = "position:absolute;top:calc(100% + 4px);left:0;z-index:20;width:252px;padding:10px;box-sizing:border-box;background:#ffffff;border:1px solid #d6d9de;border-radius:10px;box-shadow:0 8px 24px rgba(27,28,29,0.18);font:400 13px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
    wrap.appendChild(pop);
    var view = null;
    function render() {
      var sel = parse(input.value) || null, today = opts.today ? opts.today() : new Date();
      if (!view) view = new Date((sel || today).getFullYear(), (sel || today).getMonth(), 1);
      pop.innerHTML = '';
      var head = document.createElement('div'); head.style.cssText = 'display:flex;align-items:center;justify-content:space-between;margin-bottom:6px;font-weight:700';
      var btn = function (label, delta) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.textContent = delta < 0 ? '‹' : '›';
        b.style.cssText = 'width:28px;height:28px;border:0;border-radius:6px;background:transparent;font:700 16px sans-serif;cursor:pointer;color:var(--sc-work-text,#3d4047)';
        b.addEventListener('click', function (e) { e.preventDefault(); view = new Date(view.getFullYear(), view.getMonth() + delta, 1); render(); }); return b; };
      var title = document.createElement('span'); title.textContent = MONTHS[view.getMonth()] + ' ' + view.getFullYear();
      head.appendChild(btn('Previous month', -1)); head.appendChild(title); head.appendChild(btn('Next month', 1)); pop.appendChild(head);
      var grid = document.createElement('div'); grid.setAttribute('role', 'grid'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center';
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (w) { var h = document.createElement('span'); h.textContent = w; h.style.cssText = 'font-size:11px;font-weight:700;color:var(--sc-work-muted,#5e6168);padding:2px 0'; grid.appendChild(h); });
      var first = (view.getDay() + 6) % 7, days = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
      for (var i = 0; i < first; i++) grid.appendChild(document.createElement('span'));
      for (var d = 1; d <= days; d++) {
        var date = new Date(view.getFullYear(), view.getMonth(), d), b = document.createElement('button');
        var on = sel && date.toDateString() === sel.toDateString(), now = date.toDateString() === today.toDateString();
        b.type = 'button'; b.textContent = d; b.setAttribute('aria-label', fmt(date)); if (on) b.setAttribute('aria-pressed', 'true');
        b.style.cssText = 'height:30px;border:0;border-radius:6px;cursor:pointer;font:' + (on || now ? 700 : 400) + " 13px var(--sc-font,'Fira Sans'),sans-serif;background:" + (on ? '#234a78' : 'transparent') + ';color:' + (on ? '#ffffff' : now ? '#234a78' : '#1b1c1d') + (now && !on ? ';box-shadow:inset 0 0 0 1px var(--sc-primary-deep,#234a78)' : '');
        (function (date) { b.addEventListener('click', function (e) { e.preventDefault(); input.value = fmt(date); check(); close(); input.focus(); input.dispatchEvent(new Event('change', { bubbles: true })); }); })(date);
        grid.appendChild(b);
      }
      pop.appendChild(grid);
    }
    function open() { view = null; render(); pop.hidden = false; input.setAttribute('aria-expanded', 'true'); }
    function close() { pop.hidden = true; input.setAttribute('aria-expanded', 'false'); }
    function check() {
      var v = parse(input.value);
      if (v === undefined) { input.setAttribute('aria-invalid', 'true'); input.style.borderColor = '#a30000'; input.title = 'Use dd/mm/yyyy'; return false; }
      input.removeAttribute('aria-invalid'); input.style.borderColor = ''; input.title = '';
      if (v) input.value = fmt(v);
      return true;
    }
    input.addEventListener('click', open);
    input.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !pop.hidden) { e.stopPropagation(); e.preventDefault(); close(); } else if (e.key === 'ArrowDown' && pop.hidden) { e.preventDefault(); open(); } });
    input.addEventListener('input', function () { if (!pop.hidden) { var v = parse(input.value); if (v) { view = new Date(v.getFullYear(), v.getMonth(), 1); render(); } } });
    input.addEventListener('blur', function () { setTimeout(function () { if (!pop.contains(document.activeElement)) { close(); check(); } }, 120); });
    pop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); close(); input.focus(); } });
    pop.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
    document.addEventListener('pointerdown', function (e) { if (!pop.hidden && e.target !== input && !pop.contains(e.target)) close(); });
    return { parse: parse, fmt: fmt, check: check, iso: function () { var v = parse(input.value); return v ? v.getFullYear() + '-' + pad(v.getMonth() + 1) + '-' + pad(v.getDate()) : ''; } };
  }
  var pickStart = null, pickFinish = null;
  function build() {
    dlg = document.createElement('div');
    dlg.id = 'op-create-wi';
    dlg.style.cssText = "position:fixed;inset:0;z-index:300;background:rgba(27,28,29,0.45);display:none;align-items:flex-start;justify-content:center;padding:72px 24px 24px;box-sizing:border-box;overflow:auto;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)";
    var box = document.createElement('div');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'op-cw-title');
    box.style.cssText = 'width:100%;max-width:640px;background:#ffffff;border-radius:var(--sc-radius-lg, 10px);box-shadow:0 16px 48px rgba(27,28,29,0.28);display:flex;flex-direction:column;overflow:hidden';
    box.innerHTML = '<div class="op-cw-head" title="Drag to move" style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px;cursor:move;user-select:none;touch-action:none"><h2 id="op-cw-title" style="margin:0;font-size:20px;font-weight:700;line-height:1.3">Create work item</h2>'
      + '<button type="button" class="op-cw-close" aria-label="Close" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;color:var(--sc-work-text,#3d4047);cursor:pointer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg></button></div>';
    var form = document.createElement('form');
    form.noValidate = true;
    form.style.cssText = 'padding:0 24px 8px;display:flex;flex-direction:column;gap:16px';
    var proj = select('op-cw-project');
    Object.keys(REG.projects).map(function (k) { return REG.projects[k]; }).sort(function (a, b) { return a.name.localeCompare(b.name); }).forEach(function (q) { opt(proj, String(q.id), q.name); });
    var type = select('op-cw-type'); TYPES.forEach(function (t) { opt(type, t, t, t === 'Task'); });
    var subject = input('op-cw-subject'); subject.required = true; subject.setAttribute('aria-describedby', 'op-cw-error');
    var desc = document.createElement('textarea'); desc.id = 'op-cw-desc'; desc.rows = 3;
    desc.style.cssText = "width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius-lg, 10px);background:#ffffff;font:400 15px var(--sc-font,'Fira Sans'),sans-serif;line-height:22px;color:var(--sc-work-ink,#1b1c1d);resize:vertical";
    var parent = select('op-cw-parent');
    var who = select('op-cw-assignee'); opt(who, '', 'Nobody'); people().forEach(function (n) { opt(who, n, n); });
    var prio = select('op-cw-priority'); ['Normal', 'High', 'Low'].forEach(function (x) { opt(prio, x, x); });
    var startIn = input('op-cw-start'); var finish = input('op-cw-finish');
    form.appendChild(row([field('Project', proj), field('Type', type)]));
    form.appendChild(field('Subject', subject));
    var err = document.createElement('span'); err.id = 'op-cw-error'; err.setAttribute('role', 'alert'); err.style.cssText = 'display:none;margin-top:-10px;font-size:13px;font-weight:600;color:var(--sc-accent-deep,#a30000)'; err.textContent = 'Give the work item a subject.';
    form.appendChild(err);
    form.appendChild(field('Description', desc));
    form.appendChild(row([field('Parent', parent), field('Assignee', who)]));
    form.appendChild(row([field('Priority', prio), field('Start date', startIn), field('Finish date', finish)]));
    var today = function () { return new Date(2026, 9, 12); };
    pickStart = datePicker(startIn, { today: today }); pickFinish = datePicker(finish, { today: today });
    box.appendChild(form);
    var foot = document.createElement('div');
    foot.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;padding:16px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3);margin-top:8px';
    foot.innerHTML = "<button type=\"button\" class=\"op-cw-close\" style=\"display:inline-flex;align-items:center;height:48px;padding:0 16px;border-radius:var(--sc-radius, 8px);font:600 15px var(--sc-font,'Fira Sans'),sans-serif;border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d);cursor:pointer\">Cancel</button>"
      + "<button type=\"submit\" form=\"op-cw-form\" class=\"op-cw-create\" style=\"display:inline-flex;align-items:center;height:48px;padding:0 16px;border-radius:var(--sc-radius, 8px);font:600 15px var(--sc-font,'Fira Sans'),sans-serif;white-space:nowrap;border:1px solid var(--sc-action-deep, var(--sc-primary-deep,#234a78));background:var(--sc-action, var(--sc-primary,#3669a5));color:#ffffff;cursor:pointer\">Create work item</button>";
    form.id = 'op-cw-form';
    box.appendChild(foot);
    dlg.appendChild(box);
    document.body.appendChild(dlg);
    proj.addEventListener('change', function () { fillParents(proj.value); var p = project(proj.value); if (p && p.lead && !who.value) who.value = p.lead; });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.op-cw-close')) close(); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); return; }
      if (e.key !== 'Tab') return;
      var f = Array.prototype.filter.call(box.querySelectorAll('button,select,input,textarea'), function (x) { return !x.disabled; });
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); make(); });
    // Movable (9 November 2026): drag the dialog by its title bar; it stays within the window.
    var head = box.querySelector('.op-cw-head'), drag = null;
    head.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      var r = box.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, dx: box.__dx || 0, dy: box.__dy || 0, left: r.left, top: r.top, w: r.width, h: r.height };
      head.setPointerCapture(e.pointerId); e.preventDefault();
    });
    head.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var mx = e.clientX - drag.x, my = e.clientY - drag.y;
      mx = Math.max(-drag.left, Math.min(window.innerWidth - drag.left - drag.w, mx));
      my = Math.max(-drag.top, Math.min(window.innerHeight - drag.top - 48, my));
      box.__dx = drag.dx + mx / Z(); box.__dy = drag.dy + my / Z();
      box.style.transform = 'translate(' + box.__dx + 'px,' + box.__dy + 'px)';
    });
    head.addEventListener('pointerup', function () { drag = null; });
    subject.addEventListener('input', function () { if (subject.value.trim()) { err.style.display = 'none'; subject.style.borderColor = '#828a95'; subject.removeAttribute('aria-invalid'); } });
  }
  function open() {
    if (!dlg) build();
    var pid = here();
    dlg.querySelector('#op-cw-project').value = pid;
    dlg.querySelector('#op-cw-type').value = 'Task';
    ['#op-cw-subject', '#op-cw-desc', '#op-cw-finish'].forEach(function (s) { dlg.querySelector(s).value = ''; });
    dlg.querySelector('#op-cw-start').value = '12/10/2026';
    dlg.querySelector('#op-cw-priority').value = 'Normal';
    var key = new URLSearchParams(location.search).get('key');
    fillParents(pid, key && REG.items[key] && String(REG.items[key].project) === String(pid) ? key : '');
    var p = project(pid); dlg.querySelector('#op-cw-assignee').value = p && p.lead ? p.lead : '';
    dlg.querySelector('#op-cw-error').style.display = 'none';
    var bx = dlg.querySelector('[role="dialog"]'); bx.__dx = 0; bx.__dy = 0; bx.style.transform = '';
    dlg.style.display = 'flex'; document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { dlg.querySelector('#op-cw-subject').focus(); }, 0);
  }
  // Create work item with fields filled in (14 November 2026): as Create risk on a dependency in Timelines.
  function openWith(o) {
    open(); o = o || {};
    var set = function (sel, v) { var e = dlg.querySelector(sel); if (e && v != null) e.value = v; };
    if (o.project) { set('#op-cw-project', String(o.project)); var p = project(o.project); set('#op-cw-assignee', o.assignee || (p && p.lead) || ''); }
    // a type the dialog does not list, as Retro action from a retrospective (20 November 2026), is added for this one
    var tsel = dlg.querySelector('#op-cw-type'); if (o.type && tsel && !Array.prototype.some.call(tsel.options, function (x) { return x.value === o.type; })) { var xo = document.createElement('option'); xo.value = o.type; xo.textContent = o.type; tsel.appendChild(xo); }
    set('#op-cw-type', o.type); set('#op-cw-subject', o.subject); set('#op-cw-desc', o.desc); set('#op-cw-priority', o.priority); set('#op-cw-finish', o.finish);
    if (o.project) fillParents(o.project, o.parent || '');
  }
  function close() { if (!dlg) return; dlg.style.display = 'none'; document.documentElement.style.overflow = ''; if (opener && opener.focus) opener.focus(); }
  function make() {
    var v = function (s) { return dlg.querySelector(s).value.trim(); };
    var subject = dlg.querySelector('#op-cw-subject');
    // dates in dd/mm/yyyy, the finish not before the start
    if (!pickStart.check() || !pickFinish.check()) { (dlg.querySelector('#op-cw-start[aria-invalid]') || dlg.querySelector('#op-cw-finish')).focus(); return; }
    var sIso = pickStart.iso(), fIso = pickFinish.iso();
    if (sIso && fIso && fIso < sIso) { var fe = dlg.querySelector('#op-cw-finish'); fe.setAttribute('aria-invalid', 'true'); fe.style.borderColor = '#a30000'; fe.title = 'The finish date is before the start date'; var er = dlg.querySelector('#op-cw-error'); er.textContent = 'The finish date is before the start date.'; er.style.display = 'block'; fe.focus(); return; }
    if (!v('#op-cw-subject')) {
      dlg.querySelector('#op-cw-error').textContent = 'Give the work item a subject.';
      dlg.querySelector('#op-cw-error').style.display = 'block'; subject.style.borderColor = '#a30000'; subject.setAttribute('aria-invalid', 'true'); subject.focus(); return;
    }
    var type = v('#op-cw-type'), key = nextKey(PREFIX[type] || 'T');
    var it = { key: key, title: v('#op-cw-subject'), type: type, project: Number(v('#op-cw-project')), parent: v('#op-cw-parent') || null, status: 'New',
      assignee: v('#op-cw-assignee') || null, priority: v('#op-cw-priority').toLowerCase(), start: v('#op-cw-start') || null, due: v('#op-cw-finish') || null,
      desc: v('#op-cw-desc') || null, relations: [], num: null, created: new Date().toISOString() };
    var made = loadNew(); made[key] = it;
    try { localStorage.setItem(NEW, JSON.stringify(made)); } catch (e) {}
    REG.items[key] = it;
    keys.push(key); keys.sort(function (a, b) { return b.length - a.length; });
    RE = new RegExp('(^|[^\\w#.-])(' + keys.map(function (k) { return k.replace(/\./g, '\\.'); }).join('|') + ')(?![\\w.-]|\\.\\d)', 'g');
    close();
    listeners.forEach(function (fn) { try { fn(key); } catch (e) {} });
    toast(it);
  }
  function toast(it) {
    var t = document.getElementById('op-cw-toast');
    if (!t) { t = document.createElement('div'); t.id = 'op-cw-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:310;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:var(--sc-radius-lg, 10px);background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;box-shadow:0 8px 24px rgba(27,28,29,0.28)";
    t.innerHTML = '';
    t.appendChild(document.createTextNode(it.type + ' ' + it.key + ' created in ' + project(it.project).name + '.'));
    var a = document.createElement('a'); a.href = itemHref(it.key); a.textContent = 'Open it'; a.style.cssText = 'color:#9ec5ff;font-weight:700'; t.appendChild(a);
    var b = document.createElement('a'); b.href = boardHref(it.project); b.textContent = 'Board'; b.style.cssText = 'color:#9ec5ff;font-weight:700'; t.appendChild(b);
    clearTimeout(t.__h); t.__h = setTimeout(function () { t.remove(); }, 9000);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="OpCreateWorkPackage"]');
    if (!a || !REG.items || !Object.keys(REG.projects).length) return;
    e.preventDefault();
    opener = document.querySelector('.op-hd-add') || a;
    var menu = a.closest('[role="menu"]'); if (menu) menu.style.display = 'none';
    var plus = document.querySelector('.op-hd-add'); if (plus) plus.setAttribute('aria-expanded', 'false');
    open();
  });


  // ---- New project: the green + opens it over the page you are on, as PfCreateProject asks it
  var NP_KINDS = [['portfolio', 'Portfolio', 'Groups work: a portfolio, a program or a solution train, with goals and a budget.'],
    ['project', 'Project', 'Temporary work with a goal, a budget and an end, in a portfolio or program.'],
    ['team', 'Scrum team', 'A long-lived team in a release train. No finish date, no budget.'],
    ['subproject', 'Subproject', 'A project under a parent, such as a release train or a part of a project.'],
    // A simple project (10 November 2026): only work items, like a task list.
    ['simple', 'Simple project', 'Only work items, like a task list: no phases, budget, board or sprints. On its own or in a portfolio.']];
  var NP_WAYS = [['safe', 'SAFe', 'portfolio'], ['classic', 'Project portfolio or program', 'portfolio'], ['mixed', 'Mixed', 'portfolio', 'Release trains and teams next to projects with phases and gates, in one portfolio'], ['waterfall', 'Waterfall', 'project subproject'], ['pm2', 'PM²', 'project subproject'],
    ['hybrid', 'Agifall', 'project subproject'], ['pm2agile', 'PM²-Agile', 'project'], ['scrum', 'Scrum', 'team'], ['kanban', 'Kanban', 'team'], ['art', 'Agile release train', 'subproject'], ['tasklist', 'Task list', 'simple']];
  var npDlg = null;
  function slug(t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function movable(box, head) {
    var drag = null;
    head.style.cursor = 'move'; head.style.userSelect = 'none'; head.style.touchAction = 'none'; head.title = 'Drag to move';
    head.addEventListener('pointerdown', function (e) {
      if (e.button !== 0 || e.target.closest('button')) return;
      var r = box.getBoundingClientRect();
      drag = { x: e.clientX, y: e.clientY, dx: box.__dx || 0, dy: box.__dy || 0, left: r.left, top: r.top, w: r.width };
      head.setPointerCapture(e.pointerId); e.preventDefault();
    });
    head.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var mx = Math.max(-drag.left, Math.min(window.innerWidth - drag.left - drag.w, e.clientX - drag.x));
      var my = Math.max(-drag.top, Math.min(window.innerHeight - drag.top - 48, e.clientY - drag.y));
      box.__dx = drag.dx + mx / Z(); box.__dy = drag.dy + my / Z(); box.style.transform = 'translate(' + box.__dx + 'px,' + box.__dy + 'px)';
    });
    head.addEventListener('pointerup', function () { drag = null; });
  }
  function npParents(kind) {
    var list = Object.keys(REG.projects).map(function (k) { return REG.projects[k]; });
    var want = kind === 'portfolio' ? /^Portfolio$/ : kind === 'project' ? /Portfolio|Program/ : kind === 'team' ? /Release train/ : kind === 'simple' ? /Portfolio|Program|^Project$/ : /./;
    return list.filter(function (q) { return want.test(q.kind) && !/team/i.test(q.kind); }).sort(function (a, b) { return a.name.localeCompare(b.name); });
  }
  // The parent of a new project is picked from the same tree as the project menu (14 November 2026, ADR 0039), in the ministry: icon,
  // name, kind and way, indented under its parent, folding. Only what fits the kind can be picked; a project above
  // one that fits stays in the tree, greyed, so the tree keeps its shape. The hidden select keeps the value.
  function npPicker(sel) {
    var wrap = document.createElement('div'); wrap.style.cssText = 'position:relative;min-width:0';
    var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'op-np-pick'; btn.setAttribute('aria-haspopup', 'menu'); btn.setAttribute('aria-expanded', 'false');
    btn.style.cssText = FIELD + ";display:flex;align-items:center;gap:8px;text-align:left;cursor:pointer;font-family:var(--sc-font,'Fira Sans'),sans-serif";
    sel.style.display = 'none'; sel.tabIndex = -1; sel.setAttribute('aria-hidden', 'true');
    wrap.appendChild(btn); wrap.appendChild(sel);
    var pop = null, shut = {};
    var CHEV = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5e6168" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="m6 9 6 6 6-6"/></svg>';
    function face() {
      var q = REG.projects[sel.value], o = sel.options[sel.selectedIndex];
      btn.innerHTML = (q ? pmIcon(q, 24) : '') + '<span class="op-np-pick-name" style="flex:1 1 auto;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span>' + CHEV;
      btn.querySelector('.op-np-pick-name').textContent = q ? q.name : (o ? o.textContent : '');
      btn.title = q ? q.name + ', ' + pmLabel(q) : '';
    }
    function away(e) { if (pop && !pop.contains(e.target) && !btn.contains(e.target)) close(); }
    function close() { if (!pop) return; pop.remove(); pop = null; btn.setAttribute('aria-expanded', 'false'); document.removeEventListener('pointerdown', away, true); }
    function draw() {
      var P = REG.projects, ok = {}, kids = {}, keep = {};
      Array.prototype.forEach.call(sel.options, function (o) { if (o.value) ok[o.value] = 1; });
      Object.keys(P).forEach(function (id) { var par = P[id].parent, k = par && P[String(par)] ? String(par) : ''; (kids[k] = kids[k] || []).push(id); });
      (function walk(id) { var any = !!ok[id]; (kids[id] || []).forEach(function (c) { if (walk(c)) any = true; }); if (any && id) keep[id] = 1; return any; })('');
      pop.innerHTML = '';
      var none = sel.querySelector('option[value=""]');
      function item(id, depth, text) {
        var q = id ? P[id] : null, on = sel.value === (id || ''), can = !id || !!ok[id];
        var has = !!id && (kids[id] || []).some(function (c) { return keep[c]; }), open = !shut[id];
        var a = document.createElement('div'); a.className = 'op-np-opt'; a.setAttribute('role', 'menuitemradio'); a.setAttribute('aria-checked', String(on)); a.dataset.id = id || '';
        if (!can) a.setAttribute('aria-disabled', 'true'); else a.tabIndex = -1;
        a.style.cssText = 'display:flex;align-items:center;gap:8px;min-height:38px;padding:2px 8px 2px ' + (4 + depth * 16) + 'px;border-radius:6px;font-size:14px;outline-offset:-2px;cursor:' + (can ? 'pointer' : 'default') + ';opacity:' + (can ? 1 : 0.5) + ';font-weight:' + (on ? 600 : 400) + ';background:' + (on ? '#eaf0f7' : 'transparent');
        a.innerHTML = '<span class="op-np-chev" data-id="' + (id || '') + '" style="flex:none;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;color:var(--sc-work-muted,#5e6168);cursor:pointer;opacity:1">'
          + (has ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="transform:rotate(' + (open ? 0 : -90) + 'deg)"><path d="m6 9 6 6 6-6"/></svg>' : '') + '</span>'
          + (q ? pmIcon(q) : '<span aria-hidden="true" style="flex:none;width:26px;height:26px"></span>')
          + '<span class="op-np-txt" style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><span style="font-size:11px;font-weight:400;color:var(--sc-work-muted,#5e6168);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span></span>'
          + (on ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3669a5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M20 6 9 17l-5-5"/></svg>' : '');
        var t = a.querySelectorAll('.op-np-txt > span'); t[0].textContent = q ? q.name : text; t[1].textContent = q ? pmLabel(q) : '';
        if (!q) t[1].remove();
        a.title = q ? q.name + ', ' + pmLabel(q) + (can ? '' : ' (cannot hold this kind)') : text;
        pop.appendChild(a);
        if (has && open) kids[id].forEach(function (c) { if (keep[c]) item(c, depth + 1); });
      }
      if (none) item('', 0, none.textContent);
      (kids[''] || []).forEach(function (id) { if (keep[id]) item(id, 0); });
    }
    function openPop() {
      if (pop) { close(); return; }
      pop = document.createElement('div'); pop.className = 'op-np-pop'; pop.setAttribute('role', 'menu'); pop.setAttribute('aria-label', 'Your projects');
      var r = btn.getBoundingClientRect(), below = window.innerHeight - r.bottom - 16, up = below < 220 && r.top > below, h = Math.min(380, up ? r.top - 16 : below);
      pop.style.cssText = 'position:fixed;z-index:320;left:' + r.left + 'px;width:' + Math.max(r.width, 340) + 'px;max-height:' + h + 'px;overflow-y:auto;' + (up ? 'bottom:' + (window.innerHeight - r.top + 4) + 'px' : 'top:' + (r.bottom + 4) + 'px')
        + ";padding:6px;box-sizing:border-box;background:#ffffff;border:1px solid #d6d9de;border-radius:10px;box-shadow:0 8px 28px rgba(27,28,29,0.18);display:flex;flex-direction:column;gap:1px;font-family:var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
      pop.addEventListener('click', function (e) {
        var ch = e.target.closest('.op-np-chev');
        if (ch && ch.firstChild) { var id = ch.dataset.id; if (shut[id]) delete shut[id]; else shut[id] = 1; draw(); return; }
        var a = e.target.closest('.op-np-opt'); if (!a || a.getAttribute('aria-disabled')) return;
        sel.value = a.dataset.id; sel.dispatchEvent(new Event('change', { bubbles: true })); face(); close(); btn.focus();
      });
      pop.addEventListener('mouseover', function (e) {
        var a = e.target.closest('.op-np-opt');
        Array.prototype.forEach.call(pop.children, function (x) { if (x.getAttribute('aria-checked') !== 'true') x.style.background = x === a && !a.getAttribute('aria-disabled') ? '#f5f6f8' : 'transparent'; });
      });
      pop.addEventListener('keydown', function (e) {
        var list = Array.prototype.filter.call(pop.querySelectorAll('.op-np-opt'), function (x) { return !x.getAttribute('aria-disabled'); }), i = list.indexOf(document.activeElement);
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); }
        else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); var n = list[(i + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length]; if (n) n.focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (document.activeElement.classList.contains('op-np-opt')) document.activeElement.click(); }
        else if (e.key === 'Tab') close();
      });
      draw(); npDlg.appendChild(pop); btn.setAttribute('aria-expanded', 'true');
      var cur = pop.querySelector('[aria-checked="true"]') || pop.querySelector('.op-np-opt:not([aria-disabled])'); if (cur) { cur.scrollIntoView({ block: 'nearest' }); cur.focus(); }
      document.addEventListener('pointerdown', away, true);
    }
    btn.addEventListener('click', openPop);
    btn.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' && !pop) { e.preventDefault(); openPop(); } });
    sel.__face = face; sel.__close = close;
    return wrap;
  }
  function npBuild() {
    npDlg = document.createElement('div'); npDlg.id = 'op-create-project';
    npDlg.style.cssText = "position:fixed;inset:0;z-index:300;background:rgba(27,28,29,0.45);display:none;align-items:flex-start;justify-content:center;padding:56px 24px 24px;box-sizing:border-box;overflow:auto;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)";
    var box = document.createElement('div');
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'op-np-title');
    box.style.cssText = 'width:100%;max-width:720px;background:#ffffff;border-radius:var(--sc-radius-lg, 10px);box-shadow:0 16px 48px rgba(27,28,29,0.28);display:flex;flex-direction:column;overflow:hidden';
    box.innerHTML = '<div class="op-np-head" style="display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:20px 24px"><div style="display:flex;flex-direction:column;gap:2px"><h2 id="op-np-title" style="margin:0;font-size:20px;font-weight:700;line-height:1.3">New project</h2><span style="font-size:14px;color:var(--sc-work-muted,#5e6168)">What you create, how it will work, and its details.</span></div>'
      + '<button type="button" class="op-np-close" aria-label="Close" style="flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;color:var(--sc-work-text,#3d4047);cursor:pointer"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"></path></svg></button></div>';
    var form = document.createElement('form'); form.id = 'op-np-form'; form.noValidate = true;
    form.style.cssText = 'padding:0 24px 8px;display:flex;flex-direction:column;gap:18px;max-height:calc(100vh - 260px);overflow:auto';
    function legend(t) { var l = document.createElement('legend'); l.textContent = t; l.style.cssText = 'padding:0 0 8px;font-size:14px;font-weight:700'; return l; }
    function cards(name, list, cols) {
      var fs = document.createElement('fieldset'); fs.style.cssText = 'margin:0;padding:0;border:0;min-width:0';
      var g = document.createElement('div'); g.style.cssText = 'display:grid;grid-template-columns:repeat(' + cols + ',minmax(0,1fr));gap:8px';
      list.forEach(function (o) {
        var l = document.createElement('label'); l.className = 'op-np-card'; l.setAttribute('data-value', o[0]); if (o[3]) l.setAttribute('data-kinds', o[3]);
        l.style.cssText = 'display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border:1px solid #d6d9de;border-radius:8px;cursor:pointer;font-size:14px;line-height:1.35';
        var r = document.createElement('input'); r.type = 'radio'; r.name = name; r.value = o[0]; r.style.cssText = 'margin:2px 0 0;accent-color:var(--sc-primary-deep,#234a78)';
        var t = document.createElement('span'); t.innerHTML = '<strong style="display:block">' + o[1] + '</strong>' + (o[2] ? '<span style="font-size:12px;color:var(--sc-work-muted,#5e6168)">' + o[2] + '</span>' : '');
        l.appendChild(r); l.appendChild(t); g.appendChild(l);
      });
      fs.appendChild(g); return fs;
    }
    var kinds = cards('np-kind', NP_KINDS, 3); kinds.insertBefore(legend('1. What do you create?'), kinds.firstChild);
    var ways = cards('np-way', NP_WAYS.map(function (w) { return [w[0], w[1], w[3] || '', w[2]]; }), 3); ways.insertBefore(legend('2. How will it work?'), ways.firstChild);
    var details = document.createElement('fieldset'); details.style.cssText = 'margin:0;padding:0;border:0;display:flex;flex-direction:column;gap:14px;min-width:0';
    details.appendChild(legend('3. Details'));
    var name = input('op-np-name'), ident = input('op-np-ident'), parent = select('op-np-parent'), lead = select('op-np-lead');
    var desc = document.createElement('textarea'); desc.id = 'op-np-desc'; desc.rows = 2;
    desc.style.cssText = "width:100%;box-sizing:border-box;padding:10px 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius-lg, 10px);font:400 15px var(--sc-font,'Fira Sans'),sans-serif;line-height:22px;resize:vertical";
    opt(lead, '', 'Nobody'); people().forEach(function (n) { opt(lead, n, n); });
    details.appendChild(row([field('Name', name), field('Identifier', ident)]));
    var parentField = field('Parent', MIN ? npPicker(parent) : parent); parentField.id = 'op-np-parent-field';
    details.appendChild(row([parentField, field('Lead', lead)]));
    details.appendChild(field('Description', desc));
    var err = document.createElement('span'); err.id = 'op-np-error'; err.setAttribute('role', 'alert'); err.style.cssText = 'display:none;font-size:13px;font-weight:600;color:var(--sc-accent-deep,#a30000)';
    details.appendChild(err);
    form.appendChild(kinds); form.appendChild(ways); form.appendChild(details);
    box.appendChild(form);
    var foot = document.createElement('div'); foot.style.cssText = 'display:flex;justify-content:flex-end;gap:10px;padding:16px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3);margin-top:8px';
    foot.innerHTML = "<button type=\"button\" class=\"op-np-close\" style=\"display:inline-flex;align-items:center;height:48px;padding:0 16px;border-radius:var(--sc-radius, 8px);font:600 15px var(--sc-font,'Fira Sans'),sans-serif;border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d);cursor:pointer\">Cancel</button>"
      + "<button type=\"submit\" form=\"op-np-form\" style=\"display:inline-flex;align-items:center;height:48px;padding:0 16px;border-radius:var(--sc-radius, 8px);font:600 15px var(--sc-font,'Fira Sans'),sans-serif;white-space:nowrap;border:1px solid var(--sc-action-deep, var(--sc-primary-deep,#234a78));background:var(--sc-action, var(--sc-primary,#3669a5));color:#ffffff;cursor:pointer\">Create project</button>";
    box.appendChild(foot); npDlg.appendChild(box); document.body.appendChild(npDlg);
    movable(box, box.querySelector('.op-np-head'));
    function paint() {
      Array.prototype.forEach.call(form.querySelectorAll('.op-np-card'), function (c) { var on = c.querySelector('input').checked; c.style.borderColor = on ? '#234a78' : '#d6d9de'; c.style.background = on ? '#f4f8fc' : '#ffffff'; });
    }
    function kindChanged() {
      var k = (form.querySelector('[name=np-kind]:checked') || {}).value || 'project', first = null;
      Array.prototype.forEach.call(form.querySelectorAll('.op-np-card[data-kinds]'), function (c) {
        var fits = (' ' + c.getAttribute('data-kinds') + ' ').indexOf(' ' + k + ' ') !== -1;
        c.style.display = fits ? 'flex' : 'none';
        if (!fits && c.querySelector('input').checked) c.querySelector('input').checked = false;
        if (fits && !first) first = c;
      });
      if (!form.querySelector('[name=np-way]:checked') && first) first.querySelector('input').checked = true;
      var keep = parent.value; parent.innerHTML = ''; if (k !== 'team') opt(parent, '', k === 'portfolio' ? 'No parent, a portfolio at the top' : 'None');
      npParents(k).forEach(function (q) { opt(parent, String(q.id), q.name); });
      if (keep && parent.querySelector('option[value="' + keep + '"]')) parent.value = keep;
      if (parent.__face) parent.__face();
      document.getElementById('op-np-parent-field').firstChild.textContent = k === 'team' ? 'Release train' : k === 'subproject' ? 'Parent project' : k === 'portfolio' ? 'Parent portfolio' : k === 'simple' ? 'Portfolio, program or project (optional)' : 'Portfolio or program';
      paint();
    }
    form.addEventListener('change', function (e) { if (e.target.name === 'np-kind') kindChanged(); else paint(); });
    name.addEventListener('input', function () { if (!ident.__touched) ident.value = slug(name.value); if (name.value.trim()) { err.style.display = 'none'; name.removeAttribute('aria-invalid'); name.style.borderColor = '#828a95'; } });
    ident.addEventListener('input', function () { ident.__touched = true; });
    npDlg.addEventListener('click', function (e) { if (e.target === npDlg || e.target.closest('.op-np-close')) npClose(); });
    npDlg.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); npClose(); } });
    form.addEventListener('submit', function (e) { e.preventDefault(); npMake(); });
    npDlg.__kindChanged = kindChanged;
  }
  function npOpen() {
    if (!npDlg) npBuild();
    var form = npDlg.querySelector('form'), box = npDlg.querySelector('[role="dialog"]');
    form.reset(); npDlg.querySelector('#op-np-ident').__touched = false;
    form.querySelector('[name=np-kind][value=project]').checked = true; npDlg.__kindChanged();
    var here0 = here(), p0 = project(here0);
    if (p0 && /Portfolio|Program/.test(p0.kind)) npDlg.querySelector('#op-np-parent').value = String(p0.id);
    var ps = npDlg.querySelector('#op-np-parent'); if (ps.__face) ps.__face();
    npDlg.querySelector('#op-np-error').style.display = 'none';
    box.__dx = 0; box.__dy = 0; box.style.transform = '';
    npDlg.style.display = 'flex'; document.documentElement.style.overflow = 'hidden';
    setTimeout(function () { npDlg.querySelector('#op-np-name').focus(); }, 0);
  }
  function npClose() { if (!npDlg) return; var pc = npDlg.querySelector('#op-np-parent'); if (pc.__close) pc.__close(); npDlg.style.display = 'none'; document.documentElement.style.overflow = ''; var plus = document.querySelector('.op-hd-add'); if (plus) plus.focus(); }
  function npMake() {
    var form = npDlg.querySelector('form'), err = npDlg.querySelector('#op-np-error'), name = npDlg.querySelector('#op-np-name');
    var v = function (s) { return npDlg.querySelector(s).value.trim(); };
    if (!v('#op-np-name')) { err.textContent = 'Give the project a name.'; err.style.display = 'block'; name.setAttribute('aria-invalid', 'true'); name.style.borderColor = '#a30000'; name.focus(); return; }
    var taken = Object.keys(REG.projects).some(function (k) { return REG.projects[k].name.toLowerCase() === v('#op-np-name').toLowerCase(); });
    if (taken) { err.textContent = 'There is already a project with this name.'; err.style.display = 'block'; name.focus(); return; }
    var k = form.querySelector('[name=np-kind]:checked').value, way = form.querySelector('[name=np-way]:checked');
    var wayLabel = way ? NP_WAYS.filter(function (w) { return w[0] === way.value; })[0][1] : '';
    var kind = k === 'portfolio' ? (way && way.value === 'classic' ? 'Program' : 'Portfolio') : k === 'team' ? 'Scrum team' : k === 'subproject' ? (way && way.value === 'art' ? 'Release train' : 'Subproject') : k === 'simple' ? 'Simple project' : 'Project';
    if (k === 'team' && !v('#op-np-parent')) { err.textContent = 'A team belongs to a release train: pick one.'; err.style.display = 'block'; return; }
    var id = Math.max(600, Math.max.apply(null, Object.keys(REG.projects).map(Number)) + 1);
    var pr = { id: id, code: '', name: v('#op-np-name'), identifier: v('#op-np-ident') || slug(v('#op-np-name')), kind: kind, parent: v('#op-np-parent') ? Number(v('#op-np-parent')) : null, page: null,
      lead: v('#op-np-lead') || null, way: wayLabel, status: 'On track', desc: v('#op-np-desc') || (kind + ', ' + wayLabel + '.'), created: new Date().toISOString() };
    var made = loadNewP(); made[String(id)] = pr;
    try { localStorage.setItem(NEWP, JSON.stringify(made)); } catch (e) {}
    REG.projects[String(id)] = pr; NAMES[pr.name] = id; NAMES['#' + id] = id;
    npClose();
    listeners.forEach(function (fn) { try { fn(null); } catch (e) {} });
    var t = document.getElementById('op-cw-toast');
    if (!t) { t = document.createElement('div'); t.id = 'op-cw-toast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.style.cssText = "position:fixed;right:24px;bottom:24px;z-index:310;display:flex;align-items:center;gap:12px;padding:12px 16px;border-radius:var(--sc-radius-lg, 10px);background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;box-shadow:0 8px 24px rgba(27,28,29,0.28)";
    t.innerHTML = '';
    t.appendChild(document.createTextNode(kind + ' ' + pr.name + ' (#' + id + ') created.'));
    var a = document.createElement('a'); a.href = projectHref(id); a.textContent = 'Open it'; a.style.cssText = 'color:#9ec5ff;font-weight:700'; t.appendChild(a);
    var b = document.createElement('a'); b.href = boardHref(id); b.textContent = 'Board'; b.style.cssText = 'color:#9ec5ff;font-weight:700'; t.appendChild(b);
    clearTimeout(t.__h); t.__h = setTimeout(function () { t.remove(); }, 9000);
  }
  // + Create new project and + Create new portfolio under the tables of Projects and Portfolios (14 November 2026)
  // open New project, the second with Portfolio picked.
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.op-new-row'); if (!b || !Object.keys(REG.projects).length) return;
    e.preventDefault(); npOpen();
    var k = npDlg.querySelector('[name=np-kind][value="' + (b.getAttribute('data-kind') || 'project') + '"]');
    if (k) { k.checked = true; k.dispatchEvent(new Event('change', { bubbles: true })); }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="PfCreateProject"]');
    if (!a || !a.closest('#op-add-menu') || !Object.keys(REG.projects).length) return;
    e.preventDefault();
    var menu = a.closest('[role="menu"]'); if (menu) menu.style.display = 'none';
    var plus = document.querySelector('.op-hd-add'); if (plus) plus.setAttribute('aria-expanded', 'false');
    npOpen();
  });

  // ---- Dependencies (9 November 2026): REG.deps, [{id, need, from, by, owner, state, note}]
  var ITERS = ['I1', 'I2', 'I3', 'I4', 'I5', 'IP'], ITER_END = [[2026, 9, 23], [2026, 10, 6], [2026, 10, 20], [2026, 11, 4], [2026, 11, 18], [2027, 0, 8]];
  var MONS = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  var DKEY = KEY + '-deps';
  function depMem() { try { return JSON.parse(localStorage.getItem(DKEY) || '{}') || {}; } catch (e) { return {}; } }
  // where an item stands, as an iteration index: its iteration on a board, or the iteration its due date falls in
  // Program increments (12 November 2026): PI 26.4 holds I1 to IP; a work item falls in the PI of its iteration or date.
  var PIS = [['PI 26.3', [2026, 6, 20], [2026, 9, 9]], ['PI 26.4', [2026, 9, 12], [2027, 0, 8]], ['PI 27.1', [2027, 0, 11], [2027, 3, 2]], ['PI 27.2', [2027, 3, 5], [2027, 5, 25]]];
  function piOf(it) {
    var d = String(it.due || ''), m = /^(PI \d\d\.\d)/.exec(d); if (m) return m[1];
    if ((it.iter && ITERS.indexOf(it.iter) !== -1) || ITERS.indexOf(d) !== -1) return 'PI 26.4';
    var dt = dueDate(it.key); if (!dt) return 'No PI';
    for (var i = 0; i < PIS.length; i++) if (dt >= new Date(PIS[i][1][0], PIS[i][1][1], PIS[i][1][2]) && dt <= new Date(PIS[i][2][0], PIS[i][2][1], PIS[i][2][2])) return PIS[i][0];
    return dt > new Date(PIS[PIS.length - 1][2][0], PIS[PIS.length - 1][2][1], PIS[PIS.length - 1][2][2]) ? 'Later' : 'No PI';
  }
  function iterIndex(key) {
    var it = item(key); if (!it) return null;
    if (it.iter && ITERS.indexOf(it.iter) !== -1) return ITERS.indexOf(it.iter);
    if (it.iter === 'later') return ITERS.length; // put back in a backlog bucket of the train (16 November 2026)
    var d = String(it.due || '');
    if (ITERS.indexOf(d) !== -1) return ITERS.indexOf(d);
    if (/^PI 2[7-9]/.test(d)) return ITERS.length;
    var m = /^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(d), dt = null;
    if (m && MONS[m[2]] !== undefined) dt = new Date(m[3] ? +m[3] : (MONS[m[2]] < 6 ? 2027 : 2026), MONS[m[2]], +m[1]);
    m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); if (m) dt = new Date(+m[1], +m[2] - 1, +m[3]);
    if (!dt) return null;
    for (var i = 0; i < ITER_END.length; i++) if (dt <= new Date(ITER_END[i][0], ITER_END[i][1], ITER_END[i][2])) return i;
    return ITERS.length;
  }
  function dueDate(key) {
    var it = item(key); if (!it) return null; var d = String(it.due || '');
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /^(?:[A-Z][a-z]{2} )?(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(d);
    if (m && MONS[m[2]] !== undefined) return new Date(m[3] ? +m[3] : (MONS[m[2]] < 6 ? 2027 : 2026), MONS[m[2]], +m[1]);
    return null;
  }
  function iterName(i) { return i === null ? 'no date' : i >= ITERS.length ? 'after this PI' : ITERS[i]; }
  // Relations you make (12 November 2026), OpenProject's kinds. A dependency is one that makes a work item wait for
  // another: needs (requires), is blocked by, follows; seen from the other side needed by (required by), blocks,
  // precedes. Relates to, duplicates and part of are relations without waiting. Kept in this browser; a dependency from
  // the registry can be taken off too.
  var RKEY = KEY + '-relations', RTYPES = [
    ['needs', 'Needs', 'needed', true], ['needed', 'Needed by', 'needs', true],
    ['blocked', 'Blocked by', 'blocks', true], ['blocks', 'Blocks', 'blocked', true],
    ['follows', 'Follows', 'precedes', true], ['precedes', 'Precedes', 'follows', true],
    ['relates', 'Relates to', 'relates', false], ['duplicates', 'Duplicates', 'duplicated', false], ['duplicated', 'Duplicated by', 'duplicates', false],
    ['partof', 'Part of', 'includes', false], ['includes', 'Includes', 'partof', false]];
  function rtype(t) { return RTYPES.filter(function (r) { return r[0] === t; })[0]; }
  // A colour per kind of dependency (12 November 2026): needs blue, blocked by red, follows purple. [line, light, text]
  var DKIND = { needs: ['#3669a5', '#eaf0f7', '#234a78', 'needs'], blocked: ['#cc0000', '#fcedec', '#a30000', 'blocked by'], follows: ['#7048e8', '#efeafd', '#4c2fb0', 'after'] };
  var KIND_OF = { needs: 'needs', needed: 'needs', blocked: 'blocked', blocks: 'blocked', follows: 'follows', precedes: 'follows' };
  function relMem() { try { var m = JSON.parse(localStorage.getItem(RKEY) || '{}') || {}; m.list = m.list || []; m.off = m.off || []; return m; } catch (e) { return { list: [], off: [] }; } }
  function relSave(m) { try { localStorage.setItem(RKEY, JSON.stringify(m)); } catch (e) {} listeners.forEach(function (fn) { try { fn(null); } catch (x) {} }); drawDeps(); }
  // a relation, seen from a: [type, b]; stored as {id, from: a, type, to: b, by}
  function addRelation(a, type, b, by) {
    var m = relMem(); if (!a || !b || a === b) return null;
    if (m.list.some(function (r) { return (r.from === a && r.to === b && r.type === type) || (r.from === b && r.to === a && r.type === rtype(type)[2]); })) return null;
    var r = { id: 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), from: a, type: type, to: b, by: by || '', at: new Date().toISOString() };
    m.list.push(r); relSave(m); return r;
  }
  function removeRelation(id) { var m = relMem(); m.list = m.list.filter(function (r) { return r.id !== id; }); if (/^d/.test(id) || !/^r/.test(id)) m.off.push(id); relSave(m); }
  // waiting and delivering of a made relation that is a dependency
  function asDep(r) {
    var w = { needs: 1, blocked: 1, follows: 1 }[r.type], d = { needed: 1, blocks: 1, precedes: 1 }[r.type];
    if (!w && !d) return null;
    return { id: r.id, need: w ? r.from : r.to, from: w ? r.to : r.from, by: r.by || '', owner: '', state: 'Requested', made: true, kind: r.type, k: KIND_OF[r.type] };
  }
  function deps() {
    var mem2 = depMem(), rm = relMem();
    var all = (REG.deps || []).filter(function (d) { return rm.off.indexOf(d.id) === -1; }).concat(rm.list.map(asDep).filter(Boolean));
    return all.map(function (d) {
      var o = {}; for (var k in d) o[k] = d[k];
      o.k = o.k || 'needs';
      if (mem2[d.id]) o.state = mem2[d.id];
      var f = item(d.from), n = item(d.need);
      o.fromAt = iterIndex(d.from); o.needAt = iterIndex(d.need);
      var byAt = ITERS.indexOf(d.by); if (byAt === -1) byAt = o.needAt;
      // needed by a date (the Commission's dependencies): compare the delivering item's date with it
      var byDate = /^\d{4}-\d\d-\d\d$/.test(d.by) ? new Date(d.by) : null, fromDate = byDate ? dueDate(d.from) : null, needDate = byDate ? dueDate(d.need) : null;
      if (o.state === 'Delivered' || (f && f.column === 'Done')) o.health = 'done';
      else if (byDate ? (fromDate && fromDate > byDate) : (o.fromAt !== null && byAt !== null && o.fromAt > byAt)) o.health = 'late';
      else if (byDate ? (fromDate && needDate && fromDate >= needDate) : (o.fromAt !== null && o.needAt !== null && o.fromAt === o.needAt)) o.health = 'risk';
      else o.health = o.state === 'At risk' ? 'risk' : 'ok';
      o.byDate = byDate; o.fromDate = fromDate;
      o.label = o.health === 'done' ? 'Delivered' : o.health === 'late' ? 'Late' : o.health === 'risk' ? 'At risk' : o.state;
      if (byDate) {
        var fmt = function (x) { return x ? x.getDate() + ' ' + Object.keys(MONS)[x.getMonth()] + (x.getFullYear() !== 2026 ? ' ' + x.getFullYear() : '') : 'no date'; };
        o.byText = fmt(byDate);
        o.why = o.health === 'late' ? d.from + ' is due ' + fmt(fromDate) + ', ' + d.need + ' needs it by ' + fmt(byDate)
          : o.health === 'done' ? 'Delivered' : o.health === 'risk' ? (fromDate && needDate && fromDate > needDate ? d.from + ' is due ' + fmt(fromDate) + ', after ' + d.need + ' (' + fmt(needDate) + ')' : fromDate && needDate && fromDate >= needDate ? 'Delivered on the day it is used: no slack' : d.from + ' due ' + fmt(fromDate) + ', agreed as at risk') : d.from + ' due ' + fmt(fromDate) + ', needed by ' + fmt(byDate);
      } else
      o.why = o.health === 'late' ? d.from + ' lands in ' + iterName(o.fromAt) + ', ' + d.need + ' needs it in ' + iterName(byAt)
        : o.health === 'risk' ? 'Both in ' + iterName(o.fromAt) + ': no time between delivery and use' : o.health === 'done' ? 'Delivered' : d.from + ' in ' + iterName(o.fromAt) + ', needed in ' + iterName(byAt);
      o.needItem = n; o.fromItem = f;
      return o;
    });
  }
  var DCOL = { done: ['#e7f3ea', '#1e6b2a', '#2f9e44'], ok: ['#eaf0f7', '#234a78', '#3669a5'], risk: ['#fff4de', '#7a4f00', '#c98a12'], late: ['#fcedec', '#a30000', '#cc0000'] };
  function agree(id) { var m2 = depMem(); m2[id] = 'Agreed'; try { localStorage.setItem(DKEY, JSON.stringify(m2)); } catch (e) {} listeners.forEach(function (fn) { try { fn(null); } catch (x) {} }); drawDeps(); }
  // lines on a board: from the delivering card to the waiting one
  function drawDeps() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-dep-lines]'), function (root) {
      var svg = root.querySelector(':scope > svg.op-dep-svg');
      if (!svg) {
        svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'op-dep-svg'); svg.setAttribute('aria-hidden', 'true');
        svg.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;z-index:3;overflow:visible';
        if (getComputedStyle(root).position === 'static') root.style.position = 'relative';
        root.appendChild(svg);
      }
      svg.innerHTML = '';
      var on = root.getAttribute('data-dep-lines') === 'on';
      svg.style.display = on ? 'block' : 'none';
      svg.setAttribute('width', root.scrollWidth); svg.setAttribute('height', root.scrollHeight);
      Array.prototype.forEach.call(root.querySelectorAll('[data-dep-badge]'), function (b) { b.remove(); });
      var box = root.getBoundingClientRect();
      var defs = '<defs>' + Object.keys(DKIND).map(function (h) { return '<marker id="op-dep-' + h + '" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="' + DKIND[h][0] + '"/></marker>'; }).join('') + '</defs>';
      var paths = '';
      // A scenario board's own dependencies (12 November 2026): drawn there only, not on the work items.
      var extra = []; try { extra = JSON.parse(root.getAttribute('data-scenario-deps') || '[]').map(function (p) { return { from: p[0], need: p[1], health: 'ok', label: 'Scenario', state: 'Scenario' }; }); } catch (e) {}
      // first every badge, then the lines (16 November 2026): a badge makes its card taller and moves the cards under
      // it, so a line measured before the last badge pointed at where a card was
      var all = deps().concat(extra);
      all.forEach(function (d) {
        var b = root.querySelector('[data-wi="' + d.need + '"]');
        if (!b || !b.offsetParent) return;
        // a badge on the waiting card, also when what it waits for is on another board
        if (d.health !== 'done') {
          var badge = document.createElement('span'); badge.setAttribute('data-dep-badge', ''); badge.title = 'Needs ' + d.from + ': ' + d.label;
          var dk = DKIND[d.k || 'needs'];
          badge.textContent = (d.health === 'late' ? '! ' : '') + dk[3] + ' ' + d.from;
          badge.style.cssText = 'align-self:flex-start;margin-top:2px;padding:0 6px;border-radius:8px;font-size:10px;font-weight:700;background:' + dk[1] + ';color:' + dk[2] + (d.health === 'late' ? ';box-shadow:inset 0 0 0 1px var(--sc-accent,#cc0000)' : '');
          b.appendChild(badge);
        }
      });
      if (on) box = root.getBoundingClientRect();
      if (on) all.forEach(function (d) {
        var a = root.querySelector('[data-wi="' + d.from + '"]'), b = root.querySelector('[data-wi="' + d.need + '"]');
        if (!a || !b || !a.offsetParent || !b.offsetParent) return;
        var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
        var z = Z(), X = function (v) { return (v - box.left) / z + root.scrollLeft; }, Y = function (v) { return (v - box.top) / z + root.scrollTop; };
        var y1 = Y(ra.top + ra.height / 2), y2 = Y(rb.top + rb.height / 2), x1, x2, d0;
        if (rb.left >= ra.right - 4) { x1 = X(ra.right); x2 = X(rb.left); var mx = (x1 + x2) / 2; d0 = 'M' + x1 + ' ' + y1 + ' C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2; }
        else if (rb.right <= ra.left + 4) { x1 = X(ra.left); x2 = X(rb.right); var mx2 = (x1 + x2) / 2; d0 = 'M' + x1 + ' ' + y1 + ' C' + mx2 + ' ' + y1 + ' ' + mx2 + ' ' + y2 + ' ' + x2 + ' ' + y2; }
        // in the same column: out of the right side of the one and back into the right side of the other
        else { x1 = X(ra.right); x2 = X(rb.right); var bend = Math.max(x1, x2) + 16; /* the curve stays in the gap between the columns */ d0 = 'M' + x1 + ' ' + y1 + ' C' + bend + ' ' + y1 + ' ' + bend + ' ' + y2 + ' ' + x2 + ' ' + y2; }
        paths += '<path d="' + d0 + '" fill="none" stroke="' + DKIND[d.k || 'needs'][0] + '" stroke-width="2"' + (d.health === 'ok' || d.health === 'done' ? ' stroke-dasharray="5 4"' : '') + ' marker-end="url(#op-dep-' + (d.k || 'needs') + ')"><title>' + d.id + ': ' + d.need + ' ' + DKIND[d.k || 'needs'][3] + ' ' + d.from + ' · ' + d.label + '</title></path>';
      });
      svg.innerHTML = defs + paths;
    });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-dep-toggle]'); if (!t) return;
    var root = document.querySelector(t.getAttribute('data-dep-toggle')) || t.closest('[data-dep-scope]') && t.closest('[data-dep-scope]').querySelector('[data-dep-lines]');
    if (!root) return;
    var on = root.getAttribute('data-dep-lines') !== 'on';
    root.setAttribute('data-dep-lines', on ? 'on' : 'off'); t.setAttribute('aria-pressed', String(on));
    t.textContent = on ? 'Hide dependencies' : 'Show dependencies';
    drawDeps();
  });
  window.addEventListener('resize', function () { drawDeps(); });
  // a board in a tab gets its badges and lines once the tab shows
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('.op-tab, [role="tab"]')) setTimeout(drawDeps, 60); });
  // a drag that breaks a dependency says so, with Undo
  function warnDeps(key, before, putBack) {
    var bad = deps().filter(function (d) { return (d.from === key || d.need === key) && d.health === 'late'; });
    if (!bad.length) return;
    var t = document.getElementById('op-dep-toast');
    if (!t) { t = document.createElement('div'); t.id = 'op-dep-toast'; t.setAttribute('role', 'alert'); document.body.appendChild(t); }
    t.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:320;max-width:640px;display:flex;align-items:flex-start;gap:12px;padding:12px 16px;border-radius:var(--sc-radius-lg, 10px);background:#fcedec;border:1px solid var(--sc-accent,#cc0000);color:#5c0000;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;box-shadow:0 8px 24px rgba(27,28,29,0.2)";
    t.innerHTML = '';
    var txt = document.createElement('span'); txt.style.cssText = 'flex:1 1 auto';
    txt.innerHTML = '<strong>This breaks a dependency.</strong> ';
    txt.appendChild(document.createTextNode(bad.map(function (d) { return d.why + ' (' + d.id + ', ' + d.owner + ')'; }).join('; ') + '.'));
    var undo = document.createElement('button'); undo.type = 'button'; undo.textContent = 'Undo';
    undo.style.cssText = "flex:none;height:32px;padding:0 12px;border:1px solid var(--sc-accent-deep,#a30000);border-radius:var(--sc-radius, 8px);background:#ffffff;color:var(--sc-accent-deep,#a30000);font:700 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer";
    undo.addEventListener('click', function () { if (before) set(key, before); else reset(key); if (putBack) putBack(); t.remove(); boards.forEach(place); renderAllDeps(); });
    var keep = document.createElement('button'); keep.type = 'button'; keep.textContent = 'Keep it';
    keep.style.cssText = "flex:none;height:32px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:#5c0000;font:700 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer";
    keep.addEventListener('click', function () { t.remove(); });
    t.appendChild(txt); t.appendChild(undo); t.appendChild(keep);
    clearTimeout(t.__h); t.__h = setTimeout(function () { if (t.parentNode) t.remove(); }, 15000);
  }
  // the card on a page: what this project (and the projects below it) needs, and what others need from it
  // A Dependencies card outside the page's widget grid becomes a widget of that grid (10 November 2026): full width,
  // above the + of Add widget, moving and resizing like the others.
  function depsInGrid(el) {
    if (el.__opPlaced) return; el.__opPlaced = true;
    var grid = document.querySelector('.op-widgets'); if (!grid || el.closest('.op-widgets')) return;
    var cols = parseInt(grid.dataset.cols, 10) || 12;
    var w = document.createElement('section');
    w.className = 'op-w'; w.setAttribute('aria-labelledby', 'h-dependencies');
    // on a ministry page with Add widget it is the widget of the card Dependencies (16 November 2026): the card takes it
    // off and puts it back. A page whose widgets were kept before it had a key keeps it on.
    if (MIN && document.querySelector('.op-ow')) {
      w.setAttribute('data-key', 'dependencies');
      var sk = (grid.dataset.store || 'op-overview') + '-keys';
      try { var kept = JSON.parse(localStorage.getItem(sk)); if (Array.isArray(kept) && kept.indexOf('dependencies') === -1 && !localStorage.getItem(sk + '-deps')) { kept.push('dependencies'); localStorage.setItem(sk, JSON.stringify(kept)); } localStorage.setItem(sk + '-deps', '1'); } catch (e) {}
      setTimeout(function () { if (window.opOwSync) window.opOwSync(); }, 0);
    }
    w.style.cssText = 'grid-column: span ' + cols + '; position: relative; display: flex; flex-direction: column; overflow: hidden; border-radius: var(--sc-radius-lg, 10px)';
    el.parentNode.insertBefore(w, el); w.appendChild(el);
    if (grid.dataset.live && grid.opAdd) { w.remove(); grid.appendChild(w); var it = w; grid.opAdd(it, cols); grid.appendChild(it); } else grid.appendChild(w);
  }
  function renderDeps(el) {
    depsInGrid(el);
    var ids = String(el.getAttribute('data-op-deps') || '').split(/[ ,]+/).filter(Boolean);
    if (!ids.length) { var h = here(); if (h) ids = [h]; }
    var keys = {};
    ids.forEach(function (id) { itemsOf(id, true).forEach(function (it) { keys[it.key] = 1; }); });
    var all = deps(), need = all.filter(function (d) { return keys[d.need]; }), give = all.filter(function (d) { return keys[d.from] && !keys[d.need]; });
    need = need.filter(function (d) { return !keys[d.from] || true; });
    var css = 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:var(--sc-radius-lg, 10px);overflow:hidden;font-family:var(--sc-font,Fira Sans),system-ui,sans-serif;font-size:14px;color:var(--sc-work-ink,#1b1c1d)';
    el.style.cssText = css;
    var late = need.concat(give).filter(function (d) { return d.health === 'late'; }).length;
    el.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)"><h2 style="margin:0;font-size:16px;font-weight:700">Dependencies' + (late ? ' <span style="margin-left:6px;padding:0 8px;border-radius:10px;background:#fcedec;color:var(--sc-accent-deep,#a30000);font-size:12px">' + late + ' late</span>' : '') + '</h2><span style="font-size:13px;color:var(--sc-work-muted,#5e6168)">' + need.length + ' we need · ' + give.length + ' others need from us</span></div>';
    function section(title, list, side) {
      var head = document.createElement('div'); head.style.cssText = 'padding:8px 20px;background:#fafbfc;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168);border-top:1px solid var(--sc-work-soft,#eef0f3)'; head.textContent = title + ' (' + list.length + ')';
      el.appendChild(head);
      if (!list.length) { var none = document.createElement('div'); none.style.cssText = 'padding:10px 20px;color:var(--sc-work-muted,#5e6168);border-top:1px solid var(--sc-work-soft,#eef0f3)'; none.textContent = 'None.'; el.appendChild(none); return; }
      list.forEach(function (d) {
        var other = side === 'need' ? d.fromItem : d.needItem, mine = side === 'need' ? d.needItem : d.fromItem;
        var r = document.createElement('div'); r.style.cssText = 'display:grid;grid-template-columns:minmax(0,1fr) 150px 110px auto;gap:12px;align-items:center;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3)';
        var c1 = document.createElement('span'); c1.style.cssText = 'display:flex;flex-direction:column;line-height:1.35;min-width:0';
        function link(it, k) { var a = document.createElement('a'); a.href = itemHref(k); a.setAttribute('data-no-link', ''); a.style.cssText = 'font-weight:700;color:var(--sc-primary,#3669a5);text-decoration:none'; a.textContent = k + (it ? ' ' + it.title : ''); return a; }
        var top = document.createElement('span'); top.appendChild(link(mine, side === 'need' ? d.need : d.from));
        top.appendChild(document.createTextNode(side === 'need' ? ' needs ' : ' is needed by '));
        top.appendChild(link(other, side === 'need' ? d.from : d.need));
        var sub = document.createElement('span'); sub.style.cssText = 'font-size:12px;color:' + (d.health === 'late' ? '#a30000' : '#5e6168'); sub.textContent = d.why + (d.note ? ' · ' + d.note : '');
        c1.appendChild(top); c1.appendChild(sub);
        var c2 = document.createElement('span'); c2.style.cssText = 'font-size:13px;color:var(--sc-work-text,#3d4047)'; c2.textContent = side === 'need' ? (d.owner + ' delivers') : ((project((other || {}).project) || {}).name || '') + ' waits';
        var c3 = document.createElement('span'); c3.style.cssText = 'font-size:13px;color:var(--sc-work-text,#3d4047)'; c3.textContent = 'by ' + (d.byText || d.by);
        var c4 = document.createElement('span'); c4.style.cssText = 'display:flex;gap:8px;align-items:center;justify-content:flex-end';
        var pill = document.createElement('span'); pill.style.cssText = 'padding:1px 10px;border-radius:10px;font-size:12px;font-weight:700;white-space:nowrap;background:' + DCOL[d.health][0] + ';color:' + DCOL[d.health][1]; pill.textContent = d.label;
        c4.appendChild(pill);
        if (side === 'give' && d.state === 'Requested' && d.health !== 'late') {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Agree'; b.setAttribute('data-dep-agree', d.id);
          b.style.cssText = "height:28px;padding:0 10px;border:1px solid var(--sc-primary-deep,#234a78);border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font:700 12px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer";
          c4.appendChild(b);
        }
        r.appendChild(c1); r.appendChild(c2); r.appendChild(c3); r.appendChild(c4); el.appendChild(r);
      });
    }
    section('We need', need, 'need');
    section('Others need from us', give, 'give');
  }
  function renderAllDeps() { Array.prototype.forEach.call(document.querySelectorAll('[data-op-deps]'), renderDeps); drawDeps(); }
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-dep-agree]'); if (b) { agree(b.getAttribute('data-dep-agree')); renderAllDeps(); } });

  // ---- The project menu (9 November 2026): every module leads to the project's own page. A project with pages of its
  // own for a module keeps them (OWN); the others open the module page (PfProjectModule) of that project.
  var MODKEY = { Backlogs: 'backlogs', Delivery: 'delivery', Roadmaps: 'roadmaps', 'Team planner': 'teamplanner', Hours: 'hours', Budgets: 'budgets', Activity: 'activity', Meetings: 'meetings', Wiki: 'wiki', Documents: 'documents', Retrospectives: 'retros', Iterations: 'iterations', Logs: 'logs' };
  var OWN = MIN ? { 600: { Overview: 'OpMinDs', Boards: 'OpMinDsBoards', 'Project settings': 'OpMinDsSettings' } } : EC ? { 11: { Overview: 'OpEcDc', Backlogs: 'OpEcDcBacklogs', Boards: 'OpEcDcBoards', Budgets: 'OpEcDcBudgets', Delivery: 'OpEcDcDelivery', Hours: 'OpEcDcHours', Logs: 'OpEcDcLogs', Roadmaps: 'OpEcDcRoadmaps', Wiki: 'OpEcDcWiki', Activity: 'OpEcDcActivity' } }
    : { 61: { Overview: 'PfTeam', Backlogs: 'OpBacklogs', Sprints: 'PfSprints', Wiki: 'PfWaysOfWorkingLyon' },
        31: { Overview: 'PfReleaseTrain', 'PI planner': 'PfPiPlanning' }, 30: { Overview: 'PfSolutionTrain', Wiki: 'PfWaysOfWorkingSt' },
        62: { Overview: 'PfTeamCore', Sprints: 'PfSprintsCore', Wiki: 'PfWaysOfWorkingCore' },
        51: { Overview: 'PfProjectWaterfall', Wiki: 'PfWaysOfWorkingSm', Logs: 'PfLogsSm' },
        22: { Overview: 'PfProjectPm2', Wiki: 'PfWaysOfWorkingRa', Logs: 'PfLogs' }, 42: { Overview: 'PfProjectAgifall', Wiki: 'PfWaysOfWorkingNn' },
        41: { Overview: 'OpProjectOverview', Boards: 'OpBoards', Wiki: 'OpWiki', 'Team planner': 'OpTeamPlanner', Hours: 'OpTimeCosts', Budgets: 'PfBudgets', Activity: 'OpProjectActivity', Members: 'OpMembers', 'Project settings': 'OpProjectInformation' },
        1: { Overview: 'PfPortfolioPage', Boards: 'PfPortfolioBoards', Backlogs: 'PfPortfolioBacklogs', Budgets: 'PfPortfolioBudgets', Delivery: 'PfPortfolioDelivery', Roadmaps: 'PfPortfolioRoadmaps', 'PI planner': 'PfPortfolioPiPlanning' } };
  // Server migration Kiel, Records archive migration, Netzausbau Nord, Northwind rollout Lyon and the Workplace solution
  // train (10 November 2026) have a menu of their project like every other: their own pages where they have them, the
  // rest their module pages, so no item leads into another project.
  var OWNED = /^(PfReleaseTrain|OpBoards|OpGantt|PfProgramme)\./;
  function navFor(pid) {
    try { bell(); } catch (e) {}
    // The items of every project menu stand a little closer (16 November 2026, ADR 0039): 39 px instead of 42 px high,
    // first tried on Workplace.
    if (!document.getElementById('op-nav-tight')) { var nt = document.createElement('style'); nt.id = 'op-nav-tight'; nt.textContent = 'html body nav[aria-label="Project menu"] li > a, html body nav[aria-label="Project menu"] li > a[aria-current], html body nav[aria-label="Project menu"] a[style*="min-height: 42px"]{min-height:39px!important}'; document.head.appendChild(nt); }
    if (pid === undefined || pid === null || !project(pid)) return;
    if (OWNED.test(location.pathname.split('/').pop())) return; // pages with a menu of their own
    var own = OWN[pid] || {};
    // Members and Project settings at the foot of the menu are the project's own (9 November 2026)
    Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] a'), function (a) {
      if (a.closest('.op-nav-li') || a.closest('.op-proj-switch, [class*="op-proj"]')) return;
      var t = a.textContent.trim();
      if (t === 'Members') a.setAttribute('href', own.Members ? own.Members + EXT : page('PfProjectModule', 'p=' + pid + '&m=members'));
      else if (t === 'Project settings') a.setAttribute('href', own['Project settings'] ? own['Project settings'] + EXT : page('PfProjectModule', 'p=' + pid + '&m=settings'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] .op-nav-li'), function (li) {
      var a = li.querySelector('a'), l = li.getAttribute('data-label'); if (!a) return;
      // PI planner only where there is a PI: a portfolio or a train (the runtime pages carry the item for them);
      // Sprints only for a team; no Logs for a team or a train, which keep none (OpNav's rule)
      var kd = project(pid).kind;
      if ((l === 'PI planner' && (MIN || !/Portfolio|train/.test(kd))) || (l === 'Sprints' && (!/team/i.test(kd) || /Kanban/.test(project(pid).way || ''))) || (l === 'Logs' && /team|train/i.test(kd))) { li.style.display = 'none'; return; }
      if (l === 'Sprints' && !own[l]) { a.setAttribute('href', page('PfProjectModule', 'p=' + pid + '&m=sprints')); return; }
      if (l === 'PI planner' && !own[l] && /train/i.test(kd)) { a.setAttribute('href', page('PfProjectModule', 'p=' + pid + '&m=pi')); return; }
      // Work items of every project is the global Work items page for that project and the projects under it
      // (9 November 2026); the count beside it is its open work items.
      if (l === 'Work items') { var cnt = li.querySelector('a span:last-child'); if (cnt && /^\d+$/.test(cnt.textContent.trim())) cnt.textContent = String(itemsOf(pid, true).filter(function (it) { return it.column !== 'Done'; }).length); a.setAttribute('href', page('PfProjectModule', 'p=' + pid + '&m=workitems')); return; }
      if (l === 'PI planner' && !own[l]) { a.setAttribute('href', EC ? PFX + 'PiPlanner' + EXT : 'PfPiPlanning' + EXT); return; }
      if (own[l]) a.setAttribute('href', /\.html/.test(own[l]) ? own[l].replace('.html', EXT) : own[l] + EXT);
      else if (MODKEY[l]) a.setAttribute('href', page('PfProjectModule', 'p=' + pid + '&m=' + MODKEY[l]));
      else if (l === 'Overview') a.setAttribute('href', projectHref(pid));
      // A classic program or project (10 November 2026): its Boards is the stage board of its work packages.
      // In the ministry every project's Boards is the board builder of the portfolio, for that project (14 November 2026).
      else if (l === 'Boards' && !own[l] && !MIN && /^(Program|Project|Subproject)$/.test(kd) && /^(Waterfall|PM²|PRINCE2)$/.test(project(pid).way || '')) a.setAttribute('href', page('PfProjectModule', 'p=' + pid + '&m=stageboard'));
      else if (l === 'Boards' && !own[l]) a.setAttribute('href', boardHref(pid));
    });
    // Above the name in the project switcher a team says what kind it is (14 November 2026, the ministry): Scrum team,
    // or Kanban team for one that works in flow.
    var q0 = project(pid), sw0 = document.querySelector('nav[aria-label="Project menu"] .op-proj-switch strong'), kl = sw0 && sw0.previousElementSibling;
    if (MIN && q0 && kl && /team/i.test(q0.kind)) {
      var kt = /Kanban/.test(q0.way || '') ? 'Kanban team' : 'Scrum team';
      if (kl.textContent !== kt) kl.textContent = kt;
      var bt = sw0.closest('.op-proj-switch'); if (bt) bt.setAttribute('aria-label', kt + ': ' + q0.name + ', switch project');
    }
    steady(pid, own);
  }
  // Delivery and Team planner by the kind of project, on every page of it (13 November 2026, ADR 0039). A page's menu
  // was drawn for the kind that page was made for, so the two came and went between pages of one project. Now they are
  // there whenever the project needs them: Delivery wherever work ships, so not for a portfolio, a directorate-general,
  // a solution train, a program or a simple project; Team planner wherever people plan their weeks, so not for a
  // portfolio, a directorate-general or a simple project, nor for a train that has its PI planner instead. Sprints the same
  // way: for a Scrum team that does not work in a Kanban flow. In the ministry every project has Workflows under Plan
  // (13 November 2026): the ministry's workflows as they run in that project.
  var NAVPATH = { Iterations: 'M21 12a9 9 0 1 1-2.64-6.36L21 8M21 3v5h-5M12 7v5l3 2', Retrospectives: 'M14 9a2 2 0 0 1-2 2H6l-4 4V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2zM18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1', Workflows: 'M4 6h6v6H4zM14 12h6v6h-6zM10 9h4M14 15h-2a2 2 0 0 1-2-2V9', Sprints: 'M21 12a9 9 0 1 1-2.64-6.36L21 8M21 3v5h-5M12 7v5l3 2', Delivery: 'M16 18l6-6-6-6M8 6l-6 6 6 6', 'Team planner': 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75' };
  function steady(pid, own) {
    var nav = document.querySelector('nav[aria-label="Project menu"]'); if (!nav) return;
    var kd = project(pid).kind || 'Project', top = /^(Portfolio|Directorate-general|Simple project)$/.test(kd);
    function li(l) { return nav.querySelector('.op-nav-li[data-label="' + l + '"]'); }
    function shown(l) { var x = li(l); return x && x.style.display !== 'none'; }
    var want = { Workflows: !!MIN, Sprints: /team/i.test(kd) && !/Kanban/.test(project(pid).way || ''), Delivery: !top && !/^(Solution train|Program)$/.test(kd), 'Team planner': !top && !(/train/i.test(kd) && shown('PI planner')),
      // Retrospectives under Track for every agile project of the ministry (16 November 2026, ADR 0039); not for a Kanban
      // team, which holds no sprints and so no retrospectives: it keeps its work on its board (28 November 2026)
      Retrospectives: !!MIN && /Scrum|SAFe|Agile/.test(project(pid).way || ''),
      // a release train of the ministry has its Sprints as Iterations, with the Sprints icon (16 November 2026, ADR 0039)
      Iterations: !!MIN && /train/i.test(kd) };
    [['Sprints', ['Backlogs', 'Boards']], ['Iterations', ['Backlogs', 'Boards']], ['Delivery', ['Sprints', 'Iterations', 'Backlogs', 'Boards']], ['Team planner', ['PI planner', 'Roadmaps']], ['Workflows', ['Team planner', 'PI planner', 'Roadmaps']], ['Retrospectives', ['Meetings', 'Activity']]].forEach(function (d) {
      var l = d[0], x = li(l);
      if (!want[l]) { if (x && l !== 'Workflows') x.style.display = 'none'; return; }
      if (!x) {
        var after = null; d[1].some(function (k) { var y = li(k); if (y && y.style.display !== 'none') { after = y; return true; } return false; });
        var model = Array.prototype.filter.call(nav.querySelectorAll('.op-nav-li'), function (y) { var a = y.querySelector('a'); return a && a.getAttribute('aria-current') !== 'page' && a.querySelector('svg path'); })[0];
        if (!after || !model) return;
        x = model.cloneNode(true); x.setAttribute('data-label', l); x.style.display = '';
        var a = x.querySelector('a'), sp = a.querySelector('span[style*="flex: 1"], span'), pth = a.querySelector('svg path');
        Array.prototype.forEach.call(a.querySelectorAll('span'), function (e) { if (e !== sp) e.remove(); });
        if (sp) sp.textContent = l; if (pth) pth.setAttribute('d', NAVPATH[l]);
        after.parentNode.insertBefore(x, after.nextSibling);
      }
      x.style.display = '';
      var aa = x.querySelector('a');
      if (aa && l === 'Workflows') { aa.setAttribute('href', 'OpMinProjectModule' + EXT + '?p=' + pid + '&m=workflows'); return; }
      if (aa && aa.getAttribute('aria-current') !== 'page') aa.setAttribute('href', own[l] ? (/\.html/.test(own[l]) ? own[l].replace('.html', EXT) : own[l] + EXT) : page('PfProjectModule', 'p=' + pid + '&m=' + (MODKEY[l] || 'sprints')));
    });
    // A release train of the ministry plans in program increments (16 November 2026, ADR 0039): its menu says PI planner
    // where a team has Team planner, and it opens the train's PI planner.
    if (MIN && /train/i.test(kd)) {
      var tp = li('Team planner'), pi0 = li('PI planner');
      // the menu may hold a PI planner of its own, hidden: show that one, with the train's own page, and no Team planner
      if (pi0) {
        pi0.style.display = ''; var pa = pi0.querySelector('a'); if (pa) pa.setAttribute('href', 'OpMinProjectModule' + EXT + '?p=' + pid + '&m=pi');
        if (pa && /[?&]m=pi/.test(location.search)) { pa.style.background = '#eaf0f7'; pa.style.color = '#234a78'; pa.style.fontWeight = '600'; pa.setAttribute('aria-current', 'page'); }
        if (tp) tp.style.display = 'none';
      } else if (tp) {
        tp.setAttribute('data-label', 'PI planner');
        var ta = tp.querySelector('a'), tsp = ta && Array.prototype.filter.call(ta.querySelectorAll('span'), function (e) { return /Team planner/.test(e.textContent) && !e.querySelector('span'); })[0];
        if (tsp) tsp.textContent = 'PI planner';
        var tpath = ta && ta.querySelector('svg path'); if (tpath) tpath.setAttribute('d', 'M8 2v4M16 2v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z');
        if (ta) { ta.setAttribute('href', 'OpMinProjectModule' + EXT + '?p=' + pid + '&m=pi'); ta.setAttribute('aria-label', 'PI planner'); }
        if (ta && /[?&]m=(pi|teamplanner)\b/.test(location.search)) { ta.style.background = '#eaf0f7'; ta.style.color = '#234a78'; ta.style.fontWeight = '600'; ta.setAttribute('aria-current', 'page'); }
      }
    }
  }

  // ---- Project health on a ministry project's page (15 November 2026, ADR 0039): the plant is scored on the project's
  // own data, not on a fixed status. From 100: its status at risk (-20) or off track (-35); each open work item past its
  // due date (-5, at most -20); each open risk or issue (-5, at most -15); each work item on hold or at risk (-5, at most -10);
  // each open bug (-2, at most -8); in the running sprint each work item without an assignee (-3) and each one put in
  // after the start (-2). A closed project is done. 85 and more is Thriving, 70 Healthy, 50 Thirsty, below Wilting.
  function minHealth(pid) {
    var q = project(pid); if (!q) return null;
    var TD = new Date(2026, 10, 12), MO = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
    function due(it) {
      var d = String(it.due || ''), m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
      m = /^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(d); if (m && MO[m[2]] !== undefined) return new Date(m[3] ? +m[3] : (MO[m[2]] < 6 ? 2027 : 2026), MO[m[2]], +m[1]);
      m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(d); if (m && MO[m[1]] !== undefined) return new Date(+m[2], MO[m[1]] + 1, 0);
      return null;
    }
    var all = itemsOf(pid, false), open = all.filter(function (it) { return it.column !== 'Done'; });
    if (/^(Done|Closed)$/.test(q.status || '')) return [92, 'Closed at its gate: its work is done and handed over.', []];
    var facts = [], score = 100;
    function minus(label, n, each, cap) { if (!n) return; var v = Math.min(cap, n * each); score -= v; facts.push([label + (n > 1 ? ' (' + n + ')' : ''), '−' + v]); }
    if (q.status === 'At risk') { score -= 20; facts.push(['Status at risk', '−20']); }
    if (q.status === 'Off track') { score -= 35; facts.push(['Status off track', '−35']); }
    minus('Overdue work', open.filter(function (it) { var d = due(it); return d && d < TD; }).length, 5, 20);
    minus('Open risks and issues', open.filter(function (it) { return /^(Risk|Issue)$/.test(it.type); }).length, 5, 15);
    minus('On hold or at risk', open.filter(function (it) { return it.column === 'On hold'; }).length, 5, 10);
    minus('Open bugs', open.filter(function (it) { return it.type === 'Bug'; }).length, 2, 8);
    var run = !q.cadence && (q.sprints || []).filter(function (x) { return x[3] === 'Running'; })[0];
    if (run) {
      var inRun = open.filter(function (it) { return it.sprint === run[0]; });
      minus('Unassigned in ' + run[0], inRun.filter(function (it) { return !it.assignee; }).length, 3, 9);
      minus('Added after the start', inRun.filter(function (it) { return (REG.items[it.key] || {}).sprint !== run[0]; }).length, 2, 6);
    }
    var good = [q.status === 'On track' ? 'on track' : null, facts.some(function (f) { return /^Overdue/.test(f[0]); }) ? null : 'nothing overdue', run && !facts.some(function (f) { return /Unassigned|Added/.test(f[0]); }) ? run[0] + ' as planned' : null].filter(Boolean);
    var note = score >= 85 ? 'Doing well: ' + good.join(', ') + '.' : score >= 70 ? 'Mostly on course; a few things to keep an eye on.' : score >= 50 ? 'Needs attention before it gets worse.' : 'In trouble: act now to bring it back on course.';
    return [Math.max(0, score), note, facts];
  }
  function drawHealth() {
    if (!MIN) return;
    var m = /OpMinProject(\d+)\./.exec(location.pathname), pid = m ? m[1] : new URLSearchParams(location.search).get('p');
    var w = pid && document.querySelector('section[data-key="project_health"]'); if (!w || w.getAttribute('data-scored') === pid) return;
    var h = minHealth(pid); if (!h) return;
    var sc = h[0], st = sc >= 85 ? ['Thriving', '#3f9a3f', '0deg', '0deg', 'inline'] : sc >= 70 ? ['Healthy', '#5aa83c', '8deg', '0deg', 'none'] : sc >= 50 ? ['Thirsty', '#9aa63a', '22deg', '6deg', 'none'] : ['Wilting', '#b08a3a', '40deg', '14deg', 'none'];
    var plant = w.querySelector('.op-health'); if (!plant) return;
    function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    plant.style.setProperty('--leaf', st[1]); plant.style.setProperty('--droop', st[2]); plant.style.setProperty('--bend', st[3]);
    var fl = plant.querySelector('.flower'); if (fl) fl.style.display = st[4];
    var svg = plant.querySelector('svg'); if (svg) svg.setAttribute('aria-label', 'The plant is ' + st[0].toLowerCase() + ', score ' + sc + ' of 100');
    var col = plant.children[1]; if (!col) return;
    col.innerHTML = '';
    var lab = el('span', 'font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + st[1], st[0]); col.appendChild(lab);
    var big = el('strong', 'font-size:26px;line-height:1.2', String(sc)); big.appendChild(el('span', 'font-size:14px;font-weight:400;color:var(--sc-work-muted,#5e6168)', '/100')); col.appendChild(big);
    var nt = el('span', '', h[1]); nt.className = 'op-pw-meta'; col.appendChild(nt);
    h[2].forEach(function (f) { var r = el('span', 'border-top:0;font-size:13px'); r.className = 'op-pw-row'; r.appendChild(el('span', '', f[0])); r.appendChild(el('span', 'color:var(--sc-accent-deep,#a30000)', f[1])); col.appendChild(r); });
    if (!h[2].length) { var r0 = el('span', 'border-top:0;font-size:13px;color:#2f7d3a'); r0.className = 'op-pw-row'; r0.appendChild(el('span', '', 'Nothing takes points off')); col.appendChild(r0); }
    w.setAttribute('data-scored', pid);
  }
  if (MIN && /OpMinProject(\d+|Page)\./.test(location.pathname)) {
    new MutationObserver(function () { drawHealth(); }).observe(document.documentElement, { childList: true, subtree: true });
    on(function () { var w = document.querySelector('section[data-key="project_health"]'); if (w) w.removeAttribute('data-scored'); drawHealth(); });
  }

  // ---- The meetings a work item is on the agenda of (16 November 2026, ADR 0039), for the Meetings tab of the pane:
  // the rhythm and the agenda rules of Meetings of the project (OpMinProjectModule), two weeks back to eight ahead,
  // with the boards that decide the portfolio's decisions.
  var MT_MON = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
  function mtDate(d) {
    d = String(d || ''); var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
    m = /(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(d); if (m && MT_MON[m[2]] !== undefined) return new Date(m[3] ? +m[3] : (MT_MON[m[2]] < 6 ? 2027 : 2026), MT_MON[m[2]], +m[1]);
    m = /^I(\d)$/.exec(d); if (m) return new Date(2026, 9, 23 + (m[1] - 1) * 14);
    m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(d); if (m && MT_MON[m[1]] !== undefined) return new Date(+m[2], MT_MON[m[1]] + 1, 0);
    return null;
  }
  var MT_AGENDA = [
    [/Backlog refinement/, /User story|Feature|Bug/, 3, 'ahead'], [/Sprint planning/, /User story|Bug|Task/, 3, 'ahead'], [/Sprint review/, /User story|Feature|Bug|Task/, 3, 'around'],
    [/Retrospective/, null, 0], [/Replenishment/, /Task|Service request|Deliverable/, 3, 'ahead'], [/Service delivery review/, /Service request|Issue|Milestone/, 3, 'around'],
    [/Portfolio sync/, /Key result|Risk|Decision/, 2, 'ahead'], [/Lean portfolio review/, /Epic|Goal/, 3, 'ahead'],
    [/ART sync/, /Milestone|Risk|Issue|Change request|Decision/, 3, 'ahead'], [/System demo/, /Feature/, 3, 'around', true], [/Inspect and adapt/, /Risk|Issue|Decision/, 3, 'around'],
    [/Project board|Steering/, /Milestone|Risk|Issue|Decision|Change request|Deliverable/, 3, 'ahead'], [/Weekly status/, /Deliverable|Task|Milestone|Feature/, 3, 'ahead']];
  function mtAgenda(q, title, day) {
    var rule = MT_AGENDA.filter(function (r) { return r[0].test(title); })[0] || [null, null, 2, 'ahead'];
    if (!rule[2]) return [];
    var pool = itemsOf(q.id, false);
    if (rule[4]) subprojects(q.id).forEach(function (c) { pool = pool.concat(itemsOf(c.id, false)); });
    var past = day < new Date(2026, 10, 12), DAYMS = 864e5;
    var list = pool.filter(function (x) { return (!rule[1] || rule[1].test(x.type)) && (past || x.column !== 'Done'); }).map(function (x) {
      var d = mtDate(x.due), diff = d ? (d - day) / DAYMS : 9999;
      return { k: x.key, s: rule[3] === 'around' ? Math.abs(diff) : diff >= -3 ? diff : 400 - diff };
    });
    list.sort(function (a, b) { return a.s - b.s || byKey(a.k, b.k); });
    return list.slice(0, rule[2]).map(function (x) { return x.k; });
  }
  function mtSeries(q) {
    var k = q.kind || '', l;
    if (/Portfolio/.test(k)) l = [['Portfolio sync', 4, '10:00', '11:00', 1, 0, 'Video call'], ['Portfolio board', 4, '14:00', '16:00', 4, 2, 'Room 3.02'], ['Lean portfolio review', 2, '13:00', '14:30', 6, 3, 'Room 3.02']];
    else if (/train/i.test(k)) l = [['ART sync', 3, '11:00', '11:45', 1, 0, 'Video call'], ['System demo', 5, '14:00', '15:30', 2, 1, 'Video call'], ['Inspect and adapt', 4, '13:00', '15:00', 6, 4, 'Room 2.14']];
    else if (/team/i.test(k) && /Kanban/.test(q.way || '')) l = [['Replenishment', 3, '10:00', '10:45', 1, 0, 'Video call'], ['Service delivery review', 5, '14:00', '15:00', 2, 1, 'Video call']];
    else if (/team/i.test(k)) l = [['Backlog refinement', 3, '10:00', '11:00', 1, 0, 'Video call'], ['Sprint review', 5, '14:00', '15:00', 2, 1, 'Video call'], ['Retrospective', 5, '15:30', '16:30', 2, 1, 'Room 1.08'], ['Sprint planning', 1, '09:30', '11:00', 2, 0, 'Room 1.08']];
    else if (/Program/.test(k)) l = [['ART sync', 2, '10:00', '11:30', 2, 0, 'Room 3.02'], ['Weekly status', 5, '09:00', '09:30', 1, 0, 'Video call']];
    else l = [['Project board', 1, '10:00', '11:00', 2, 0, 'Room 2.14'], ['Weekly status', 5, '09:00', '09:30', 1, 0, 'Video call']];
    var TEAMS = Object.keys(REG.projects).filter(function (id) { return /team/i.test(project(id).kind || ''); }).sort(function (a, b) { return a - b; });
    var SLOT = [[3, '09:30'], [3, '11:30'], [2, '10:00'], [4, '10:00'], [2, '13:30'], [4, '13:30'], [3, '14:00'], [2, '15:30']], i = TEAMS.indexOf(String(q.id));
    if (i !== -1) { var f = l[0].slice(), len = (+f[3].slice(0, 2) * 60 + +f[3].slice(3)) - (+f[2].slice(0, 2) * 60 + +f[2].slice(3)), sl = SLOT[i % SLOT.length], a = +sl[1].slice(0, 2) * 60 + +sl[1].slice(3) + len; f[1] = sl[0]; f[2] = sl[1]; f[3] = String(Math.floor(a / 60)).padStart(2, '0') + ':' + String(a % 60).padStart(2, '0'); l = [f].concat(l.slice(1)); }
    return l;
  }
  function minMeetingsOf(key) {
    var it = item(key); if (!it) return [];
    var TD = new Date(2026, 10, 12), mon0 = new Date(TD); mon0.setDate(TD.getDate() - ((TD.getDay() + 6) % 7));
    var ids = [Number(it.project)], q0 = project(it.project); if (q0 && q0.parent) ids.push(Number(q0.parent));
    var all = [];
    ids.forEach(function (pid) {
      var q = project(pid); if (!q) return;
      mtSeries(q).forEach(function (s) {
        for (var w = -2; w <= 8; w++) {
          if (((w + s[5]) % s[4] + s[4]) % s[4]) continue;
          var day = new Date(mon0); day.setDate(mon0.getDate() + w * 7 + s[1] - 1);
          all.push({ day: day, from: s[2], to: s[3], title: (s[0] === 'Project board' && q.id === 607) ? 'Steering committee' : s[0], q: q, place: s[6], keys: null });
        }
      });
    });
    var BOARDS = [[new Date(2026, 10, 17), 606], [new Date(2026, 10, 17), 607], [new Date(2026, 10, 26), 600], [new Date(2027, 0, 15), 608], [new Date(2027, 2, 31), 600]];
    all = all.filter(function (m) { if (!/^(Portfolio board|ART sync|Project board|Steering committee)$/.test(m.title)) return true; return !BOARDS.some(function (b) { return b[1] === m.q.id && Math.abs(b[0] - m.day) < 8 * 864e5; }); });
    [[new Date(2026, 10, 17), '10:00', '11:30', 'ART sync', 606, 'Room 3.02', ['CR-3']], [new Date(2026, 10, 17), '14:00', '15:30', 'Steering committee', 607, 'Room 2.14', null],
      [new Date(2026, 10, 26), '14:00', '16:00', 'Portfolio board', 600, 'Room 3.02', ['E-4', 'CR-2', 'CR-1', 'E-5']], [new Date(2026, 10, 30), '09:00', '09:30', 'Go-live check, pilot', 606, 'Video call', ['M-8']],
      [new Date(2027, 0, 15), '10:00', '11:30', 'Project board, stage boundary', 608, 'Room 2.14', ['M-10']], [new Date(2027, 2, 31), '14:00', '16:00', 'Portfolio board, gate', 600, 'Room 3.02', ['M-4']]].forEach(function (b) {
      var q = project(b[4]); if (q) all.push({ day: b[0], from: b[1], to: b[2], title: b[3], q: q, place: b[5], keys: b[6] });
    });
    return all.filter(function (m) { var ks = m.keys || mtAgenda(m.q, m.title, m.day); return ks.indexOf(key) !== -1; })
      .sort(function (a, b) { return a.day - b.day || a.from.localeCompare(b.from); });
  }
  // ---- The options of the Filter stay quiet (16 November 2026, ADR 0039): an option that is on stays white with its grey
  // edge and only its tick is blue, the dark end of the header's blue (#1138a0); the user found the tinted blue too
  // bright. The open Filter button gets a darker grey edge, a pressed toggle a light grey.
  if (MIN) (function () {
    var st = document.createElement('style'); st.id = 'op-min-filter-blue';
    st.textContent = 'html body .op-filter-opt:has(input:checked){background:#ffffff;border-color:#d6d9de;color:var(--sc-work-ink,#1b1c1d)}html body .op-filter-opt input{accent-color:#1138a0}'
      + 'html body .op-filter-btn[aria-expanded="true"]{background:#ffffff!important;border-color:var(--sc-work-field,#828a95)!important;color:var(--sc-work-ink,#1b1c1d)!important}html body .op-tg[aria-pressed="true"]{background:#f1f3f5;border-color:#aeb4bc;color:var(--sc-work-ink,#1b1c1d)}'
      + 'html body .op-filter-btn:focus-visible,html body .op-filter-opt input:focus-visible{outline-color:#1138a0}';
    (document.head || document.documentElement).appendChild(st);
  })();
  // ---- The system font on the ministry (20 November 2026, ADR 0039): the font of the project menu and of OpenProject's
  // new design (Primer), Segoe UI on Windows and the system font elsewhere, for all text instead of Lato.
  var SYSFONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", "Noto Sans", Helvetica, Arial, sans-serif';
  if (MIN) (function () {
    var st = document.createElement('style'); st.id = 'op-min-font';
    st.textContent = 'html body, html body *:not(svg):not(path):not(text){font-family:' + SYSFONT + '!important}'
      // ordinary text at 14px instead of 15px (20 November 2026): the page's own size and every regular 15px text
      + '.op-calm{font-size:14px!important}[style*="font-size: 15px"],[style*="font-size:15px"],[style*="font: 400 15px"],[style*="font:400 15px"],[style*="font: 15px"]{font-size:14px!important}';
    (document.head || document.documentElement).appendChild(st);
  })();
  // ---- All and None per group of a Filter (20 November 2026, ADR 0039): every group of options with more than two in a
  // ministry Filter gets All and None beside its name, which tick or untick all of its options at once.
  if (MIN) (function () {
    function add() {
      Array.prototype.forEach.call(document.querySelectorAll('.op-filter-panel fieldset[data-facet], .op-filter-panel fieldset[data-cols]'), function (fs) {
        if (fs.__all) return; var cbs = fs.querySelectorAll('input[type="checkbox"]'); if (cbs.length < 3) return;
        var lg = fs.querySelector('legend'); if (!lg) return; fs.__all = true;
        var box = document.createElement('span'); box.style.cssText = 'display:inline-flex;gap:10px;margin-left:12px;letter-spacing:0;text-transform:none';
        [['All', true], ['None', false]].forEach(function (a) {
          var b = document.createElement('button'); b.type = 'button'; b.textContent = a[0]; b.setAttribute('data-filter-all', a[0]);
          b.setAttribute('aria-label', (a[1] ? 'Tick all of ' : 'Untick all of ') + lg.firstChild.textContent.trim());
          b.style.cssText = 'padding:0;border:0;background:none;color:#1f6feb;font-size:13px;font-weight:600;cursor:pointer';
          b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); Array.prototype.forEach.call(fs.querySelectorAll('input[type="checkbox"]'), function (c) { if (c.checked !== a[1]) { c.checked = a[1]; c.dispatchEvent(new Event('change', { bubbles: true })); } }); });
          box.appendChild(b);
        });
        lg.appendChild(box);
      });
    }
    var n = 0, mo = new MutationObserver(function () { add(); if (++n > 300) mo.disconnect(); });
    function go() { add(); mo.observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  // ---- One space between the subtitle and the tabs (20 November 2026, ADR 0039): on every ministry page with tabs right
  // under its title and subtitle, the tabs stand 28px under the subtitle, as on People, Capacity, Decisions and Delivery.
  if (MIN) (function () {
    var T = 28;
    function fit() {
      if (window.__opSubGap) window.__opSubGap();
      var h1 = document.querySelector('main h1'); if (!h1) return;
      var head = h1.closest('section') || h1.parentNode, sub = head.lastElementChild || head;
      var tl = Array.prototype.filter.call(document.querySelectorAll('main [role="tablist"]'), function (t) { return t.offsetParent; })[0]; if (!tl) return;
      var wrap = tl.parentNode; while (wrap && wrap.parentNode !== head.parentNode) wrap = wrap.parentNode; if (!wrap || wrap.__gap) return;
      for (var n = head.nextElementSibling; n && n !== wrap; n = n.nextElementSibling) if (n.offsetParent && n.getBoundingClientRect().height > 1) return;
      var z = Z(), gap = (tl.getBoundingClientRect().top - sub.getBoundingClientRect().bottom) / z;
      if (gap < 0 || gap > 200) return;
      wrap.__gap = true; wrap.style.marginTop = ((parseFloat(getComputedStyle(wrap).marginTop) || 0) + T - gap).toFixed(1) + 'px';
    }
    // as soon as the tabs are there, before the page is painted, so nothing moves (20 November 2026)
    var mo = new MutationObserver(function () { fit(); var w = document.querySelector('main [role="tablist"]'); if (w && w.offsetParent) { var p = w.parentNode; while (p && !p.__gap && p !== document.body) p = p.parentNode; if (p && p.__gap) mo.disconnect(); } });
    mo.observe(document.documentElement, { childList: true, subtree: true });
    function go() { fit(); setTimeout(function () { fit(); mo.disconnect(); }, 1500); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  // ---- Panes are as wide as you drag them (16 November 2026, ADR 0039): as in OpenProject's split view, the left
  // edge of a pane on the right (a work item, a meeting, a service desk request) can be dragged, or moved with the arrow
  // keys; the width is kept per pane.
  if (MIN) (function () {
    var IDS = /^op-((wi|mt|sd)-pane|log-time)$/, WK = KEY + '-pane-w'; // and the Log time pane of the hours calendar (17 November 2026)
    function mem() { try { return JSON.parse(localStorage.getItem(WK) || '{}') || {}; } catch (e) { return {}; } }
    function keep(id, w) { var m = mem(); m[id] = w; try { localStorage.setItem(WK, JSON.stringify(m)); } catch (e) {} }
    function maxW() { return Math.max(360, Math.round(window.innerWidth / Z()) - 240); }
    function setW(p, w) { w = Math.max(360, Math.min(maxW(), Math.round(w))); p.style.setProperty('width', w + 'px', 'important'); var g = p.querySelector(':scope > [data-pane-grip]'); if (g) g.setAttribute('aria-valuenow', String(w)); return w; }
    function grip(p) {
      if (p.querySelector(':scope > [data-pane-grip]')) return;
      var g = document.createElement('div'); g.setAttribute('data-pane-grip', ''); g.setAttribute('role', 'separator'); g.setAttribute('aria-orientation', 'vertical'); g.tabIndex = 0;
      g.setAttribute('aria-label', 'Drag to make the pane wider or narrower'); g.title = g.getAttribute('aria-label'); g.setAttribute('aria-valuemin', '360');
      g.style.cssText = 'position:absolute;left:-5px;top:0;bottom:0;width:10px;z-index:5;cursor:col-resize;display:flex;align-items:center;justify-content:center;outline:0';
      var bar = document.createElement('span'); bar.style.cssText = 'width:4px;height:32px;border-radius:2px;background:#c3c8cf;transition:background .15s,height .15s';
      g.appendChild(bar);
      var hi = function (on) { bar.style.background = on ? '#3669a5' : '#c3c8cf'; bar.style.height = on ? '56px' : '32px'; };
      g.addEventListener('mouseenter', function () { hi(true); }); g.addEventListener('mouseleave', function () { if (!g.__drag) hi(false); });
      g.addEventListener('focus', function () { hi(true); }); g.addEventListener('blur', function () { hi(false); });
      g.addEventListener('mousedown', function (e) {
        e.preventDefault(); g.__drag = true; document.body.style.userSelect = 'none'; document.body.style.cursor = 'col-resize';
        var mv = function (ev) { setW(p, (window.innerWidth - ev.clientX) / Z()); };
        var up = function () { g.__drag = false; hi(false); document.body.style.userSelect = ''; document.body.style.cursor = ''; keep(p.id, parseFloat(p.style.width)); document.removeEventListener('mousemove', mv); document.removeEventListener('mouseup', up); };
        document.addEventListener('mousemove', mv); document.addEventListener('mouseup', up);
      });
      g.addEventListener('dblclick', function () { var m = mem(); delete m[p.id]; try { localStorage.setItem(WK, JSON.stringify(m)); } catch (e) {} p.style.removeProperty('width'); p.style.width = 'min(' + ({ 'op-wi-pane': 780, 'op-log-time': 440 }[p.id] || 520) + 'px,92vw)'; });
      g.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault();
        keep(p.id, setW(p, p.getBoundingClientRect().width / Z() + (e.key === 'ArrowLeft' ? 32 : -32)));
      });
      p.appendChild(g);
      g.setAttribute('aria-valuemax', String(maxW())); g.setAttribute('aria-valuenow', String(Math.round(p.getBoundingClientRect().width / Z())));
    }
    function hook(p) {
      if (!p || !IDS.test(p.id || '') || p.__grip) return;
      p.__grip = true; var w = mem()[p.id]; if (w) setW(p, w);
      grip(p); new MutationObserver(function () { grip(p); }).observe(p, { childList: true });
    }
    function scan() { Array.prototype.forEach.call(document.body.children, hook); }
    function start() { scan(); new MutationObserver(scan).observe(document.body, { childList: true }); }
    if (document.body) start(); else document.addEventListener('DOMContentLoaded', start);
  })();

  // ---- The work item pane: one click on a row of a work item list opens it on the right, a double click the page
  // and the pages of the portfolio Digital Sovereignty, such as its Logs (13 November 2026)
  var LISTPAGE = /WorkItems|WorkPackages|Op(Ec|Min)?Project(Module)?\.|PfProject\.|OpEcDcWorkItems|OpMinDs\w*\./;
  var KEYRE = /WorkItem\.(?:dc\.)?html\?key=([^&#]+)/;
  var pane = null, paneKey = null;
  var PCOL = { 'New': ['#e3f4ef', '#0f6b4e'], 'In development': ['#e0f4f7', '#0a6574'], 'In review': ['#e7f6e9', '#1e6b2a'], 'On hold': ['#fff1df', '#8a4b00'], 'Done': ['#eef0f3', '#3d4047'] };
  function rowKey(row) {
    var a = row.querySelector('a[href*="WorkItem."]'); var m = a && KEYRE.exec(a.getAttribute('href'));
    if (m) return decodeURIComponent(m[1]);
    var w = row.querySelector('[data-wi]'); if (w) return w.getAttribute('data-wi');
    // a row that shows OpenProject's number (58440) or a key as text
    var cells = row.querySelectorAll('td, span, strong, a');
    for (var i = 0; i < cells.length && i < 6; i++) {
      var t = (cells[i].textContent || '').trim(), n = /^#?(\d{5})$/.exec(t);
      if (n && REG.nums && REG.nums[n[1]]) return REG.nums[n[1]];
      if (/^[A-Z]{1,4}-\d+(\.\d+)?$/.test(t) && REG.items[t]) return t;
    }
    return null;
  }
  /* The full page of a work item (17 November 2026, ADR 0039): paneOpen(key, host) draws the pane into host as the page
     of classic OpenProject in the new design: the type and subject with the actions across the top, the Overview on
     the left (status, project, description, fields) and the other tabs on the right (Activity first) with the comment
     box under them. */
  function paneOpen(key, host) {
    var it = item(key); if (!it) return;
    paneKey = key;
    var FULL = !!host, SKIPHEAD = false;
    if (FULL) { if (pane && pane !== host) paneClose(); pane = host; pane.innerHTML = ''; }
    else if (!pane) {
      pane = document.createElement('aside'); pane.id = 'op-wi-pane'; pane.setAttribute('aria-label', 'Work item');
      pane.style.cssText = "position:fixed;top:48px;right:0;bottom:0;z-index:120;width:min(" + (MIN ? 780 : 520) + "px,92vw);background:#ffffff;border-left:1px solid #d6d9de;box-shadow:-12px 0 32px rgba(27,28,29,.12);display:flex;flex-direction:column;font:400 14px var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)";
      document.body.appendChild(pane);
      pane.addEventListener('keydown', function (e) { if (e.key === 'Escape') paneClose(); });
      /* no gap above the pane once the top bar has scrolled away (14 November 2026): it starts under the top bar while
         that shows, and at the top of the window after */
      var fitTop = function () { var hd = document.querySelector('header'); var b = hd ? hd.getBoundingClientRect().bottom / Z() : 48; pane.style.setProperty('top', Math.max(0, Math.round(b)) + 'px', 'important'); };
      window.addEventListener('scroll', fitTop, true); window.addEventListener('resize', fitTop); pane.__fit = fitTop;
    }
    if (pane.__fit) pane.__fit();
    var p = project(it.project) || {}, kids = children(key), anc = ancestors(key);
    var col = PCOL[it.column] || PCOL.New;
    function h(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    function link(k, text) { var a = h('a', 'color:var(--sc-primary,#3669a5);text-decoration:none;font-weight:600', text || k); a.href = itemHref(k); a.setAttribute('data-no-link', ''); return a; }
    pane.innerHTML = '';
    var tabs = h('div', 'display:flex;align-items:center;gap:4px;padding:' + (MIN ? '10px 8px 0 4px' : '0 8px 0 16px') + ';border-bottom:1px solid var(--sc-work-line,#e4e6ea);flex:none');
    var body = h('div', 'flex:1 1 auto;overflow:auto;padding:16px 20px;display:flex;flex-direction:column;gap:24px');
    var current = FULL ? 'activity' : 'overview';
    /* The tabs of OpenProject's split view (16 November 2026, ADR 0039): on the ministry Overview, Activity, Files,
       Relations, Wikis, Meetings and Watchers, in capitals and a size up; they scroll sideways in a narrow pane. */
    var strip = MIN ? h('div', 'flex:1 1 auto;min-width:0;display:flex;align-items:center;overflow-x:auto;scrollbar-width:none') : tabs;
    /* As in OpenProject (16 November 2026, ADR 0039): more room above the tabs, the titles as written with a round
       number beside them where there is something to count, arrows on both sides to scroll them, and the full-screen
       mark to open the full page. */
    function arrow(dir) {
      var a = h('button', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:40px;border:0;border-radius:6px;background:transparent;color:var(--sc-work-text,#3d4047);cursor:pointer');
      a.type = 'button'; a.setAttribute('aria-label', dir < 0 ? 'Earlier tabs' : 'Later tabs'); a.setAttribute('data-tab-arrow', dir < 0 ? 'left' : 'right');
      a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + (dir < 0 ? 'm15 18-6-6 6-6' : 'm9 18 6-6-6-6') + '"/></svg>';
      a.addEventListener('click', function () { strip.scrollBy({ left: dir * Math.max(120, strip.clientWidth * 0.6), behavior: 'smooth' }); });
      return a;
    }
    var arL = MIN ? arrow(-1) : null, arR = MIN ? arrow(1) : null;
    function arrows() { if (!MIN) return; var max = strip.scrollWidth - strip.clientWidth; arL.style.opacity = strip.scrollLeft > 2 ? '1' : '.3'; arR.style.opacity = strip.scrollLeft < max - 2 ? '1' : '.3'; }
    if (MIN) { strip.setAttribute('role', 'tablist'); tabs.appendChild(arL); tabs.appendChild(strip); tabs.appendChild(arR); strip.addEventListener('scroll', arrows); setTimeout(arrows, 0); window.addEventListener('resize', arrows); }
    (MIN ? ['Overview', 'Activity', 'Files', 'Relations', 'Wikis', 'Meetings', 'Watchers'] : ['Overview', 'Activity', 'Relations']).forEach(function (t) {
      var b = h('button', MIN ? "flex:none;display:inline-flex;align-items:center;gap:6px;height:46px;padding:0 12px;border:0;border-bottom:2px solid transparent;background:transparent;font:400 16px var(--sc-font,'Fira Sans'),sans-serif;white-space:nowrap;cursor:pointer;color:var(--sc-work-ink,#1b1c1d)" : "height:44px;padding:0 12px;border:0;border-bottom:2px solid transparent;background:transparent;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;color:var(--sc-work-ink,#1b1c1d)", t);
      b.type = 'button'; b.setAttribute('data-tab', t.toLowerCase()); b.setAttribute('data-label', t); if (MIN) b.setAttribute('role', 'tab');
      b.addEventListener('click', function () { current = t.toLowerCase(); draw(); });
      strip.appendChild(b);
    });
    if (!MIN) { var sp = h('span', 'flex:1'); tabs.appendChild(sp); }
    var full = MIN ? h('a', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:6px;color:var(--sc-work-text,#3d4047);text-decoration:none') : h('a', 'display:inline-flex;align-items:center;height:32px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);font-size:13px;font-weight:600;color:var(--sc-work-ink,#1b1c1d);text-decoration:none', 'Open full page');
    if (MIN) { full.title = 'Open full page'; full.setAttribute('aria-label', full.title); full.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5"/></svg>'; }
    full.href = itemHref(key); full.setAttribute('data-no-link', ''); tabs.appendChild(full);
    var x = h('button', 'flex:none;width:36px;height:36px;border:0;background:transparent;cursor:pointer;font-size:20px;color:var(--sc-work-text,#3d4047)', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', paneClose); tabs.appendChild(x);
    pane.appendChild(tabs); pane.appendChild(body);
    var ME = ME0;
    var IC = {
      eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      eyeOff: '<path d="M10.6 5.1A10.6 10.6 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-2.6 3.5M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="m3 3 18 18"/>',
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
      alarm: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3"/>',
      more: '<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>'
    };
    function svg(n) { return '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + IC[n] + '</svg>'; }
    var foot = h('div', 'flex:none;position:relative;display:flex;align-items:center;gap:8px;padding:10px 16px;border-top:1px solid var(--sc-work-line,#e4e6ea);background:#f8f9fa');
    var note = h('span', 'margin-left:auto;font-size:12px;color:var(--sc-work-muted,#5e6168);transition:opacity .3s');
    function say(t) { note.textContent = t; note.style.opacity = '1'; clearTimeout(say.t); say.t = setTimeout(function () { note.style.opacity = '0'; setTimeout(footState, 300); }, 1800); }
    function fbtn(icon, label) { var b = h('button', 'display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;color:var(--sc-work-text,#3d4047);cursor:pointer'); b.type = 'button'; b.innerHTML = svg(icon); b.title = label; b.setAttribute('aria-label', label); foot.appendChild(b); return b; }
    var popup = null;
    function popClose() { if (popup) { popup.remove(); popup = null; } }
    function pop(anchor, entries) {
      if (popup) { var was = popup.anchor; popClose(); if (was === anchor) return; }
      popup = h('div', 'position:absolute;bottom:58px;z-index:2;min-width:200px;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 8px 24px rgba(27,28,29,.16)');
      popup.anchor = anchor; popup.setAttribute('role', 'menu'); popup.style.left = anchor.offsetLeft + 'px';
      if (FULL) { popup.style.bottom = 'auto'; popup.style.top = '48px'; popup.style.left = 'auto'; popup.style.right = (foot.offsetWidth - anchor.offsetLeft - anchor.offsetWidth) + 'px'; }
      entries.forEach(function (en) { var b = h('button', "display:block;width:100%;padding:8px 10px;border:0;border-radius:6px;background:transparent;text-align:left;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:" + (en[2] ? '#a1251b' : '#1b1c1d') + ';cursor:pointer', en[0]); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.addEventListener('mouseenter', function () { b.style.background = '#f5f6f8'; }); b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; }); b.addEventListener('click', function () { popClose(); en[1](); }); popup.appendChild(b); });
      foot.appendChild(popup);
    }
    function copy(t, done) { try { navigator.clipboard.writeText(t).then(function () { say(done); }, function () { say(done); }); } catch (e) { say(done); } }
    function dayName(d) { return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }); }
    var url = new URL(itemHref(key), location.href).href;
    var bWatch = fbtn('eye', 'Watch'), bShare = fbtn('share', 'Share'), bRemind = fbtn('alarm', 'Set a reminder'), bMore = fbtn('more', 'More');
    foot.appendChild(note);
    function footState() {
      var cur = item(key), w = MIN ? (cur.watch !== undefined ? !!cur.watch : (REG.watching || []).indexOf(key) !== -1) : !!cur.watch;
      bWatch.innerHTML = svg(w ? 'eyeOff' : 'eye'); bWatch.title = w ? 'Unwatch' : 'Watch'; bWatch.setAttribute('aria-label', bWatch.title); bWatch.setAttribute('aria-pressed', String(w));
      bWatch.style.borderColor = w ? '#3669a5' : '#d6d9de'; bWatch.style.color = w ? '#234a78' : '#3d4047';
      bRemind.style.borderColor = cur.reminder ? '#3669a5' : '#d6d9de'; bRemind.style.color = cur.reminder ? '#234a78' : '#3d4047';
      note.textContent = cur.reminder ? 'Reminder ' + cur.reminder : (w ? 'You watch this work item' : ''); note.style.opacity = '1';
    }
    bWatch.addEventListener('click', function () { var w = bWatch.getAttribute('aria-pressed') !== 'true'; set(key, { watch: w }); footState(); if (MIN && current === 'watchers') draw(); say(w ? 'You now watch it: changes reach you' : 'You no longer watch it'); });
    bShare.addEventListener('click', function () { copy(url, 'Link copied'); });
    bRemind.addEventListener('click', function () {
      var t = new Date(), tom = new Date(t), mon = new Date(t), wk = new Date(t);
      tom.setDate(t.getDate() + 1); mon.setDate(t.getDate() + ((8 - t.getDay()) % 7 || 7)); wk.setDate(t.getDate() + 7);
      var e = [['Tomorrow, 9:00', function () { set(key, { reminder: dayName(tom) + ', 9:00' }); footState(); }],
        ['Next Monday, 9:00', function () { set(key, { reminder: dayName(mon) + ', 9:00' }); footState(); }],
        ['In a week, 9:00', function () { set(key, { reminder: dayName(wk) + ', 9:00' }); footState(); }]];
      if (item(key).reminder) e.push(['Remove the reminder', function () { set(key, { reminder: '' }); footState(); }, true]);
      pop(bRemind, e);
    });
    bMore.addEventListener('click', function () {
      pop(bMore, (FULL ? [] : [['Open full page', function () { location.href = itemHref(key); }]]).concat([['Copy link', function () { copy(url, 'Link copied'); }], ['Copy key ' + key, function () { copy(key, 'Key copied'); }],
        ['Assign to me', function () { set(key, { assignee: ME }); boards.forEach(place); draw(); say('Assigned to you'); }]]));
    });
    pane.appendChild(foot); footState();
    // Every value in the pane is a field: it reads as text, shows a border under the pointer and saves when it loses focus.
    var PEOPLE = {}; Object.keys(REG.items).forEach(function (k) { var a = REG.items[k].assignee; if (a) PEOPLE[a] = 1; }); Object.keys(REG.projects).forEach(function (k) { var l = REG.projects[k].lead; if (l) PEOPLE[l] = 1; });
    var plist = h('datalist'); plist.id = 'op-wi-people'; Object.keys(PEOPLE).sort().forEach(function (n) { var o = h('option'); o.value = n; plist.appendChild(o); }); pane.appendChild(plist);
    var FCSS = "box-sizing:border-box;width:calc(100% + 8px);height:30px;margin:-5px 0 -5px -8px;padding:0 8px;border:1px solid transparent;border-radius:6px;background:transparent;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
    function live(el) {
      el.addEventListener('mouseenter', function () { if (document.activeElement !== el) el.style.borderColor = '#d6d9de'; });
      el.addEventListener('mouseleave', function () { if (document.activeElement !== el) el.style.borderColor = 'transparent'; });
      el.addEventListener('focus', function () { el.style.borderColor = '#3669a5'; el.style.background = '#ffffff'; });
      el.addEventListener('blur', function () { el.style.borderColor = 'transparent'; el.style.background = 'transparent'; });
      return el;
    }
    function field(prop, value, label, opts) {
      var el;
      if (opts) { el = h('select', FCSS + ';cursor:pointer;appearance:none;-webkit-appearance:none'); opts.forEach(function (o) { var op = h('option', '', o); op.value = o; if (o === value) op.selected = true; el.appendChild(op); }); }
      else { el = h('input', FCSS); el.type = 'text'; el.value = value || ''; el.placeholder = '–'; if (prop === 'assignee' || prop === 'accountable') el.setAttribute('list', 'op-wi-people'); }
      el.setAttribute('aria-label', label);
      el.addEventListener('change', function () { var o = {}; o[prop] = el.value; set(key, o); boards.forEach(place); say(label + ' saved'); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && el.tagName === 'INPUT') el.blur(); });
      return live(el);
    }
    function section(title, rows) {
      var s2 = h('section', 'display:flex;flex-direction:column;gap:12px');
      /* The fields as in classic OpenProject (16 November 2026, ADR 0039): a heading in capitals over a line, and the
         fields two by two, the name in bold beside its value. */
      if (MIN) {
        s2.appendChild(h('h3', 'margin:4px 0 2px;padding-bottom:8px;border-bottom:1px solid #d6d9de;font-size:15px;font-weight:700;text-transform:uppercase;color:var(--sc-work-ink,#1b1c1d)', title));
        if (rows.length) {
          var gr = h('div', 'display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:16px 32px');
          rows.forEach(function (r) { var d = h('div', 'display:grid;grid-template-columns:140px minmax(0,1fr);gap:12px;align-items:center;min-height:24px;font-size:14px'); d.setAttribute('data-field', r[0]); d.appendChild(h('span', 'font-weight:700;color:var(--sc-work-ink,#1b1c1d)', r[0])); var v = h('span', 'min-width:0'); if (r[1] && r[1].nodeType) v.appendChild(r[1]); else v.textContent = r[1] || '–'; d.appendChild(v); gr.appendChild(d); });
          s2.appendChild(gr);
        }
        return s2;
      }
      s2.appendChild(h('h3', 'margin:0 0 4px;padding-bottom:6px;border-bottom:1px solid var(--sc-work-soft,#eef0f3);font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-text,#3d4047)', title));
      rows.forEach(function (r) { var d = h('div', 'display:grid;grid-template-columns:140px minmax(0,1fr);gap:12px;font-size:14px'); d.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', r[0])); var v = h('span'); if (r[1] && r[1].nodeType) v.appendChild(r[1]); else v.textContent = r[1] || '–'; d.appendChild(v); s2.appendChild(d); });
      return s2;
    }
    // ---- Activity (11 November 2026): OpenProject's journal. What happened to the work item, oldest first, grouped
    // per person and moment, with the comments as cards between them: a menu, reactions and @ to notify people.
    var AV = ['#3669a5', '#2f9e44', '#c2410c', '#7048e8', '#0c8599', '#a61e4d', '#5c940d', '#1864ab'];
    function hash(t) { var n = 0; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) >>> 0; return n; }
    function avatar(name, size) {
      var a = h('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:' + size + 'px;height:' + size + 'px;border-radius:50%;color:#ffffff;font-size:' + Math.round(size * 0.4) + 'px;font-weight:700;background:' + AV[hash(name || '?') % AV.length]);
      a.textContent = String(name || '?').split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase(); a.setAttribute('aria-hidden', 'true');
      return a;
    }
    function when(iso) { var d = new Date(iso); return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) + ', ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }
    // What came before this browser: made, assigned and moved on, from the registry; the same for everyone.
    function seeded(it2) {
      var n = hash(key), lead = p.lead || it2.assignee || 'Someone', base = REG.items[key] || {}, out = [];
      var made = new Date(); made.setDate(made.getDate() - 20 - n % 40); made.setHours(9 + n % 7, (n >> 3) % 60, 0, 0);
      function at(days, hours) { var d = new Date(made.getTime()); d.setDate(d.getDate() + days); d.setHours(d.getHours() + (hours || 0)); return d.toISOString(); }
      out.push({ at: at(0), by: lead, lines: ['Created this work item in ' + (p.name || 'its project')], made: true });
      if (base.assignee) out.push({ at: at(1, 1), by: lead, lines: ['Assignee set to ' + base.assignee] });
      if (column(base.status) !== 'New') out.push({ at: at(3 + n % 6, 2), by: base.assignee || lead, lines: ['Status changed from New to ' + (base.status || column(base.status))] });
      if (!MIN && n % 3 === 0 && base.assignee && base.assignee !== lead) out.push({ at: at(4 + n % 6, 3), by: base.assignee, text: '@' + lead + ' I have picked this up. A first version follows this week.', id: 'seed' });
      if (MIN) minSeeded(it2, base, lead, n, at, out);
      return out;
    }
    /* Activity of the ministry (16 November 2026, ADR 0039), as in OpenProject with its Git integration: Forgejo's
       messages for the pull requests of the registry that name this work item (opened, reviewed, merged, deployed to the
       environment of their release), commits pushed to the team's repository for the work items in a team's flow, and a
       short exchange between the lead and the assignee about how it goes, from its status, due date and dependencies. */
    var FJ = 'https://git.digital-affairs.example/';
    function minSeeded(it2, base, lead, n, at, out) {
      var D = REG.delivery || {}, prs = (D.prs || []).filter(function (x) { return x[2] === key; }), rels = D.releases || [];
      var dvHref = 'OpMinProjectModule' + EXT + '?p=' + p.id + '&m=delivery';
      prs.forEach(function (x, i) {
        var d0 = 4 + (n + i) % 4, prText = [x[1], dvHref];
        out.push({ at: at(d0, 2), by: 'Forgejo', fj: { badge: x[8] === 'Draft' ? 'Draft' : 'Opened', parts: [(x[8] === 'Draft' ? 'Draft pull request !' : 'Pull request !') + x[0] + ' ', prText, ' for ', [x[3], FJ + x[3]], ' has been opened by ', [x[5]], '.'] }, sid: 'pr' + x[0] + 'o' });
        if (x[6] === 'Fail') out.push({ at: at(d0, 5), by: 'Forgejo', fj: { badge: 'Checks failed', parts: ['The checks of ', [x[3] + '!' + x[0], FJ + x[3] + '/pulls/' + x[0]], ' failed: the tests did not pass.'] }, sid: 'pr' + x[0] + 'c' });
        var rv = /^(Approved|Changes asked) by (.+)$/.exec(x[7] || '');
        if (rv) out.push({ at: at(d0 + 1, 3), by: 'Forgejo', fj: { badge: rv[1] === 'Approved' ? 'Approved' : 'Changes requested', parts: ['Pull request !' + x[0] + ' ', prText, rv[1] === 'Approved' ? ' has been approved by ' : ' needs changes, asked by ', [rv[2]], '.'] }, sid: 'pr' + x[0] + 'r' });
        if (x[8] === 'Merged') {
          out.push({ at: at(d0 + 1, 5), by: 'Forgejo', fj: { badge: 'Merged', parts: ['Pull request !' + x[0] + ' ', prText, ' for ', [x[3], FJ + x[3]], ' has been merged by ', [rv ? rv[2] : x[5]], '.'] }, sid: 'pr' + x[0] + 'm' });
          var rl = rels.filter(function (r) { return r[0].indexOf(x[4]) === 0; })[0];
          if (rl) { var env = String(rl[7] || '').split(':')[0].trim().toLowerCase(); if (env) out.push({ at: at(d0 + 2, 1), by: 'Forgejo', fj: { parts: [[x[3] + '!' + x[0], FJ + x[3] + '/pulls/' + x[0]], ' deployed to ', [env, dvHref], ' with ', [rl[0], dvHref], '.'] }, sid: 'pr' + x[0] + 'd' }); }
        }
      });
      var team = /team/i.test(p.kind || '');
      if (!prs.length && team && /User story|Task|Bug|Feature/.test(it2.type) && it2.column !== 'New' && base.assignee) {
        var repo = mdaRepo(p), branch = key.toLowerCase() + '-' + String(base.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').split('-').slice(0, 4).join('-'), nc = 1 + n % 4;
        out.push({ at: at(3 + n % 5, 4), by: 'Forgejo', fj: { badge: 'Pushed', parts: [[base.assignee], ' pushed ' + nc + (nc === 1 ? ' commit' : ' commits') + ' to ', [repo, FJ + repo], ' on the branch ', [branch, FJ + repo + '/src/branch/' + branch], ', referencing ' + key + '.'] }, sid: 'push' });
      }
      var a = base.assignee;
      if (a && lead && a !== lead && it2.column !== 'Done' && (n % 2 === 0 || prs.length)) {
        var need = deps().filter(function (d) { return d.need === key; })[0];
        var ask = it2.due ? 'how is this going? It is due ' + it2.due + '.' : 'how is this going? A short update before the next sync would help.';
        var big = /Goal|Key result|Epic|Capability|Feature|Deliverable/.test(it2.type), ks = children(key), kd = ks.filter(function (k2) { return (item(k2) || {}).column === 'Done'; }).length;
        var ans = (big && ks.length && it2.column === 'In development' ? { 'In development': kd === ks.length ? 'All ' + (ks.length === 1 ? 'of it is' : ks.length + ' parts are') + ' done; what is left is closing it.' : 'Under way: ' + kd + ' of ' + ks.length + ' parts ' + (kd === 1 ? 'is' : 'are') + ' done, the next is ' + ks.filter(function (k2) { return (item(k2) || {}).column !== 'Done'; })[0] + '.' } : { 'In development': 'Under way. A first version is ready for review in about a week' + (prs.length ? ', see !' + prs[0][0] : '') + '.', 'In review': 'It is in review now; I will let you know when it is through.', 'On hold': 'On hold: ' + (need ? 'I am waiting for ' + need.from + ' ' + ((item(need.from) || {}).title || '') : 'I am waiting for a decision on the scope') + '.', 'New': 'Not started yet. I will pick it up once the current sprint is done.' })[it2.column] || 'I will come back to you on this.';
        var dc = prs.length ? 7 + n % 4 : 5 + n % 5;
        out.push({ at: at(dc, 1), by: lead, text: '@' + a + ' ' + ask, sid: 'c1', reactions: {} });
        out.push({ at: at(dc, 3), by: a, text: '@' + lead + ' ' + ans, sid: 'c2', reactions: { '\uD83D\uDC4D': [lead] }, unread: lead === ME });
        var third = [p.lead, (item(it2.parent || '') || {}).assignee].filter(function (x) { return x && x !== lead && x !== a; })[0];
        if (n % 3 === 0 && third) out.push({ at: at(dc + 1, 2), by: lead, text: 'Thanks. fyi @' + third + ', this is one for the next ' + (/Kanban/.test(p.way || '') ? 'replenishment' : 'sync') + '.', sid: 'c3', reactions: {} });
      }
      // your own reactions on these are kept in this browser
      var mem2 = seedRx()[key] || {};
      out.forEach(function (e) { if (!e.sid || !mem2[e.sid]) return; var r = e.reactions = e.reactions || {}; Object.keys(mem2[e.sid]).forEach(function (em) { var w = (r[em] || []).filter(function (x) { return x !== ME; }); if (mem2[e.sid][em]) w.push(ME); if (w.length) r[em] = w; else delete r[em]; }); });
    }
    var SRX = KEY + '-seed-reactions';
    function seedRx() { try { return JSON.parse(localStorage.getItem(SRX) || '{}') || {}; } catch (e) { return {}; } }
    function reactSeed(e, em) { var all = seedRx(), m = all[key] = all[key] || {}, s2 = m[e.sid] = m[e.sid] || {}, on = ((e.reactions || {})[em] || []).indexOf(ME) !== -1; s2[em] = !on; try { localStorage.setItem(SRX, JSON.stringify(all)); } catch (x) {} draw(); }
    function journal() {
      var it2 = item(key), out = seeded(it2), last = null;
      logOf(key).forEach(function (e) {
        var line = TRACKED[e.f] + (e.f === 'desc' ? ' changed' : e.from ? ' changed from ' + e.from + ' to ' + e.to : ' set to ' + e.to);
        if (e.f !== 'desc' && !e.to) line = TRACKED[e.f] + ' removed';
        if (last && last.by === e.by && !last.text && new Date(e.at) - new Date(last.at) < 5 * 60000) last.lines.push(line);
        else { last = { at: e.at, by: e.by, lines: [line] }; out.push(last); }
      });
      (it2.comments || []).forEach(function (c, ix) { out.push({ at: c.at || out[out.length - 1].at, by: c.by, text: c.text, id: ix, reactions: c.reactions || {}, edited: c.edited }); });
      return out.sort(function (a, b) { return new Date(a.at) - new Date(b.at); });
    }
    var AKEY = KEY + '-activity-view', aview = { show: 'all', order: 'asc' };
    try { var av = JSON.parse(localStorage.getItem(AKEY) || 'null'); if (av) aview = av; } catch (e) {}
    function mentions(text) {
      var out = h('div', 'white-space:pre-wrap;font-size:14px;line-height:1.5;color:var(--sc-work-ink,#1b1c1d);overflow-wrap:anywhere');
      var names = Object.keys(PEOPLE).sort(function (a, b) { return b.length - a.length; }).map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); });
      var re = names.length ? new RegExp('@(' + names.join('|') + ')', 'g') : null, at0 = 0, m;
      while (re && (m = re.exec(text))) { out.appendChild(document.createTextNode(text.slice(at0, m.index))); out.appendChild(h('span', 'color:var(--sc-primary-deep,#234a78);font-weight:700;background:var(--sc-primary-light,#eaf0f7);border-radius:4px;padding:0 3px', '@' + m[1])); at0 = m.index + m[0].length; }
      out.appendChild(document.createTextNode(text.slice(at0)));
      return out;
    }
    var EMO = ['\uD83D\uDC4D', '\u2764\uFE0F', '\uD83C\uDF89', '\uD83D\uDC40', '\uD83D\uDE04', '\uD83D\uDE80'];
    function editComment(ix, fn) { var cs = (item(key).comments || []).slice(); if (!cs[ix]) return; cs[ix] = fn(JSON.parse(JSON.stringify(cs[ix]))); set(key, { comments: cs.filter(Boolean) }); draw(); }
    function smallBtn(text, label) { var b = h('button', "display:inline-flex;align-items:center;justify-content:center;min-width:28px;height:28px;padding:0 6px;border:1px solid transparent;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);font:600 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", text); b.type = 'button'; b.title = label; b.setAttribute('aria-label', label); return b; }
    function floating(anchor, build) {
      var old = pane.querySelector('[data-act-pop]'); if (old) { var same = old.anchor === anchor; old.remove(); if (same) return; }
      var m = h('div', 'position:absolute;z-index:3;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 8px 24px rgba(27,28,29,.16)');
      m.setAttribute('data-act-pop', ''); m.anchor = anchor; build(m);
      var r = anchor.getBoundingClientRect(), pr = pane.getBoundingClientRect(), z = Z();
      m.style.top = ((r.bottom - pr.top) / z + 4) + 'px'; m.style.right = Math.max(8, (pr.right - r.right) / z) + 'px';
      pane.appendChild(m);
      setTimeout(function () { document.addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off, true); } }, true); });
    }
    function commentCard(e) {
      var card = h('article', 'display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid #d6d9de;border-radius:8px;background:#ffffff');
      card.setAttribute('data-comment', '');
      var hd = h('div', 'display:flex;align-items:center;gap:8px;font-size:13px;color:var(--sc-work-muted,#5e6168)');
      hd.appendChild(avatar(e.by, 28)); hd.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d);font-size:14px', e.by));
      hd.appendChild(h('span', '', when(e.at) + (e.edited ? ' (edited)' : ''))); hd.appendChild(h('span', 'flex:1'));
      if (MIN && e.unread) { var ud = h('span', 'flex:none;width:8px;height:8px;border-radius:50%;background:#1a67a3'); ud.title = 'New for you'; ud.setAttribute('aria-label', 'New for you'); hd.appendChild(ud); }
      var mine = e.by === ME && e.id !== 'seed' && !e.sid, more = smallBtn('\u22EF', 'Comment actions'); hd.appendChild(more);
      more.addEventListener('click', function (ev) {
        ev.stopPropagation();
        floating(more, function (m) {
          var acts = [['Quote', function () { composerText('> ' + e.text.split('\n').join('\n> ') + '\n\n'); }], ['Copy text', function () { copy(e.text, 'Comment copied'); }]];
          if (mine) { acts.push(['Edit', function () { editing = e.id; draw(); }]); acts.push(['Delete', function () { editComment(e.id, function () { return null; }); say('Comment deleted'); }, true]); }
          acts.forEach(function (a) { var b = h('button', "display:block;width:100%;min-width:140px;padding:8px 10px;border:0;border-radius:6px;background:transparent;text-align:left;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;color:" + (a[2] ? '#a1251b' : '#1b1c1d'), a[0]); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.addEventListener('click', function () { m.remove(); a[1](); }); m.appendChild(b); });
        });
      });
      card.appendChild(hd);
      if (editing === e.id && mine) {
        var et = h('textarea', "display:block;width:100%;min-height:70px;box-sizing:border-box;padding:8px 10px;border:1px solid var(--sc-primary,#3669a5);border-radius:8px;font:400 14px/1.5 var(--sc-font,'Fira Sans'),sans-serif;resize:vertical"); et.value = e.text; et.setAttribute('aria-label', 'Edit comment');
        var row = h('div', 'display:flex;gap:8px;justify-content:flex-end');
        var cancel = h('button', "height:30px;padding:0 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:8px;background:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", 'Cancel'); cancel.type = 'button';
        var ok = h('button', "height:30px;padding:0 12px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", 'Save'); ok.type = 'button';
        cancel.addEventListener('click', function () { editing = null; draw(); });
        ok.addEventListener('click', function () { var v = et.value.trim(); if (!v) return; editing = null; editComment(e.id, function (c) { c.text = v; c.edited = true; return c; }); say('Comment saved'); });
        row.appendChild(cancel); row.appendChild(ok); card.appendChild(et); card.appendChild(row);
        setTimeout(function () { et.focus(); });
      } else card.appendChild(mentions(e.text));
      if (e.id !== 'seed') {
        var rx = h('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:6px');
        Object.keys(e.reactions || {}).forEach(function (em) {
          var who = e.reactions[em] || []; if (!who.length) return;
          var on = who.indexOf(ME) >= 0, chip = h('button', "display:inline-flex;align-items:center;gap:4px;height:26px;padding:0 8px;border:1px solid " + (on ? '#3669a5' : '#d6d9de') + ';border-radius:13px;background:' + (on ? '#eaf0f7' : '#ffffff') + ";font:600 12px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", em + ' ' + who.length);
          chip.type = 'button'; chip.title = who.join(', '); chip.setAttribute('aria-pressed', String(on)); chip.addEventListener('click', function () { (e.sid ? reactSeed(e, em) : react(e.id, em)); });
          rx.appendChild(chip);
        });
        var add = smallBtn('', 'Add a reaction'); add.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r=".8" fill="currentColor"/><circle cx="15" cy="10" r=".8" fill="currentColor"/></svg>';
        add.setAttribute('data-react', '');
        add.addEventListener('click', function (ev) { ev.stopPropagation(); floating(add, function (m) { m.style.display = 'flex'; EMO.forEach(function (em) { var b = smallBtn(em, 'React with ' + em); b.style.fontSize = '18px'; b.addEventListener('click', function () { m.remove(); (e.sid ? reactSeed(e, em) : react(e.id, em)); }); m.appendChild(b); }); }); });
        rx.appendChild(add); card.appendChild(rx);
      }
      if (MIN) {
        card.style.padding = '0'; card.style.gap = '0'; card.style.overflow = 'hidden'; card.style.position = 'relative';
        hd.style.cssText += ';padding:8px 12px;background:#f6f8fa;border-bottom:1px solid #d6d9de';
        var cb = h('div', 'display:flex;flex-direction:column;gap:12px;padding:12px 14px;font-size:15px;line-height:1.5');
        while (hd.nextSibling) cb.appendChild(hd.nextSibling);
        card.appendChild(cb);
      }
      return card;
    }
    // A message of Forgejo in the activity: the Forgejo mark, a badge for what happened and links to the pull request,
    // the repository and the release.
    var FJLOGO = '<svg width="22" height="22" viewBox="0 0 212 212" aria-hidden="true"><g transform="translate(6 6)" fill="none" stroke-width="25"><path stroke="#ff6600" d="M58 168V70a50 50 0 0 1 50-50h20"/><path stroke="#d40000" d="M58 168v-30a50 50 0 0 1 50-50h20"/><circle stroke="#ff6600" cx="142" cy="20" r="18"/><circle stroke="#d40000" cx="142" cy="88" r="18"/><circle stroke="#d40000" cx="58" cy="180" r="18"/></g></svg>';
    var FJBADGE = { Opened: '#1f883d', Draft: '#6e7781', Merged: '#8250df', Approved: '#1f883d', 'Changes requested': '#bc4c00', 'Checks failed': '#cf222e', Pushed: '#3669a5' };
    function forgejoCard(e) {
      var card = h('article', 'position:relative;display:flex;flex-direction:column;border:1px solid #d6d9de;border-radius:8px;background:#ffffff;overflow:hidden');
      card.setAttribute('data-forgejo', '');
      var hd = h('div', 'display:flex;align-items:center;gap:8px;padding:8px 12px;background:#f6f8fa;border-bottom:1px solid #d6d9de;font-size:13px;color:var(--sc-work-muted,#5e6168)');
      var lg = h('span', 'flex:none;display:inline-flex'); lg.innerHTML = FJLOGO; hd.appendChild(lg);
      hd.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d);font-size:14px', 'Forgejo')); hd.appendChild(h('span', '', when(e.at)));
      card.appendChild(hd);
      var cb = h('div', 'display:flex;flex-direction:column;gap:12px;padding:12px 14px;font-size:15px;line-height:1.6');
      var tx = h('div', '');
      if (e.fj.badge) {
        var bg = h('span', 'display:inline-flex;align-items:center;gap:5px;height:24px;margin-right:6px;padding:0 10px;border-radius:12px;vertical-align:1px;font-size:13px;font-weight:700;color:#ffffff;background:' + (FJBADGE[e.fj.badge] || '#6e7781'));
        bg.innerHTML = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="12" r="2.5"/><path d="M6 7.5v9M8.5 5H13a5 5 0 0 1 5 5v-.5"/></svg>';
        bg.appendChild(document.createTextNode(e.fj.badge)); tx.appendChild(bg);
      }
      e.fj.parts.forEach(function (pt) {
        if (typeof pt === 'string') { tx.appendChild(document.createTextNode(pt)); return; }
        if (!pt[1]) { tx.appendChild(h('span', 'color:#1a67a3', pt[0])); return; }
        var a2 = h('a', 'color:#1a67a3;text-decoration:none', pt[0]); a2.href = pt[1]; a2.setAttribute('data-no-link', ''); if (/^https?:/.test(pt[1])) { a2.target = '_blank'; a2.rel = 'noopener'; }
        tx.appendChild(a2);
      });
      cb.appendChild(tx);
      var rx = h('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:6px');
      Object.keys(e.reactions || {}).forEach(function (em) { var who = e.reactions[em] || []; if (!who.length) return; var on = who.indexOf(ME) >= 0, chip = h('button', "display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 9px;border:1px solid " + (on ? '#3669a5' : '#d6d9de') + ';border-radius:14px;background:' + (on ? '#eaf0f7' : '#ffffff') + ";font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", em + ' ' + who.length); chip.type = 'button'; chip.title = who.join(', '); chip.addEventListener('click', function () { reactSeed(e, em); }); rx.appendChild(chip); });
      var add = smallBtn('', 'Add a reaction'); add.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8.5 14.5c1.8 2 5.2 2 7 0"/><circle cx="9" cy="10" r=".6"/><circle cx="15" cy="10" r=".6"/></svg>';
      add.style.border = '1px solid #d6d9de'; add.style.width = '34px'; add.style.height = '32px';
      add.addEventListener('click', function (ev) { ev.stopPropagation(); floating(add, function (m) { m.style.display = 'flex'; EMO.forEach(function (em) { var b = smallBtn(em, 'React with ' + em); b.style.fontSize = '18px'; b.addEventListener('click', function () { m.remove(); reactSeed(e, em); }); m.appendChild(b); }); }); });
      rx.appendChild(add); cb.appendChild(rx);
      card.appendChild(cb);
      return card;
    }
    // A line of a change, as in OpenProject: the field in bold, the values in grey.
    function changeLine(l) {
      var li = h('div', 'font-size:14px;line-height:1.5;color:var(--sc-work-text,#3d4047)'), m = /^(.+?) (changed from|set to) (.+?)(?: to (.+))?$/.exec(l), m2 = /^(.+?) (changed|removed)$/.exec(l);
      if (m && m[2] === 'changed from' && m[4] !== undefined) { li.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d)', m[1])); li.appendChild(document.createTextNode(' changed from ')); li.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', m[3])); li.appendChild(document.createTextNode(' to ')); li.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', m[4])); }
      else if (m && m[2] === 'set to') { li.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d)', m[1])); li.appendChild(document.createTextNode(' set to ')); li.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', m[4] !== undefined ? m[3] + ' to ' + m[4] : m[3])); }
      else if (m2) { li.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d)', m2[1])); li.appendChild(document.createTextNode(' ' + m2[2])); }
      else li.textContent = l;
      return li;
    }
    function react(ix, em) { editComment(ix, function (c) { var r = c.reactions = c.reactions || {}, w = r[em] = r[em] || [], at2 = w.indexOf(ME); if (at2 >= 0) w.splice(at2, 1); else w.push(ME); if (!w.length) delete r[em]; return c; }); }
    var editing = null;
    function activity() {
      /* As in OpenProject (16 November 2026, ADR 0039): what to show as a grey button on the left, the order as plain text
         on the right, each with a small filled caret, over a line. */
      var bar2 = h('div', 'display:flex;flex-wrap:wrap;align-items:center;justify-content:' + (MIN ? 'space-between;padding-bottom:14px;border-bottom:1px solid #d8dee4' : 'flex-end') + ';gap:8px');
      var CARET = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 10 10'%3E%3Cpath d='M1 3h8L5 8z' fill='%231b1c1d'/%3E%3C/svg%3E\") no-repeat right 10px center";
      function pick(label, prop, opts) {
        var first = !bar2.children.length;
        var sl = h('select', MIN ? "height:34px;padding:0 30px 0 12px;border:1px solid " + (first ? '#d0d7de' : 'transparent') + ";border-radius:6px;background:" + (first ? '#f6f8fa ' : 'transparent ') + CARET + ";font:400 15px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer;appearance:none;-webkit-appearance:none" : "height:32px;padding:0 8px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font:400 13px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer");
        if (MIN && first) { sl.addEventListener('mouseenter', function () { sl.style.backgroundColor = '#eef1f4'; }); sl.addEventListener('mouseleave', function () { sl.style.backgroundColor = '#f6f8fa'; }); }
        sl.setAttribute('aria-label', label); sl.setAttribute('data-activity-' + prop, '');
        opts.forEach(function (o) { var op = h('option', '', o[1]); op.value = o[0]; if (aview[prop] === o[0]) op.selected = true; sl.appendChild(op); });
        // as wide as the words it shows, so the caret sits beside them
        if (MIN) { var cv2 = (pick.cv = pick.cv || document.createElement('canvas')).getContext('2d'); cv2.font = '400 15px ' + (MIN ? SYSFONT : "'Fira Sans', sans-serif"); var lab = (opts.filter(function (o) { return o[0] === aview[prop]; })[0] || opts[0])[1]; sl.style.width = Math.ceil(cv2.measureText(lab).width + 46) + 'px'; }
        sl.addEventListener('change', function () { aview[prop] = sl.value; try { localStorage.setItem(AKEY, JSON.stringify(aview)); } catch (e) {} draw(); });
        bar2.appendChild(sl);
      }
      pick('Show', 'show', [['all', 'Show everything'], ['comments', 'Show comments only'], ['changes', 'Show changes only']]);
      pick('Sort', 'order', [['asc', 'Newest at the bottom'], ['desc', 'Newest on top']]);
      body.appendChild(bar2);
      var list2 = journal().filter(function (e) { return aview.show === 'all' || (aview.show === 'comments' ? !!(e.text || e.fj) : !(e.text || e.fj)); });
      if (aview.order === 'desc') list2.reverse();
      var tl = h('div', 'display:flex;flex-direction:column;gap:' + (MIN ? '18px;position:relative' : '14px')); tl.setAttribute('data-activity', '');
      if (MIN && list2.length) tl.appendChild(h('div', 'position:absolute;left:20px;top:0;bottom:0;width:1px;background:#d6d9de'));
      list2.forEach(function (e) {
        if (MIN && e.fj) { tl.appendChild(forgejoCard(e)); return; }
        if (e.text) { tl.appendChild(commentCard(e)); return; }
        if (MIN) {
          var rw = h('div', 'position:relative;display:flex;flex-direction:column;gap:6px'); rw.setAttribute('data-change', '');
          var tp = h('div', 'display:flex;align-items:center;gap:10px;font-size:13px;color:var(--sc-work-muted,#5e6168)');
          var dot = h('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:30px;background:#ffffff');
          dot.innerHTML = '<span style="display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:1px solid #d6d9de;border-radius:6px;background:#f6f8fa"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#3d4047" stroke-width="2" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2"/><circle cx="12" cy="12" r="2" fill="#3d4047"/></svg></span>';
          tp.appendChild(dot); tp.appendChild(avatar(e.by, 24)); tp.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d);font-size:15px', e.by)); tp.appendChild(h('span', '', (e.made ? 'created on ' : '') + when(e.at)));
          rw.appendChild(tp);
          var ls = h('div', 'display:flex;flex-direction:column;gap:6px;padding-left:52px'); e.lines.forEach(function (l) { ls.appendChild(changeLine(l)); }); rw.appendChild(ls);
          tl.appendChild(rw); return;
        }
        var r = h('div', 'display:flex;gap:10px;align-items:flex-start'); r.setAttribute('data-change', '');
        r.appendChild(avatar(e.by, 28));
        var c = h('div', 'display:flex;flex-direction:column;gap:4px;min-width:0;font-size:13px;color:var(--sc-work-muted,#5e6168)');
        var top = h('div', ''); top.appendChild(h('strong', 'color:var(--sc-work-ink,#1b1c1d);font-size:14px', e.by)); top.appendChild(document.createTextNode((e.made ? ' created on ' : ' updated on ') + when(e.at))); c.appendChild(top);
        var ul = h('ul', 'margin:0;padding-left:18px;display:flex;flex-direction:column;gap:2px;color:var(--sc-work-text,#3d4047)'); e.lines.forEach(function (l) { ul.appendChild(h('li', '', l)); }); c.appendChild(ul);
        r.appendChild(c); tl.appendChild(r);
      });
      if (!list2.length) tl.appendChild(h('p', 'margin:0;color:var(--sc-work-muted,#5e6168);font-size:14px', aview.show === 'comments' ? 'No comments yet.' : 'Nothing yet.'));
      body.appendChild(tl);
      if (aview.order !== 'desc') setTimeout(function () { body.scrollTop = body.scrollHeight; });
    }
    // The comment box: under the activity, always in reach; @ opens a list of people to notify.
    var composer = h('div', 'flex:none;position:relative;display:none;gap:8px;align-items:flex-end;padding:10px 16px;border-top:1px solid var(--sc-work-line,#e4e6ea);background:#ffffff');
    composer.setAttribute('data-comment-box', '');
    var ctext = h('textarea', "flex:1;min-width:0;min-height:40px;max-height:160px;box-sizing:border-box;padding:9px 12px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);font:400 14px/1.45 var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);resize:none");
    ctext.rows = 1; ctext.placeholder = 'Add a comment. Type @ to notify people.'; ctext.setAttribute('aria-label', 'Add a comment');
    var csend = h('button', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;cursor:pointer');
    csend.type = 'button'; csend.title = 'Send'; csend.setAttribute('aria-label', 'Send comment');
    csend.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 2 11 13"/><path d="m22 2-7 20-4-9-9-4z"/></svg>';
    var mlist = h('div', 'position:absolute;left:16px;bottom:58px;z-index:3;display:none;min-width:220px;max-height:220px;overflow:auto;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 8px 24px rgba(27,28,29,.16)');
    mlist.setAttribute('role', 'listbox'); mlist.setAttribute('aria-label', 'People to notify');
    composer.appendChild(ctext); composer.appendChild(csend); composer.appendChild(mlist);
    pane.insertBefore(composer, foot);
    function composerText(t) { ctext.value = t; ctext.focus(); fit(); }
    function fit() { ctext.style.height = 'auto'; ctext.style.height = Math.min(160, Math.max(40, ctext.scrollHeight + 2)) + 'px'; }
    var mpos = -1, msel = 0;
    function mentionQuery() { var v = ctext.value.slice(0, ctext.selectionStart), m = /(^|\s)@([^\s@]*)$/.exec(v); return m ? { start: v.length - m[2].length - 1, q: m[2].toLowerCase() } : null; }
    function mentionShow() {
      var mq = mentionQuery(); mlist.innerHTML = '';
      if (!mq) { mlist.style.display = 'none'; mpos = -1; return; }
      var names = Object.keys(PEOPLE).sort().filter(function (n) { return n.toLowerCase().indexOf(mq.q) >= 0; }).slice(0, 8);
      if (!names.length) { mlist.style.display = 'none'; mpos = -1; return; }
      mpos = mq.start; msel = Math.min(msel, names.length - 1);
      names.forEach(function (n, ix) {
        var o = h('button', "display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:" + (ix === msel ? '#eaf0f7' : 'transparent') + ";font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer");
        o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', String(ix === msel)); o.setAttribute('data-mention', n);
        o.appendChild(avatar(n, 22)); o.appendChild(document.createTextNode(n));
        o.addEventListener('mousedown', function (ev) { ev.preventDefault(); mentionPick(n); });
        mlist.appendChild(o);
      });
      mlist.style.display = 'block';
    }
    function mentionPick(n) { var end = ctext.selectionStart, v = ctext.value; ctext.value = v.slice(0, mpos) + '@' + n + ' ' + v.slice(end); var c = mpos + n.length + 2; ctext.setSelectionRange(c, c); mlist.style.display = 'none'; mpos = -1; msel = 0; fit(); ctext.focus(); }
    ctext.addEventListener('input', function () { msel = 0; fit(); mentionShow(); });
    ctext.addEventListener('click', mentionShow);
    ctext.addEventListener('blur', function () { setTimeout(function () { mlist.style.display = 'none'; }, 150); });
    ctext.addEventListener('keydown', function (ev) {
      if (mlist.style.display === 'block') {
        var opts = mlist.querySelectorAll('[data-mention]');
        if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); msel = (msel + (ev.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length; mentionShow(); return; }
        if (ev.key === 'Enter' || ev.key === 'Tab') { ev.preventDefault(); mentionPick(opts[msel].getAttribute('data-mention')); return; }
        if (ev.key === 'Escape') { ev.stopPropagation(); mlist.style.display = 'none'; return; }
      }
      if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) { ev.preventDefault(); send(); }
    });
    function send() {
      var tx = ctext.value.trim(); if (!tx) { ctext.focus(); return; }
      set(key, { comments: (item(key).comments || []).concat([{ by: ME, at: new Date().toISOString(), text: tx }]) });
      var who = Object.keys(PEOPLE).filter(function (n) { return tx.indexOf('@' + n) >= 0 && n !== ME; });
      ctext.value = ''; fit(); draw(); say(who.length ? 'Comment added; ' + who.join(', ') + ' notified' : 'Comment added');
    }
    csend.addEventListener('click', send);
    function draw() {
      if (!FULL) return drawOne();
      var b0 = body, c0 = current; body = leftBody; current = 'overview'; SKIPHEAD = false; drawOne();
      body = b0; current = c0; SKIPHEAD = true; drawOne(); SKIPHEAD = false;
    }
    function drawOne() {
      composer.style.display = current === 'activity' ? 'flex' : 'none';
      var CNT = MIN ? { activity: journal().filter(function (e) { return e.text; }).length, files: filesOf().length, relations: relCount(), wikis: wikiHits().length, meetings: minMeetingsOf(key).length, watchers: watchers().length } : {};
      Array.prototype.forEach.call(tabs.querySelectorAll('[data-tab]'), function (b) {
        var on = b.getAttribute('data-tab') === current;
        if (MIN) {
          b.style.borderBottomColor = on ? '#fd8c73' : 'transparent'; b.style.color = '#1b1c1d'; b.style.fontWeight = on ? '700' : '400'; b.setAttribute('aria-selected', String(on));
          var n = CNT[b.getAttribute('data-tab')]; b.textContent = b.getAttribute('data-label');
          if (n) b.appendChild(h('span', 'display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#eceef1;font-size:12px;font-weight:600;color:var(--sc-work-text,#3d4047)', String(n)));
        } else { b.style.borderBottomColor = on ? '#3669a5' : 'transparent'; b.style.color = on ? '#234a78' : '#1b1c1d'; }
      });
      if (MIN) setTimeout(arrows, 0);
      it = item(key); col = PCOL[it.column] || PCOL.New;
      body.innerHTML = '';
      if (anc.length && !MIN) { var crumbs = h('div', 'font-size:12px;color:var(--sc-work-muted,#5e6168)'); anc.forEach(function (k, i) { if (i) crumbs.appendChild(document.createTextNode(' › ')); crumbs.appendChild(link(k)); }); body.appendChild(crumbs); }
      var head = h('div', 'display:flex;flex-direction:column;gap:' + (MIN ? '24px;margin-top:10px' : '14px')); // close under the path of its parents (16 November 2026)
      /* The type can be changed (16 November 2026, ADR 0039): click it for a menu of the types, each in its colour, with a
         check at the one it has; the arrow keys move, Enter picks, Escape closes. The change shows in Activity. */
      function typePick() {
        var tw = h('span', 'position:relative;flex:none;display:inline-flex;margin-right:8px');
        var tb = h('button', "padding:0 4px;margin:0 -4px;border:1px solid transparent;border-radius:6px;background:transparent;font:400 20px var(--sc-font,'Fira Sans'),sans-serif;line-height:1.3;text-transform:uppercase;cursor:pointer;color:" + (TYPEC[it.type] || '#3669a5'), it.type);
        tb.type = 'button'; tb.title = 'Change the type'; tb.setAttribute('aria-haspopup', 'menu'); tb.setAttribute('aria-expanded', 'false'); tb.setAttribute('data-type-button', '');
        tb.addEventListener('mouseenter', function () { tb.style.borderColor = '#d6d9de'; }); tb.addEventListener('mouseleave', function () { if (tb.getAttribute('aria-expanded') !== 'true') tb.style.borderColor = 'transparent'; });
        var tm = h('div', "position:absolute;top:34px;left:-4px;z-index:6;display:none;flex-direction:column;width:230px;max-height:360px;overflow:auto;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 8px 24px rgba(27,28,29,.16);font-family:var(--sc-font,'Fira Sans'),sans-serif");
        tm.setAttribute('role', 'menu'); tm.setAttribute('aria-label', 'Type'); tm.setAttribute('data-type-menu', '');
        var tops = Object.keys(TYPEC).map(function (ty) {
          var on = ty === it.type, o = h('button', "display:flex;align-items:center;gap:10px;width:100%;min-height:34px;padding:0 10px;border:0;border-radius:6px;background:transparent;text-align:left;font:" + (on ? 700 : 400) + " 13px var(--sc-font,'Fira Sans'),sans-serif;text-transform:uppercase;letter-spacing:.02em;cursor:pointer;outline:0;color:" + TYPEC[ty]);
          o.type = 'button'; o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', String(on)); o.setAttribute('data-type', ty); o.tabIndex = -1;
          o.appendChild(h('span', 'flex:1', ty)); var ck = h('span', 'flex:none;display:inline-flex;width:16px;color:var(--sc-primary,#3669a5)'); if (on) ck.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>'; o.appendChild(ck);
          o.addEventListener('mouseenter', function () { o.focus(); }); o.addEventListener('focus', function () { o.style.background = '#f1f3f5'; }); o.addEventListener('blur', function () { o.style.background = 'transparent'; });
          o.addEventListener('click', function () { closeT(); if (ty !== item(key).type) { set(key, { type: ty }); boards.forEach(place); say('Type set to ' + ty); draw(); } });
          tm.appendChild(o); return o;
        });
        var outT = function (e) { if (!tw.contains(e.target)) closeT(); };
        function openT() { tm.style.display = 'flex'; tb.setAttribute('aria-expanded', 'true'); tb.style.borderColor = '#3669a5'; document.addEventListener('mousedown', outT, true); (tops.filter(function (o) { return o.getAttribute('aria-checked') === 'true'; })[0] || tops[0]).focus(); }
        function closeT(back) { tm.style.display = 'none'; tb.setAttribute('aria-expanded', 'false'); tb.style.borderColor = 'transparent'; document.removeEventListener('mousedown', outT, true); if (back) tb.focus(); }
        tb.addEventListener('click', function () { if (tb.getAttribute('aria-expanded') === 'true') closeT(); else openT(); });
        tb.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown') { e.preventDefault(); openT(); } });
        tm.addEventListener('keydown', function (e) {
          var i = tops.indexOf(document.activeElement);
          if (e.key === 'ArrowDown') { e.preventDefault(); tops[(i + 1) % tops.length].focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); tops[(i - 1 + tops.length) % tops.length].focus(); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeT(true); }
          else if (e.key === 'Tab') closeT();
        });
        tw.appendChild(tb); tw.appendChild(tm); return tw;
      }
      var TYPEC = { Goal: '#6b3fa0', 'Key result': '#8a63c4', Request: '#7a6a58', Epic: '#005b77', Capability: '#2b4c7e', Feature: '#538b28', 'User story': '#1a67a3', Milestone: '#2f9e44', Deliverable: '#c98a12', Bug: '#ab0000', Task: '#08a5df', Impediment: '#d9480f', 'Retro action': '#4a3f8f', Risk: '#e8a33d', Issue: '#cc0000', Decision: '#3d4047', 'Change request': '#6b5fc7', 'Service request': '#0082c9' };
      var t = h('div', 'display:flex;align-items:baseline;gap:8px;font-size:20px;font-weight:700;line-height:1.3'); t.appendChild(MIN ? typePick() : h('span', 'flex:none;font-size:13px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--sc-primary,#3669a5)', it.type + ' ' + key));
      var tt = live(h('span', 'flex:1;min-width:0;margin:-3px 0 -3px -6px;padding:2px 6px;border:1px solid transparent;border-radius:6px;outline:0', it.title)); tt.contentEditable = 'true'; tt.setAttribute('role', 'textbox'); tt.setAttribute('aria-label', 'Subject'); tt.spellcheck = false;
      tt.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); tt.blur(); } });
      tt.addEventListener('blur', function () { var v = tt.textContent.trim(); if (v && v !== item(key).title) { set(key, { title: v }); boards.forEach(place); say('Subject saved'); } else if (!v) tt.textContent = item(key).title; });
      t.appendChild(tt); if (FULL) { if (!SKIPHEAD) { t.style.fontSize = '24px'; t.firstChild.style.fontSize = '24px'; titleSlot.innerHTML = ''; titleSlot.appendChild(t); } } else head.appendChild(t);
      var line = h('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:13px;color:var(--sc-work-muted,#5e6168)');
      var sel = MIN ? h('select', "height:32px;border-radius:var(--sc-radius, 4px);border:0;padding:0 30px 0 10px;font:700 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;appearance:none;-webkit-appearance:none;background:" + col[1] + " url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24'%3E%3Cpath d='M5 8l7 8 7-8z' fill='%23ffffff'/%3E%3C/svg%3E\") no-repeat right 10px center;color:#ffffff") : h('select', "height:30px;border-radius:15px;border:0;padding:0 10px;font:700 13px var(--sc-font,'Fira Sans'),sans-serif;background:" + col[0] + ';color:' + col[1]);
      sel.setAttribute('aria-label', 'Status');
      COLUMNS.forEach(function (c) { var o = h('option', '', c); o.value = c; if (c === it.column) o.selected = true; sel.appendChild(o); });
      sel.addEventListener('change', function () { set(key, { status: sel.value }); boards.forEach(place); draw(); });
      /* The status as a button of the new design (16 November 2026, ADR 0039): a white button with the status's dot, and
         a white menu of the statuses with their dots and a check at the one it has, not the browser's own list (which
         drew black on the coloured button). Arrow keys move, Enter picks, Escape closes. */
      if (MIN) {
        var SDOT = { 'New': '#7bf4cc', 'In development': '#21c8de', 'In review': '#8ff09c', 'On hold': '#ff9d2e', 'Done': '#adb5bd' };
        var CHEV = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5e6168" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
        var sw = h('span', 'position:relative;display:inline-flex');
        var sb = h('button', "display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 10px 0 12px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font:700 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer");
        sb.type = 'button'; sb.setAttribute('aria-haspopup', 'menu'); sb.setAttribute('aria-expanded', 'false'); sb.setAttribute('aria-label', 'Status: ' + it.column); sb.setAttribute('data-status-button', '');
        sb.appendChild(h('span', 'flex:none;width:10px;height:10px;border-radius:50%;background:' + (SDOT[it.column] || '#adb5bd')));
        sb.appendChild(h('span', '', it.column)); var cv = h('span', 'display:inline-flex'); cv.innerHTML = CHEV; sb.appendChild(cv);
        sb.addEventListener('mouseenter', function () { sb.style.borderColor = '#828a95'; }); sb.addEventListener('mouseleave', function () { if (sb.getAttribute('aria-expanded') !== 'true') sb.style.borderColor = '#d6d9de'; });
        var sm = h('div', "position:absolute;top:38px;left:0;z-index:6;display:none;flex-direction:column;min-width:210px;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 8px 24px rgba(27,28,29,.16);font-family:var(--sc-font,'Fira Sans'),sans-serif");
        sm.setAttribute('role', 'menu'); sm.setAttribute('aria-label', 'Status'); sm.setAttribute('data-status-menu', '');
        var opts = COLUMNS.map(function (c) {
          var on = c === it.column, o = h('button', "display:flex;align-items:center;gap:10px;width:100%;height:36px;padding:0 10px;border:0;border-radius:6px;background:transparent;text-align:left;font:" + (on ? 700 : 400) + " 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer;outline:0");
          o.type = 'button'; o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', String(on)); o.setAttribute('data-status', c); o.tabIndex = -1;
          o.appendChild(h('span', 'flex:none;width:10px;height:10px;border-radius:50%;background:' + SDOT[c])); o.appendChild(h('span', 'flex:1', c));
          var ck = h('span', 'flex:none;display:inline-flex;width:16px;color:var(--sc-primary,#3669a5)'); if (on) ck.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>'; o.appendChild(ck);
          o.addEventListener('mouseenter', function () { o.focus(); }); o.addEventListener('focus', function () { o.style.background = '#eaf0f7'; }); o.addEventListener('blur', function () { o.style.background = 'transparent'; });
          o.addEventListener('click', function () { closeS(); if (c !== item(key).column) { set(key, { status: c }); boards.forEach(place); say('Status set to ' + c); draw(); } });
          sm.appendChild(o); return o;
        });
        var outS = function (e) { if (!sw.contains(e.target)) closeS(); };
        function openS() { sm.style.display = 'flex'; sb.setAttribute('aria-expanded', 'true'); sb.style.borderColor = '#3669a5'; document.addEventListener('mousedown', outS, true); var cur = opts.filter(function (o) { return o.getAttribute('aria-checked') === 'true'; })[0] || opts[0]; cur.focus(); }
        function closeS(back) { sm.style.display = 'none'; sb.setAttribute('aria-expanded', 'false'); sb.style.borderColor = '#d6d9de'; document.removeEventListener('mousedown', outS, true); if (back) sb.focus(); }
        sb.addEventListener('click', function () { if (sb.getAttribute('aria-expanded') === 'true') closeS(); else openS(); });
        sb.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); openS(); } });
        sm.addEventListener('keydown', function (e) {
          var i = opts.indexOf(document.activeElement);
          if (e.key === 'ArrowDown') { e.preventDefault(); opts[(i + 1) % opts.length].focus(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); opts[(i - 1 + opts.length) % opts.length].focus(); }
          else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeS(true); }
          else if (e.key === 'Tab') closeS();
        });
        sw.style.flex = 'none'; sw.appendChild(sb); sw.appendChild(sm); sel = sw;
      }
      line.appendChild(sel);
      if (MIN) { var jr = journal(), first = jr[0], lastJ = jr[jr.length - 1]; line.style.flexWrap = 'nowrap'; line.appendChild(h('span', 'flex:1 1 auto;min-width:0;font-size:13px;line-height:1.4;color:var(--sc-work-text,#3d4047)', key + ': Created by ' + (first ? first.by : p.lead || '–') + '. Last updated on ' + (lastJ ? when(lastJ.at) : '–') + '.')); }
      else line.appendChild(document.createTextNode(p.name ? 'in ' + p.name : ''));
      if (!MIN && it.assignee !== ME) { var mine = h('button', "flex:none;margin-left:auto;height:32px;padding:0 12px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer", 'Assign to me'); mine.type = 'button'; mine.addEventListener('click', function () { set(key, { assignee: ME }); boards.forEach(place); draw(); say('Assigned to you'); }); line.appendChild(mine); }
      head.appendChild(line);
      /* The project as in the new design (16 November 2026, ADR 0039): its icon, its name and what kind of project it is
         and how it works, its lead and how it stands, as a card that opens the project. */
      // only on Overview (16 November 2026): the other tabs start right under the status
      if (MIN && p.name && current === 'overview') {
        var band = h('a', 'display:flex;align-items:center;gap:12px;padding:10px 14px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:var(--sc-radius, 8px);background:#f8f9fa;color:var(--sc-work-ink,#1b1c1d);text-decoration:none');
        band.href = projectHref(p.id); band.setAttribute('data-no-link', ''); band.setAttribute('data-project-band', ''); band.title = 'Open ' + p.name;
        var bi = h('span', 'flex:none;display:inline-flex'); bi.innerHTML = pmIcon(p, 32) || ''; band.appendChild(bi);
        var bt = h('span', 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px');
        var bn = h('span', 'font-size:15px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', p.name); bt.appendChild(bn);
        bt.appendChild(h('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', ['#' + p.id, p.kind, p.way, p.lead ? 'Lead ' + p.lead : ''].filter(Boolean).join(' · ')));
        band.appendChild(bt);
        if (p.status) { var SC = { 'On track': ['#e7f6e9', '#1e6b2a'], 'At risk': ['#fff1df', '#8a4b00'], 'Off track': ['#fdecea', '#a1251b'] }[p.status] || ['#eef0f3', '#3d4047']; band.appendChild(h('span', 'flex:none;padding:2px 10px;border-radius:12px;font-size:12px;font-weight:700;background:' + SC[0] + ';color:' + SC[1], p.status)); }
        band.addEventListener('mouseenter', function () { band.style.borderColor = '#3669a5'; bn.style.color = '#234a78'; }); band.addEventListener('mouseleave', function () { band.style.borderColor = '#e4e6ea'; bn.style.color = ''; });
        head.appendChild(band);
      }
      if (!SKIPHEAD) body.appendChild(head);
      if (current === 'overview') {
        var ta = h('textarea', "display:block;width:100%;min-height:110px;box-sizing:border-box;padding:10px 12px;border:1px solid #d6d9de;border-radius:8px;background:#ffffff;font:400 15px/1.55 var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);resize:vertical");
        ta.placeholder = MIN ? 'Description: Click to edit...' : 'Add a description'; ta.setAttribute('aria-label', 'Description'); ta.value = it.desc && it.desc !== it.title ? it.desc : '';
        if (MIN) { ta.style.borderColor = 'transparent'; ta.style.background = 'transparent'; ta.style.minHeight = '140px'; ta.style.resize = 'none'; ta.style.margin = '0'; ta.style.width = '100%'; if (!ta.value) ta.style.fontStyle = 'italic';
          ta.addEventListener('mouseenter', function () { if (document.activeElement !== ta) ta.style.borderColor = '#d6d9de'; }); ta.addEventListener('mouseleave', function () { if (document.activeElement !== ta) ta.style.borderColor = 'transparent'; });
          ta.addEventListener('input', function () { ta.style.fontStyle = ta.value ? 'normal' : 'italic'; }); }
        ta.addEventListener('focus', function () { ta.style.borderColor = '#3669a5'; if (MIN) ta.style.background = '#ffffff'; }); ta.addEventListener('blur', function () { ta.style.borderColor = MIN ? 'transparent' : '#d6d9de'; if (MIN) ta.style.background = 'transparent'; });
        ta.addEventListener('change', function () { set(key, { desc: ta.value }); say('Description saved'); });
        var grow = function () { ta.style.height = 'auto'; ta.style.height = Math.max(MIN ? 140 : 110, ta.scrollHeight + 2) + 'px'; }; ta.addEventListener('input', grow);
        body.appendChild(ta); grow();
        var pa = p.name ? h('a', 'color:var(--sc-primary,#3669a5);text-decoration:none', p.name) : null; if (pa) { pa.href = projectHref(p.id); pa.setAttribute('data-no-link', ''); }
        body.appendChild(section('People', [['Assignee', field('assignee', it.assignee, 'Assignee')], ['Accountable', field('accountable', it.accountable || p.lead, 'Accountable')]]));
        var pri = ['low', 'normal', 'high', 'immediate']; if (it.priority && pri.indexOf(it.priority) < 0) pri.unshift(it.priority);
        if (MIN) {
          var doneK = kids.filter(function (k) { return (item(k) || {}).column === 'Done'; }).length;
          // every field here can be edited (16 November 2026, ADR 0039); what you write is kept and shows in Activity
          body.appendChild(section('Estimates and progress', [['Work', field('work', it.work, 'Work')], ['Remaining work', field('remaining', it.remaining, 'Remaining work')], ['% Complete', field('done', it.done != null && it.done !== '' ? it.done : kids.length ? Math.round(doneK * 100 / kids.length) + ' %' : it.column === 'Done' ? '100 %' : '', '% Complete')], ['Spent time', field('spent', it.spent, 'Spent time')]]));
          body.appendChild(section('Details', [['Priority', field('priority', it.priority || 'normal', 'Priority', pri)], ['Sprint', field('sprint', it.sprint, 'Sprint')], ['Backlog bucket', field('bucket', it.bucket, 'Backlog bucket')], ['Iteration', field('iter', it.iter, 'Iteration')], ['Start date', field('start', it.start, 'Start date')], ['Finish date', field('due', it.due, 'Finish date')]]));
        } else
        body.appendChild(section('Details', [['Project', pa], ['Parent', it.parent ? link(it.parent, it.parent + ' ' + ((item(it.parent) || {}).title || '')) : null], ['Priority', field('priority', it.priority || 'normal', 'Priority', pri)], ['Start', it.start ? document.createTextNode(it.start) : null], ['Due', field('due', it.due, 'Due')], ['Iteration', field('iter', it.iter, 'Iteration')]]));
        if (kids.length) { var kl = h('div', 'display:flex;flex-direction:column;gap:12px'); kids.forEach(function (k) { var row2 = h('div', 'display:flex;gap:8px;align-items:center'); row2.appendChild(link(k)); row2.appendChild(h('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', (item(k) || {}).title)); row2.appendChild(h('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', (item(k) || {}).column)); kl.appendChild(row2); }); var ks = section('Children (' + kids.length + ')', []); ks.appendChild(kl); body.appendChild(ks); }
      } else if (current === 'activity') {
        activity();
      } else if (current === 'files') filesTab();
      else if (current === 'wikis') wikisTab();
      else if (current === 'meetings') meetingsTab();
      else if (current === 'watchers') watchersTab();
      else relationsTab();
    }
    // ---- Files, Wikis, Meetings and Watchers (16 November 2026, ADR 0039), the other tabs of OpenProject's split view.
    function empty(t) { return h('p', 'margin:0;color:var(--sc-work-muted,#5e6168);font-size:14px;line-height:1.5', t); }
    function lineRow(icon, main, sub, href, right) {
      var r = h(href ? 'a' : 'div', 'display:flex;align-items:center;gap:12px;padding:10px 12px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:8px;background:#ffffff;color:var(--sc-work-ink,#1b1c1d);text-decoration:none');
      if (href) { r.href = href; r.setAttribute('data-no-link', ''); }
      if (icon) r.appendChild(icon);
      var t = h('div', 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px');
      t.appendChild(h('span', 'font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' + (href ? ';color:var(--sc-primary,#3669a5)' : ''), main));
      if (sub) t.appendChild(h('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', sub));
      r.appendChild(t); if (right) r.appendChild(right);
      return r;
    }
    function ico(path, bg, fg) { var s3 = h('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;background:' + bg + ';color:' + fg); s3.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + '</svg>'; return s3; }
    // Files: what was attached to this work item in this browser; Attach files adds them.
    var FKEY = KEY + '-wi-files';
    function filesOf() { try { return (JSON.parse(localStorage.getItem(FKEY) || '{}') || {})[key] || []; } catch (e) { return []; } }
    function filesKeep(l) { try { var all = JSON.parse(localStorage.getItem(FKEY) || '{}') || {}; all[key] = l; localStorage.setItem(FKEY, JSON.stringify(all)); } catch (e) {} }
    function size(n) { return n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' kB'; }
    function filesTab() {
      var FONT = "font-family:var(--sc-font,'Fira Sans'),sans-serif;";
      var inp = h('input'); inp.type = 'file'; inp.multiple = true; inp.style.display = 'none';
      var drop = h('label', FONT + 'display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px 16px;border:1px dashed #9aa1aa;border-radius:8px;background:#f8f9fa;color:var(--sc-work-text,#3d4047);font-size:14px;text-align:center;cursor:pointer');
      drop.setAttribute('data-files-drop', '');
      drop.appendChild(ico('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>', '#eaf0f7', '#234a78'));
      drop.appendChild(h('strong', '', 'Attach files')); drop.appendChild(h('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', 'Drop files here or click to choose them'));
      drop.appendChild(inp);
      function add(list) { var l = filesOf(); Array.prototype.forEach.call(list, function (f) { l.push({ name: f.name, size: f.size, by: ME, at: new Date().toISOString() }); }); filesKeep(l); say(list.length === 1 ? list[0].name + ' attached' : list.length + ' files attached'); draw(); }
      inp.addEventListener('change', function () { if (inp.files.length) add(inp.files); });
      drop.addEventListener('dragover', function (e) { e.preventDefault(); drop.style.borderColor = '#3669a5'; drop.style.background = '#eaf0f7'; });
      drop.addEventListener('dragleave', function () { drop.style.borderColor = '#9aa1aa'; drop.style.background = '#f8f9fa'; });
      drop.addEventListener('drop', function (e) { e.preventDefault(); if (e.dataTransfer.files.length) add(e.dataTransfer.files); });
      body.appendChild(drop);
      var l = filesOf();
      if (!l.length) { body.appendChild(empty('No files are attached to ' + key + ' yet.')); return; }
      var s2 = section('Attachments (' + l.length + ')', []);
      l.forEach(function (f, i) {
        var rm = h('button', 'flex:none;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);font-size:18px;cursor:pointer', '×'); rm.type = 'button'; rm.title = 'Remove ' + f.name; rm.setAttribute('aria-label', rm.title);
        rm.addEventListener('click', function () { var l2 = filesOf(); l2.splice(i, 1); filesKeep(l2); say(f.name + ' removed'); draw(); });
        s2.appendChild(lineRow(ico('<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6"/>', '#f1f3f5', '#3d4047'), f.name, size(f.size) + ' · ' + f.by + ' · ' + when(f.at), null, rm));
      });
      body.appendChild(s2);
    }
    // Wikis: the wiki pages that name this work item, in its project and the projects above it: pages of the registry
    // that embed or name it, the charter's goals and first epic, the open questions and the meeting notes, and pages
    // written in this browser that link #KEY.
    function wikiHits() {
      var out = [], chain = [], q = project(it.project);
      while (q) { chain.push(q); q = q.parent ? project(q.parent) : null; }
      chain.forEach(function (q2) {
        var href = 'OpMinProjectModule' + EXT + '?p=' + q2.id + '&m=wiki';
        var deep = itemsOf(q2.id, true), pages = [];
        if (q2.wiki && q2.wiki.length) q2.wiki.forEach(function (w) { if (w[1].some(function (b) { return (b[0] === 'wi' && b[1] === key) || JSON.stringify(b).indexOf(key) !== -1 && new RegExp('\\b' + key.replace('.', '\\.') + '\\b').test(JSON.stringify(b)); })) pages.push(w[0]); });
        else {
          var goals = deep.filter(function (x) { return x.type === 'Goal' || x.type === 'Key result'; }), epics = deep.filter(function (x) { return /Epic|Capability|Deliverable|Feature/.test(x.type); }).slice(0, 4);
          var open = deep.filter(function (x) { return /Risk|Issue|Decision/.test(x.type) && x.column !== 'Done'; }).slice(0, 3);
          var charter = (goals.length ? goals : epics).slice(0, 5).concat(epics.slice(0, 1)).concat(open);
          if (charter.some(function (x) { return x.key === key; })) pages.push(/Portfolio/.test(q2.kind) ? 'Portfolio charter' : 'Project charter');
        }
        var open2 = deep.filter(function (x) { return /Risk|Issue|Decision/.test(x.type) && x.column !== 'Done'; }).slice(0, 3);
        if (open2.some(function (x) { return x.key === key; })) pages.push('Meeting notes');
        try { var st = JSON.parse(localStorage.getItem('op-min-wiki-' + q2.id) || '{}') || {}; Object.keys(st).forEach(function (t) { if (new RegExp('#' + key.replace('.', '\\.') + '\\b').test(JSON.stringify(st[t]))) pages.push((st[t] && st[t].title) || t); }); } catch (e) {}
        pages.filter(function (v, i, a) { return a.indexOf(v) === i; }).forEach(function (t) { out.push({ title: t, q: q2, href: href }); });
      });
      return out;
    }
    function wikisTab() {
      var l = wikiHits();
      if (!l.length) { body.appendChild(empty('No wiki page names ' + key + ' yet. Link it from a wiki page with #' + key + '.')); return; }
      var s2 = section('Wiki pages (' + l.length + ')', []);
      l.forEach(function (w) { var ic2 = h('span', 'flex:none;display:inline-flex'); ic2.innerHTML = pmIcon(w.q, 28) || ''; s2.appendChild(lineRow(ic2, w.title, 'Wiki of ' + w.q.name, w.href)); });
      body.appendChild(s2);
    }
    // Meetings: the meetings with this work item on their agenda, by the same rules as Meetings of its project.
    function meetingsTab() {
      var l = minMeetingsOf(key), TD = new Date(2026, 10, 12);
      if (!l.length) { body.appendChild(empty(key + ' is not on the agenda of a meeting in the coming weeks.')); return; }
      var MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      [['Upcoming', l.filter(function (m) { return m.day >= TD; })], ['Past', l.filter(function (m) { return m.day < TD; }).reverse()]].forEach(function (g) {
        if (!g[1].length) return;
        var s2 = section(g[0] + ' (' + g[1].length + ')', []);
        g[1].forEach(function (m) {
          var d = h('span', 'flex:none;display:inline-flex;flex-direction:column;align-items:center;justify-content:center;width:44px;height:44px;border-radius:8px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);line-height:1.1');
          d.appendChild(h('span', 'font-size:11px;font-weight:700;text-transform:uppercase', MO[m.day.getMonth()])); d.appendChild(h('span', 'font-size:17px;font-weight:700', String(m.day.getDate())));
          var pi = h('span', 'flex:none;display:inline-flex'); pi.innerHTML = pmIcon(m.q, 20) || '';
          s2.appendChild(lineRow(d, m.title, WD[m.day.getDay()] + ' ' + m.from + ' to ' + m.to + ' · ' + m.place + ' · ' + m.q.name, 'OpMinProjectModule' + EXT + '?p=' + m.q.id + '&m=meetings', pi));
        });
        body.appendChild(s2);
      });
    }
    // Watchers: who gets the changes, the assignee and the accountable first, and you when you watch it.
    function watching() { var c = item(key); return c.watch !== undefined ? !!c.watch : (REG.watching || []).indexOf(key) !== -1; }
    function watchers() {
      var c = item(key), l = [];
      [c.assignee, c.accountable || p.lead].concat(watching() ? [ME] : []).forEach(function (n) { if (n && /^[A-ZÀ-Ž][^ ]+ /.test(n) && l.indexOf(n) === -1) l.push(n); });
      return l;
    }
    function watchersTab() {
      var c = item(key), w = watching(), l = watchers();
      var b = h('button', "align-self:flex-start;display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border:1px solid " + (w ? '#828a95' : '#3669a5') + ';border-radius:var(--sc-radius, 8px);background:' + (w ? '#ffffff' : '#3669a5') + ';color:' + (w ? '#1b1c1d' : '#ffffff') + ";font:700 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer");
      b.type = 'button'; b.setAttribute('data-watch-toggle', ''); b.innerHTML = svg(w ? 'eyeOff' : 'eye'); b.appendChild(document.createTextNode(w ? 'Unwatch' : 'Watch'));
      b.addEventListener('click', function () { set(key, { watch: !w }); footState(); say(!w ? 'You now watch it: changes reach you' : 'You no longer watch it'); draw(); });
      body.appendChild(b);
      var s2 = section('Watchers (' + l.length + ')', []);
      l.forEach(function (n) { var why = [n === c.assignee ? 'Assignee' : '', n === (c.accountable || p.lead) ? 'Accountable' : '', n === ME && w ? 'Watches it' : ''].filter(Boolean).join(', '); s2.appendChild(lineRow(avatar(n, 32), n + (n === ME ? ' (you)' : ''), why, null)); });
      if (!l.length) s2.appendChild(empty('Nobody watches ' + key + ' yet.'));
      body.appendChild(s2);
    }
    // ---- Relations (12 November 2026): what this work item needs and what needs it, with how that goes, and its other
    // relations; Add relation makes a new one, × takes one off.
    var adding = false, relEdit = null;
    // Edit a dependency (12 November 2026): its kind, seen from this work item, when it is needed and how it stands.
    function editRow(d) {
      var FONT = "font-family:var(--sc-font,'Fira Sans'),sans-serif;", SEL = FONT + 'height:34px;padding:0 8px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;color:var(--sc-work-ink,#1b1c1d)';
      var waits = d.need === key, other = waits ? d.from : d.need;
      var f = h('div', 'display:flex;flex-direction:column;gap:10px;padding:10px 12px;border:1px solid var(--sc-primary,#3669a5);border-radius:8px;background:#f3f7fc;border-left:4px solid ' + DKIND[d.k][0]);
      f.setAttribute('data-rel-editor', d.id);
      var l1 = h('div', 'display:flex;align-items:baseline;gap:8px'); l1.appendChild(link(other)); l1.appendChild(h('span', 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', (item(other) || {}).title || '')); f.appendChild(l1);
      var grid = h('div', 'display:grid;grid-template-columns:auto 1fr;gap:8px 10px;align-items:center;font-size:14px');
      function fieldRow(label, ctl) { grid.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', label)); grid.appendChild(ctl); }
      var kind = h('select', SEL); kind.setAttribute('aria-label', 'Kind');
      (waits ? [['needs', 'Needs'], ['blocked', 'Blocked by'], ['follows', 'Follows']] : [['needed', 'Needed by'], ['blocks', 'Blocks'], ['precedes', 'Precedes']]).forEach(function (o) { var op = h('option', '', o[1] + ' ' + other); op.value = o[0]; if (KIND_OF[o[0]] === d.k) op.selected = true; kind.appendChild(op); });
      fieldRow('Kind', kind);
      var by = h('select', SEL); by.setAttribute('aria-label', 'Needed by'); ['', 'I1', 'I2', 'I3', 'I4', 'I5', 'IP'].forEach(function (v) { var op = h('option', '', v || 'No date'); op.value = v; if ((d.by || '') === v) op.selected = true; by.appendChild(op); });
      if (d.by && ['I1', 'I2', 'I3', 'I4', 'I5', 'IP'].indexOf(d.by) < 0) { var keepBy = h('option', '', d.byText || d.by); keepBy.value = d.by; keepBy.selected = true; by.insertBefore(keepBy, by.firstChild.nextSibling); }
      fieldRow('Needed by', by);
      var st = h('select', SEL); st.setAttribute('aria-label', 'State'); ['Requested', 'Agreed', 'At risk', 'Delivered'].forEach(function (v) { var op = h('option', '', v); op.value = v; if (d.state === v) op.selected = true; st.appendChild(op); });
      fieldRow('State', st); f.appendChild(grid);
      var bar = h('div', 'display:flex;justify-content:flex-end;gap:8px');
      var cancel = h('button', FONT + 'height:32px;padding:0 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;font-weight:700;cursor:pointer', 'Cancel'); cancel.type = 'button';
      var ok = h('button', FONT + 'height:32px;padding:0 14px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font-size:14px;font-weight:700;cursor:pointer', 'Save'); ok.type = 'button'; ok.setAttribute('data-rel-edit-save', '');
      cancel.addEventListener('click', function () { relEdit = null; draw(); });
      ok.addEventListener('click', function () {
        var m = relMem(), id = d.id, r = m.list.filter(function (x) { return x.id === id; })[0];
        if (r) { r.from = key; r.to = other; r.type = kind.value; r.by = by.value; }
        else { m.off.push(id); r = { id: 'r' + Date.now().toString(36), from: key, type: kind.value, to: other, by: by.value, at: new Date().toISOString(), was: id }; m.list.push(r); }
        relSave(m);
        var dm = depMem(); dm[r.id] = st.value; try { localStorage.setItem(DKEY, JSON.stringify(dm)); } catch (e) {}
        relEdit = null; say('Dependency saved'); draw(); drawDeps();
      });
      bar.appendChild(cancel); bar.appendChild(ok); f.appendChild(bar);
      return f;
    }
    function relCount() { return deps().filter(function (d) { return d.need === key || d.from === key; }).length + (item(key).relations || []).filter(Array.isArray).length + relMem().list.filter(function (r) { return !asDep(r) && (r.from === key || r.to === key); }).length; }
    function relationsTab() {
      var FONT = "font-family:var(--sc-font,'Fira Sans'),sans-serif;";
      /* The parents of the work item (16 November 2026, ADR 0039): no longer as a path above the title but here, above the
         dependencies, from the top down, each one step in under the one above it. */
      if (MIN && anc.length) {
        var pss = section('Parents', []);
        anc.forEach(function (k, i) {
          var pi = item(k) || {}, pr = h('div', 'display:flex;align-items:center;gap:10px;padding:8px 10px;margin-left:' + (i * 20) + 'px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:8px;background:#ffffff');
          pr.setAttribute('data-parent-row', k);
          if (i) pr.appendChild(h('span', 'flex:none;color:#9aa1aa', '↳'));
          pr.appendChild(h('span', 'flex:none;font-size:12px;font-weight:700;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', pi.type || ''));
          pr.appendChild(link(k));
          pr.appendChild(h('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', pi.title || ''));
          pr.appendChild(h('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', pi.column || ''));
          pss.appendChild(pr);
        });
        body.appendChild(pss);
      }
      var top = h('div', 'display:flex;align-items:center;justify-content:space-between;gap:8px');
      top.appendChild(h('span', 'font-size:13px;color:var(--sc-work-muted,#5e6168)', 'Dependencies draw as arrows on boards with Relations › Dependencies on.'));
      var addB = h('button', FONT + "flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font-size:14px;font-weight:700;cursor:pointer", '+ Add relation');
      addB.type = 'button'; addB.setAttribute('data-rel-add', ''); addB.addEventListener('click', function () { adding = !adding; draw(); });
      top.appendChild(addB); body.appendChild(top);
      if (adding) body.appendChild(relForm());
      var mine = deps().filter(function (d) { return d.need === key || d.from === key; });
      function row(label, other, pill, id, extra, kind, dep) {
        if (dep && relEdit === id) return editRow(dep);
        var r = h('div', 'display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:8px;background:#ffffff' + (kind ? ';border-left:4px solid ' + DKIND[kind][0] : ''));
        r.setAttribute('data-rel-row', id || '');
        var oi = item(other) || {};
        var txt = h('div', 'flex:1;min-width:0;display:flex;flex-direction:column;gap:2px');
        var l1 = h('div', 'display:flex;align-items:baseline;gap:8px;min-width:0'); l1.appendChild(link(other)); l1.appendChild(h('span', 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', oi.title || ''));
        var l2 = h('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)'); if (kind) l2.appendChild(h('strong', 'color:' + DKIND[kind][2], label)); else l2.appendChild(document.createTextNode(label));
        if (extra) l2.appendChild(document.createTextNode(' · ' + extra));
        txt.appendChild(l1); txt.appendChild(l2);
        r.appendChild(txt);
        if (pill) r.appendChild(h('span', 'flex:none;padding:1px 8px;border-radius:10px;font-size:12px;font-weight:700;background:' + DCOL[pill[0]][0] + ';color:' + DCOL[pill[0]][1], pill[1]));
        if (dep) { var ed = h('button', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer'); ed.type = 'button'; ed.title = 'Edit this dependency'; ed.setAttribute('aria-label', ed.title); ed.setAttribute('data-rel-edit', id);
          ed.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
          ed.addEventListener('click', function () { relEdit = id; draw(); }); r.appendChild(ed); }
        if (id) { var x2 = h('button', 'flex:none;width:28px;height:28px;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);font-size:18px;cursor:pointer', '×'); x2.type = 'button'; x2.title = 'Remove this relation'; x2.setAttribute('aria-label', x2.title); x2.addEventListener('click', function () { removeRelation(id); say('Relation removed'); draw(); }); r.appendChild(x2); }
        return r;
      }
      function group(title, rows) { if (!rows.length) return; var s2 = section(title, []); rows.forEach(function (r) { s2.appendChild(r); }); body.appendChild(s2); }
      var legend = h('div', 'display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--sc-work-muted,#5e6168)');
      [['needs', 'Needs'], ['blocked', 'Blocked by'], ['follows', 'Follows']].forEach(function (k) { var e = h('span', 'display:inline-flex;align-items:center;gap:6px'); e.appendChild(h('span', 'width:16px;height:3px;border-radius:2px;background:' + DKIND[k[0]][0])); e.appendChild(document.createTextNode(k[1])); legend.appendChild(e); });
      body.appendChild(legend);
      group('Needs', mine.filter(function (d) { return d.need === key; }).map(function (d) { return row({ needs: 'Needs', blocked: 'Blocked by', follows: 'Follows' }[d.k], d.from, [d.health, d.label], d.id, d.by ? 'by ' + (d.byText || d.by) : (d.why || ''), d.k, d); }));
      group('Needed by', mine.filter(function (d) { return d.from === key; }).map(function (d) { return row({ needs: 'Needed by', blocked: 'Blocks', follows: 'Precedes' }[d.k], d.need, [d.health, d.label], d.id, d.by ? 'by ' + (d.byText || d.by) : (d.why || ''), d.k, d); }));
      // a dependency's number (D-1) in the list is drawn under Needs and Needed by, not here (14 November 2026)
      var other = (it.relations || []).filter(Array.isArray).map(function (r) { return row(r[0], r[1], null, null); });
      relMem().list.filter(function (r) { return !asDep(r) && (r.from === key || r.to === key); }).forEach(function (r) { other.push(row(r.from === key ? rtype(r.type)[1] : rtype(rtype(r.type)[2])[1], r.from === key ? r.to : r.from, null, r.id)); });
      group('Other relations', other);
      if (!mine.length && !other.length && !adding) body.appendChild(h('p', 'margin:0;color:var(--sc-work-muted,#5e6168);font-size:14px', 'No relations yet. Add one, or on a board drag from the dot on a card to the card that needs it.'));
    }
    function relForm() {
      var FONT = "font-family:var(--sc-font,'Fira Sans'),sans-serif;";
      var SEL = FONT + 'height:36px;padding:0 8px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;color:var(--sc-work-ink,#1b1c1d)';
      var f = h('div', 'display:flex;flex-direction:column;gap:10px;padding:12px;border:1px solid #d6d9de;border-radius:10px;background:#f8f9fa');
      f.setAttribute('data-rel-form', '');
      var r1 = h('div', 'display:flex;gap:8px');
      var ty = h('select', SEL); ty.setAttribute('aria-label', 'Kind of relation');
      [['Dependencies', RTYPES.filter(function (r) { return r[3]; })], ['Other', RTYPES.filter(function (r) { return !r[3]; })]].forEach(function (g) { var og = h('optgroup'); og.label = g[0]; g[1].forEach(function (r) { var o = h('option', '', r[1]); o.value = r[0]; og.appendChild(o); }); ty.appendChild(og); });
      var sw = h('div', 'position:relative;flex:1;min-width:0');
      var q = h('input', SEL + ';width:100%;box-sizing:border-box'); q.type = 'search'; q.placeholder = 'Search a work item by key or title'; q.setAttribute('aria-label', 'Work item'); q.setAttribute('data-rel-search', ''); q.autocomplete = 'off';
      var list = h('div', 'position:absolute;left:0;right:0;top:40px;z-index:4;display:none;max-height:220px;overflow:auto;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 12px 32px rgba(27,28,29,.16)');
      sw.appendChild(q); sw.appendChild(list); r1.appendChild(ty); r1.appendChild(sw); f.appendChild(r1);
      var r2 = h('div', 'display:flex;align-items:center;gap:8px;font-size:14px');
      r2.appendChild(h('span', 'color:var(--sc-work-muted,#5e6168)', 'Needed by'));
      var by = h('select', SEL); by.setAttribute('aria-label', 'Needed by'); ['', 'I1', 'I2', 'I3', 'I4', 'I5', 'IP'].forEach(function (v) { var o = h('option', '', v || 'No date'); o.value = v; by.appendChild(o); });
      r2.appendChild(by); f.appendChild(r2);
      function showBy() { r2.style.display = rtype(ty.value)[3] ? 'flex' : 'none'; } ty.addEventListener('change', showBy); showBy();
      var chosen = null;
      function results() {
        var t = q.value.trim().toLowerCase(); list.innerHTML = '';
        var hits = Object.keys(REG.items).filter(function (k) { return k !== key && (!t || (k + ' ' + REG.items[k].title).toLowerCase().indexOf(t) >= 0); }).slice(0, 8);
        hits.forEach(function (k) {
          var o = h('button', FONT + 'display:flex;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;text-align:left;font-size:14px;color:var(--sc-work-ink,#1b1c1d);cursor:pointer');
          o.type = 'button'; o.setAttribute('data-rel-pick', k);
          o.appendChild(h('strong', 'flex:none;color:var(--sc-primary,#3669a5)', k)); o.appendChild(h('span', 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', REG.items[k].title));
          o.addEventListener('mouseenter', function () { o.style.background = '#eaf0f7'; }); o.addEventListener('mouseleave', function () { o.style.background = 'transparent'; });
          o.addEventListener('mousedown', function (e) { e.preventDefault(); chosen = k; q.value = k + ' ' + REG.items[k].title; list.style.display = 'none'; });
          list.appendChild(o);
        });
        list.style.display = hits.length ? 'block' : 'none';
      }
      q.addEventListener('input', function () { chosen = null; results(); }); q.addEventListener('focus', results); q.addEventListener('blur', function () { setTimeout(function () { list.style.display = 'none'; }, 150); });
      var r3 = h('div', 'display:flex;justify-content:flex-end;gap:8px');
      var cancel = h('button', FONT + 'height:34px;padding:0 12px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;font-weight:700;cursor:pointer', 'Cancel'); cancel.type = 'button';
      var ok = h('button', FONT + 'height:34px;padding:0 14px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font-size:14px;font-weight:700;cursor:pointer', 'Add'); ok.type = 'button'; ok.setAttribute('data-rel-save', '');
      cancel.addEventListener('click', function () { adding = false; draw(); });
      ok.addEventListener('click', function () {
        if (!chosen) { q.focus(); return; }
        var r = addRelation(key, ty.value, chosen, rtype(ty.value)[3] ? by.value : '');
        adding = false; say(r ? rtype(ty.value)[1] + ' ' + chosen + ' added' : 'That relation is already there'); draw();
      });
      r3.appendChild(cancel); r3.appendChild(ok); f.appendChild(r3);
      setTimeout(function () { q.focus(); });
      return f;
    }
    {
    }
    var leftBody = null, titleSlot = null;
    if (FULL) {
      pane.style.cssText = "display:flex;flex-direction:column;min-height:100%;background:#ffffff;font:400 14px var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)";
      var top = h('div', 'display:flex;align-items:flex-start;gap:16px;padding:20px 24px 16px;border-bottom:1px solid var(--sc-work-line,#e4e6ea)');
      titleSlot = h('div', 'flex:1;min-width:0'); top.appendChild(titleSlot);
      foot.style.cssText = 'flex:none;position:relative;display:flex;align-items:center;gap:8px;padding:0;border:0;background:transparent';
      note.style.display = 'none';
      top.appendChild(foot);
      var cols = h('div', 'flex:1 1 auto;display:grid;grid-template-columns:minmax(0,1fr) minmax(420px,44%);align-items:stretch;min-height:0');
      leftBody = h('div', 'display:flex;flex-direction:column;gap:24px;padding:20px 24px 32px;min-width:0');
      var right = h('div', 'position:sticky;top:0;align-self:start;display:flex;flex-direction:column;height:calc(100vh - 80px);min-height:480px;border-left:1px solid var(--sc-work-line,#e4e6ea);min-width:0');
      tabs.style.paddingTop = '4px';
      right.appendChild(tabs); right.appendChild(body); right.appendChild(composer);
      cols.appendChild(leftBody); cols.appendChild(right);
      pane.appendChild(top); pane.appendChild(cols);
      // no Overview tab, the left side is the Overview; the full-page mark goes back to the list and × is not needed
      var ovt = tabs.querySelector('[data-tab="overview"]'); if (ovt) ovt.style.display = 'none';
      full.href = 'OpMinWorkItems' + EXT; full.title = 'Back to the list'; full.setAttribute('aria-label', full.title);
      full.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
      x.style.display = 'none';
    }
    draw();
    Array.prototype.forEach.call(document.querySelectorAll('[data-pane-on]'), function (r) { r.removeAttribute('data-pane-on'); r.style.background = ''; });
    if (!FULL) x.focus();
  }
  function paneClose() { if (pane) { pane.remove(); pane = null; paneKey = null; } Array.prototype.forEach.call(document.querySelectorAll('[data-pane-on]'), function (r) { r.removeAttribute('data-pane-on'); r.style.background = ''; }); }
  // ---- Work items you made show on the global Work items (15 November 2026, ADR 0039, the ministry): a work item made
  // with Create work item (in My tasks, say) gets a row like the others in its project's group, also right after it is made.
  (function () {
    if (!MIN || !/WorkItems\./.test(location.pathname.split('/').pop())) return;
    function body() { return document.querySelector('tbody.op-wi-body:not(.op-pm-wi)'); }
    function txt(el, v) { if (el) el.textContent = v; }
    function addRows() {
      var b = body(); if (!b) return;
      var have = {}; Array.prototype.forEach.call(b.querySelectorAll('tr.op-wi-row'), function (r) { have[r.dataset.key] = r; });
      Object.keys(loadNew()).forEach(function (k) {
        if (have[k]) return; var it = item(k); if (!it) return; var q = project(it.project) || {};
        var same = Array.prototype.filter.call(b.querySelectorAll('tr.op-wi-row'), function (r) { return r.getAttribute('data-s-project') === q.name; });
        var tpl = same[same.length - 1] || b.querySelector('tr.op-wi-row'); if (!tpl) return;
        var r = tpl.cloneNode(true); r.__grip = false;
        Array.prototype.forEach.call(r.querySelectorAll('[data-wi-grip]'), function (g) { g.remove(); });
        Array.prototype.forEach.call(r.querySelectorAll('span[title="In another project"]'), function (g) { g.remove(); });
        r.dataset.key = k; r.setAttribute('data-s-id', k); r.setAttribute('data-s-subject', it.title); r.setAttribute('data-s-project', q.name || '');
        r.setAttribute('data-f-type', it.type); r.setAttribute('data-f-status', it.column === 'Done' ? 'Closed' : it.column); r.setAttribute('data-s-assignee', it.assignee || '');
        r.setAttribute('data-path', it.parent ? it.parent : ''); r.setAttribute('data-anc-all', it.parent || ''); r.style.display = '';
        r.classList.remove('op-filtered-out');
        var c = r.children;
        if (c[0]) { var a0 = c[0].querySelector('a'); if (a0) { a0.href = itemHref(k); a0.textContent = k; } }
        if (c[1]) { var a1 = c[1].querySelector('a'); if (a1) { a1.href = itemHref(k); a1.textContent = it.title; } }
        if (c[2]) txt(c[2].querySelector('.op-ed') || c[2], String(it.type).toUpperCase());
        if (c[3]) { var sv = c[3].querySelector('[data-wi-field="status"]'); if (sv) { sv.setAttribute('data-wi', k); sv.setAttribute('data-wi-orig', it.column); sv.textContent = it.column; } }
        if (c[4]) { var who = it.assignee || 'Unassigned', ed = c[4].querySelector('.op-ed'), av = ed && ed.firstElementChild;
          if (ed) { if (av) { av.title = who; av.setAttribute('aria-label', who); av.textContent = who.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2); } if (ed.lastChild && ed.lastChild.nodeType === 3) ed.lastChild.nodeValue = who; } }
        // the Project column is added to every new row by the page itself
        Array.prototype.forEach.call(r.querySelectorAll('td.op-col-project'), function (x) { x.remove(); });
        var eds = r.querySelectorAll('td[data-edit] .op-ed');
        Array.prototype.forEach.call(r.querySelectorAll('td[data-edit="5"] .op-ed'), function (e) { e.textContent = String(it.priority || 'normal').toLowerCase(); });
        Array.prototype.forEach.call(r.querySelectorAll('td[data-edit="6"] .op-ed'), function (e) { e.textContent = it.start || 'no date'; });
        Array.prototype.forEach.call(r.querySelectorAll('td[data-edit="7"] .op-ed'), function (e) { e.textContent = it.due || 'no date'; });
        tpl.after(r); have[k] = r;
      });
    }
    function go() { if (!body()) return setTimeout(go, 60); addRows(); on(function (k) { if (k && loadNew()[k]) addRows(); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(go, 40); }); else setTimeout(go, 40);
  })();
  // ---- Moving work items (12 November 2026). On the lists of work items a grip shows on the left of a row; drag it
  // and drop on another row: in its upper part the item goes above it, in its lower part below it, both on the same
  // level, and in its middle it goes under it, as its child. A drop on a project's or portfolio's row puts it at the
  // top of that group. What is under the moved item moves with it. Its parent and project change with the place
  // (set(), so boards and project pages follow), and the order is kept per list in this browser.
  (function () {
    var LKEY = KEY + '-wi-layout-' + location.pathname.split('/').pop().replace(/\..*$/, '');
    function body() { return document.querySelector('tbody.op-wi-body:not(.op-pm-wi)'); }
    function rows(b) { return Array.prototype.slice.call(b.querySelectorAll('tr.op-wi-row')); }
    function depth(r) { return r.dataset.level != null ? +r.dataset.level : (r.dataset.path ? r.dataset.path.split(' ').filter(Boolean).length : 0); }
    function step(b) { return b.querySelector('.op-wi-fold') || b.querySelector('tr.op-wi-row[data-path]') ? 42 : 22; }
    function block(r) { var out = [r], d = depth(r), n = r.nextElementSibling; while (n && n.classList.contains('op-wi-row') && depth(n) > d) { out.push(n); n = n.nextElementSibling; } return out; }
    function setDepth(r, d, b) {
      if (r.dataset.level != null) r.dataset.level = String(d);
      var cell = r.children[1]; if (cell) cell.style.paddingLeft = (10 + d * step(b)) + 'px';
    }
    function pathOf(r) { return r.dataset.path ? r.dataset.path.split(' ').filter(Boolean) : null; }
    function parentKey(r) {
      var p = pathOf(r); if (p) return p.length ? p[p.length - 1] : '';
      var d = depth(r), x = r.previousElementSibling; while (x && x.classList.contains('op-wi-row')) { if (depth(x) < d) return x.dataset.key; x = x.previousElementSibling; } return '';
    }
    // the project chip beside the subject names the work item's project, where it was moved to
    function chipOf(r) {
      var it = item(keyOf(r.dataset.key)), pr = it && project(it.project), cell = r.children[1]; if (!pr || !cell || !it.changed) return;
      var chip = cell.querySelector('span[title="In another project"]');
      if (!chip) { chip = document.createElement('span'); chip.title = 'In another project'; chip.style.cssText = 'flex:none;margin-left:6px;padding:0 7px;border-radius:8px;background:var(--sc-work-chip,#f0f1f3);color:var(--sc-work-muted,#5e6168);font-size:11px;font-weight:600;white-space:nowrap'; (cell.querySelector('span') || cell).appendChild(chip); }
      chip.textContent = pr.name;
    }
    function projectOfGroup(g) { var id = String(g || '').replace(/[^0-9]/g, ''); return REG.projects[id] ? id : null; }
    function save(b) {
      var list = rows(b).map(function (r) { return [r.dataset.key, r.dataset.group || '', depth(r), r.dataset.path == null ? null : r.dataset.path]; });
      try { localStorage.setItem(LKEY, JSON.stringify(list)); } catch (e) {}
    }
    function renumber(b) { rows(b).forEach(function (r, i) { r.dataset.i = i; }); b.dataset.numbered = '1'; }
    // what was moved before comes back in its place
    function restore() {
      var b = body(); if (!b) return; var list = null; try { list = JSON.parse(localStorage.getItem(LKEY) || 'null'); } catch (e) {}
      if (!list || !list.length) return;
      var byKey = {}; rows(b).forEach(function (r) { byKey[r.dataset.key] = r; });
      var heads = {}; Array.prototype.forEach.call(b.querySelectorAll('tr.op-wi-ghead'), function (h) { heads[h.dataset.group] = h; });
      var last = {};
      list.forEach(function (e) {
        var r = byKey[e[0]]; if (!r || !heads[e[1]]) return;
        r.dataset.group = e[1]; if (e[3] != null) r.dataset.path = e[3]; setDepth(r, e[2], b);
        var at = last[e[1]] || heads[e[1]]; at.after(r); last[e[1]] = r; chipOf(r);
      });
      renumber(b);
      if (window.opWiRender) window.opWiRender();
    }
    var drag = null, hint = null;
    function clearMarks() { Array.prototype.forEach.call(document.querySelectorAll('[data-wi-drop]'), function (r) { r.removeAttribute('data-wi-drop'); r.style.boxShadow = ''; r.style.background = ''; }); if (hint) hint.style.display = 'none'; }
    function zone(r, e) { if (r.classList.contains('op-wi-ghead')) return 'top'; var box = r.getBoundingClientRect(), y = (e.clientY - box.top) / box.height; return y < 0.28 ? 'before' : y > 0.72 ? 'after' : 'into'; }
    function grip(r) {
      if (r.__grip) return; r.__grip = true;
      var cell = r.children[0]; if (!cell) return; cell.style.position = 'relative';
      var g = document.createElement('span'); g.setAttribute('data-wi-grip', ''); g.title = 'Drag to move: above, below or under another work item'; g.setAttribute('aria-hidden', 'true');
      g.style.cssText = 'position:absolute;left:3px;top:50%;margin-top:-9px;width:14px;height:18px;display:none;align-items:center;justify-content:center;color:var(--sc-work-field,#828a95);cursor:grab';
      g.innerHTML = '<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg>';
      g.addEventListener('mousedown', function () { r.draggable = true; });
      cell.insertBefore(g, cell.firstChild);
      r.addEventListener('mouseenter', function () { g.style.display = 'flex'; });
      r.addEventListener('mouseleave', function () { g.style.display = 'none'; });
      // In the ministry the whole row can be held and dragged (14 November 2026): not only the grip. Its links do not
      // drag on their own, and a field changed in the list, a fold or a button still does what it does.
      if (MIN) {
        Array.prototype.forEach.call(r.querySelectorAll('a, img'), function (a) { a.draggable = false; });
        // the browser decides at the press whether it drags or selects text, so the row is draggable from the start
        r.draggable = true;
        r.addEventListener('dragstart', function (e) { if (e.target.closest && e.target.closest('button, input, select, textarea, td[data-edit] .op-ed, [contenteditable]')) e.preventDefault(); });
      }
    }
    function start() {
      var b = body(); if (!b) return;
      restore();
      rows(b).forEach(grip);
      new MutationObserver(function () { rows(b).forEach(grip); }).observe(b, { childList: true });
      hint = document.createElement('div'); hint.style.cssText = "position:fixed;z-index:300;display:none;padding:4px 8px;border-radius:6px;background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font:600 12px var(--sc-font,'Fira Sans'),sans-serif;pointer-events:none";
      document.body.appendChild(hint);
      b.addEventListener('dragstart', function (e) {
        var r = e.target.closest && e.target.closest('tr.op-wi-row'); if (!r || !r.draggable) return;
        drag = r; e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', r.dataset.key); } catch (x) {}
        block(r).forEach(function (x) { x.style.opacity = '.45'; });
      });
      b.addEventListener('dragend', function () { if (drag) { block(drag).forEach(function (x) { x.style.opacity = ''; }); drag.draggable = !!MIN; } drag = null; clearMarks(); });
      b.addEventListener('dragover', function (e) {
        if (!drag) return;
        var t = e.target.closest && e.target.closest('tr.op-wi-row, tr.op-wi-ghead'); if (!t || block(drag).indexOf(t) !== -1) { clearMarks(); return; }
        e.preventDefault(); clearMarks();
        var z = zone(t, e); t.setAttribute('data-wi-drop', z);
        t.style.boxShadow = z === 'before' ? 'inset 0 3px 0 var(--sc-primary,#3669a5)' : z === 'after' ? 'inset 0 -3px 0 var(--sc-primary,#3669a5)' : z === 'top' ? 'inset 0 -3px 0 var(--sc-primary,#3669a5)' : 'inset 0 0 0 2px var(--sc-primary,#3669a5)';
        if (z === 'into') t.style.background = '#eaf0f7';
        var name = t.classList.contains('op-wi-ghead') ? (t.textContent || '').trim().split('\n')[0].slice(0, 40) : keyOf(t.dataset.key);
        hint.textContent = z === 'before' ? 'Above ' + name : z === 'after' ? 'Below ' + name : z === 'into' ? 'Under ' + name + ', as its child' : 'At the top of ' + name;
        hint.style.left = (e.clientX / Z() + 14) + 'px'; hint.style.top = (e.clientY / Z() + 10) + 'px'; hint.style.display = 'block';
      });
      b.addEventListener('drop', function (e) {
        var t = b.querySelector('[data-wi-drop]'); if (!drag || !t) return; e.preventDefault();
        var z = t.getAttribute('data-wi-drop'), moved = block(drag), d0 = depth(drag), key = keyOf(drag.dataset.key);
        var nd = z === 'into' ? depth(t) + 1 : z === 'top' ? 0 : depth(t), group = t.dataset.group;
        var oldPath = pathOf(drag), newPath = null;
        if (oldPath) newPath = z === 'into' ? pathOf(t).concat([t.dataset.key]) : z === 'top' ? [] : pathOf(t);
        clearMarks();
        // place the block
        var anchor = z === 'before' ? null : z === 'top' ? t : (function () { var bl = block(t); return bl[bl.length - 1]; })();
        moved.forEach(function (r, i) {
          var dd = depth(r) - d0;
          if (oldPath && newPath) { var rest = pathOf(r).slice(oldPath.length); r.dataset.path = newPath.concat(rest).join(' '); r.dataset.ancAll = r.dataset.path; }
          setDepth(r, nd + dd, b); r.dataset.group = group;
          if (z === 'before') t.before(r); else { anchor.after(r); anchor = r; }
          r.style.opacity = '';
        });
        drag.draggable = !!MIN;
        renumber(b);
        // the work item's parent and project follow its place
        // rows may carry OpenProject's numbers (58412): the registry knows their keys
        var parent = keyOf(z === 'into' ? t.dataset.key : z === 'top' ? '' : parentKey(t));
        var proj = z === 'top' ? projectOfGroup(group) : (item(keyOf(t.dataset.key)) || {}).project;
        var patch = { parent: parent || '' }; if (proj && String(proj) !== String((item(key) || {}).project)) patch.project = proj;
        set(key, patch);
        chipOf(moved[0]);
        save(b); drag = null;
        if (window.opWiRender) window.opWiRender();
        var p = patch.project && project(patch.project);
        toastWi(key + (z === 'into' ? ' is now under ' + keyOf(t.dataset.key) : ' moved') + (p ? ', to ' + p.name : ''));
      });
    }
    function toastWi(t) { var n = document.createElement('div'); n.style.cssText = "position:fixed;left:50%;bottom:24px;z-index:300;transform:translateX(-50%);padding:10px 16px;border-radius:10px;background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font:600 14px var(--sc-font,'Fira Sans'),sans-serif"; n.textContent = t; document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2400); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 60); }); else setTimeout(start, 60);
  })();
  // Every work item on every page (9 November 2026): a link to a work item, a card with data-wi, or a row of a work
  // item list. Not the menus, the header, dialogs or form controls.
  function paneRow(e) {
    var t = e.target; if (!t || !t.closest) return null;
    if (t.closest('#op-wi-pane, header, nav[aria-label="Project menu"], [role="dialog"], [role="menu"], button, select, input, textarea, label, .op-modal')) return null;
    // the project of a work item in the Project column opens that project (14 November 2026)
    if (t.closest('.op-col-project a, .op-rs-h')) return null;
    // a value that is changed in the list itself (Work items, 13 November 2026) opens its picker, not the pane;
    // a click next to it, in the same cell, still opens the pane
    if (t.closest('td[data-edit] .op-ed, td[data-edit="1"] a[title], td[data-edit="1"] [data-wi-subj], [data-pm-ed-pop]')) return null;
    var a = t.closest('a[href*="WorkItem."]'), m = a && KEYRE.exec(a.getAttribute('href'));
    if (m && REG.items[decodeURIComponent(m[1])]) return { row: a.closest('tr, .op-pp-row, .op-pm-row, [role="row"], [data-filter-row]') || a, key: decodeURIComponent(m[1]) };
    var c = t.closest('[data-wi]'); if (c && REG.items[c.getAttribute('data-wi')]) return { row: c, key: c.getAttribute('data-wi') };
    if (!LISTPAGE.test(location.pathname.split('/').pop())) return null;
    var row = t.closest('tr, .op-pp-row, .op-pm-row, [role="row"], [data-filter-row]');
    if (!row) return null;
    var k = rowKey(row); return k && REG.items[k] ? { row: row, key: k } : null;
  }
  document.addEventListener('click', function (e) {
    var r = paneRow(e); if (!r || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); e.stopPropagation();
    // a second click on the work item that is open closes the pane (14 November 2026, the ministry)
    if (MIN && pane && paneKey === r.key) { paneClose(); return; }
    paneOpen(r.key); r.row.setAttribute('data-pane-on', ''); r.row.style.background = '#eaf0f7';
  }, true);
  document.addEventListener('dblclick', function (e) {
    var r = paneRow(e); if (!r) return;
    e.preventDefault(); location.href = itemHref(r.key);
  }, true);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pane) paneClose(); });


  // ---- The project menu collapses (9 November 2026): a chevron on its right edge narrows it to its icons and back; the
  // choice is kept in this browser and set before the page is drawn, so nothing moves on load.
  (function () {
    try { if (localStorage.getItem('op-nav-collapsed') === '1') document.documentElement.classList.add('op-nav-c'); } catch (e) {}
    var N = 'nav[aria-label="Project menu"]', css = document.createElement('style');
    css.textContent = 'html.op-nav-c div[style*="flex: 0 0 264px"]{flex-basis:68px!important;width:68px!important}'
      + 'html.op-nav-c ' + N + '{padding:20px 8px!important}'
      + 'html.op-nav-c ' + N + ' a:not(.op-proj-item){justify-content:center;padding:0!important;gap:0!important}'
      + 'html.op-nav-c ' + N + ' a:not(.op-proj-item)>span,html.op-nav-c ' + N + ' *:has(+ .op-nav-list),html.op-nav-c ' + N + ' .op-nav-li button{display:none!important}'
      + 'html.op-nav-c ' + N + ' .op-proj-switch{justify-content:center;padding:4px!important}'
      + 'html.op-nav-c ' + N + ' .op-proj-switch>span:nth-child(2),html.op-nav-c ' + N + ' .op-proj-switch>svg{display:none!important}'
      + 'html.op-nav-c ' + N + ' .op-nav-fold svg{transform:rotate(180deg)}html.op-nav-c ' + N + ' .op-nav-fold{left:45px}'
      + N + ' .op-nav-fold{position:fixed;top:50vh;left:241px;z-index:2;display:flex;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer}'
      + N + ' .op-nav-fold:hover{color:#1b1d21}' + N + ' .op-nav-fold:focus-visible{outline:2px solid var(--sc-primary,#3669a5);outline-offset:2px}' + N + ' .op-nav-fold svg{flex:none;transition:transform .15s}';
    (document.head || document.documentElement).appendChild(css);
    function addFold() {
      var nav = document.querySelector(N); if (!nav || nav.querySelector('.op-nav-fold')) return;
      Array.prototype.forEach.call(nav.querySelectorAll('a:not(.op-proj-item)'), function (a) { if (!a.title) a.title = (a.textContent || '').trim().replace(/\s+\d+$/, ''); });
      var b = document.createElement('button'); b.type = 'button'; b.className = 'op-nav-fold';
      var on = document.documentElement.classList.contains('op-nav-c');
      b.setAttribute('aria-expanded', String(!on)); b.title = on ? 'Expand the project menu' : 'Collapse the project menu'; b.setAttribute('aria-label', b.title);
      b.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>';
      b.addEventListener('click', function () {
        var c = document.documentElement.classList.toggle('op-nav-c');
        try { localStorage.setItem('op-nav-collapsed', c ? '1' : '0'); } catch (e) {}
        b.setAttribute('aria-expanded', String(!c)); b.title = c ? 'Expand the project menu' : 'Collapse the project menu'; b.setAttribute('aria-label', b.title);
        window.dispatchEvent(new Event('resize'));
      });
      nav.appendChild(b);
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addFold); else addFold();
  })();

  // ---- How are we feeling today? (9 November 2026, ADR 0039): the mood widget on Home. Five faces; a pick is kept
  // per day in this browser and can change. Once you answer, the team's mood of today shows, anonymous, with the
  // average of the last five working days.
  (function () {
    var MOODS = [['great', 'Great', '#2f9e44', '#d3f9d8', 'M10 18.5c1.6 3.6 10.4 3.6 12 0', 'M9.5 12.5q1.5-2 3 0M19.5 12.5q1.5-2 3 0'],
      ['good', 'Good', '#74b816', '#e9fac8', 'M11 19.5q5 3.5 10 0', ''],
      ['okay', 'Okay', '#f08c00', '#fff3bf', 'M11.5 20.5h9', ''],
      ['low', 'Low', '#e8590c', '#ffe8cc', 'M11 21.5q5-3.5 10 0', ''],
      ['stressed', 'Stressed', '#c92a2a', '#ffe3e3', 'M11 22q5-4.5 10 0', 'M9.5 11l3 1.5M22.5 11l-3 1.5']];
    function face(m, size) {
      return '<svg width="' + size + '" height="' + size + '" viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="14" fill="' + m[3] + '" stroke="' + m[2] + '" stroke-width="1.8"/>'
        + (m[5] ? '<path d="' + m[5] + '" fill="none" stroke="#1b1c1d" stroke-width="1.5" stroke-linecap="round"/>' : '')
        + '<circle cx="11.5" cy="13.5" r="1.6" fill="#1b1c1d"/><circle cx="20.5" cy="13.5" r="1.6" fill="#1b1c1d"/><path d="' + m[4] + '" fill="none" stroke="#1b1c1d" stroke-width="1.8" stroke-linecap="round"/></svg>';
    }
    function draw(box) {
      var ec = EC, day = ec ? '2026-11-12' : '2026-10-12', KEY = 'op-mood-' + (MIN ? 'min-' : ec ? 'ec-' : '') + day;
      var team = ec ? [4, 7, 5, 2, 1] : [3, 6, 4, 2, 1], people = ec ? 26 : 21;
      var trend = ec ? [['Fri', 3.6], ['Mon', 3.4], ['Tue', 3.7], ['Wed', 3.5], ['Thu', null]] : [['Tue', 3.9], ['Wed', 3.6], ['Thu', 3.3], ['Fri', 3.8], ['Mon', null]];
      var mine = null; try { mine = localStorage.getItem(KEY); } catch (e) {}
      var counts = team.slice(), idx = MOODS.map(function (m) { return m[0]; }).indexOf(mine);
      if (idx >= 0) counts[idx]++;
      var n = counts.reduce(function (a, b) { return a + b; }, 0);
      var avg = counts.reduce(function (a, c, i) { return a + c * (5 - i); }, 0) / n;
      trend[trend.length - 1][1] = Math.round(avg * 10) / 10;
      var h = '<div class="op-mood" style="padding:16px 20px 18px;display:flex;flex-direction:column;gap:14px">'
        + '<p style="margin:0;color:var(--sc-work-text,#3d4047)">' + (idx >= 0 ? 'Thanks! You feel <strong style="color:var(--sc-work-ink,#1b1c1d)">' + MOODS[idx][1].toLowerCase() + '</strong> today. Pick another face to change it.' : 'One click, anonymous. Your team sees how the team feels, never who said what.') + '</p>'
        + '<div role="radiogroup" aria-label="How do you feel today?" style="display:flex;justify-content:space-between;gap:6px">';
      MOODS.forEach(function (m, i) {
        var on = i === idx;
        h += '<button type="button" role="radio" aria-checked="' + on + '" data-mood-pick="' + m[0] + '" title="' + m[1] + '" style="flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:4px;padding:8px 2px 6px;border:2px solid ' + (on ? m[2] : 'transparent') + ';border-radius:10px;background:' + (on ? m[3] : 'transparent') + ';cursor:pointer;font:600 12px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-work-text,#3d4047);opacity:' + (idx >= 0 && !on ? .55 : 1) + ';transition:transform .12s">' + face(m, 34) + m[1] + '</button>';
      });
      h += '</div>';
      if (idx >= 0) {
        h += '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:13px"><strong>The team today</strong><span style="color:var(--sc-work-muted,#5e6168)">' + n + ' of ' + people + ' answered</span></div>'
          + '<div role="img" aria-label="' + MOODS.map(function (m, i) { return counts[i] + ' ' + m[1].toLowerCase(); }).join(', ') + '" style="display:flex;height:12px;border-radius:6px;overflow:hidden;gap:2px">'
          + MOODS.map(function (m, i) { return counts[i] ? '<span title="' + m[1] + ': ' + counts[i] + '" style="flex:' + counts[i] + ' 1 0;background:' + m[2] + '"></span>' : ''; }).join('') + '</div>'
          + '<div style="display:flex;flex-wrap:wrap;gap:4px 12px;font-size:12px;color:var(--sc-work-muted,#5e6168)">' + MOODS.map(function (m, i) { return '<span style="display:inline-flex;align-items:center;gap:4px"><span style="width:8px;height:8px;border-radius:2px;background:' + m[2] + '"></span>' + m[1] + ' ' + counts[i] + '</span>'; }).join('') + '</div></div>'
          + '<div style="display:flex;flex-direction:column;gap:6px"><div style="display:flex;justify-content:space-between;font-size:13px"><strong>Last five working days</strong><span style="color:var(--sc-work-muted,#5e6168)">1 stressed to 5 great</span></div>'
          + '<div style="display:flex;align-items:flex-end;gap:10px;height:64px">' + trend.map(function (t, i) {
            var v = t[1], m = MOODS[Math.max(0, Math.min(4, 5 - Math.round(v)))], last = i === trend.length - 1;
            return '<span style="flex:1 1 0;display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--sc-work-muted,#5e6168)"><span style="font-weight:700;color:var(--sc-work-ink,#1b1c1d)">' + v.toFixed(1) + '</span><span style="width:100%;height:' + Math.round((v - 1) / 4 * 34 + 4) + 'px;border-radius:4px 4px 0 0;background:' + m[2] + ';opacity:' + (last ? 1 : .55) + '"></span>' + (last ? 'Today' : t[0]) + '</span>';
          }).join('') + '</div></div>';
      } else {
        h += '<p style="margin:0;font-size:13px;color:var(--sc-work-muted,#5e6168)">' + (n) + ' of ' + people + ' colleagues answered today. Answer to see how the team feels.</p>';
      }
      h += '</div>';
      box.innerHTML = h;
      Array.prototype.forEach.call(box.querySelectorAll('[data-mood-pick]'), function (b) {
        b.addEventListener('mouseenter', function () { b.style.transform = 'scale(1.08)'; });
        b.addEventListener('mouseleave', function () { b.style.transform = ''; });
        b.addEventListener('click', function () { try { localStorage.setItem(KEY, b.getAttribute('data-mood-pick')); } catch (e) {} draw(box); var f = box.querySelector('[data-mood-pick="' + b.getAttribute('data-mood-pick') + '"]'); if (f) f.focus(); });
      });
    }
    function startMood() { Array.prototype.forEach.call(document.querySelectorAll('[data-mood]'), draw); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startMood); else startMood();
  })();

  // ---- Resizing columns (14 November 2026, ADR 0039): on the ministry's Portfolios, Projects and Work items every
  // column header has a handle on its right edge; drag it to make the column wider or narrower. The first drag fixes
  // the widths of all columns of that table as they are, so only the one you drag changes; the widths are kept per
  // page and table in this browser. A double click on a handle puts the table back as it was.
  (function () {
    if (!MIN || !/^OpMin(Portfolios|Projects|WorkItems)\./.test(location.pathname.split('/').pop())) return;
    var RK = KEY + '-colw-' + location.pathname.split('/').pop().replace(/\..*$/, '');
    function load() { try { return JSON.parse(localStorage.getItem(RK) || '{}') || {}; } catch (e) { return {}; } }
    function store(a) { try { localStorage.setItem(RK, JSON.stringify(a)); } catch (e) {} }
    function tables() { return Array.prototype.slice.call(document.querySelectorAll('main table')).filter(function (t) { return t.tHead && t.tHead.rows[0]; }); }
    function tid(t) { return String(tables().indexOf(t)); }
    function heads(t) { return Array.prototype.slice.call(t.tHead.rows[0].cells); }
    function name(th) { return th.dataset.sort || th.textContent.trim() || String(th.cellIndex); }
    function shown(th) { return th.style.display !== 'none' && th.offsetParent !== null; }
    // The table keeps the width of the page (14 November 2026): columns are shares of it, so a wider column takes its
    // room from its neighbour and nothing is pushed out of the table.
    // the columns that show always add up to the whole table, also after a column came or went (14 November 2026)
    function fit(t) {
      if (!t.__rs) return; t.style.width = '100%';
      var vis = heads(t).filter(function (c) { return c.style.display !== 'none'; }), sum = 0;
      vis.forEach(function (c) { if (!/%$/.test(c.style.width)) c.style.width = ((c.offsetWidth / (t.offsetWidth || 1)) * 100).toFixed(3) + '%'; sum += parseFloat(c.style.width) || 0; });
      if (sum > 0 && Math.abs(sum - 100) > 0.05) vis.forEach(function (c) { c.style.width = ((parseFloat(c.style.width) || 0) * 100 / sum).toFixed(3) + '%'; });
    }
    function freeze(t, saved) {
      if (t.__rs) return; if (!heads(t).some(shown)) return;
      var sv = null;
      if (saved) { var tot = 0; Object.keys(saved).forEach(function (k) { tot += saved[k]; }); sv = {}; Object.keys(saved).forEach(function (k) { sv[k] = tot > 2 ? saved[k] / tot : saved[k]; }); }
      var all = t.offsetWidth || 1;
      heads(t).forEach(function (th) { var f = sv && sv[name(th)] || th.offsetWidth / all; th.style.width = (f * 100).toFixed(3) + '%'; th.style.boxSizing = 'border-box'; });
      t.__rs = true; t.style.tableLayout = 'fixed'; t.style.width = '100%'; t.classList.add('op-rs'); fit(t);
    }
    function nextTo(t, th) {
      var hs = heads(t).filter(function (c) { return c.style.display !== 'none'; }), i = hs.indexOf(th);
      return hs[i + 1] || hs[i - 1] || null;
    }
    function thaw(t) {
      t.__rs = false; t.style.tableLayout = ''; t.style.width = '100%'; t.classList.remove('op-rs');
      heads(t).forEach(function (th) { th.style.width = ''; });
      var a = load(); delete a[tid(t)]; store(a);
      freeze(t);
    }
    function handles(t) {
      heads(t).forEach(function (th) {
        if (th.querySelector('.op-rs-h')) return;
        if (getComputedStyle(th).position === 'static') th.style.position = 'relative';
        var h = document.createElement('span'); h.className = 'op-rs-h'; h.title = 'Drag to resize the column, double-click to reset the table'; h.setAttribute('aria-hidden', 'true');
        h.style.cssText = 'position:absolute;top:0;right:-4px;bottom:0;width:9px;z-index:2;cursor:col-resize;display:flex;justify-content:center';
        h.innerHTML = '<span style="width:2px;height:100%;background:transparent"></span>';
        h.addEventListener('mouseenter', function () { h.firstChild.style.background = '#9aa1ab'; });
        h.addEventListener('mouseleave', function () { if (!h.__on) h.firstChild.style.background = 'transparent'; });
        h.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); });
        h.addEventListener('dblclick', function (e) { e.preventDefault(); e.stopPropagation(); thaw(t); });
        h.addEventListener('mousedown', function (e) {
          if (e.button !== 0) return; e.preventDefault(); e.stopPropagation();
          freeze(t); var x0 = e.clientX, all = t.offsetWidth || 1, nx = nextTo(t, th), w0 = th.offsetWidth, n0 = nx ? nx.offsetWidth : 0, z = Z(); h.__on = true; h.firstChild.style.background = '#3669a5';
          document.documentElement.style.cursor = 'col-resize';
          function mv(ev) {
            if (!nx) return;
            var d = (ev.clientX - x0) / z; // the last column takes its room from the one before it
            d = Math.max(48 - w0, Math.min(n0 - 48, d));
            th.style.width = ((w0 + d) / all * 100).toFixed(3) + '%'; nx.style.width = ((n0 - d) / all * 100).toFixed(3) + '%';
          }
          function up() {
            document.removeEventListener('mousemove', mv, true); document.removeEventListener('mouseup', up, true);
            h.__on = false; h.firstChild.style.background = 'transparent'; document.documentElement.style.cursor = '';
            fit(t);
            var a = load(), m = {}; heads(t).forEach(function (c) { m[name(c)] = parseFloat(c.style.width) / 100; }); a[tid(t)] = m; store(a);
          }
          document.addEventListener('mousemove', mv, true); document.addEventListener('mouseup', up, true);
        });
        th.appendChild(h);
      });
    }
    function setup() {
      if (!document.getElementById('op-rs-css')) { var st = document.createElement('style'); st.id = 'op-rs-css'; st.textContent = 'table.op-rs td,table.op-rs th{overflow:hidden;text-overflow:ellipsis}'; document.head.appendChild(st); }
      var a = load();
      // every table fits the page from the start, also before a column is dragged; a narrow window shortens the text
      tables().forEach(function (t) { handles(t); if (!t.__rs) freeze(t, a[tid(t)]); else fit(t); });
      tables().forEach(function (t) { if (t.__obs) return; t.__obs = true; new MutationObserver(function () { handles(t); fit(t); }).observe(t.tHead.rows[0], { childList: true }); });
    }
    // a table shown later (a saved view, a column switched on) gets its handles and widths when it shows
    document.addEventListener('change', function (e) { if (e.target.closest && e.target.closest('[data-cols]')) setTimeout(function () { tables().forEach(fit); }, 0); });
    document.addEventListener('click', function () { setTimeout(setup, 50); });
    // Widths set before the table shows (16 November 2026, ADR 0039): on Work items the columns get their widths as soon
    // as they are final and the font is in, and only then does the table show (op-cols-set), so no column moves after
    // the page opened.
    function early(n) {
      var wi = tables().filter(function (t) { return t.querySelector('tbody.op-wi-body'); });
      if (wi.length && wi.every(function (t) { return t.classList.contains('op-wi-ready'); })) {
        var done = false, go2 = function () { if (done) return; done = true; setup(); wi.forEach(function (t) { t.classList.add('op-cols-set'); }); };
        if (document.fonts && document.fonts.status !== 'loaded') { document.fonts.ready.then(go2); setTimeout(go2, 800); } else go2();
        return;
      }
      if (n < 150) setTimeout(function () { early(n + 1); }, 20);
    }
    function start() { early(0); setTimeout(setup, 900); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();
  var quickAll = null;
  // The portrait of a person, as on Projects and Portfolios (14 November 2026): drawn from the name, so a lead looks the same everywhere.
  var portrait = (function () {
    const BG = ['#dbe7f5', '#e2f0e5', '#ebe7f7', '#e3f1f3', '#fbeee4', '#fbf3e4', '#f3eef4', '#f0f1f3'];
    const SKIN = ['#f1c7a5', '#e8b48f', '#a8714e', '#f3d0b4', '#d99c74', '#c98b62', '#eebc98', '#f4d2b8'];
    const HAIR = ['#7a4a2a', '#2b2118', '#1b1410', '#c9a26b', '#a3522a', '#4a3426', '#8a8f98', '#3a2a22', '#5e6168'];
    const STYLE = ['short', 'long', 'bun', 'bob', 'curly', 'short', 'bald'];
    const SHIRT = ['#234a78', '#2f6b3a', '#6b3fa0', '#3d4047', '#1d5e66', '#8a4a12', '#7a4f00', '#6a3f6f'];
    const portrait = (person) => {
      const h = [...person].reduce((s, c, i) => s + c.charCodeAt(0) * (i + 7), 0);
      const pick = (list, k) => list.at(Math.floor(h / k) % list.length);
      const hair = pick(HAIR, 3), skin = pick(SKIN, 5);
      const HS = {
        short: '<path d="M18 27c0-10 6-15 14-15s14 5 14 15c-3-5-8-7-14-7s-11 2-14 7z" fill="' + hair + '"/>',
        long: '<path d="M16 46c-2-14 1-34 16-34s18 20 16 34c-3-2-4-8-4-14 0-6-5-11-12-11s-12 5-12 11c0 6-1 12-4 14z" fill="' + hair + '"/>',
        bun: '<circle cx="32" cy="9" r="6" fill="' + hair + '"/><path d="M18 28c0-10 6-15 14-15s14 5 14 15c-4-6-9-8-14-8s-10 2-14 8z" fill="' + hair + '"/>',
        bob: '<path d="M17 38c-2-16 4-26 15-26s17 10 15 26c-2-2-3-7-3-12-3 2-8 3-12-1-4 4-9 3-12 1 0 5-1 10-3 12z" fill="' + hair + '"/>',
        curly: '<g fill="' + hair + '"><circle cx="22" cy="18" r="6"/><circle cx="30" cy="13" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="44" cy="20" r="5"/><circle cx="19" cy="25" r="4"/><circle cx="45" cy="27" r="4"/></g>',
        bald: '<path d="M19 30c0-3 1-5 2-6M45 30c0-3-1-5-2-6" stroke="' + hair + '" stroke-width="3" stroke-linecap="round" fill="none"/>'
      };
      const glasses = Math.floor(h / 13) % 3 === 0 ? '<g fill="none" stroke="#1b1c1d" stroke-width="1.6"><circle cx="26.5" cy="31" r="4"/><circle cx="37.5" cy="31" r="4"/><path d="M30.5 31h3"/></g>' : '';
      const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="' + pick(BG, 1) + '"/><path d="M12 64c1-12 9-18 20-18s19 6 20 18z" fill="' + pick(SHIRT, 7) + '"/><rect x="28" y="40" width="8" height="8" rx="3" fill="' + skin + '"/><ellipse cx="32" cy="30" rx="12" ry="14" fill="' + skin + '"/>' + HS[pick(STYLE, 11)] + '<circle cx="27" cy="31" r="1.4" fill="#1b1c1d"/><circle cx="37" cy="31" r="1.4" fill="#1b1c1d"/><path d="M28 38c2 2 6 2 8 0" stroke="#7a3b2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' + glasses + '</svg>';
      return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    };
    return portrait;
  })();
  // ---- Quick tasks (10 November 2026, ADR 0039): a widget on Home to chuck a task or reminder into your simple
  // project with one line and Enter. Tick one off when it is done, or move it to a proper project later, where it
  // becomes one of that project's work items. Kept in this browser, like Create work item.
  (function () {
    var MOVED = KEY + '-moved';
    function loadMoved() { try { return JSON.parse(localStorage.getItem(MOVED) || '{}') || {}; } catch (e) { return {}; } }
    (function () { var m = loadMoved(); Object.keys(m).forEach(function (k) { if (REG.items[k]) REG.items[k].project = m[k]; }); })();
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    // One default project at a time (14 November 2026): My tasks, or the project picked under the field.
    var HOMEK = KEY + '-quick-home';
    function mine() {
      var id = null; try { id = localStorage.getItem(HOMEK); } catch (e) {}
      if (id && SAMEP[id]) id = String(SAMEP[id]);
      if (id && REG.projects[id]) return REG.projects[id];
      return Object.keys(REG.projects).map(function (k) { return REG.projects[k]; }).filter(function (p) { return p.kind === 'Simple project'; })[0] || null;
    }
    function homes() {
      return Object.keys(REG.projects).map(function (k) { return REG.projects[k]; })
        .filter(function (p) { return !/Portfolio|Directorate|Program|train/.test(p.kind || ''); })
        .sort(function (a, b) { return (a.kind === 'Simple project' ? 0 : 1) - (b.kind === 'Simple project' ? 0 : 1) || a.name.localeCompare(b.name); });
    }
    function targets(home) {
      return Object.keys(REG.projects).map(function (k) { return REG.projects[k]; })
        .filter(function (p) { return p.id !== home.id && !/Portfolio|Directorate|Program|Solution train|Simple/.test(p.kind || ''); })
        .sort(function (a, b) { return a.name.localeCompare(b.name); });
    }
    function open(home) {
      var simple = home.kind === 'Simple project';
      return Object.keys(REG.items).filter(function (k) { return String(REG.items[k].project) === String(home.id) && (simple || REG.items[k].quick); }).map(item)
        .filter(function (it) { return it && it.column !== 'Done'; })
        .sort(function (a, b) { return String(b.created || '').localeCompare(String(a.created || '')) || byKey(b.key, a.key); });
    }
    var said = '', undo = null;
    function draw(box, focus) {
      var home = mine();
      if (!home) { box.innerHTML = '<p style="margin:0;padding:16px 20px;color:var(--sc-work-muted,#5e6168)">You have no simple project yet. Make one with New project, then chuck your tasks in here.</p>'; return; }
      var list = open(home), to = targets(home);
      var head = box.closest('.op-w') && box.closest('.op-w').querySelector('[data-quick-link]');
      if (head) { head.href = boardHref(home.id); head.textContent = home.name; head.title = 'New tasks go into ' + home.name; editBtn(head); }
      var h = '<form data-quick-add style="display:flex;gap:8px;padding:14px 20px 12px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)">'
        + '<label for="op-quick-in" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">A quick task for ' + esc(home.name) + '</label>'
        + '<input id="op-quick-in" name="subject" autocomplete="off" placeholder="Add a quick task and press Enter" style="flex:1 1 auto;min-width:0;height:36px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 6px);font:400 14px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-work-ink,#1b1c1d)">'
        + '<button type="submit" style="flex:none;height:36px;padding:0 14px;border:0;border-radius:var(--sc-radius, 6px);background:#1e6b2a;color:#ffffff;font:600 14px var(--sc-font,Fira Sans),sans-serif;cursor:pointer">Add</button></form>';
      if (said) h += '<div role="status" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 20px 0;font-size:13px;color:#1e6b2a"><span>' + esc(said) + '</span>'
        + (undo ? '<button type="button" data-quick-undo="' + esc(undo.key) + '" style="flex:none;height:26px;padding:0 10px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 6px);background:#ffffff;font:600 13px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-primary,#3669a5);cursor:pointer">Undo</button>' : '') + '</div>';
      if (!list.length) h += '<p style="margin:0;padding:14px 20px;color:var(--sc-work-muted,#5e6168)">Nothing to do. Type a task above to keep it here.</p>';
      else {
        h += '<ul style="list-style:none;margin:0;padding:4px 0 8px">';
        list.slice(0, 8).forEach(function (it) {
          h += '<li data-quick-row="' + esc(it.key) + '" style="display:flex;flex-direction:column;gap:6px;padding:8px 20px;border-bottom:1px solid #f1f2f4">'
            + '<span style="display:flex;align-items:center;gap:10px">'
            + '<button type="button" data-quick-done="' + esc(it.key) + '" aria-label="Done: ' + esc(it.title) + '" title="Done" style="flex:none;width:20px;height:20px;padding:0;border:2px solid var(--sc-work-field,#828a95);border-radius:50%;background:#ffffff;cursor:pointer"></button>'
            + '<a href="' + itemHref(it.key) + '" style="flex:1 1 auto;min-width:0;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(it.title) + '</a>'
            + (it.due ? '<span style="flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)">' + esc(it.due) + '</span>' : '')
            + '<button type="button" data-quick-move="' + esc(it.key) + '" aria-expanded="false" style="flex:none;height:28px;padding:0 8px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 6px);background:#ffffff;font:600 12px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-primary,#3669a5);cursor:pointer">Move</button></span>'
            + '<span data-quick-to="' + esc(it.key) + '" hidden style="display:flex;gap:8px;padding-left:30px">'
            + '<label style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)" for="op-quick-to-' + esc(it.key) + '">Move to project</label>'
            + '<select id="op-quick-to-' + esc(it.key) + '" style="flex:1 1 auto;min-width:0;height:32px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 6px);font:400 13px var(--sc-font,Fira Sans),sans-serif">'
            + to.map(function (p) { return '<option value="' + p.id + '">' + esc(p.name) + '</option>'; }).join('') + '</select>'
            + '<button type="button" data-quick-go="' + esc(it.key) + '" style="flex:none;height:32px;padding:0 12px;border:0;border-radius:var(--sc-radius, 6px);background:var(--sc-primary,#3669a5);color:#ffffff;font:600 13px var(--sc-font,Fira Sans),sans-serif;cursor:pointer">Move</button></span></li>';
        });
        h += '</ul>';
        if (list.length > 8) h += '<p style="margin:0;padding:0 20px 12px;font-size:13px;color:var(--sc-work-muted,#5e6168)">And ' + (list.length - 8) + ' more on the board of ' + esc(home.name) + '.</p>';
      }
      box.innerHTML = h;
      Array.prototype.forEach.call(box.querySelectorAll('[data-quick-to]'), function (s) { s.style.display = 'none'; });
      if (focus) { var f = box.querySelector(focus); if (f) f.focus(); }
    }
    function all(focus) { Array.prototype.forEach.call(document.querySelectorAll('[data-quick]'), function (b) { draw(b, focus); }); }
    // The project the tasks go into (14 November 2026): its name at the top right of the widget, and a small pencil
    // beside it opens the list of projects to pick another one; only one at a time.
    var qpop = null;
    function closePop() { if (qpop) { qpop.remove(); qpop = null; } }
    function editBtn(head) {
      var wrap = head.parentNode;
      if (!wrap.classList.contains('op-quick-hd')) {
        wrap = document.createElement('span'); wrap.className = 'op-quick-hd'; wrap.style.cssText = 'flex:none;display:inline-flex;align-items:center;gap:4px';
        head.parentNode.insertBefore(wrap, head); wrap.appendChild(head);
      }
      if (wrap.querySelector('.op-quick-edit')) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'op-quick-edit'; b.setAttribute('aria-haspopup', 'true');
      b.setAttribute('aria-label', 'Change the project the tasks go into'); b.title = 'Change the project the tasks go into';
      b.style.cssText = 'flex:none;width:26px;height:26px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer;display:inline-flex;align-items:center;justify-content:center';
      b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>';
      b.addEventListener('mouseenter', function () { b.style.background = '#eef0f3'; }); b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; });
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation(); if (qpop) { closePop(); return; }
        var cur = mine();
        qpop = document.createElement('div'); qpop.setAttribute('role', 'dialog'); qpop.setAttribute('aria-label', 'Tasks go into');
        qpop.style.cssText = "position:fixed;z-index:300;width:300px;max-height:360px;overflow-y:auto;padding:12px 8px 8px;box-sizing:border-box;background:#ffffff;border:1px solid #d6d9de;border-radius:10px;box-shadow:0 8px 28px rgba(27,28,29,0.18);font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
        qpop.innerHTML = '<div style="display:flex;align-items:center;gap:8px;padding:0 8px 8px;font-weight:700;font-size:15px"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3669a5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"></path></svg>New tasks go into</div>';
        homes().forEach(function (p) {
          var on = cur && String(p.id) === String(cur.id), o = document.createElement('button'); o.type = 'button';
          o.style.cssText = "display:flex;align-items:center;gap:8px;width:100%;min-height:38px;padding:2px 8px;border:0;border-radius:6px;text-align:left;cursor:pointer;font:" + (on ? 600 : 400) + " 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);background:" + (on ? '#eaf0f7' : 'transparent');
          o.innerHTML = pmIcon(p, 24) + '<span style="flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.2"><span class="n"></span><span class="k" style="font-size:11px;color:var(--sc-work-muted,#5e6168)"></span></span>' + (on ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3669a5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' : '');
          o.querySelector('.n').textContent = p.name; o.querySelector('.k').textContent = pmLabel(p);
          o.addEventListener('mouseenter', function () { if (!on) o.style.background = '#f5f6f8'; }); o.addEventListener('mouseleave', function () { if (!on) o.style.background = 'transparent'; });
          o.addEventListener('click', function () { try { localStorage.setItem(HOMEK, String(p.id)); } catch (x) {} said = 'New tasks go into ' + p.name + '.'; undo = null; closePop(); all('#op-quick-in'); });
          qpop.appendChild(o);
        });
        document.body.appendChild(qpop);
        var z = Z(), r = b.getBoundingClientRect();
        qpop.style.left = Math.max(8, Math.min(r.right / z - 300, window.innerWidth / z - 308)) + 'px'; qpop.style.top = (r.bottom / z + 6) + 'px';
        var f = qpop.querySelector('button'); if (f) f.focus();
      });
      wrap.appendChild(b);
    }
    document.addEventListener('click', function (e) { if (qpop && !qpop.contains(e.target) && !(e.target.closest && e.target.closest('.op-quick-edit'))) closePop(); }, true);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && qpop) closePop(); });
    quickAll = all;
    document.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-quick-add]'); if (!form) return;
      e.preventDefault();
      var subject = form.querySelector('input').value.trim(), home = mine(); if (!subject || !home) return;
      var key = nextKey('T');
      var it = { key: key, title: subject, type: 'Task', project: home.id, parent: null, status: 'New', assignee: home.lead || null, priority: 'normal',
        start: null, due: null, desc: null, relations: [], num: null, created: new Date().toISOString(), quick: true };
      var made = loadNew(); made[key] = it;
      try { localStorage.setItem(NEW, JSON.stringify(made)); } catch (x) {}
      REG.items[key] = it; said = 'Added to ' + home.name + '.'; undo = null;
      all('#op-quick-in');
    });
    document.addEventListener('click', function (e) {
      var done = e.target.closest('[data-quick-done]'), mv = e.target.closest('[data-quick-move]'), go = e.target.closest('[data-quick-go]'), back = e.target.closest('[data-quick-undo]');
      if (done) { var it = item(done.getAttribute('data-quick-done')); said = 'Done: ' + (it ? it.title : '') + '.'; undo = it ? { key: it.key, status: it.status } : null; set(done.getAttribute('data-quick-done'), { status: 'Closed' }); all('[data-quick-undo]'); return; }
      // Undo after Done (10 November 2026): the task comes back in the status it had.
      if (back && undo) { var was = item(undo.key); set(undo.key, { status: undo.status || 'New' }); said = 'Back on the list: ' + (was ? was.title : '') + '.'; undo = null; all('#op-quick-in'); return; }
      if (mv) {
        var row = mv.closest('[data-quick-row]'), to = row.querySelector('[data-quick-to]'), shut = to.style.display === 'none';
        to.style.display = shut ? 'flex' : 'none'; mv.setAttribute('aria-expanded', String(shut)); if (shut) to.querySelector('select').focus();
        return;
      }
      if (go) {
        var key = go.getAttribute('data-quick-go'), pid = Number(go.parentNode.querySelector('select').value), p = project(pid);
        var m = loadMoved(); m[key] = pid; try { localStorage.setItem(MOVED, JSON.stringify(m)); } catch (x) {}
        REG.items[key].project = pid; set(key, { project: pid });
        said = 'Moved to ' + (p ? p.name : 'the project') + ', where it is a work item now.'; undo = null;
        all('#op-quick-in');
      }
    });
    function startQuick() { all(null); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startQuick); else startQuick();
  })();

  // ---- Favourite projects (10 November 2026, ADR 0039): a star on every project's Overview adds the project to your
  // favourites, kept in this browser; the star in the top bar lists them first, above the boards, views and dashboards
  // you starred. Pressed again, the star takes the project off.
  (function () {
    var FKEY = KEY + '-favs';
    var STAR = 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
    var KINDS = /^(Portfolio|Program|Project|Subproject|Simple project|Solution train|Release train|Scrum team|Directorate-general)$/;
    function favs() {
      var v = null; try { v = JSON.parse(localStorage.getItem(FKEY) || 'null'); } catch (e) {}
      if (Array.isArray(v)) return v.map(String);
      // The first time: the projects the bar's menu shows as starred.
      var seed = [], m = document.querySelector('.op-hd-fav');
      if (!m) return seed;
      Array.prototype.forEach.call(m.querySelectorAll('a:not([data-fav-project])'), function (a) {
        var t = a.querySelectorAll(':scope > span > span'); var name = t[0] && t[0].textContent.trim(), kind = t[1] && t[1].textContent.trim();
        var id = NAMES[name]; if (KINDS.test(kind || '') && id !== undefined && seed.indexOf(String(id)) === -1) seed.push(String(id));
      });
      keepFavs(seed);
      return seed;
    }
    function keepFavs(list) { try { localStorage.setItem(FKEY, JSON.stringify(list)); } catch (e) {} }
    // The project switcher asks and sets them too (28 November 2026, ADR 0039): a project is a favourite when it is
    // starred, or (the ministry) when its page is among your favourite pages; the star in the switcher adds or takes it
    // off and the menu of the star in the top bar follows.
    window.OPT_PROJFAV = {
      has: function (id) { id = String(id); if (favs().indexOf(id) !== -1) return true; var h = projectHref(id); return !!MIN && pages().some(function (x) { return x.href === h; }); },
      toggle: function (id) {
        id = String(id); var on = window.OPT_PROJFAV.has(id), l = favs().filter(function (x) { return x !== id; });
        if (!on) l.push(id); keepFavs(l);
        if (on && MIN) { var h = projectHref(id); keepPages(pages().filter(function (x) { return x.href !== h; })); }
        try { menu(); } catch (e) {}
        return !on;
      }
    };
    function menu() {
      window.OPT_FAVMENU = menu;
      var list = favs();
      Array.prototype.forEach.call(document.querySelectorAll('.op-hd-fav'), function (m) {
        var head = m.firstElementChild; if (!head) return;
        Array.prototype.forEach.call(m.querySelectorAll('a'), function (a) {
          if (a.hasAttribute('data-fav-project')) { a.remove(); return; }
          var t = a.querySelectorAll(':scope > span > span'); if (KINDS.test(((t[1] || {}).textContent || '').trim())) a.remove();
        });
        var after = head;
        list.forEach(function (id) {
          var p = project(id); if (!p) return;
          var a = document.createElement('a'); a.href = projectHref(p.id); a.setAttribute('role', 'menuitem'); a.className = 'op-hd-item'; a.setAttribute('data-fav-project', p.id);
          a.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:var(--sc-radius, 8px);color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px';
          a.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#e8a33d" aria-hidden="true" style="flex:none"><path d="' + STAR + '"></path></svg><span style="flex:1;display:flex;flex-direction:column;line-height:1.25"><span style="font-weight:600"></span><span style="font-size:12px;color:var(--sc-work-muted,#5e6168)"></span></span>';
          var sp = a.querySelectorAll(':scope > span > span'); sp[0].textContent = p.name; sp[1].textContent = p.kind || 'Project';
          after.after(a); after = a;
        });
        if (MIN) pagesIn(m, after);
      });
    }
    // Favourite pages (13 November 2026, ADR 0039), on the ministry: the star in the top bar has Add current page to
    // favourites (or Remove, when it is one); the pages you added follow the projects, each a link with its project.
    var PKEY = KEY + '-favpages';
    // the first time, the pages the portfolio manager keeps at hand
    var SEEDP = [{ href: 'OpMinDs.html', title: 'Digital Sovereignty', sub: 'Portfolio' }, { href: 'OpMinDsBoards.html', title: 'Boards', sub: 'Digital Sovereignty' }, { href: 'OpMinProject606.html', title: 'Migration program', sub: 'Release train' }, { href: 'OpMinProjectModule.html?p=600&m=meetings', title: 'Meetings', sub: 'Digital Sovereignty' }];
    function pages() { var v = null; try { v = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) {} if (Array.isArray(v)) return v; keepPages(SEEDP); return SEEDP.slice(); }
    function keepPages(l) { try { localStorage.setItem(PKEY, JSON.stringify(l)); } catch (e) {} }
    function hereHref() { return location.pathname.split('/').pop() + location.search; }
    function hereTitle() {
      var h1 = document.querySelector('main h1'), sw = document.querySelector('nav[aria-label="Project menu"] .op-proj-switch strong');
      var t = h1 ? h1.textContent.trim() : document.title.split('·')[0].trim();
      return [t, sw && sw.textContent.trim() !== t ? sw.textContent.trim() : 'Ministry of Digital Affairs'];
    }
    function pagesIn(m, after) {
      Array.prototype.forEach.call(m.querySelectorAll('[data-fav-page], [data-fav-here]'), function (x) { x.remove(); });
      // not the boards and views of Schleswig-Holstein that the header carries
      Array.prototype.forEach.call(m.querySelectorAll('a:not([data-fav-project])'), function (x) { x.remove(); });
      var tail = m.lastElementChild; if (tail && tail.tagName === 'SPAN' && /^(Star a|Open a page)/.test(tail.textContent)) tail.remove(); // the menu needs no instructions (14 November 2026)
      var list = pages(), href = hereHref(), on = list.some(function (x) { return x.href === href; });
      list.forEach(function (x) {
        var a = document.createElement('a'); a.href = x.href; a.setAttribute('role', 'menuitem'); a.className = 'op-hd-item'; a.setAttribute('data-fav-page', '');
        a.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:var(--sc-radius, 8px);color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px';
        a.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#e8a33d" aria-hidden="true" style="flex:none"><path d="' + STAR + '"></path></svg><span style="flex:1;display:flex;flex-direction:column;line-height:1.25"><span style="font-weight:600"></span><span style="font-size:12px;color:var(--sc-work-muted,#5e6168)"></span></span>';
        var sp = a.querySelectorAll(':scope > span > span'); sp[0].textContent = x.title; sp[1].textContent = x.sub;
        after.after(a); after = a;
      });
      // boards you starred (15 November 2026): your saved boards with a star, on every page, each opening that board
      var sb = []; try { sb = JSON.parse(localStorage.getItem(KEY + '-saved-boards') || '[]') || []; } catch (e) {}
      sb.filter(function (x) { return x && x.fav; }).forEach(function (x) {
        var a = document.createElement('a'); a.href = (MIN ? PFX + 'Boards' + EXT : page('OpAllBoards')) + '#board-' + x.id; a.setAttribute('role', 'menuitem'); a.className = 'op-hd-item'; a.setAttribute('data-fav-page', ''); a.setAttribute('data-fav-board', x.id);
        a.style.cssText = 'display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:var(--sc-radius, 8px);color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px';
        a.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="#e8a33d" aria-hidden="true" style="flex:none"><path d="' + STAR + '"></path></svg><span style="flex:1;display:flex;flex-direction:column;line-height:1.25"><span style="font-weight:600"></span><span style="font-size:12px;color:var(--sc-work-muted,#5e6168)"></span></span>';
        var sp = a.querySelectorAll(':scope > span > span'); sp[0].textContent = x.name; sp[1].textContent = 'Board';
        after.after(a); after = a;
      });
      var b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem'); b.setAttribute('data-fav-here', '');
      b.style.cssText = "display:flex;align-items:center;gap:10px;width:100%;min-height:40px;margin:2px 0 4px;padding:0 10px;border:1px dashed " + (on ? '#e8a33d' : '#c9ced6') + ";border-radius:var(--sc-radius, 8px);background:" + (on ? '#fff8e6' : '#ffffff') + ";font:600 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer";
      b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + (on ? '#e8a33d' : 'none') + '" stroke="' + (on ? '#e8a33d' : '#3d4047') + '" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + STAR + '"></path></svg><span></span>';
      b.lastChild.textContent = on ? 'Remove current page from favourites' : 'Add current page to favourites';
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var l = pages(); if (on) l = l.filter(function (x) { return x.href !== href; }); else { var t = hereTitle(); l.unshift({ href: href, title: t[0], sub: t[1] }); }
        keepPages(l); menu();
      });
      var head = m.firstElementChild; head.after(b);
    }
    function overview() {
      var cur = document.querySelector('nav[aria-label="Project menu"] a[aria-current="page"]');
      return cur && /^\s*Overview\b/.test(cur.textContent || '');
    }
    function paint(btn, on, p) {
      var label = (on ? 'Remove ' : 'Add ') + p.name + (on ? ' from your favourites' : ' to your favourites');
      btn.setAttribute('aria-pressed', String(on)); btn.setAttribute('aria-label', label); btn.title = label;
      btn.style.color = on ? '#e8a33d' : '#5e6168'; btn.style.borderColor = on ? '#e8a33d' : '#d6d9de';
      btn.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none');
    }
    function star() {
      // the ministry has no star on the page (13 November 2026): the star in the top bar adds the page you are on
      if (MIN) return;
      if (!overview() || document.querySelector('.op-fav-star')) return;
      var p = project(here()); if (!p) return;
      var h1 = document.querySelector('main h1') || document.querySelector('h1'); if (!h1) return;
      var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'op-fav-star';
      btn.style.cssText = 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;padding:0;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;cursor:pointer';
      btn.innerHTML = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="' + STAR + '"></path></svg>';
      paint(btn, favs().indexOf(String(p.id)) !== -1, p);
      btn.addEventListener('click', function () {
        var list = favs(), i = list.indexOf(String(p.id));
        if (i === -1) list.push(String(p.id)); else list.splice(i, 1);
        keepFavs(list); paint(btn, i === -1, p); menu();
      });
      // In the page head's row of buttons, first, beside Request and the others (11 November 2026, ADR 0039); a head
      // without buttons gets it right after the title.
      var board = document.getElementById('op-pp-board');
      if (board) { var wrap = document.createElement('span'); wrap.style.cssText = 'display:inline-flex;gap:10px;align-items:center'; board.parentNode.insertBefore(wrap, board); wrap.appendChild(btn); wrap.appendChild(board); return; }
      var head = h1.closest('section') || h1.parentElement.parentElement;
      var groups = Array.prototype.filter.call(head.querySelectorAll('div, span'), function (d) {
        return !d.contains(h1) && !h1.contains(d) && Array.prototype.some.call(d.children, function (c) { return /^(A|BUTTON)$/.test(c.tagName) && c !== btn && c.offsetParent && /\S/.test(c.textContent); });
      });
      var group = groups[groups.length - 1];
      if (group) { btn.style.height = '40px'; btn.style.width = '40px'; group.insertBefore(btn, group.firstChild); }
      else { btn.style.marginLeft = '10px'; btn.style.verticalAlign = 'middle'; h1.appendChild(btn); }
    }
    function startFav() { menu(); star(); setTimeout(function () { menu(); star(); }, 400); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startFav); else startFav();
  })();

  // ---- Build and save boards (10 November 2026, ADR 0039): New board on the global Boards page ([data-board-new]) opens
  // a short builder: name, scope (all projects, your work, or a portfolio, program or train with what is under it),
  // columns by (status, assignee, type, project), swimlanes, who sees it, and a star. The board opens as a tab of its
  // own beside the others. Change its scope, columns or swimlanes on the board and Save keeps that, Save as new board
  // keeps it as another one; Delete takes it off. Saved boards are listed first under All boards, and a starred one
  // under the star in the top bar. Kept in this browser; moving a card to another column changes the work item.
  (function () {
    var SKEY = KEY + '-saved-boards';
    var ME = ME0;
    var BY = { status: 'Status', assignee: 'Assignee', type: 'Type', project: 'Project' };
    var LANES = { none: 'None', project: 'Project', assignee: 'Assignee', type: 'Type' };
    var TCOL = { Epic: '#005b77', Capability: '#2b4c7e', Feature: '#538b28', 'User story': '#1a67a3', Task: '#08a5df', Bug: '#ab0000', Milestone: '#2f9e44', Deliverable: '#c98a12', Risk: '#b5700b', Issue: '#cc0000', Goal: '#6b3fa0', 'Key result': '#8a63c4', Request: '#7a6a58' };
    var DOT = { 'New': '#7bf4cc', 'In development': '#21c8de', 'In review': '#8ff09c', 'On hold': '#ff9d2e', 'Done': '#adb5bd' };
    var BTN = "display:inline-flex;align-items:center;gap:8px;height:36px;padding:0 14px;border-radius:var(--sc-radius, 8px);font:600 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;white-space:nowrap;";
    var PRIMARY = BTN + 'border:1px solid var(--sc-action-deep, var(--sc-primary-deep,#234a78));background:var(--sc-action, var(--sc-primary,#3669a5));color:#ffffff';
    var SECOND = BTN + 'border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d)';
    var FIELD = "height:36px;padding:0 10px;border:1px solid #b3b8bf;border-radius:var(--sc-radius, 8px);font:400 14px var(--sc-font,'Fira Sans'),sans-serif;background:#ffffff;color:var(--sc-work-ink,#1b1c1d)";
    function el(tag, css, text) { var e = document.createElement(tag); if (css) e.style.cssText = css; if (text !== undefined) e.textContent = text; return e; }
    function boardsKept() { try { var v = JSON.parse(localStorage.getItem(SKEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
    function keep(list) { try { localStorage.setItem(SKEY, JSON.stringify(list)); } catch (e) {} }
    function scopes() {
      var out = [['all', 'All projects'], ['mine', 'My work']];
      Object.keys(REG.projects).map(function (k) { return REG.projects[k]; })
        .filter(function (q) { return /^(Portfolio|Program|Release train|Solution train|Directorate-general)$/.test(q.kind); })
        .forEach(function (q) { out.push(['p' + q.id, q.name + ' (' + q.kind.toLowerCase() + ')']); });
      return out;
    }
    function scopeName(sc) { var f = scopes().filter(function (x) { return x[0] === sc; })[0]; return f ? f[1] : 'All projects'; }
    function itemsFor(sc) {
      if (sc && sc.charAt(0) === 'p') return itemsOf(sc.slice(1), true);
      var all = Object.keys(REG.items).map(item).filter(Boolean);
      return sc === 'mine' ? all.filter(function (it) { return it.assignee === ME; }) : all;
    }
    function valueOf(it, by) {
      if (by === 'status') return it.column;
      if (by === 'project') return (project(it.project) || {}).name || '–';
      return it[by] || (by === 'assignee' ? 'Unassigned' : '–');
    }
    function columnsOf(list, by) {
      if (by === 'status') return COLUMNS.slice();
      var seen = {}; list.forEach(function (it) { seen[valueOf(it, by)] = 1; });
      return Object.keys(seen).sort(function (a, b) { return a === 'Unassigned' ? 1 : b === 'Unassigned' ? -1 : a.localeCompare(b); });
    }
    function ini(n) { return String(n || '?').split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
    function card(it, lane) {
      // Compact cards (11 November 2026): less padding and smaller text, so a board shows more at once.
      var a = el('a', 'display:flex;flex-direction:column;gap:2px;padding:6px 8px 6px 10px;border-radius:var(--sc-radius, 8px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-left:3px solid ' + (TCOL[it.type] || '#828a95') + ';color:var(--sc-work-ink,#1b1c1d);text-decoration:none;cursor:grab');
      a.href = itemHref(it.key); a.setAttribute('data-sb-card', it.key); a.setAttribute('data-sb-lane', lane); a.draggable = true;
      var top = el('span', 'display:flex;justify-content:space-between;gap:6px;font-size:11px;line-height:14px');
      top.appendChild(el('span', 'font-weight:700;text-transform:uppercase;color:' + (TCOL[it.type] || '#3d4047'), it.type));
      top.appendChild(el('span', 'color:var(--sc-work-muted,#5e6168)', it.key));
      a.appendChild(top);
      a.appendChild(el('strong', 'font-size:13px;line-height:1.25;font-weight:600', it.title));
      var foot = el('span', 'display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;line-height:14px;color:var(--sc-work-muted,#5e6168)');
      foot.appendChild(el('span', '', ((project(it.project) || {}).name || '') + (it.due ? ' · ' + it.due : '')));
      if (it.assignee) {
        var who = el('span', 'flex:none;width:18px;height:18px;border-radius:9px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);font-size:9px;font-weight:700;display:inline-flex;align-items:center;justify-content:center', ini(it.assignee));
        who.title = it.assignee; foot.appendChild(who);
      }
      a.appendChild(foot);
      return a;
    }
    // The board itself: a head per column, then a row of columns per swimlane.
    function drawBoard(host, cfg) {
      host.innerHTML = '';
      var list = itemsFor(cfg.scope), cols = columnsOf(list, cfg.by);
      var lanes = cfg.lanes === 'none' ? ['All'] : columnsOf(list, cfg.lanes);
      var grid = 'display:grid;grid-template-columns:repeat(' + cols.length + ', minmax(200px, 1fr));gap:12px';
      var wrap = el('div', 'overflow-x:auto;display:flex;flex-direction:column;gap:12px;padding-bottom:4px');
      var head = el('div', grid);
      cols.forEach(function (c) {
        var n = list.filter(function (it) { return valueOf(it, cfg.by) === c; }).length;
        var h = el('h3', 'margin:0;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:var(--sc-radius-lg, 10px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);font-size:15px;font-weight:700');
        if (cfg.by === 'status') h.appendChild(el('span', 'flex:none;width:10px;height:10px;border-radius:5px;background:' + (DOT[c] || '#adb5bd')));
        h.appendChild(el('span', 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', c));
        h.appendChild(el('span', 'padding:1px 8px;border-radius:10px;background:var(--sc-work-soft,#eef0f3);font-size:12px', String(n)));
        head.appendChild(h);
      });
      wrap.appendChild(head);
      lanes.forEach(function (ln) {
        var inLane = cfg.lanes === 'none' ? list : list.filter(function (it) { return valueOf(it, cfg.lanes) === ln; });
        var sec = el('section', 'display:flex;flex-direction:column;gap:8px'); sec.setAttribute('aria-label', ln);
        if (cfg.lanes !== 'none') sec.appendChild(el('div', 'padding:4px 10px;border-radius:var(--sc-radius, 8px);background:#eceef1;font-size:14px;font-weight:700', ln + ' · ' + inLane.length));
        var row = el('div', grid + ';align-items:stretch');
        cols.forEach(function (c) {
          var zone = el('div', 'display:flex;flex-direction:column;gap:8px;min-width:0;min-height:44px;padding:8px;border-radius:var(--sc-radius-lg, 10px);background:var(--sc-work-chip,#f0f1f3)');
          zone.setAttribute('data-sb-drop', c); zone.setAttribute('data-sb-lane', ln); zone.setAttribute('aria-label', c);
          inLane.filter(function (it) { return valueOf(it, cfg.by) === c; }).forEach(function (it) { zone.appendChild(card(it, ln)); });
          row.appendChild(zone);
        });
        sec.appendChild(row); wrap.appendChild(sec);
      });
      if (!list.length) wrap.appendChild(el('p', 'margin:0;color:var(--sc-work-muted,#5e6168)', 'No work items in ' + scopeName(cfg.scope) + '.'));
      host.appendChild(wrap);
    }
    // Drag a card to another column of its lane: the field the columns are by changes (a card keeps its project).
    var dragged = null;
    document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-sb-card]'); if (c) { dragged = c; c.style.opacity = '.5'; try { e.dataTransfer.setData('text/plain', c.getAttribute('data-sb-card')); } catch (x) {} } });
    document.addEventListener('dragend', function () { if (dragged) dragged.style.opacity = ''; dragged = null; });
    document.addEventListener('dragover', function (e) { var z = e.target.closest && e.target.closest('[data-sb-drop]'); if (z && dragged && z.getAttribute('data-sb-lane') === dragged.getAttribute('data-sb-lane')) e.preventDefault(); });
    document.addEventListener('drop', function (e) {
      var z = e.target.closest && e.target.closest('[data-sb-drop]'); if (!z || !dragged) return;
      var panel = z.closest('[data-sb-board]'), cfg = panel && panel.__sbCfg; if (!cfg || cfg.by === 'project') return;
      e.preventDefault();
      var patch = {}; patch[cfg.by] = z.getAttribute('data-sb-drop') === 'Unassigned' ? '' : z.getAttribute('data-sb-drop');
      set(dragged.getAttribute('data-sb-card'), patch);
    });
    function tablist() { return document.querySelector('[role="tablist"][aria-label="Boards views"], [role="tablist"][aria-label="Board views"]'); }
    function lastPanel() { var ps = document.querySelectorAll('main [role="tabpanel"][data-panel]'); return ps[ps.length - 1]; }
    function select(sel, opts, value) { opts.forEach(function (o) { var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; if (o[0] === value) op.selected = true; sel.appendChild(op); }); return sel; }
    function pairs(map) { return Object.keys(map).map(function (k) { return [k, map[k]]; }); }
    // A saved board as a tab with a panel of its own.
    function mount(b) {
      var tl = tablist(); if (!tl) return;
      var tab = document.getElementById('tab-sb-' + b.id);
      if (!tab) {
        tab = el('button'); tab.type = 'button'; tab.setAttribute('role', 'tab'); tab.className = 'op-tab'; tab.id = 'tab-sb-' + b.id;
        tab.setAttribute('aria-selected', 'false'); tab.setAttribute('aria-controls', 'panel-sb-' + b.id);
        var proto = tl.querySelector('.op-tab'); if (proto) tab.style.cssText = proto.style.cssText;
        tl.appendChild(tab);
        var panel = el('div', 'display:none;flex-direction:column;gap:14px'); panel.setAttribute('role', 'tabpanel'); panel.id = 'panel-sb-' + b.id;
        panel.setAttribute('data-panel', 'sb-' + b.id); panel.setAttribute('aria-labelledby', tab.id); panel.setAttribute('data-sb-board', b.id);
        var at = lastPanel(); at.parentNode.insertBefore(panel, at.nextSibling);
      }
      tab.innerHTML = '';
      if (b.fav) tab.appendChild(el('span', 'margin-right:6px;color:#e8a33d', '★'));
      tab.appendChild(document.createTextNode(b.name));
      if (!b.shared) tab.appendChild(el('span', 'margin-left:8px;padding:1px 7px;border-radius:10px;background:var(--sc-work-soft,#eef0f3);color:var(--sc-work-muted,#5e6168);font-size:11px;font-weight:700', 'Private'));
      paint(document.getElementById('panel-sb-' + b.id), b);
    }
    function paint(panel, b) {
      var cfg = panel.__sbCfg = panel.__sbDirty && panel.__sbCfg ? panel.__sbCfg : { id: b.id, scope: b.scope, by: b.by, lanes: b.lanes };
      panel.innerHTML = '';
      var bar = el('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:10px');
      function ctl(label, sel) { var l = el('label', 'display:inline-flex;align-items:center;gap:6px;font-size:14px;color:var(--sc-work-text,#3d4047)'); l.appendChild(document.createTextNode(label)); sel.style.cssText = FIELD; l.appendChild(sel); return l; }
      var sc = select(document.createElement('select'), scopes(), cfg.scope), by = select(document.createElement('select'), pairs(BY), cfg.by), ln = select(document.createElement('select'), pairs(LANES), cfg.lanes);
      bar.appendChild(ctl('Scope', sc)); bar.appendChild(ctl('Columns by', by)); bar.appendChild(ctl('Swimlanes', ln));
      bar.appendChild(el('span', 'flex:1 1 auto'));
      var dirty = !!panel.__sbDirty;
      if (dirty) bar.appendChild(el('span', 'font-size:13px;color:#7a4f00;font-weight:600', 'Changed, not saved'));
      var save = el('button', PRIMARY + (dirty ? '' : ';opacity:.5;cursor:default'), 'Save'); save.type = 'button'; save.disabled = !dirty;
      var saveNew = el('button', SECOND, 'Save as new board'); saveNew.type = 'button';
      var del = el('button', SECOND + ';color:var(--sc-accent-deep,#a30000)', 'Delete'); del.type = 'button';
      bar.appendChild(save); bar.appendChild(saveNew); bar.appendChild(del);
      panel.appendChild(bar);
      panel.appendChild(el('span', 'margin-top:-6px;font-size:14px;color:var(--sc-work-muted,#5e6168)', scopeName(cfg.scope) + ', columns by ' + BY[cfg.by].toLowerCase()
        + (cfg.lanes === 'none' ? '' : ', a swimlane per ' + LANES[cfg.lanes].toLowerCase())
        + (cfg.by === 'project' ? '. Cards keep their project.' : '. Drag a card to another column to change its ' + BY[cfg.by].toLowerCase() + '.')));
      var host = el('div'); panel.appendChild(host); drawBoard(host, cfg);
      function changed() { cfg.scope = sc.value; cfg.by = by.value; cfg.lanes = ln.value; panel.__sbDirty = true; paint(panel, b); }
      [sc, by, ln].forEach(function (x) { x.addEventListener('change', changed); });
      save.addEventListener('click', function () {
        keep(boardsKept().map(function (x) { if (x.id !== b.id) return x; x.scope = cfg.scope; x.by = cfg.by; x.lanes = cfg.lanes; return x; }));
        panel.__sbDirty = false; refresh();
      });
      saveNew.addEventListener('click', function () { builder({ name: 'Copy of ' + b.name, scope: cfg.scope, by: cfg.by, lanes: cfg.lanes, shared: b.shared, fav: false, copy: true }); });
      del.addEventListener('click', function () {
        if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Click again to delete ' + b.name; return; }
        keep(boardsKept().filter(function (x) { return x.id !== b.id; }));
        var t = document.getElementById('tab-sb-' + b.id); if (t) t.remove(); panel.remove();
        var first = tablist() && tablist().querySelector('.op-tab'); if (first) first.click();
        refresh();
      });
    }
    // All boards lists the saved ones first; the star in the top bar lists the starred ones.
    function listRows() {
      var tb = document.querySelector('[data-panel="boards"] table tbody'); if (!tb) return;
      Array.prototype.forEach.call(tb.querySelectorAll('tr[data-sb-row]'), function (r) { r.remove(); });
      var n = tb.querySelector('tr') ? tb.querySelector('tr').children.length : 6;
      boardsKept().slice().reverse().forEach(function (b) {
        var tr = el('tr', 'border-top:1px solid var(--sc-work-soft,#eef0f3)'); tr.setAttribute('data-sb-row', b.id); tr.className = 'op-board-row';
        var td = el('td', 'padding:12px 16px'); var a = el('a', 'font-weight:600;color:var(--sc-work-ink,#1b1c1d);text-decoration:none', (b.fav ? '★ ' : '') + b.name); a.href = '#board-' + b.id; td.appendChild(a); tr.appendChild(td);
        tr.appendChild(el('td', 'padding:12px 16px;white-space:nowrap', scopeName(b.scope)));
        tr.appendChild(el('td', 'padding:12px 16px;white-space:nowrap;color:var(--sc-work-text,#3d4047)', 'Saved board · ' + (b.shared ? 'Shared' : 'Private')));
        tr.appendChild(el('td', 'padding:12px 16px;color:var(--sc-work-muted,#5e6168)', 'Columns by ' + BY[b.by].toLowerCase() + (b.lanes === 'none' ? '' : ', lanes by ' + LANES[b.lanes].toLowerCase())));
        for (var i = 4; i < n - 1; i++) tr.appendChild(el('td', 'padding:12px 16px'));
        tr.appendChild(el('td', 'padding:12px 16px;white-space:nowrap;color:var(--sc-work-muted,#5e6168)', 'You'));
        tb.insertBefore(tr, tb.firstChild);
      });
    }
    function starMenu() {
      if (MIN && window.OPT_FAVMENU) { window.OPT_FAVMENU(); return; }
      Array.prototype.forEach.call(document.querySelectorAll('.op-hd-fav'), function (m) {
        Array.prototype.forEach.call(m.querySelectorAll('a[data-fav-board]'), function (a) { a.remove(); });
        var projs = m.querySelectorAll('a[data-fav-project]'), after = projs.length ? projs[projs.length - 1] : m.firstElementChild; if (!after) return;
        boardsKept().filter(function (b) { return b.fav; }).forEach(function (b) {
          var a = el('a', 'display:flex;align-items:center;gap:10px;min-height:40px;padding:0 10px;border-radius:var(--sc-radius, 8px);color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px');
          a.href = page(EC ? PFX + 'Boards' : 'OpAllBoards') + '#board-' + b.id; a.setAttribute('role', 'menuitem'); a.setAttribute('data-fav-board', b.id); a.className = 'op-hd-item';
          a.innerHTML = '<span style="flex:none;color:#e8a33d">★</span><span style="flex:1;display:flex;flex-direction:column;line-height:1.25"><span style="font-weight:600"></span><span style="font-size:12px;color:var(--sc-work-muted,#5e6168)">Board</span></span>';
          a.querySelector('span span').textContent = b.name;
          after.after(a); after = a;
        });
      });
    }
    function refresh(open) {
      boardsKept().forEach(mount); listRows(); starMenu();
      if (open) { var t = document.getElementById('tab-sb-' + open); if (t) t.click(); }
    }
    // The builder dialog.
    function builder(pre) {
      pre = pre || {};
      var old = document.getElementById('op-sb-builder'); if (old) old.remove();
      var back = el('div', 'position:fixed;inset:0;z-index:200;background:rgba(27,28,29,0.45);display:flex;align-items:flex-start;justify-content:center;padding:80px 16px');
      back.id = 'op-sb-builder';
      var box = el('div', "width:100%;max-width:560px;background:#ffffff;border-radius:var(--sc-radius-lg, 10px);box-shadow:0 16px 48px rgba(27,28,29,0.28);display:flex;flex-direction:column;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)");
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'op-sb-title');
      var hd = el('div', 'display:flex;justify-content:space-between;align-items:center;padding:18px 24px');
      var h = el('h2', 'margin:0;font-size:20px;font-weight:700', pre.copy ? 'Save as new board' : 'New board'); h.id = 'op-sb-title'; hd.appendChild(h);
      var x = el('button', 'border:0;background:none;font-size:22px;cursor:pointer;color:var(--sc-work-muted,#5e6168)', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); hd.appendChild(x); box.appendChild(hd);
      var form = el('div', 'padding:0 24px 8px;display:flex;flex-direction:column;gap:14px');
      function row(label, ctl, hint) {
        var l = el('label', 'display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600'); l.appendChild(document.createTextNode(label));
        ctl.style.cssText = FIELD + ';width:100%;box-sizing:border-box'; l.appendChild(ctl);
        if (hint) l.appendChild(el('span', 'font-weight:400;font-size:13px;color:var(--sc-work-muted,#5e6168)', hint));
        form.appendChild(l); return ctl;
      }
      var name = row('Name', el('input')); name.value = pre.name || ''; name.placeholder = 'For example: Lyon go-live';
      var sc = row('Scope', select(document.createElement('select'), scopes(), pre.scope || 'all'), 'The work items on the board: all projects you are in, your own work, or a portfolio, program or train with everything under it.');
      var by = row('Columns by', select(document.createElement('select'), pairs(BY), pre.by || 'status'), 'Moving a card to another column changes that field of the work item.');
      var ln = row('Swimlanes', select(document.createElement('select'), pairs(LANES), pre.lanes || 'none'));
      var vis = el('fieldset', 'margin:0;padding:0;border:0;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;font-size:14px');
      vis.appendChild(el('legend', 'font-weight:600;margin-bottom:6px;padding:0', 'Who sees it'));
      [['private', 'Only me'], ['shared', 'Everyone in these projects']].forEach(function (o) {
        var l = el('label', 'display:inline-flex;gap:6px;align-items:center'); var r = el('input'); r.type = 'radio'; r.name = 'op-sb-vis'; r.value = o[0];
        r.checked = (pre.shared ? 'shared' : 'private') === o[0]; l.appendChild(r); l.appendChild(document.createTextNode(o[1])); vis.appendChild(l);
      });
      form.appendChild(vis);
      var favL = el('label', 'display:inline-flex;gap:8px;align-items:center;font-size:14px'); var fav = el('input'); fav.type = 'checkbox'; fav.checked = !!pre.fav;
      favL.appendChild(fav); favL.appendChild(document.createTextNode('Add to favourites (the star in the top bar)')); form.appendChild(favL);
      box.appendChild(form);
      var ft = el('div', 'display:flex;justify-content:flex-end;gap:10px;padding:16px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3);margin-top:8px');
      var cancel = el('button', SECOND, 'Cancel'); cancel.type = 'button'; var make = el('button', PRIMARY, 'Create board'); make.type = 'button';
      ft.appendChild(cancel); ft.appendChild(make); box.appendChild(ft); back.appendChild(box);
      document.body.appendChild(back); name.focus();
      function close() { back.remove(); var nb = document.querySelector('[data-board-new]'); if (nb) nb.focus(); }
      x.addEventListener('click', close); cancel.addEventListener('click', close);
      back.addEventListener('click', function (e) { if (e.target === back) close(); });
      back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      make.addEventListener('click', function () {
        var nm = name.value.trim(); if (!nm) { name.style.borderColor = '#a30000'; name.focus(); return; }
        var b = { id: String(Date.now()).slice(-8), name: nm, scope: sc.value, by: by.value, lanes: ln.value, shared: (vis.querySelector('input:checked') || {}).value === 'shared', fav: fav.checked };
        keep(boardsKept().concat([b])); back.remove(); refresh(b.id);
      });
    }
    // New board starts from what you see: the tab and the swimlanes you chose.
    function fromView() {
      var tab = document.querySelector('[role="tablist"] .op-tab[aria-selected="true"]'), id = tab ? tab.id : '';
      var lane = document.querySelector('.op-lane-mode[aria-checked="true"]'), lk = lane ? lane.getAttribute('data-mode') : 'none';
      return { scope: id === 'tab-mine' ? 'mine' : 'all', by: 'status', lanes: LANES[lk] ? lk : 'none' };
    }
    // ---- Projects board and a fixed work items board (10 November 2026, ADR 0039). [data-projects-board]: your programs
    // and projects as cards, a column per project status, a swimlane per portfolio; dragging a card sets its status
    // (kept in this browser). [data-sb-static]: a work items board with the scope, columns and lanes of its data-*.
    var PKEY = KEY + '-project-status';
    var PSTATUS = ['Not started', 'On track', 'At risk', 'Off track', 'Finished'];
    var PDOT = { 'Not started': '#adb5bd', 'On track': '#2f9e44', 'At risk': '#e8a33d', 'Off track': '#cc0000', 'Finished': '#3669a5' };
    function pStatusKept() { try { return JSON.parse(localStorage.getItem(PKEY) || '{}') || {}; } catch (e) { return {}; } }
    function pStatusOf(q) { var k = pStatusKept()[q.id]; if (k) return k; return q.status === 'Requested' || !q.status ? 'Not started' : q.status; }
    function portfolioOf(q) { var c = q; while (c && c.kind !== 'Portfolio') c = c.parent ? project(c.parent) : null; return c ? c.name : 'No portfolio'; }
    function projectsBoard(host) {
      host.innerHTML = '';
      var list = Object.keys(REG.projects).map(function (k) { return REG.projects[k]; }).filter(function (q) { return /^(Program|Project|Subproject|Simple project)$/.test(q.kind); });
      var lanes = []; list.forEach(function (q) { var l = portfolioOf(q); if (lanes.indexOf(l) === -1) lanes.push(l); });
      lanes.sort(function (a, b) { return a === 'No portfolio' ? 1 : b === 'No portfolio' ? -1 : a.localeCompare(b); });
      var grid = 'display:grid;grid-template-columns:repeat(' + PSTATUS.length + ', minmax(180px, 1fr));gap:12px';
      var wrap = el('div', 'overflow-x:auto;display:flex;flex-direction:column;gap:12px;padding-bottom:4px'), head = el('div', grid);
      PSTATUS.forEach(function (st) {
        var h = el('h3', 'margin:0;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:var(--sc-radius-lg, 10px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);font-size:15px;font-weight:700');
        h.appendChild(el('span', 'flex:none;width:10px;height:10px;border-radius:5px;background:' + PDOT[st]));
        h.appendChild(el('span', 'flex:1 1 auto', st));
        h.appendChild(el('span', 'padding:1px 8px;border-radius:10px;background:var(--sc-work-soft,#eef0f3);font-size:12px', String(list.filter(function (q) { return pStatusOf(q) === st; }).length)));
        head.appendChild(h);
      });
      wrap.appendChild(head);
      lanes.forEach(function (ln) {
        var inLane = list.filter(function (q) { return portfolioOf(q) === ln; });
        var sec = el('section', 'display:flex;flex-direction:column;gap:8px'); sec.setAttribute('aria-label', ln);
        sec.appendChild(el('div', 'padding:4px 10px;border-radius:var(--sc-radius, 8px);background:#eceef1;font-size:14px;font-weight:700', ln + ' · ' + inLane.length));
        var row = el('div', grid + ';align-items:stretch');
        PSTATUS.forEach(function (st) {
          var zone = el('div', 'display:flex;flex-direction:column;gap:8px;min-width:0;min-height:44px;padding:8px;border-radius:var(--sc-radius-lg, 10px);background:var(--sc-work-chip,#f0f1f3)');
          zone.setAttribute('data-pb-drop', st); zone.setAttribute('aria-label', st);
          inLane.filter(function (q) { return pStatusOf(q) === st; }).forEach(function (q) {
            var a = el('a', 'display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:var(--sc-radius, 8px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-left:3px solid ' + PDOT[st] + ';color:var(--sc-work-ink,#1b1c1d);text-decoration:none;cursor:grab');
            a.href = projectHref(q.id); a.draggable = true; a.setAttribute('data-pb-card', q.id);
            var top = el('span', 'display:flex;justify-content:space-between;gap:6px;font-size:12px;color:var(--sc-work-muted,#5e6168)');
            top.appendChild(el('span', 'font-weight:700;text-transform:uppercase;letter-spacing:.02em', q.kind)); top.appendChild(el('span', '', '#' + q.id));
            a.appendChild(top);
            a.appendChild(el('strong', 'font-size:14px;line-height:1.3;font-weight:600', q.name));
            var n = itemsOf(q.id, true).length;
            a.appendChild(el('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [wayOf(q), q.lead, n + (n === 1 ? ' work item' : ' work items')].filter(Boolean).join(' · ')));
            zone.appendChild(a);
          });
          row.appendChild(zone);
        });
        sec.appendChild(row); wrap.appendChild(sec);
      });
      host.appendChild(wrap);
      var pill = document.querySelector('#tab-projects span'); if (pill) pill.textContent = String(list.length);
    }
    var pDragged = null;
    document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-pb-card]'); if (c) { pDragged = c; c.style.opacity = '.5'; } });
    document.addEventListener('dragend', function () { if (pDragged) pDragged.style.opacity = ''; pDragged = null; });
    document.addEventListener('dragover', function (e) { if (pDragged && e.target.closest && e.target.closest('[data-pb-drop]')) e.preventDefault(); });
    document.addEventListener('drop', function (e) {
      var z = e.target.closest && e.target.closest('[data-pb-drop]'); if (!z || !pDragged) return;
      e.preventDefault();
      var kept = pStatusKept(); kept[pDragged.getAttribute('data-pb-card')] = z.getAttribute('data-pb-drop');
      try { localStorage.setItem(PKEY, JSON.stringify(kept)); } catch (x) {}
      Array.prototype.forEach.call(document.querySelectorAll('[data-projects-board]'), projectsBoard);
    });
    function startStatic() {
      Array.prototype.forEach.call(document.querySelectorAll('[data-projects-board]'), projectsBoard);
      Array.prototype.forEach.call(document.querySelectorAll('[data-sb-static]'), function (host) {
        var cfg = { scope: host.getAttribute('data-scope') || 'all', by: host.getAttribute('data-by') || 'status', lanes: host.getAttribute('data-lanes') || 'none' };
        host.setAttribute('data-sb-board', 'static'); host.__sbCfg = cfg; drawBoard(host, cfg);
      });
      on(function () { Array.prototype.forEach.call(document.querySelectorAll('[data-sb-static]'), function (host) { drawBoard(host, host.__sbCfg); }); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(startStatic, 0); }); else setTimeout(startStatic, 0);

    // ---- The Boards page as a board builder (11 November 2026, ADR 0039): [data-main-board] is one big board you build.
    // Cards: work items or projects. Columns and Rows: any field of those cards (status, type, assignee, project, team,
    // train, portfolio, iteration, priority, due, epic; for projects project status, kind, way, portfolio, lead). Filter:
    // switch values of any field off. So a program board is cards Work items, filter Type Feature, columns Iteration, rows
    // Team. Save board keeps it all under Saved; that menu also opens the Projects, Program and Portfolio boards and the
    // boards of your projects. Dragging a card to another column changes that field where it can (status, assignee,
    // type, iteration, priority; a project's status).
    var MAIN = { cards: 'items', cols: 'status', rows: 'project', filters: {} };
    // The board of an agile project of the ministry (15 November 2026): no swimlanes at first, and a Sprint board in
    // Saved for a project that works in sprints, with the work items of the sprint it is in.
    function boardProject() { var id = MIN && /OpMinProjectBoard\./.test(location.pathname) ? new URLSearchParams(location.search).get('p') : null; return id ? project(id) : null; }
    function agileBoard() { var q = boardProject(); return !!q && !(/Waterfall|PRINCE2|PM²/.test(q.way || '') && !/Agile/.test(q.way || '')) && !/Simple/.test(q.kind || ''); }
    function runningSprint() { var q = boardProject(); return q && !q.cadence ? ((q.sprints || []).filter(function (x) { return x[3] === 'Running' && x[1]; })[0] || null) : null; }
    if (agileBoard()) MAIN.rows = 'none';
    // New board (11 November 2026): an empty board, no columns yet, to build from scratch.
    var EMPTY = { cards: 'items', cols: '', rows: 'none', filters: {} };
    var VIEWS = [['main', 'Work items board'], ['sprint', 'Sprint board'], ['projects', 'Projects board'], ['pi', 'Program board'], ['program', 'Program board'], ['portfolio', 'Portfolio board'], ['kanban', 'Portfolio board'], ['blocked', 'Blocked'], ['boards', MIN ? 'Boards inside projects' : 'Boards of your projects']];
    var NONE = '–';
    function teamOf(q) { var c = q; while (c && !/team/i.test(c.kind)) c = c.parent ? project(c.parent) : null; return c ? c.name : NONE; }
    // Work items outside every release train (11 November 2026): classic projects, teams without a train, portfolio work.
    function trainOf(q) { var c = q; while (c && !/train/i.test(c.kind)) c = c.parent ? project(c.parent) : null; return c ? c.name : 'Non-Agile work items'; }
    function dueGroup(it) {
      var i = iterIndex(it.key), d = String(it.due || '');
      if (!d) return 'No date';
      var TD = EC ? new Date(2026, 10, 12) : new Date(2026, 9, 12), m = /^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?/.exec(d), dt = null;
      var MO = { Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5, Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11 };
      if (m && MO[m[2]] !== undefined) dt = new Date(m[3] ? +m[3] : (MO[m[2]] < 6 ? 2027 : 2026), MO[m[2]], +m[1]);
      m = /^(\d{4})-(\d\d)-(\d\d)/.exec(d); if (m) dt = new Date(+m[1], +m[2] - 1, +m[3]);
      if (!dt && i !== null) return i <= 0 ? 'This week' : 'Later';
      if (!dt) return 'Later';
      var days = (dt - TD) / 864e5;
      return it.column !== 'Done' && days < 0 ? 'Overdue' : days <= 7 ? 'This week' : days <= 14 ? 'Next week' : 'Later';
    }
    // The fields of each kind of card: [key, label, value(card), order of values or null, what a drop sets or null].
    // Live boards and scenario boards (11 November 2026). The default boards of the Saved menu are live: what you
    // change on them changes the work items, so the boards of the projects too. A new or saved board of your own is
    // a scenario: moves stay on that board, in this browser, to play with plans without touching the work.
    function isLive() { return bp.view === 'boards' || (bp.view === 'main' && !bp.saved && !bp.fresh); }
    function scKey(id) { return KEY + '-scenario-' + (id || (bp.saved ? bp.saved.id : 'new')); }
    function scenario(id) { try { return JSON.parse(localStorage.getItem(scKey(id)) || '{}') || {}; } catch (e) { return {}; } }
    function put(id, patch) {
      if (isLive()) { set(id, patch); return; }
      var sc = scenario(), c = sc[id] = sc[id] || {}; for (var k in patch) c[k] = patch[k];
      try { localStorage.setItem(scKey(), JSON.stringify(sc)); } catch (e) {}
      show();
    }
    function pill(text, live) {
      var e = el('span', 'flex:none;display:inline-flex;align-items:center;gap:5px;height:20px;padding:0 8px;border-radius:10px;font-size:11px;font-weight:700;letter-spacing:.03em;' + (live ? 'background:#e6f4ea;color:#1e7b34;border:1px solid #b7dfc2' : 'background:#f1f3f5;color:var(--sc-work-muted,#5e6168);border:1px solid #d6d9de'));
      if (live) e.appendChild(el('span', 'width:6px;height:6px;border-radius:50%;background:#2f9e44'));
      e.appendChild(document.createTextNode(text)); e.setAttribute(live ? 'data-live' : 'data-scenario', '');
      e.title = live ? 'Live: changes here change the work items and the boards of their projects' : 'Scenario: changes stay on this board; the work items do not change';
      return e;
    }
    var ITEM_FIELDS = [
      ['status', 'Status', function (it) { return it.column; }, COLUMNS, function (it, v) { put(it.key, { status: v }); }],
      ['type', 'Type', function (it) { return it.type || NONE; }, null, function (it, v) { put(it.key, { type: v }); }],
      ['assignee', 'Assignee', function (it) { return it.assignee || 'Unassigned'; }, null, function (it, v) { put(it.key, { assignee: v === 'Unassigned' ? '' : v }); }],
      ['project', 'Project', function (it) { return (project(it.project) || {}).name || NONE; }, null, null],
      // the ministry calls it Scrum team (15 November 2026)
      // work outside a team shows under its own project's name (20 November 2026), not as Not a scrum team
      ['team', MIN ? 'Scrum team' : 'Team', function (it) { var q = project(it.project), t = teamOf(q); return MIN && t === NONE ? (q ? q.name : 'No project') : t; }, null, null],
      ['train', 'Release train', function (it) { return trainOf(project(it.project)); }, null, null],
      ['portfolio', 'Portfolio', function (it) { var q = project(it.project); return q ? portfolioOf(q) : 'No portfolio'; }, null, null],
      // Program increments (12 November 2026): the iterations are the sprints of a PI; this plans across PIs.
      ['pi', 'Program increment', piOf, PIS.map(function (p) { return p[0]; }).concat(['Later', 'No PI']), function (it, v) { if (/^PI /.test(v)) put(it.key, { due: v, iter: '' }); }],
      ['iteration', 'Iteration', function (it) { var i = iterIndex(it.key); return i === null ? 'No iteration' : ITERS[i] || 'Next PI'; }, ITERS.concat(['Next PI', 'No iteration']), function (it, v) { if (ITERS.indexOf(v) !== -1) put(it.key, { iter: v }); }],
      ['priority', 'Priority', function (it) { var p = String(it.priority || 'normal').toLowerCase(); return p.charAt(0).toUpperCase() + p.slice(1); }, ['High', 'Normal', 'Low'], function (it, v) { put(it.key, { priority: v.toLowerCase() }); }],
      ['due', 'Due', dueGroup, ['Overdue', 'This week', 'Next week', 'Later', 'No date'], null],
      ['epic', 'Epic', function (it) { var p = it.parent && item(it.parent); return p ? p.key + ' ' + p.title : 'No epic'; }, null, null]
    ];
    // Sprint (15 November 2026, ministry): the sprint a work item is in, as Backlogs puts it; a card dropped in another
    // sprint moves there, one dropped in Not in a sprint goes back to its backlog bucket. Only sprints of teams and
    // projects that work in sprints count; a closed sprint takes nothing.
    if (MIN) {
      var sprintOfIt = function (it) { var q = project(it.project); return q && !q.cadence && it.sprint && (q.sprints || []).some(function (x) { return x[0] === it.sprint; }) ? it.sprint : 'Not in a sprint'; };
      // the sprints of the board's project, in their order; elsewhere every sprint in the registry, by number
      var bq = boardProject(), SPRINTS = bq && bq.sprints && !bq.cadence ? bq.sprints.map(function (x) { return x[0]; }) : [];
      if (!SPRINTS.length) Object.keys(REG.projects).forEach(function (k) { var q = REG.projects[k]; if (!q.cadence) (q.sprints || []).forEach(function (x) { if (SPRINTS.indexOf(x[0]) === -1) SPRINTS.push(x[0]); }); });
      SPRINTS.sort(function (a, b) { return (+a.replace(/\D/g, '') || 0) - (+b.replace(/\D/g, '') || 0); });
      ITEM_FIELDS.splice(1, 0, ['sprint', 'Sprint', sprintOfIt, SPRINTS.concat(['Not in a sprint']), function (it, v) {
        var q = project(it.project), sp = q && !q.cadence ? (q.sprints || []).filter(function (x) { return x[0] === v; })[0] : null;
        if (v === 'Not in a sprint') put(it.key, { sprint: '' }); else if (sp && sp[3] !== 'Closed') put(it.key, { sprint: v, bucket: '' });
      }]);
    }
    var OPEN_FIELDS = { status: 1, type: 1, priority: 1, iteration: 1, due: 1, sprint: 1 };
    ITEM_FIELDS.forEach(function (f) { var g = f[2]; if (!OPEN_FIELDS[f[0]]) f[2] = function (it) { return it.locked ? 'No access' : g(it); }; });
    var PROJECT_FIELDS = [
      ['pstatus', 'Project status', function (q) { var sc = !isLive() && scenario()['p' + q.id]; return (sc && sc.pstatus) || pStatusOf(q); }, PSTATUS, function (q, v) { if (!isLive()) { put('p' + q.id, { pstatus: v }); return; } var k = pStatusKept(); k[q.id] = v; try { localStorage.setItem(PKEY, JSON.stringify(k)); } catch (e) {} }],
      ['kind', 'Kind', function (q) { return q.kind; }, ['Portfolio', 'Program', 'Solution train', 'Release train', 'Project', 'Subproject', 'Scrum team', 'Scrum team', 'Simple project'], null],
      ['way', 'Way of working', function (q) { return wayOf(q) || NONE; }, null, null],
      ['portfolio', 'Portfolio', function (q) { return q.kind === 'Portfolio' ? q.name : portfolioOf(q); }, null, null],
      ['lead', 'Lead', function (q) { return q.lead || NONE; }, null, null]
    ];
    // More to sort and filter projects by (14 November 2026, ministry): the sprint and program increment their next open
    // work item is in, their release train, their parent, whether they have open risks or issues, and overdue work.
    // All read from the work items, so they change as the work does; Filter takes the same fields.
    if (MIN) {
      var openOf = function (q) { return itemsOf(q.id, false).filter(function (it) { return it.column !== 'Done'; }); };
      PROJECT_FIELDS.push(
        // the iterations of the PI, as on the Program board (15 November 2026): the same names, dates and order
        ['sprint', 'Iteration', function (q) { var best = null; openOf(q).forEach(function (it) { var i = iterIndex(it.key); if (i !== null && (best === null || i < best)) best = i; }); return best === null ? 'No iteration' : ITERS[best] || 'Next PI'; }, ITERS.concat(['Next PI', 'No iteration']), null],
        ['pi', 'Program increment', function (q) { var order = PIS.map(function (x) { return x[0]; }).concat(['Later']), best = 99; openOf(q).forEach(function (it) { var i = order.indexOf(piOf(it)); if (i !== -1 && i < best) best = i; }); return best === 99 ? 'No PI' : order[best]; }, PIS.map(function (x) { return x[0]; }).concat(['Later', 'No PI']), null],
        // Team (15 November 2026): which team a project is, or is in, so the board shows the teams against their sprints
        ['team', 'Scrum team', function (q) { var t = teamOf(q); return t === NONE ? q.name : t; }, null, null],
        ['train', 'Release train', function (q) { var t = trainOf(q); return t === 'Non-Agile work items' ? 'Not in a release train' : t; }, null, null],
        ['parent', 'Parent', function (q) { var c = q.parent && project(q.parent); return c ? c.name : 'No parent'; }, null, null],
        ['risks', 'Risks and issues', function (q) { var n = openOf(q).filter(function (it) { return it.type === 'Risk' || it.type === 'Issue'; }).length; return n ? 'Open risks or issues' : 'No open risks or issues'; }, ['Open risks or issues', 'No open risks or issues'], null],
        ['late', 'Overdue work', function (q) { return openOf(q).some(function (it) { return dueGroup(it) === 'Overdue'; }) ? 'Overdue work' : 'Nothing overdue'; }, ['Overdue work', 'Nothing overdue'], null]
      );
    }
    function fields(cfg) { return cfg.cards === 'projects' ? PROJECT_FIELDS : ITEM_FIELDS; }
    function field(cfg, key) { return fields(cfg).filter(function (f) { return f[0] === key; })[0] || fields(cfg)[0]; }
    // Sharing (11 November 2026): a person sees the work items of projects they lead, with everything under them, and of
    // projects where they have work. On a board shared with them the rest shows grey, with only type and status.
    var ACCESS = {};
    function access(name) {
      if (ACCESS[name]) return ACCESS[name];
      var lead = {}, work = {};
      Object.keys(REG.projects).forEach(function (k) { if (REG.projects[k].lead === name) lead[k] = 1; });
      Object.keys(REG.items).forEach(function (k) { var it = REG.items[k]; if (it.assignee === name || it.accountable === name) work[String(it.project)] = 1; });
      return (ACCESS[name] = function (it) {
        var pid = String(it.project); if (work[pid] || lead[pid]) return true;
        var q = project(pid); while (q && q.parent) { if (lead[String(q.parent)]) return true; q = project(q.parent); } return false;
      });
    }
    // The board of one project (14 November 2026, the ministry): a board with [data-scope-url] shows the project in the
    // address (?p=) and the projects under it, as the portfolio's board shows the whole portfolio.
    function scopeIds() {
      var h = document.querySelector('[data-main-board][data-scope-url]'), id = h && new URLSearchParams(location.search).get('p');
      return id && project(id) ? below(id) : null;
    }
    function cardsOf(cfg) {
      var ids = scopeIds(), inScope = function (pid) { return !ids || ids.indexOf(Number(pid)) !== -1; };
      if (cfg.cards === 'projects') return Object.keys(REG.projects).map(function (k) { return REG.projects[k]; }).filter(function (q) { return q.kind !== 'Directorate-general' && inScope(q.id); });
      var sc = isLive() ? {} : scenario(), sees = bp.as ? access(bp.as) : null;
      return Object.keys(REG.items).filter(function (k) { return inScope(REG.items[k].project); }).map(function (k) {
        var o = item(k); if (o && sc[k]) { for (var f in sc[k]) o[f] = sc[k][f]; o.column = column(o.status); o.scenario = true; }
        if (o && sees && !sees(o)) o.locked = true;
        return o;
      }).filter(function (o) { return o && (!cfg.sprint || o.sprint === cfg.sprint); });
    }
    function valuesOf(list, f) {
      var seen = {}; list.forEach(function (c) { seen[f[2](c)] = 1; });
      var vals = Object.keys(seen);
      if (f[3]) return f[3].filter(function (v) { return seen[v]; }).concat(vals.filter(function (v) { return f[3].indexOf(v) === -1; }).sort());
      return vals.sort(function (a, b) { var x = /^(–|No |Unassigned|Non-Agile|Not in|Not a )/.test(a), y = /^(–|No |Unassigned|Non-Agile|Not in|Not a )/.test(b); return x !== y ? (x ? 1 : -1) : a.localeCompare(b); });
    }
    function filtered(cfg) {
      var list = cardsOf(cfg), off = cfg.filters || {};
      return list.filter(function (c) { return Object.keys(off).every(function (k) { var f = fields(cfg).filter(function (x) { return x[0] === k; })[0]; return !f || off[k].indexOf(f[2](c)) === -1; }); });
    }
    function projectCard(q) {
      var a = el('a', 'display:flex;flex-direction:column;gap:2px;padding:6px 8px 6px 10px;border-radius:var(--sc-radius, 8px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-left:3px solid ' + (PDOT[pStatusOf(q)] || '#828a95') + ';color:var(--sc-work-ink,#1b1c1d);text-decoration:none;cursor:grab');
      a.href = projectHref(q.id); a.draggable = true; a.setAttribute('data-b-card', 'p' + q.id);
      var top = el('span', 'display:flex;justify-content:space-between;gap:6px;font-size:12px;color:var(--sc-work-muted,#5e6168)');
      top.appendChild(el('span', 'font-weight:700;text-transform:uppercase;letter-spacing:.02em', q.kind)); top.appendChild(el('span', '', '#' + q.id));
      a.appendChild(top); a.appendChild(el('strong', 'font-size:14px;line-height:1.3;font-weight:600', q.name));
      var n = itemsOf(q.id, true).length;
      a.appendChild(el('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [wayOf(q), q.lead, n + (n === 1 ? ' work item' : ' work items')].filter(Boolean).join(' · ')));
      return a;
    }
    // The board: a head per column, then a row of columns per value of Rows.
    // rows of iterations, sprints or program increments say their dates before their count (15 November 2026)
    function rowSubD(f, v, l) { var d = f && /^(iteration|pi|sprint)$/.test(f[0]) ? iterDates(v) : ''; return (d ? d + ' · ' : '') + rowSub(v, l); }
    function iterDates(name) {
      var pi = PIS.filter(function (p) { return p[0] === name; })[0];
      if (pi) { var a = new Date(pi[1][0], pi[1][1], pi[1][2]), z = new Date(pi[2][0], pi[2][1], pi[2][2]); return a.getDate() + ' ' + a.toLocaleDateString('en-GB', { month: 'short' }) + ' – ' + z.getDate() + ' ' + z.toLocaleDateString('en-GB', { month: 'short' }); }
      var i = ITERS.indexOf(name); if (i < 0) return '';
      var e = ITER_END[i], end = new Date(e[0], e[1], e[2]), start = i ? new Date(ITER_END[i - 1][0], ITER_END[i - 1][1], ITER_END[i - 1][2] + 3) : new Date(end.getTime() - 11 * 864e5);
      function f(d, m) { return d.getDate() + (m ? ' ' + d.toLocaleDateString('en-GB', { month: 'short' }) : ''); }
      return f(start, start.getMonth() !== end.getMonth()) + ' – ' + f(end, true);
    }
    function drawBuilt(host, cfg) {
      // the ministry calls the last status column Closed, as Work items does (14 November 2026); the value stays Done
      function colName(c) { return MIN && cfg.cols === 'status' && c === 'Done' ? 'Closed' : c; }
      host.innerHTML = '';
      if (bp.as && cfg.cards !== 'projects') {
        var all0 = filtered(cfg), grey = all0.filter(function (x) { return x.locked; }).length;
        var ban = el('div', 'display:flex;align-items:center;gap:12px;margin-bottom:12px;padding:10px 14px;border:1px solid #f0c36d;border-radius:var(--sc-radius-lg, 10px);background:#fff8e6;font-size:14px;color:var(--sc-work-ink,#1b1c1d)');
        ban.setAttribute('data-preview-as', bp.as);
        ban.appendChild(el('span', 'flex:1', 'You see this board as ' + bp.as + ' sees it: ' + (all0.length - grey) + ' of ' + all0.length + ' cards' + (grey ? '; ' + grey + ' in projects ' + bp.as + ' may not see show grey.' : '.')));
        var stop = el('button', SECOND, 'Stop preview'); stop.type = 'button'; stop.addEventListener('click', function () { bp.as = null; show(); }); ban.appendChild(stop);
        host.appendChild(ban);
      }
      if (!cfg.cols) {
        var e0 = el('div', 'display:flex;flex-direction:column;align-items:center;gap:10px;padding:56px 24px;text-align:center;background:#ffffff;border:2px dashed #d6d9de;border-radius:var(--sc-radius-lg, 10px)');
        e0.appendChild(el('strong', 'font-size:18px', 'A new, empty board'));
        e0.appendChild(el('span', 'max-width:560px;color:var(--sc-work-muted,#5e6168);font-size:14px;line-height:1.5', 'Choose what the cards are, what the Columns are and, if you like, the Rows. Narrow it down with Filter. A program board, for example: Cards work items, Filter type Feature, Columns Iteration, Rows Team.'));
        var row = el('div', 'display:flex;flex-wrap:wrap;justify-content:center;gap:8px;margin-top:6px');
        fields(cfg).slice(0, 8).forEach(function (f) { var b = el('button', SECOND, 'Columns by ' + f[1].toLowerCase()); b.type = 'button'; b.addEventListener('click', function () { cfg.cols = f[0]; show(); }); row.appendChild(b); });
        e0.appendChild(row); host.appendChild(e0); return;
      }
      var list = filtered(cfg), cf = field(cfg, cfg.cols), rf = cfg.rows === 'none' ? null : field(cfg, cfg.rows);
      // Every row the Filter keeps shows (12 November 2026), also one without cards now, such as a portfolio without epics.
      var rowOff = rf ? ((cfg.filters || {})[rf[0]] || []) : [];
      var cols = valuesOf(list, cf), rows = rf ? valuesOf(cardsOf(cfg), rf).filter(function (v) { return rowOff.indexOf(v) === -1; }) : ['All'];
      // every iteration of the PI shows, also an empty one, so the Program board and the Projects board line up (15 November 2026)
      // the Sprint board (15 November 2026): one sprint, and every status column of it, also an empty one
      if (cfg.sprint && cf[0] === 'status') cols = COLUMNS.filter(function (v) { return ((cfg.filters || {}).status || []).indexOf(v) === -1; });
      var allIters = function (f, have, off) { return f && /^(iteration|sprint)$/.test(f[0]) && f[3] && !(cfg.sprint && f[0] === 'sprint') ? f[3].filter(function (v) { return off.indexOf(v) === -1; }).concat(have.filter(function (v) { return f[3].indexOf(v) === -1; })) : have; };
      cols = allIters(cf, cols, (cfg.filters || {})[cf[0]] || []);
      if (rf) rows = allIters(rf, rows, rowOff.concat((cfg.filters || {})[rf[0]] || []));
      // by Scrum team, a project that is not a team only gets a row when it has cards on the board (20 November 2026)
      if (MIN && rf && rf[0] === 'team') rows = rows.filter(function (v) { var q = NAMES[v] !== undefined ? project(NAMES[v]) : null; return (q && /team/i.test(q.kind || '')) || list.some(function (x) { return rf[2](x) === v; }); });
      if (!list.length) { host.appendChild(el('p', 'margin:0;padding:24px;color:var(--sc-work-muted,#5e6168);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:var(--sc-radius-lg, 10px)', 'No cards: the filter leaves none.')); return; }
      if (rf) rows = sortRows(cfg, rf, rows, list);
      // Rows as a column on the left, a cell per row, as on a program board, or as a bar on top of their cards (11 November
      // 2026); the Rows menu chooses.
      var side = rf && cfg.rowStyle !== 'bar' && !lanesPage();
      var grid = 'display:grid;grid-template-columns:' + (side ? '180px ' : '') + 'repeat(' + cols.length + ', minmax(200px, 1fr));gap:12px';
      var wrap = el('div', 'overflow-x:auto;display:flex;flex-direction:column;gap:12px;padding-bottom:4px'), head = el('div', grid);
      if (side) head.appendChild(rowSortBtn(cfg, rf, false));
      else if (rf && !sortInFilter()) wrap.appendChild(rowSortBtn(cfg, rf, true));
      cols.forEach(function (c) {
        var h = el('h3', 'margin:0;display:flex;align-items:center;gap:8px;padding:10px 12px;border-radius:var(--sc-radius-lg, 10px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);font-size:15px;font-weight:700');
        var dot = cf[0] === 'status' ? DOT[c] : cf[0] === 'pstatus' ? PDOT[c] : null; if (dot) h.appendChild(el('span', 'flex:none;width:10px;height:10px;border-radius:5px;background:' + dot));
        var hi = iconFor(cf[0], c, 24); if (hi) { h.appendChild(hi); h.style.fontWeight = '400'; }
        // An iteration says its dates (12 November 2026): two weeks to its last Friday; IP runs over the holidays.
        // Next to the title (12 November 2026).
        // a sprint says its dates too, as the iterations of the PI (15 November 2026)
        var dates = cf[0] === 'iteration' || cf[0] === 'pi' || cf[0] === 'sprint' ? iterDates(c) : '';
        if (dates) { var tw = el('span', 'flex:1 1 auto;min-width:0;display:flex;align-items:baseline;gap:8px;overflow:hidden;white-space:nowrap'); tw.appendChild(el('span', '', colName(c))); tw.appendChild(el('span', 'font-size:12px;font-weight:400;color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis', dates)); tw.setAttribute('data-iter-dates', dates); h.appendChild(tw); }
        else h.appendChild(nameLink(cf[0], c, 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--sc-work-ink,#1b1c1d)', colName(c)));
        h.appendChild(el('span', 'padding:1px 8px;border-radius:10px;background:var(--sc-work-soft,#eef0f3);font-size:12px', String(list.filter(function (x) { return cf[2](x) === c; }).length)));
        h.appendChild(hideBtn('column', c, function () { hideValue(cfg, cf[0], c); }));
        head.appendChild(h);
      });
      wrap.appendChild(head);
      rows.forEach(function (rw) {
        var inRow = rf ? list.filter(function (x) { return rf[2](x) === rw; }) : list;
        var sec = el('section', 'display:flex;flex-direction:column;gap:8px'); sec.setAttribute('aria-label', rw);
        var row = el('div', grid + ';align-items:stretch');
        if (rf && !side) {
          var bar = el('button', "display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border:0;border-radius:var(--sc-radius, 8px);background:#eceef1;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer");
          bar.type = 'button'; bar.setAttribute('aria-expanded', 'true');
          bar.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true" style="flex:none;transition:transform .15s"><path d="m6 9 6 6 6-6"/></svg><span></span><span style="font-weight:400;color:var(--sc-work-muted,#5e6168)"></span>';
          var nameEl = bar.children[1], subEl = bar.children[2]; nameEl.textContent = rw;
          var nl = nameLink(rf[0], rw, 'color:var(--sc-work-ink,#1b1c1d)', rw); if (nl.tagName === 'A') { bar.replaceChild(nl, nameEl); nameEl = nl; }
          var bi = iconFor(rf[0], rw, 24); if (bi) { bar.insertBefore(bi, bar.children[1]); bar.style.fontWeight = '400'; }
          (function (v) { var hb = hideBtn('row', v, function () { hideValue(cfg, rf[0], v); }); hb.style.marginLeft = 'auto'; bar.appendChild(hb); })(rw); subEl.textContent = '· ' + rowSubD(rf, rw, inRow);
          bar.addEventListener('click', function () { var open = bar.getAttribute('aria-expanded') !== 'true'; bar.setAttribute('aria-expanded', String(open)); row.style.display = open ? 'grid' : 'none'; bar.firstChild.style.transform = open ? '' : 'rotate(-90deg)'; });
          rowGrip(bar, sec, rw, cfg, rf, rows);
          sec.appendChild(bar);
        }
        if (side) {
          var sideCell = el('div', 'display:flex;align-items:flex-start;gap:8px;padding:10px;border-radius:var(--sc-radius-lg, 10px);background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);min-width:0');
          var si = iconFor(rf[0], rw, 26); if (si) sideCell.appendChild(si);
          var st = el('span', 'display:flex;flex-direction:column;gap:2px;min-width:0;padding-right:18px');
          st.appendChild(nameLink(rf[0], rw, 'font-size:13px;line-height:1.3;font-weight:' + (si ? '400' : '700') + ';color:var(--sc-work-ink,#1b1c1d)', rw));
          st.appendChild(el('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', rowSubD(rf, rw, inRow)));
          sideCell.appendChild(st);
          (function (v) { var hb = hideBtn('row', v, function () { hideValue(cfg, rf[0], v); }); hb.style.cssText += ';position:absolute;top:8px;right:8px'; sideCell.style.position = 'relative'; sideCell.appendChild(hb); })(rw);
          rowGrip(sideCell, sec, rw, cfg, rf, rows);
          row.appendChild(sideCell);
        }
        cols.forEach(function (c) {
          var zone = el('div', 'display:flex;flex-direction:column;gap:6px;min-width:0;min-height:40px;padding:6px;border-radius:var(--sc-radius-lg, 10px);background:var(--sc-work-chip,#f0f1f3)');
          zone.setAttribute('data-b-drop', c); zone.setAttribute('data-b-row', rw); zone.setAttribute('aria-label', c);
          inRow.filter(function (x) { return cf[2](x) === c; }).forEach(function (x) {
            if (x.locked) {
              var lc = el('div', "display:flex;flex-direction:column;gap:2px;padding:6px 8px 6px 10px;border-radius:var(--sc-radius, 8px);background:#f1f3f5;border:1px solid var(--sc-work-line,#e4e6ea);color:var(--sc-work-muted,#5e6168)");
              lc.title = 'A work item in a project ' + bp.as + ' may not see'; lc.setAttribute('data-locked', '');
              lc.appendChild(el('span', 'font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.02em', x.type || ''));
              lc.appendChild(el('span', 'font-size:14px;font-style:italic', 'No access'));
              zone.appendChild(lc); return;
            }
            var cardEl = cfg.cards === 'projects' ? projectCard(x) : card(x, rw);
            if (cfg.cards !== 'projects') { cardEl.removeAttribute('data-sb-card'); cardEl.setAttribute('data-b-card', x.key); cardEl.setAttribute('data-wi', x.key); cardEl.setAttribute('data-drag', 'false'); }
            cardEl.setAttribute('data-b-row', rw); zone.appendChild(cardEl);
          });
          row.appendChild(zone);
        });
        sec.appendChild(row); wrap.appendChild(sec);
      });
      host.appendChild(wrap);
      // Dependencies (11 November 2026): what a card needs is a label on it; with Dependencies on, a line between the cards.
      if (cfg.cards !== 'projects') { wrap.style.position = 'relative'; wrap.setAttribute('data-dep-lines', cfg.deps ? 'on' : 'off'); if (!isLive()) wrap.setAttribute('data-scenario-deps', JSON.stringify(scenario().__deps || [])); setTimeout(drawDeps, 0); }
    }
    // Sorting and moving rows (12 November 2026, ADR 0039). The head of the rows column sorts them: a click goes from the
    // board's own order to A to Z, Z to A, most cards first and fewest cards first; after you move rows yourself, your
    // order is one of them too. Drag a row by its grip above or below another row to move it there. The sort and the
    // order belong to the board, so a saved board keeps them.
    var ROWSORT = [['', 'Default order'], ['az', 'A to Z'], ['za', 'Z to A'], ['most', 'Most cards first'], ['fewest', 'Fewest cards first'], ['custom', 'Your order']];
    function sortRows(cfg, rf, rows, list) {
      var n = {}; rows.forEach(function (v) { n[v] = 0; }); list.forEach(function (x) { var v = rf[2](x); if (n[v] !== undefined) n[v] += 1; });
      var base = rows.slice(), at = function (v) { return rows.indexOf(v); };
      var m = cfg.rowSort || '', own = (cfg.rowOrder || {})[rf[0]] || [];
      if (m === 'az') return base.sort(function (a, b) { return a.localeCompare(b); });
      if (m === 'za') return base.sort(function (a, b) { return b.localeCompare(a); });
      if (m === 'most') return base.sort(function (a, b) { return n[b] - n[a] || at(a) - at(b); });
      if (m === 'fewest') return base.sort(function (a, b) { return n[a] - n[b] || at(a) - at(b); });
      if (m === 'custom' && own.length) return base.sort(function (a, b) { var x = own.indexOf(a), y = own.indexOf(b); return (x < 0 ? 1e6 + at(a) : x) - (y < 0 ? 1e6 + at(b) : y); });
      return base;
    }
    function rowSortBtn(cfg, rf, asBar) {
      var own = ((cfg.rowOrder || {})[rf[0]] || []).length;
      var modes = ROWSORT.filter(function (m) { return m[0] !== 'custom' || own; });
      var cur = cfg.rowSort && modes.some(function (m) { return m[0] === cfg.rowSort; }) ? cfg.rowSort : '';
      var label = modes.filter(function (m) { return m[0] === cur; })[0][1];
      var b = el('button', "display:flex;align-items:center;gap:6px;width:" + (asBar ? 'auto' : '100%') + ";align-self:" + (asBar ? 'flex-start' : 'stretch') + ";padding:10px 12px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;font:700 13px var(--sc-font,'Fira Sans'),sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168);cursor:pointer;text-align:left");
      b.type = 'button'; b.setAttribute('data-row-sort', cur || 'default');
      b.title = 'Rows: ' + label + '. Click to sort them another way.';
      b.setAttribute('aria-label', rf[1] + ', rows in ' + label.toLowerCase() + '. Sort them another way.');
      var ARROW = cur === 'az' || cur === 'fewest' ? 'M12 19V5M5 12l7-7 7 7' : cur === 'za' || cur === 'most' ? 'M12 5v14M5 12l7 7 7-7' : cur === 'custom' ? 'M4 7h16M4 12h16M4 17h16' : 'M8 9l4-4 4 4M8 15l4 4 4-4';
      b.innerHTML = '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap"></span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="' + ARROW + '"/></svg><span style="flex:none;font-weight:400;text-transform:none;letter-spacing:0;color:var(--sc-primary,#3669a5)"></span>';
      b.children[0].textContent = (asBar ? (lanesPage() ? 'Swimlanes: ' : 'Rows: ') : '') + rf[1];
      b.children[2].textContent = cur ? label : '';
      b.addEventListener('click', function () {
        var i = modes.map(function (m) { return m[0]; }).indexOf(cur);
        cfg.rowSort = modes[(i + 1) % modes.length][0]; show();
      });
      b.addEventListener('mouseenter', function () { b.style.background = '#eceef1'; });
      b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; });
      return b;
    }
    // Under a row that is a project, program, train or team: what it is (12 November 2026), not how many cards it has.
    function rowSub(rw, inRow) {
      var q = null; Object.keys(REG.projects).forEach(function (id) { if (REG.projects[id].name === rw) q = REG.projects[id]; });
      // a team says Scrum team or Kanban team, as in the project switcher (15 November 2026)
      if (q && MIN && /team/i.test(q.kind)) return /Kanban/.test(q.way || '') ? 'Kanban team' : 'Scrum team';
      return q && q.kind ? q.kind : inRow.length + (inRow.length === 1 ? ' card' : ' cards');
    }
    var rowDrag = null;
    function rowMarks(sec, before) {
      Array.prototype.forEach.call(document.querySelectorAll('[data-board-row]'), function (x) { x.style.boxShadow = ''; });
      if (sec) sec.style.boxShadow = before ? '0 -3px 0 0 var(--sc-primary,#3669a5)' : '0 3px 0 0 var(--sc-primary,#3669a5)';
    }
    function rowGrip(handle, sec, rw, cfg, rf, rows) {
      sec.setAttribute('data-board-row', rw);
      handle.draggable = true;
      handle.title = 'Drag to move this row above or below another';
      var g = document.createElement('span'); g.setAttribute('aria-hidden', 'true'); g.className = 'op-row-grip';
      g.style.cssText = 'flex:none;display:inline-flex;align-items:center;align-self:' + (handle.tagName === 'BUTTON' ? 'center' : 'flex-start;margin-top:5px') + ';color:#9aa0a8;cursor:grab';
      g.innerHTML = '<svg width="10" height="16" viewBox="0 0 10 16" fill="currentColor"><circle cx="2.5" cy="3" r="1.4"/><circle cx="7.5" cy="3" r="1.4"/><circle cx="2.5" cy="8" r="1.4"/><circle cx="7.5" cy="8" r="1.4"/><circle cx="2.5" cy="13" r="1.4"/><circle cx="7.5" cy="13" r="1.4"/></svg>';
      handle.insertBefore(g, handle.firstChild);
      handle.addEventListener('dragstart', function (e) {
        if (e.target !== handle) return;
        rowDrag = { from: rw, rows: rows };
        e.dataTransfer.effectAllowed = 'move'; try { e.dataTransfer.setData('text/plain', 'row:' + rw); } catch (x) {}
        sec.style.opacity = '.45';
      });
      handle.addEventListener('dragend', function () { sec.style.opacity = ''; rowDrag = null; rowMarks(); });
      sec.addEventListener('dragover', function (e) {
        if (!rowDrag || rowDrag.from === rw) return;
        e.preventDefault(); e.stopPropagation();
        var b = sec.getBoundingClientRect(); rowMarks(sec, e.clientY < b.top + b.height / 2);
      });
      sec.addEventListener('drop', function (e) {
        if (!rowDrag || rowDrag.from === rw) return;
        e.preventDefault(); e.stopPropagation();
        var b = sec.getBoundingClientRect(), before = e.clientY < b.top + b.height / 2, from = rowDrag.from;
        var order = rowDrag.rows.filter(function (v) { return v !== from; });
        order.splice(order.indexOf(rw) + (before ? 0 : 1), 0, from);
        cfg.rowOrder = cfg.rowOrder || {}; cfg.rowOrder[rf[0]] = order; cfg.rowSort = 'custom';
        rowDrag = null; rowMarks(); show();
      });
    }
    // A column or row that is a project, team, train or portfolio shows its kind's icon before its name, as in the
    // project switcher and the lists of projects (11 November 2026).
    var PROJECTISH = { project: 1, team: 1, train: 1, portfolio: 1 };
    function iconFor(fkey, v, size) {
      if (!PROJECTISH[fkey] || NAMES[v] === undefined) return null;
      var q = project(NAMES[v]); if (!q) return null;
      var w = document.createElement('span'); w.innerHTML = pmIcon(q, size); return w.firstChild;
    }
    // The name of a row or column that is a project, team, train or portfolio links to its page (27 November 2026,
    // ADR 0039); a click on it opens the page and does not fold the row or start a drag.
    function nameLink(fkey, v, css, text) {
      var q = MIN && PROJECTISH[fkey] && NAMES[v] !== undefined ? project(NAMES[v]) : null;
      if (!q || !q.page) return el('span', css, text);
      var a = el('a', css + ';text-decoration:none', text); a.href = projectHref(q.id); a.draggable = false;
      a.setAttribute('data-row-link', String(q.id)); a.title = 'Open ' + text;
      a.addEventListener('mouseenter', function () { a.style.textDecoration = 'underline'; });
      a.addEventListener('mouseleave', function () { a.style.textDecoration = 'none'; });
      a.addEventListener('click', function (e) { e.stopPropagation(); });
      return a;
    }
    // Hide a column or a row (11 November 2026): it is that value switched off in the filter, so the board keeps it; the
    // Columns and Rows menus list what is hidden and show it again.
    function hideBtn(what, v, fn) {
      var b = el('button', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer');
      b.type = 'button'; b.title = 'Hide this ' + what; b.setAttribute('aria-label', 'Hide ' + what + ' ' + v);
      b.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>';
      b.addEventListener('click', function (e) { e.stopPropagation(); e.preventDefault(); fn(); });
      return b;
    }
    function hideValue(cfg, f, v) { var fl = cfg.filters = cfg.filters || {}; fl[f] = (fl[f] || []).filter(function (x) { return x !== v; }).concat([v]); show(); }
    function showValue(cfg, f, v) { var fl = cfg.filters || {}; fl[f] = (fl[f] || []).filter(function (x) { return x !== v; }); if (!fl[f].length) delete fl[f]; show(); }
    function hiddenList(m, cfg, f, label) {
      var off = (cfg.filters || {})[f] || []; if (!off.length) return;
      heading(m, label);
      off.forEach(function (v) { option(m, 'Show ' + v, false, function () { showValue(cfg, f, v); }); });
    }
    // Draw a dependency (12 November 2026): a dot on the right of a card under the pointer; drag it to the card that
    // needs this one. On a live board that is a real relation (the other card needs this one); on a scenario board it
    // stays on that board. Dependencies then show, as arrows.
    var conn = null, handle = null;
    function toast(t) { var n = el('div', "position:fixed;left:50%;bottom:24px;z-index:300;transform:translateX(-50%);padding:10px 16px;border-radius:10px;background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.2)", t); n.setAttribute('data-toast', ''); document.body.appendChild(n); setTimeout(function () { n.remove(); }, 2400); }
    function hideHandle() { if (handle && !conn) handle.style.display = 'none'; }
    document.addEventListener('mouseover', function (e) {
      if (conn || !e.target.closest) return;
      if (e.target.closest('[data-dep-handle]')) return;
      var c = e.target.closest('[data-main-board] [data-b-card]');
      // Only with Relations › Dependencies on (12 November 2026).
      if (!c || !bp.cfg.deps || bp.cfg.cards === 'projects' || /^p/.test(c.getAttribute('data-b-card') || '')) { hideHandle(); return; }
      if (!handle) {
        handle = el('span', 'position:fixed;z-index:60;display:none;width:12px;height:12px;margin:-8px 0 0 -8px;border-radius:50%;background:var(--sc-primary,#3669a5);border:2px solid #ffffff;box-shadow:0 0 0 1px var(--sc-primary,#3669a5),0 2px 6px rgba(27,28,29,.25);cursor:crosshair');
        handle.title = 'Drag to the card that needs this one'; handle.setAttribute('data-dep-handle', ''); document.body.appendChild(handle);
        handle.addEventListener('mousedown', startConn);
      }
      var r = c.getBoundingClientRect(), z = Z();
      handle.from = c.getAttribute('data-b-card'); handle.style.left = (r.right / z) + 'px'; handle.style.top = ((r.top + r.height / 2) / z) + 'px'; handle.style.display = 'block';
    });
    function startConn(e) {
      e.preventDefault(); e.stopPropagation();
      var z = Z(), svgNS = 'http://www.w3.org/2000/svg', ov = document.createElementNS(svgNS, 'svg');
      ov.setAttribute('style', 'position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:59;pointer-events:none'); document.body.appendChild(ov);
      var x0 = parseFloat(handle.style.left), y0 = parseFloat(handle.style.top);
      conn = { from: handle.from, ov: ov };
      document.body.style.cursor = 'crosshair';
      function move(ev) { var x = ev.clientX / z, y = ev.clientY / z, mx = (x0 + x) / 2; ov.innerHTML = '<path d="M' + x0 + ' ' + y0 + ' C' + mx + ' ' + y0 + ' ' + mx + ' ' + y + ' ' + x + ' ' + y + '" fill="none" stroke="#3669a5" stroke-width="2" stroke-dasharray="5 4"/><circle cx="' + x + '" cy="' + y + '" r="4" fill="#3669a5"/>'; }
      function up(ev) {
        document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up);
        ov.remove(); document.body.style.cursor = ''; var from = conn.from; conn = null; hideHandle();
        var t = document.elementFromPoint(ev.clientX, ev.clientY), card = t && t.closest && t.closest('[data-main-board] [data-b-card]');
        var to = card && card.getAttribute('data-b-card'); if (!to || to === from || /^p/.test(to)) return;
        connect(from, to);
      }
      document.addEventListener('mousemove', move); document.addEventListener('mouseup', up);
    }
    function connect(from, to) {
      if (isLive()) { if (!addRelation(to, 'needs', from)) { toast(to + ' already needs ' + from); return; } }
      else { var sc = scenario(), list = sc.__deps = sc.__deps || []; if (list.some(function (p) { return p[0] === from && p[1] === to; })) { toast(to + ' already needs ' + from); return; } list.push([from, to]); try { localStorage.setItem(scKey(), JSON.stringify(sc)); } catch (e) {} }
      bp.cfg.deps = true; show();
      toast(to + ' now needs ' + from + (isLive() ? '' : ' (in this scenario)'));
    }
    var bDragged = null;
    document.addEventListener('dragstart', function (e) { var c = e.target.closest && e.target.closest('[data-b-card]'); if (c) { bDragged = c; c.style.opacity = '.5'; } });
    document.addEventListener('dragend', function () { if (bDragged) bDragged.style.opacity = ''; bDragged = null; });
    document.addEventListener('dragover', function (e) { var z = e.target.closest && e.target.closest('[data-b-drop]'); if (z && bDragged && z.getAttribute('data-b-row') === bDragged.getAttribute('data-b-row') && field(bp.cfg, bp.cfg.cols)[4]) e.preventDefault(); });
    document.addEventListener('drop', function (e) {
      var z = e.target.closest && e.target.closest('[data-b-drop]'); if (!z || !bDragged) return;
      var f = field(bp.cfg, bp.cfg.cols); if (!f[4]) return;
      e.preventDefault();
      var id = bDragged.getAttribute('data-b-card'), c = bp.cfg.cards === 'projects' ? project(id.slice(1)) : item(id);
      if (c) f[4](c, z.getAttribute('data-b-drop'));
      if (bp.cfg.cards === 'projects') show();
    });
    var bp = { view: 'main', saved: null, cfg: JSON.parse(JSON.stringify(MAIN)) };
    // Swimlanes (12 November 2026): a board with [data-swimlanes] (the portfolio Digital Sovereignty) calls its rows
    // Swimlanes and always draws them as bars across the columns.
    function lanesPage() { return !!document.querySelector('[data-main-board][data-swimlanes]'); }
    // On the board of the Scrum team Workplace (15 November 2026, ADR 0039) the order of the swimlanes is in the Filter,
    // not in a bar above the board.
    function sortInFilter() { return MIN && lanesPage() && !!scopeIds() && new URLSearchParams(location.search).get('p') === '611'; }
    function norm(b) { return { cards: b.cards || 'items', cols: b.cols || ({ status: 'status', assignee: 'assignee', type: 'type', project: 'project' }[b.by] || 'status'), rows: b.rows || (b.lanes === undefined ? 'project' : b.lanes), filters: b.filters && !Array.isArray(b.filters) ? b.filters : {}, rowStyle: b.rowStyle === 'bar' ? 'bar' : 'side', deps: !!b.deps, rowSort: b.rowSort || '', rowOrder: b.rowOrder && typeof b.rowOrder === 'object' ? b.rowOrder : {} }; }
    function sameCfg(a, b) { var x = norm(a), y = norm(b); return JSON.stringify([x.cards, x.cols, x.rows, x.filters, x.rowStyle, x.deps, x.rowSort, x.rowOrder]) === JSON.stringify([y.cards, y.cols, y.rows, y.filters, y.rowStyle, y.deps, y.rowSort, y.rowOrder]); }
    function menuBtn(label, value) {
      var wrap = el('div', 'position:relative');
      var b = el('button', SECOND + ';height:40px'); b.type = 'button'; b.setAttribute('aria-haspopup', 'menu'); b.setAttribute('aria-expanded', 'false');
      b.innerHTML = '<span></span><strong style="font-weight:600"></strong><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>';
      b.querySelector('span').textContent = label; b.querySelector('strong').textContent = value;
      var m = el('div', 'display:none;position:absolute;top:46px;right:0;z-index:40;min-width:240px;max-height:70vh;overflow:auto;padding:6px;background:#ffffff;border:1px solid #d6d9de;border-radius:var(--sc-radius-lg, 10px);box-shadow:0 16px 40px rgba(27,28,29,.16)');
      m.setAttribute('role', 'menu');
      b.addEventListener('click', function () { var on = m.style.display === 'none'; closeMenus(); m.style.display = on ? 'block' : 'none'; b.setAttribute('aria-expanded', String(on)); });
      wrap.appendChild(b); wrap.appendChild(m);
      return { wrap: wrap, btn: b, menu: m };
    }
    function closeMenus() { Array.prototype.forEach.call(document.querySelectorAll('[data-board-controls] [role="menu"]'), function (m) { m.style.display = 'none'; }); Array.prototype.forEach.call(document.querySelectorAll('[data-board-controls] [aria-expanded]'), function (b) { b.setAttribute('aria-expanded', 'false'); }); }
    document.addEventListener('click', function (e) { if (e.target.closest && !e.target.closest('[data-board-controls]')) closeMenus(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenus(); });
    function heading(m, text) { m.appendChild(el('div', 'padding:8px 10px 4px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text)); }
    function option(m, text, on, fn, extra) {
      var o = el('button', 'display:flex;align-items:center;gap:8px;width:100%;min-height:36px;padding:0 10px;border:0;border-radius:var(--sc-radius, 8px);background:' + (on ? '#eaf0f7' : 'transparent') + ";font:" + (on ? '600' : '400') + " 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer");
      o.type = 'button'; o.setAttribute('role', 'menuitemradio'); o.setAttribute('aria-checked', String(!!on));
      if (extra) o.appendChild(el('span', 'flex:none;width:14px;color:#e8a33d', extra)); o.appendChild(el('span', 'flex:1 1 auto', text));
      o.addEventListener('click', function () { closeMenus(); fn(); });
      m.appendChild(o); return o;
    }
    function views() { return VIEWS.filter(function (v) { return v[0] === 'main' || (v[0] === 'sprint' ? !!runningSprint() : document.querySelector('[data-bp="' + v[0] + '"]')); }); }
    // The boards in the Saved menu are starting points of the builder (11 November 2026): the controls stay on every
    // one. Only the boards of your projects is a list of its own; a choice in the controls there opens the board.
    function onlyTypes(keep) { var all = valuesOf(cardsOf({ cards: 'items' }), field({ cards: 'items' }, 'type')); return { type: all.filter(function (t) { return keep.indexOf(t) === -1; }) }; }
    function preset(key) {
      if (key === 'projects') return { cards: 'projects', cols: 'pstatus', rows: 'portfolio', filters: {} };
      if (key === 'pi' || key === 'program') return { cards: 'items', cols: 'iteration', rows: 'team', filters: onlyTypes(['Feature', 'Milestone']), deps: true };
      if (key === 'portfolio' || key === 'kanban') return { cards: 'items', cols: 'status', rows: 'portfolio', filters: onlyTypes(['Epic', 'Capability']) };
      if (key === 'sprint') { var rs = runningSprint(); return { cards: 'items', cols: 'status', rows: 'sprint', filters: {}, sprint: rs ? rs[0] : null }; }
      if (key === 'blocked') return { cards: 'items', cols: 'project', rows: 'none', filters: { status: COLUMNS.filter(function (c) { return c !== 'On hold'; }) } };
      return JSON.parse(JSON.stringify(MAIN));
    }
    function title() {
      if (bp.view === 'mine') return 'All boards';
      if (bp.view !== 'main') return (views().filter(function (v) { return v[0] === bp.view; })[0] || [0, ''])[1];
      if (bp.preset) return (VIEWS.filter(function (v) { return v[0] === bp.preset; })[0] || [0, ''])[1];
      return bp.saved ? bp.saved.name : bp.fresh ? 'New board' : 'Work items board';
    }
    function offCount() { var f = bp.cfg.filters || {}; return Object.keys(f).filter(function (k) { return f[k].length; }).length; }
    function controls() {
      var host = document.querySelector('[data-board-controls]'); if (!host) return;
      var openField = host.__openField; host.innerHTML = '';
      var changed = bp.saved && bp.view === 'main' && !sameCfg(bp.cfg, bp.saved);
      var bm = menuBtn('Saved:', title() + (changed ? ' · changed' : '')); host.appendChild(bm.wrap);
      if (bp.view !== 'mine') bm.btn.insertBefore(pill(isLive() ? 'Live' : 'Scenario', isLive()), bm.btn.querySelector('svg'));
      bm.menu.setAttribute('data-saved-menu', '');
      // As wide as the Saved box (12 November 2026).
      bm.menu.style.left = '0'; bm.menu.style.right = '0'; bm.menu.style.minWidth = '0';
      option(bm.menu, '+ New board', bp.view === 'main' && bp.fresh && !bp.saved, function () { bp.view = 'main'; bp.saved = null; bp.preset = null; bp.fresh = true; bp.cfg = JSON.parse(JSON.stringify(EMPTY)); try { localStorage.removeItem(scKey('new')); } catch (e) {} show(); });
      heading(bm.menu, 'Boards');
      views().forEach(function (v) {
        var on = v[0] === 'boards' ? bp.view === 'boards' : bp.view === 'main' && !bp.saved && !bp.fresh && (bp.preset || 'main') === v[0];
        var vo = option(bm.menu, v[1], on, function () {
          bp.fresh = false; bp.saved = null;
          if (v[0] === 'boards') { bp.view = 'boards'; bp.preset = null; } else { bp.view = 'main'; bp.preset = v[0] === 'main' ? null : v[0]; bp.cfg = preset(v[0]); }
          show();
        });
        vo.appendChild(pill('Live', true));
      });
      var kept = boardsKept();
      heading(bm.menu, 'Your boards');
      if (!kept.length) bm.menu.appendChild(el('div', 'padding:6px 10px 10px;font-size:13px;color:var(--sc-work-muted,#5e6168);max-width:260px', 'Build a board with Cards, Columns, Rows and Filter, then click Save board.'));
      // Your boards are scenarios (11 November 2026): the Scenario pill; a private one has a small lock.
      // All boards (14 November 2026, ministry): the menu shows the first five; from five boards on, All boards opens
      // the list of every board you made, where the order decides which five are here.
      var MAXB = 5, allKept = kept;
      if (MIN) kept = kept.slice(0, MAXB);
      kept.forEach(function (b) {
        var ko = option(bm.menu, b.name, bp.saved && bp.saved.id === b.id, function () { openSaved(b); }, b.fav ? '★' : '');
        if (!b.shared) { var lk = el('span', 'flex:none;display:inline-flex;color:var(--sc-work-muted,#5e6168);margin-left:-2px'); lk.title = 'Private'; lk.setAttribute('aria-label', 'Private'); lk.setAttribute('data-private', ''); lk.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'; ko.appendChild(lk); }
        ko.appendChild(pill('Scenario', false));
      });
      if (MIN && allKept.length >= MAXB) {
        var ao = option(bm.menu, 'All boards', bp.view === 'mine', function () { bp.view = 'mine'; bp.saved = null; bp.preset = null; bp.fresh = false; show(); });
        ao.setAttribute('data-all-boards', '');
        ao.appendChild(el('span', 'flex:none;min-width:22px;height:20px;padding:0 6px;box-sizing:border-box;border-radius:10px;background:#eceef1;color:var(--sc-work-text,#3d4047);font-size:12px;font-weight:700;display:inline-flex;align-items:center;justify-content:center', String(allKept.length)));
      }
      // A scenario can start over: its moves go, the work items were never touched.
      if (!isLive() && Object.keys(scenario()).length) { heading(bm.menu, 'This scenario'); option(bm.menu, 'Undo the moves on this board', false, function () { try { localStorage.removeItem(scKey()); } catch (e) {} show(); }); }
      // A choice in Cards, Columns, Rows or Filter on the list of project boards opens the board itself.
      if (!host.__toBoard) host.__toBoard = true, host.addEventListener('click', function (e) { var m = e.target.closest && e.target.closest('[role="menu"]'); if (m && !m.hasAttribute('data-saved-menu') && bp.view !== 'main') bp.view = 'main'; }, true);
      var cfg = bp.cfg;
      // No Cards menu (12 November 2026): the board says what its cards are; the Projects board has projects, the rest work items.
      var cm = menuBtn('Columns:', cfg.cols ? field(cfg, cfg.cols)[1] : 'choose'); host.appendChild(cm.wrap);
      fields(cfg).forEach(function (f) { option(cm.menu, f[1], cfg.cols === f[0], function () { cfg.cols = f[0]; show(); }); });
      if (cfg.cols) hiddenList(cm.menu, cfg, cfg.cols, 'Hidden columns');
      var LN = lanesPage(), rm = menuBtn(LN ? 'Swimlanes:' : 'Rows:', cfg.rows === 'none' ? 'None' : field(cfg, cfg.rows)[1]); host.appendChild(rm.wrap);
      option(rm.menu, 'None', cfg.rows === 'none', function () { cfg.rows = 'none'; show(); });
      fields(cfg).forEach(function (f) { option(rm.menu, f[1], cfg.rows === f[0], function () { cfg.rows = f[0]; show(); }); });
      if (cfg.rows !== 'none') hiddenList(rm.menu, cfg, cfg.rows, LN ? 'Hidden swimlanes' : 'Hidden rows');
      if (!LN) {
      heading(rm.menu, 'Show rows');
      option(rm.menu, 'As bars on top', cfg.rowStyle === 'bar', function () { cfg.rowStyle = 'bar'; show(); });
      option(rm.menu, 'As a column on the side', cfg.rowStyle !== 'bar', function () { cfg.rowStyle = 'side'; show(); });
      }
      // Filter: a field, then its values to switch off; the board follows at once.
      var n = offCount(), fm = menuBtn('Filter', n ? String(n) : ''); host.appendChild(fm.wrap);
      fm.menu.style.minWidth = '320px'; fm.menu.setAttribute('data-filter-menu', '');
      var all = cardsOf(cfg);
      fields(cfg).forEach(function (f) {
        var off = (cfg.filters || {})[f[0]] || [], open = openField === f[0];
        var hb = el('button', "display:flex;justify-content:space-between;align-items:center;width:100%;min-height:36px;padding:0 10px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer");
        hb.type = 'button'; hb.setAttribute('aria-expanded', String(open)); hb.setAttribute('data-filter-field', f[0]);
        hb.appendChild(el('span', '', f[1])); hb.appendChild(el('span', 'font-weight:400;font-size:13px;color:' + (off.length ? '#234a78' : '#5e6168'), off.length ? off.length + ' off' : 'all'));
        fm.menu.appendChild(hb);
        var box = el('div', 'display:' + (open ? 'flex' : 'none') + ';flex-wrap:wrap;gap:6px;padding:4px 10px 10px');
        var vals = valuesOf(all, f);
        // All and None, so "only features" is two clicks.
        [['All', []], ['None', vals]].forEach(function (q) {
          var qb = el('button', "height:28px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:14px;background:#ffffff;font:600 12px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", q[0]); qb.type = 'button';
          qb.addEventListener('click', function () { var fl = cfg.filters = cfg.filters || {}; if (q[1].length) fl[f[0]] = q[1].slice(); else delete fl[f[0]]; host.__openField = f[0]; show(); var again = document.querySelector('[data-board-controls] [data-filter-menu]'); if (again) again.style.display = 'block'; });
          box.appendChild(qb);
        });
        /* The teams across programs and release trains (20 November 2026, ADR 0039): in the ministry the Scrum team of the
           Filter lists its teams under the release train or program they are in, each with its icon, with All and None per
           group, so the Program board can show the teams of one train, or a few from several. */
        var teamGroups = null;
        if (MIN && f[0] === 'team') {
          teamGroups = {}; var gOrder = [];
          vals.forEach(function (v) {
            var q = NAMES[v] !== undefined ? project(NAMES[v]) : null, g = q ? trainOf(q) : 'Other work';
            if (g === 'Non-Agile work items') g = 'Not in a release train';
            if (!teamGroups[g]) { teamGroups[g] = []; gOrder.push(g); } teamGroups[g].push(v);
          });
          gOrder.sort(function (x, y) { var r = function (g) { return g === 'Other work' ? 2 : g === 'Not in a release train' ? 1 : 0; }; return r(x) - r(y); });
          box.style.flexDirection = 'column'; box.style.flexWrap = 'nowrap'; box.style.alignItems = 'stretch';
          var topRow = el('div', 'display:flex;gap:6px'); while (box.firstChild) topRow.appendChild(box.firstChild); box.appendChild(topRow);
          var keepOpen = function () { host.__openField = f[0]; show(); var again = document.querySelector('[data-board-controls] [data-filter-menu]'); if (again) again.style.display = 'block'; };
          gOrder.forEach(function (g) {
            var gh = el('div', 'display:flex;align-items:center;gap:8px;margin-top:6px;font-size:12px;font-weight:600;color:var(--sc-work-muted,#5e6168)');
            var gq = NAMES[g] !== undefined ? project(NAMES[g]) : null; if (gq) { var gi = document.createElement('span'); gi.innerHTML = pmIcon(gq, 16); if (gi.firstChild) gh.appendChild(gi.firstChild); }
            gh.appendChild(el('span', 'flex:1', g));
            var mk = function (txt, fn) { var b = el('button', "border:0;background:none;padding:0;font:600 12px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-primary,#3669a5);cursor:pointer", txt); b.type = 'button'; b.setAttribute('data-team-group', g + ':' + txt); b.addEventListener('click', function (e) { e.stopPropagation(); fn(); keepOpen(); }); return b; };
            if (teamGroups[g].length > 1) {
              gh.appendChild(mk('All', function () { var fl = cfg.filters = cfg.filters || {}; fl.team = (fl.team || []).filter(function (x) { return teamGroups[g].indexOf(x) === -1; }); if (!fl.team.length) delete fl.team; }));
              gh.appendChild(mk('None', function () { var fl = cfg.filters = cfg.filters || {}; fl.team = (fl.team || []).filter(function (x) { return teamGroups[g].indexOf(x) === -1; }).concat(teamGroups[g]); }));
            }
            box.appendChild(gh);
            var wrapG = el('div', 'display:flex;flex-wrap:wrap;gap:6px'); wrapG.setAttribute('data-team-group-box', g); box.appendChild(wrapG);
            teamGroups[g].__box = wrapG;
          });
        }
        vals.forEach(function (v) {
          var l = el('label', 'display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #d6d9de;border-radius:14px;font-size:13px;cursor:pointer;background:' + (off.indexOf(v) === -1 ? '#eaf0f7' : '#ffffff'));
          var i = el('input'); i.type = 'checkbox'; i.checked = off.indexOf(v) === -1; i.value = v; i.setAttribute('data-filter-value', f[0]);
          i.addEventListener('change', function () { var fl = cfg.filters = cfg.filters || {}, list = fl[f[0]] = (fl[f[0]] || []).filter(function (x) { return x !== v; }); if (!i.checked) list.push(v); if (!list.length) delete fl[f[0]]; host.__openField = f[0]; show(); var again = document.querySelector('[data-board-controls] [data-filter-menu]'); if (again) again.style.display = 'block'; });
          l.appendChild(i);
          if (teamGroups) { var ti = v === 'Not a scrum team' ? null : iconFor('team', v, 16); if (ti) l.appendChild(ti); }
          l.appendChild(document.createTextNode(teamGroups && v === 'Not a scrum team' ? 'Not in a team' : v));
          var target = box; if (teamGroups) Object.keys(teamGroups).forEach(function (g) { if (teamGroups[g].indexOf(v) !== -1) target = teamGroups[g].__box; });
          target.appendChild(l);
        });
        fm.menu.appendChild(box);
        hb.addEventListener('click', function (e) { e.stopPropagation(); var on = box.style.display === 'none'; box.style.display = on ? 'flex' : 'none'; hb.setAttribute('aria-expanded', String(on)); host.__openField = on ? f[0] : null; });
      });
      // Relations (11 November 2026): a field like the others; open it and tick Dependencies to draw lines between
      // cards that depend on each other.
      if (cfg.cards !== 'projects') {
        var ro = openField === 'relations';
        var rb = el('button', "display:flex;justify-content:space-between;align-items:center;width:100%;min-height:36px;padding:0 10px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer");
        rb.type = 'button'; rb.setAttribute('aria-expanded', String(ro)); rb.setAttribute('data-filter-field', 'relations');
        rb.appendChild(el('span', '', 'Relations')); rb.appendChild(el('span', 'font-weight:400;font-size:13px;color:' + (cfg.deps ? '#234a78' : '#5e6168'), cfg.deps ? 'Dependencies' : 'none'));
        fm.menu.appendChild(rb);
        var dr = el('div', 'display:' + (ro ? 'flex' : 'none') + ';flex-wrap:wrap;gap:6px;padding:4px 10px 10px');
        var dl = el('label', 'display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #d6d9de;border-radius:14px;font-size:13px;cursor:pointer;background:' + (cfg.deps ? '#eaf0f7' : '#ffffff'));
        var di = el('input'); di.type = 'checkbox'; di.checked = !!cfg.deps; di.setAttribute('data-deps-choice', '');
        di.addEventListener('change', function () { cfg.deps = di.checked; host.__openField = 'relations'; show(); var again = document.querySelector('[data-board-controls] [data-filter-menu]'); if (again) again.style.display = 'block'; });
        dl.appendChild(di); dl.appendChild(document.createTextNode('Dependencies')); dr.appendChild(dl); fm.menu.appendChild(dr);
        rb.addEventListener('click', function (e) { e.stopPropagation(); var on = dr.style.display === 'none'; dr.style.display = on ? 'flex' : 'none'; rb.setAttribute('aria-expanded', String(on)); host.__openField = on ? 'relations' : null; });
      }
      if (sortInFilter() && cfg.rows !== 'none') {
        var srf = field(cfg, cfg.rows), sown = ((cfg.rowOrder || {})[cfg.rows] || []).length;
        var smodes = ROWSORT.filter(function (m) { return m[0] !== 'custom' || sown; });
        var scur = cfg.rowSort && smodes.some(function (m) { return m[0] === cfg.rowSort; }) ? cfg.rowSort : '';
        var so = openField === 'lanesort';
        var sb = el('button', "display:flex;justify-content:space-between;align-items:center;width:100%;min-height:36px;padding:0 10px;border:0;border-radius:var(--sc-radius, 8px);background:transparent;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer");
        sb.type = 'button'; sb.setAttribute('aria-expanded', String(so)); sb.setAttribute('data-filter-field', 'lanesort');
        sb.appendChild(el('span', '', 'Swimlanes: ' + srf[1])); sb.appendChild(el('span', 'font-weight:400;font-size:13px;color:' + (scur ? '#234a78' : '#5e6168'), smodes.filter(function (m) { return m[0] === scur; })[0][1]));
        fm.menu.appendChild(sb);
        var sr = el('div', 'display:' + (so ? 'flex' : 'none') + ';flex-wrap:wrap;gap:6px;padding:4px 10px 10px');
        smodes.forEach(function (m) {
          var l = el('label', 'display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 10px;border:1px solid #d6d9de;border-radius:14px;font-size:13px;cursor:pointer;background:' + (m[0] === scur ? '#eaf0f7' : '#ffffff'));
          var r = el('input'); r.type = 'radio'; r.name = 'op-lane-sort'; r.checked = m[0] === scur; r.setAttribute('data-lane-sort', m[0] || 'default');
          r.addEventListener('change', function () { cfg.rowSort = m[0]; host.__openField = 'lanesort'; show(); var again = document.querySelector('[data-board-controls] [data-filter-menu]'); if (again) again.style.display = 'block'; });
          l.appendChild(r); l.appendChild(document.createTextNode(m[1])); sr.appendChild(l);
        });
        fm.menu.appendChild(sr);
        sb.addEventListener('click', function (e) { e.stopPropagation(); var on = sr.style.display === 'none'; sr.style.display = on ? 'flex' : 'none'; sb.setAttribute('aria-expanded', String(on)); host.__openField = on ? 'lanesort' : null; });
      }
      if (n) { var clr = el('button', SECOND + ';margin:6px 10px', 'Show all'); clr.type = 'button'; clr.addEventListener('click', function () { cfg.filters = {}; closeMenus(); show(); }); fm.menu.appendChild(clr); }
      fm.menu.addEventListener('click', function (e) { e.stopPropagation(); });
    }
    // All boards (14 November 2026, ADR 0039, ministry): a list like Boards inside projects, of every board you saved,
    // live or scenario. Hold a row and drag it to change the order; the first five are the ones in the Saved menu.
    // A click on a board opens it.
    function minePage() {
      var host = document.querySelector('[data-bp="mine"]');
      if (!host) {
        var after = document.querySelector('[data-bp="boards"]'); if (!after) return null;
        host = el('div', 'display:none;flex-direction:column;gap:14px'); host.setAttribute('data-bp', 'mine'); after.parentNode.insertBefore(host, after.nextSibling);
      }
      return host;
    }
    function drawMine() {
      var host = minePage(); if (!host) return; host.innerHTML = '';
      var list = boardsKept();
      host.appendChild(el('span', 'margin-top:-6px;font-size:14px;color:var(--sc-work-muted,#5e6168)', 'Every board you saved. The first five are in the Saved menu: hold a board and drag it up or down to change which.'));
      var box = el('div', 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:var(--sc-radius-lg, 10px);overflow:hidden');
      var t = el('table', 'border-collapse:collapse;width:100%;font-size:15px;line-height:20px'); t.setAttribute('data-all-boards-table', '');
      var hr = el('tr', 'text-align:left;color:var(--sc-work-muted,#5e6168);background:#fafbfc');
      ['', 'Board', 'Cards', 'Columns', 'Rows', 'Filter', 'Who sees it', 'Kind', 'Moves'].forEach(function (h, i) { var th = el('th', 'padding:12px 16px;font-weight:600;white-space:nowrap' + (i ? '' : ';width:28px;padding-right:0'), h); th.scope = 'col'; hr.appendChild(th); });
      var th0 = el('thead'); th0.appendChild(hr); t.appendChild(th0);
      var tb = el('tbody'); t.appendChild(tb);
      var drag = null;
      list.forEach(function (b, i) {
        if (i === 5) { var sep = el('tr', ''); var sc = el('td', 'padding:8px 16px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168);background:#fafbfc;border-top:1px solid var(--sc-work-soft,#eef0f3)', 'Not in the Saved menu'); sc.colSpan = 9; sep.appendChild(sc); tb.appendChild(sep); }
        var cfg = norm(b), live = !!b.live, moves = Object.keys(scenario(b.id)).length, nf = Object.keys(cfg.filters || {}).filter(function (k) { return (cfg.filters[k] || []).length; }).length;
        var tr = el('tr', 'border-top:1px solid var(--sc-work-soft,#eef0f3);cursor:pointer'); tr.className = 'op-board-row'; tr.draggable = true; tr.setAttribute('data-board-id', b.id);
        var g = el('td', 'padding:12px 0 12px 12px;color:var(--sc-work-field,#828a95);cursor:grab'); g.title = 'Drag to change the order'; g.innerHTML = '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>'; tr.appendChild(g);
        var n = el('td', 'padding:12px 16px'); var a = el('a', 'display:inline-flex;align-items:center;gap:10px;font-weight:600;color:var(--sc-work-ink,#1b1c1d);text-decoration:none'); a.href = '#'; a.draggable = false;
        a.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="#5e6168" aria-hidden="true" style="flex:none"><path d="M4 5V18H21V5H4M14 7V16H11V7H14M6 7H9V16H6V7M19 16H16V7H19V16Z"></path></svg>';
        a.appendChild(document.createTextNode(b.name)); if (b.fav) a.appendChild(el('span', 'color:#e8a33d', '★'));
        n.appendChild(a); tr.appendChild(n);
        [cfg.cards === 'projects' ? 'Projects' : 'Work items', cfg.cols ? field(cfg, cfg.cols)[1] : 'None yet', cfg.rows === 'none' ? 'None' : field(cfg, cfg.rows)[1], nf ? nf + (nf === 1 ? ' field' : ' fields') : 'None', b.shared ? 'Everyone in these projects' : 'Only me'].forEach(function (v) { tr.appendChild(el('td', 'padding:12px 16px;white-space:nowrap;color:var(--sc-work-text,#3d4047)', v)); });
        var k = el('td', 'padding:12px 16px;white-space:nowrap'); k.appendChild(pill(live ? 'Live' : 'Scenario', live)); tr.appendChild(k);
        tr.appendChild(el('td', 'padding:12px 16px;white-space:nowrap;color:var(--sc-work-muted,#5e6168)', moves ? moves + (moves === 1 ? ' card moved' : ' cards moved') : 'No moves'));
        tr.addEventListener('click', function (e) { e.preventDefault(); openSaved(b); });
        tr.addEventListener('dragstart', function (e) { drag = b.id; tr.style.opacity = '.5'; try { e.dataTransfer.setData('text/plain', b.id); e.dataTransfer.effectAllowed = 'move'; } catch (x) {} });
        tr.addEventListener('dragend', function () { tr.style.opacity = ''; });
        tr.addEventListener('dragover', function (e) { if (drag && drag !== b.id) { e.preventDefault(); var r = tr.getBoundingClientRect(), up = e.clientY < r.top + r.height / 2; tr.style.boxShadow = up ? 'inset 0 2px 0 var(--sc-primary,#3669a5)' : 'inset 0 -2px 0 var(--sc-primary,#3669a5)'; } });
        tr.addEventListener('dragleave', function () { tr.style.boxShadow = ''; });
        tr.addEventListener('drop', function (e) {
          e.preventDefault(); tr.style.boxShadow = ''; if (!drag || drag === b.id) return;
          var r = tr.getBoundingClientRect(), up = e.clientY < r.top + r.height / 2, all = boardsKept(), mv = all.filter(function (x) { return x.id === drag; })[0];
          all = all.filter(function (x) { return x.id !== drag; }); var at = all.map(function (x) { return x.id; }).indexOf(b.id) + (up ? 0 : 1);
          all.splice(at, 0, mv); keep(all); drag = null; show();
        });
        tb.appendChild(tr);
      });
      box.appendChild(t);
      box.appendChild(el('div', 'padding:12px 16px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;color:var(--sc-work-muted,#5e6168)', list.length + (list.length === 1 ? ' board' : ' boards') + ', ' + Math.min(5, list.length) + ' in the Saved menu'));
      host.appendChild(box);
    }
    function show() {
      if (MIN) minePage();
      if (bp.view === 'mine') drawMine();
      Array.prototype.forEach.call(document.querySelectorAll('[data-bp]'), function (p) { p.style.display = p.getAttribute('data-bp') === bp.view ? 'flex' : 'none'; });
      Array.prototype.forEach.call(document.querySelectorAll('[data-filter-for]'), function (f) { f.style.display = f.getAttribute('data-filter-for') === bp.view ? 'contents' : 'none'; });
      var save = document.querySelector('[data-board-save]');
      if (save) save.disabled = !bp.cfg.cols;
      // The star (11 November 2026): filled when this saved board is one of your favourites.
      var star = document.querySelector('[data-board-fav]');
      if (star) { var on = !!(bp.saved && bp.saved.fav); star.setAttribute('aria-pressed', String(on)); star.style.color = on ? '#e8a33d' : ''; star.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none');
        star.title = on ? 'Remove this board from your favourites' : 'Add this board to your favourites'; star.setAttribute('aria-label', star.title); }
      if (bp.view === 'main') drawBuilt(document.querySelector('[data-main-board]'), bp.cfg);
      controls();
    }
    function openSaved(b) { bp.view = 'main'; bp.saved = b; bp.fresh = false; bp.preset = null; bp.as = null; bp.cfg = norm(b); show(); }
    function describe(cfg) {
      var n = Object.keys(cfg.filters || {}).length;
      return (cfg.cards === 'projects' ? 'Projects' : 'Work items') + (cfg.cols ? ', columns by ' + field(cfg, cfg.cols)[1].toLowerCase() : ', no columns yet') + (cfg.rows === 'none' ? '' : ', a row per ' + field(cfg, cfg.rows)[1].toLowerCase()) + (n ? ', filtered on ' + n + (n === 1 ? ' field' : ' fields') : '') + '.';
    }
    // Save board: a name, who sees it and a star; on a saved board, save the change, keep a new board or delete it.
    function saveDialog() {
      var old = document.getElementById('op-sb-builder'); if (old) old.remove();
      var back = el('div', 'position:fixed;inset:0;z-index:200;background:rgba(27,28,29,0.45);display:flex;align-items:flex-start;justify-content:center;padding:80px 16px'); back.id = 'op-sb-builder';
      var box = el('div', "width:100%;max-width:520px;background:#ffffff;border-radius:var(--sc-radius-lg, 10px);box-shadow:0 16px 48px rgba(27,28,29,0.28);display:flex;flex-direction:column;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif;color:var(--sc-work-ink,#1b1c1d)");
      box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'op-sb-title');
      var h = el('h2', 'margin:0;padding:18px 24px 6px;font-size:20px;font-weight:700', 'Save board'); h.id = 'op-sb-title'; box.appendChild(h);
      box.appendChild(el('p', 'margin:0;padding:0 24px 10px;font-size:14px;color:var(--sc-work-muted,#5e6168)', describe(bp.cfg)));
      var form = el('div', 'padding:0 24px 8px;display:flex;flex-direction:column;gap:14px');
      var nl = el('label', 'display:flex;flex-direction:column;gap:6px;font-size:14px;font-weight:600', 'Name'); var name = el('input', FIELD + ';width:100%;box-sizing:border-box'); name.value = bp.saved ? bp.saved.name : ''; name.placeholder = 'For example: Program board PI 26.4'; nl.appendChild(name); form.appendChild(nl);
      var vis = el('fieldset', 'margin:0;padding:0;border:0;display:flex;flex-wrap:wrap;gap:8px 18px;font-size:14px'); vis.appendChild(el('legend', 'font-weight:600;margin-bottom:6px;padding:0', 'Who sees it'));
      [['private', 'Only me'], ['shared', 'Everyone in these projects']].forEach(function (o) { var l = el('label', 'display:inline-flex;gap:6px;align-items:center'); var r = el('input'); r.type = 'radio'; r.name = 'op-sb-vis'; r.value = o[0]; r.checked = ((bp.saved && bp.saved.shared) ? 'shared' : 'private') === o[0]; l.appendChild(r); l.appendChild(document.createTextNode(o[1])); vis.appendChild(l); });
      form.appendChild(vis);
      var fl = el('label', 'display:inline-flex;gap:8px;align-items:center;font-size:14px'); var fav = el('input'); fav.type = 'checkbox'; fav.checked = !!(bp.saved && bp.saved.fav) || !!bp.wantFav; bp.wantFav = false; fl.appendChild(fav); fl.appendChild(document.createTextNode('Add to favourites (the star in the top bar)')); form.appendChild(fl);
      box.appendChild(form);
      var ft = el('div', 'display:flex;flex-wrap:wrap;justify-content:flex-end;gap:10px;padding:16px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3);margin-top:8px');
      function btn(text, css, fn) { var b = el('button', css, text); b.type = 'button'; b.addEventListener('click', fn); ft.appendChild(b); return b; }
      function close() { back.remove(); var s = document.querySelector('[data-board-save]'); if (s) s.focus(); }
      function pick() { var c = norm(bp.cfg); return { name: name.value.trim(), cards: c.cards, cols: c.cols, rows: c.rows, filters: c.filters, rowStyle: c.rowStyle, deps: c.deps, shared: (vis.querySelector('input:checked') || {}).value === 'shared', fav: fav.checked }; }
      function need() { if (name.value.trim()) return true; name.style.borderColor = '#a30000'; name.focus(); return false; }
      if (bp.saved) {
        var del = btn('Delete board', SECOND + ';color:var(--sc-accent-deep,#a30000);margin-right:auto', function () {
          if (!del.dataset.sure) { del.dataset.sure = '1'; del.textContent = 'Click again to delete'; return; }
          keep(boardsKept().filter(function (x) { return x.id !== bp.saved.id; })); back.remove(); bp.saved = null; bp.cfg = JSON.parse(JSON.stringify(MAIN)); show(); starMenu();
        });
      }
      btn('Cancel', SECOND, close);
      if (bp.saved) btn('Save as new board', SECOND, function () { if (!need()) return; var b = pick(); b.id = String(Date.now()).slice(-8); if (b.name === bp.saved.name) b.name = 'Copy of ' + b.name; keep(boardsKept().concat([b])); back.remove(); openSaved(b); starMenu(); });
      btn(bp.saved ? 'Save changes' : 'Save board', PRIMARY, function () {
        if (!need()) return; var b = pick();
        if (bp.saved) { b.id = bp.saved.id; keep(boardsKept().map(function (x) { return x.id === b.id ? b : x; })); }
        else { b.id = String(Date.now()).slice(-8); keep(boardsKept().concat([b])); try { var sn = localStorage.getItem(scKey('new')); if (sn) { localStorage.setItem(scKey(b.id), sn); localStorage.removeItem(scKey('new')); } } catch (e) {} }
        back.remove(); openSaved(b); starMenu();
      });
      box.appendChild(ft); back.appendChild(box); document.body.appendChild(back); name.focus();
      back.addEventListener('click', function (e) { if (e.target === back) close(); });
      back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    }
    // Share (11 November 2026): copy the link of this board; on a saved board, who sees it.
    // Share (11 November 2026): one dialog with the people it is shared with (view or edit, with how much of it each may
    // see; Preview shows it as they see it), its link (a flat page for anyone or a way in for contributors) and the
    // board as PDF or CSV.
    // The icons of the share dialog (12 November 2026): line icons as elsewhere in the twin, in Lato's company.
    var SHI = {
      share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
      people: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
      link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
      download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5M12 15V3"/>',
      lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
      globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
      edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
      copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><path d="M17 21v-8H7v8M7 3v5h8"/>',
      open: '<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6M10 14 21 3"/>',
      eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
      pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/>',
      csv: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18M15 3v18"/>'
    };
    function shi(n, size) { return '<svg width="' + (size || 16) + '" height="' + (size || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + SHI[n] + '</svg>'; }
    // Share (11 November 2026): one dialog with the people it is shared with (view or edit, with how much of it each may
    // see; Preview shows it as they see it), its link (a flat page for anyone or a way in for contributors) and the
    // board as PDF or CSV. In the board font, with an icon per part and per choice (12 November 2026).
    function shareDialog() {
      var old = document.getElementById('op-share'); if (old) old.remove();
      var FONT = "font-family:var(--sc-font,'Fira Sans'),sans-serif;";
      var back = el('div', FONT + 'position:fixed;inset:0;z-index:200;display:flex;align-items:flex-start;justify-content:center;padding:6vh 16px;background:rgba(27,28,29,.38);overflow:auto');
      back.id = 'op-share';
      var d = el('div', FONT + 'width:min(580px,100%);background:#ffffff;color:var(--sc-work-ink,#1b1c1d);font-size:14px;line-height:1.45;border-radius:var(--sc-radius-lg, 12px);box-shadow:0 24px 64px rgba(27,28,29,.28);overflow:hidden');
      d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-label', 'Share ' + title());
      back.appendChild(d);
      function close() { back.remove(); var sb0 = document.querySelector('[data-board-share]'); if (sb0) sb0.focus(); }
      back.addEventListener('click', function (e) { if (e.target === back) close(); });
      back.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
      var SEL = FONT + "height:38px;padding:0 30px 0 10px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;color:var(--sc-work-ink,#1b1c1d)";
      var BTN2 = FONT + "display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 14px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font-size:14px;font-weight:700;color:var(--sc-work-ink,#1b1c1d);cursor:pointer;white-space:nowrap";
      var BTN1 = FONT + "display:inline-flex;align-items:center;justify-content:center;gap:8px;height:38px;padding:0 16px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);font-size:14px;font-weight:700;color:#ffffff;cursor:pointer;white-space:nowrap";
      function button(text, icon, primary) { var b = el('button', primary ? BTN1 : BTN2); b.type = 'button'; b.innerHTML = (icon ? shi(icon) : '') + '<span></span>'; b.lastChild.textContent = text; return b; }
      // Head: the share icon in a tile, the title and the board's name.
      var head = el('div', 'display:flex;align-items:center;gap:12px;padding:18px 20px 16px');
      var tile = el('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:10px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78)'); tile.innerHTML = shi('share', 20); head.appendChild(tile);
      var ht = el('div', 'flex:1;min-width:0;display:flex;flex-direction:column'); ht.appendChild(el('h2', FONT + 'margin:0;font-size:18px;font-weight:700;line-height:1.3', 'Share board'));
      ht.appendChild(el('span', 'font-size:13px;color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title())); head.appendChild(ht);
      var x = el('button', 'flex:none;width:36px;height:36px;border:0;border-radius:8px;background:transparent;font-size:22px;line-height:1;cursor:pointer;color:var(--sc-work-text,#3d4047)', '×'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.addEventListener('click', close);
      head.appendChild(x); d.appendChild(head);
      function part(name, icon) {
        var p = el('section', 'display:flex;flex-direction:column;gap:12px;padding:16px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3)');
        var h = el('h3', FONT + 'display:flex;align-items:center;gap:8px;margin:0;font-size:14px;font-weight:700;color:var(--sc-work-ink,#1b1c1d)'); h.innerHTML = '<span style="display:inline-flex;color:var(--sc-primary,#3669a5)">' + shi(icon) + '</span><span></span>'; h.lastChild.textContent = name;
        p.appendChild(h); d.appendChild(p); return p;
      }
      function meta(t, warn) { return el('span', 'font-size:13px;color:' + (warn ? '#9a5b00' : '#5e6168'), t); }
      function avatarOf(name) { var a = el('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:50%;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);font-size:12px;font-weight:700'); a.textContent = name.split(/\s+/).map(function (w) { return w.charAt(0); }).slice(0, 2).join('').toUpperCase(); return a; }
      var sb = bp.saved;
      // A default board (12 November 2026) is shared as it is now: its people are kept per board in this browser.
      var PSK = KEY + '-shared-defaults', pkey = bp.view === 'boards' ? 'boards' : (bp.preset || (bp.fresh ? null : 'main'));
      function loadPS() { try { return JSON.parse(localStorage.getItem(PSK) || '{}') || {}; } catch (e) { return {}; } }
      var rec = sb || (pkey ? (loadPS()[pkey] || { people: [] }) : null);
      function store() {
        if (sb) { keep(boardsKept().map(function (b) { return b.id === sb.id ? sb : b; })); return; }
        var all = loadPS(); rec.cfg = JSON.parse(JSON.stringify(bp.cfg)); all[pkey] = rec; try { localStorage.setItem(PSK, JSON.stringify(all)); } catch (e) {}
      }
      // People
      var pp = part('People', 'people');
      if (rec) {
        rec.people = rec.people || [];
        var was = bp.as; bp.as = null; var board = filtered(bp.cfg); bp.as = was; var total = board.length;
        // Search the people of the instance (12 November 2026): type a name, pick one from the list, and the board is
        // shared with them in the role beside the search.
        var names = {}; Object.keys(REG.items).forEach(function (k) { var a = REG.items[k].assignee; if (a) names[a] = 1; }); Object.keys(REG.projects).forEach(function (k) { var l = REG.projects[k].lead; if (l) names[l] = 1; });
        var free = Object.keys(names).sort().filter(function (n) { return n !== MEN && !rec.people.some(function (q) { return q.name === n; }); });
        var add = el('div', 'position:relative;display:flex;gap:8px');
        var sw = el('div', 'position:relative;flex:1;min-width:0');
        var si = el('span', 'position:absolute;left:10px;top:11px;display:inline-flex;color:var(--sc-work-field,#828a95);pointer-events:none'); si.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>';
        var who = el('input', SEL + ';width:100%;box-sizing:border-box;padding:0 10px 0 34px'); who.type = 'search'; who.placeholder = 'Search people on this instance'; who.setAttribute('aria-label', 'Search people'); who.setAttribute('data-share-search', ''); who.autocomplete = 'off';
        who.setAttribute('role', 'combobox'); who.setAttribute('aria-expanded', 'false'); who.setAttribute('aria-controls', 'op-share-found');
        var found = el('div', 'position:absolute;left:0;right:0;top:42px;z-index:3;display:none;max-height:240px;overflow:auto;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:10px;box-shadow:0 12px 32px rgba(27,28,29,.16)');
        found.id = 'op-share-found'; found.setAttribute('role', 'listbox');
        sw.appendChild(si); sw.appendChild(who); sw.appendChild(found);
        var role = el('select', SEL); role.setAttribute('aria-label', 'Role'); [['view', 'Can view'], ['edit', 'Can edit']].forEach(function (r) { var o = el('option', '', r[1]); o.value = r[0]; role.appendChild(o); });
        var pick = 0;
        function addPerson(n) { rec.people.push({ name: n, role: role.value }); store(); shareDialog(); var again = document.querySelector('#op-share [data-share-search]'); if (again) again.focus(); }
        function results() {
          var q = who.value.trim().toLowerCase(), hits = free.filter(function (n) { return !q || n.toLowerCase().indexOf(q) >= 0; }).slice(0, 8);
          found.innerHTML = ''; pick = Math.min(pick, Math.max(0, hits.length - 1));
          if (!hits.length) found.appendChild(el('div', 'padding:8px 10px;font-size:13px;color:var(--sc-work-muted,#5e6168)', q ? 'Nobody called "' + who.value.trim() + '"' : 'Everyone already has it'));
          hits.forEach(function (n, ix) {
            var o = el('button', FONT + 'display:flex;align-items:center;gap:10px;width:100%;padding:6px 8px;border:0;border-radius:8px;background:' + (ix === pick ? '#eaf0f7' : 'transparent') + ';font-size:14px;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer');
            o.type = 'button'; o.setAttribute('role', 'option'); o.setAttribute('aria-selected', String(ix === pick)); o.setAttribute('data-share-person', n);
            var av = avatarOf(n); av.style.width = av.style.height = '26px'; av.style.fontSize = '11px'; o.appendChild(av); o.appendChild(el('span', 'flex:1', n));
            o.addEventListener('mousedown', function (e) { e.preventDefault(); addPerson(n); });
            found.appendChild(o);
          });
          found.style.display = 'block'; who.setAttribute('aria-expanded', 'true');
        }
        function hide() { found.style.display = 'none'; who.setAttribute('aria-expanded', 'false'); }
        who.addEventListener('focus', results); who.addEventListener('input', function () { pick = 0; results(); }); who.addEventListener('blur', function () { setTimeout(hide, 150); });
        who.addEventListener('keydown', function (e) {
          var opts = found.querySelectorAll('[data-share-person]');
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!opts.length) return; pick = (pick + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length; results(); }
          else if (e.key === 'Enter') { e.preventDefault(); if (opts[pick]) addPerson(opts[pick].getAttribute('data-share-person')); }
          else if (e.key === 'Escape' && found.style.display === 'block') { e.stopPropagation(); hide(); }
        });
        add.appendChild(sw); add.appendChild(role); pp.appendChild(add);
        var list = el('div', 'display:flex;flex-direction:column;gap:2px');
        function personRow(name, right, line, warn) {
          var r = el('div', 'display:flex;align-items:center;gap:12px;padding:8px 0');
          r.appendChild(avatarOf(name));
          var l = el('div', 'flex:1;display:flex;flex-direction:column;gap:1px;min-width:0'); l.appendChild(el('strong', 'font-size:14px;font-weight:700', name)); l.appendChild(meta(line, warn)); r.appendChild(l); r.appendChild(right); list.appendChild(r); return r;
        }
        personRow(MEN + ' (you)', el('span', 'font-size:13px;color:var(--sc-work-muted,#5e6168)', 'Owner'), 'Sees all ' + total + ' cards');
        rec.people.forEach(function (q, ix) {
          var sees = access(q.name), n = board.filter(sees).length;
          var right = el('div', 'display:flex;align-items:center;gap:6px');
          var pv = el('button', 'display:inline-flex;align-items:center;justify-content:center;width:38px;height:38px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;color:var(--sc-work-text,#3d4047);cursor:pointer'); pv.type = 'button'; pv.innerHTML = shi('eye');
          pv.title = 'Preview: see the board as ' + q.name + ' sees it'; pv.setAttribute('aria-label', pv.title); pv.setAttribute('data-share-preview', q.name);
          pv.addEventListener('click', function () { bp.as = q.name; close(); show(); });
          var rs = el('select', SEL); rs.setAttribute('aria-label', 'Role of ' + q.name);
          [['view', 'Can view'], ['edit', 'Can edit'], ['remove', 'Remove']].forEach(function (r) { var o = el('option', '', r[1]); o.value = r[0]; if (r[0] === q.role) o.selected = true; rs.appendChild(o); });
          rs.addEventListener('change', function () { if (rs.value === 'remove') rec.people.splice(ix, 1); else q.role = rs.value; store(); shareDialog(); });
          right.appendChild(pv); right.appendChild(rs);
          var row = personRow(q.name, right, n < total ? 'Sees ' + n + ' of ' + total + ' cards; ' + (total - n) + ' show grey' : 'Sees all ' + total + ' cards', n < total);
          row.setAttribute('data-share-member', q.name);
        });
        pp.appendChild(list);
        var note = el('div', 'display:flex;gap:8px;padding:10px 12px;border-radius:8px;background:#f8f9fa;font-size:13px;color:var(--sc-work-muted,#5e6168)');
        var ni = el('span', 'flex:none;display:inline-flex;margin-top:1px;color:var(--sc-work-field,#828a95)'); ni.innerHTML = shi('lock', 14); note.appendChild(ni);
        note.appendChild(el('span', '', 'People see the work items they may see. Cards in projects, portfolios or teams they are not in show grey, with only their type and status.'));
        pp.appendChild(note);
        if (!sb) pp.appendChild(meta('A default board is live and everyone has it; sharing sends it to them as it is now, with its columns, rows and filter.'));
        if (sb) { var gen = el('div', 'display:flex;align-items:center;justify-content:space-between;gap:12px'); gen.appendChild(el('span', 'font-weight:700', 'Also shown to'));
        var gs = el('select', SEL); gs.setAttribute('aria-label', 'Also shown to'); [[false, 'Only the people above'], [true, 'Everyone in these projects']].forEach(function (o) { var op = el('option', '', o[1]); op.value = o[0] ? '1' : '0'; if (!!sb.shared === o[0]) op.selected = true; gs.appendChild(op); });
        gs.addEventListener('change', function () { sb.shared = gs.value === '1'; store(); controls(); });
        gen.appendChild(gs); pp.appendChild(gen); }
      } else {
        pp.appendChild(meta('Save the board first to share it with people.'));
        var sv = button('Save board', 'save'); sv.style.alignSelf = 'flex-start'; sv.addEventListener('click', function () { close(); saveDialog(); }); pp.appendChild(sv);
      }
      // Link
      var lp = part('Link', 'link');
      function copyBtn(text) { var c = button('Copy link', 'copy'); c.addEventListener('click', function () { try { navigator.clipboard.writeText(text); } catch (e) {} c.innerHTML = shi('check') + '<span>Link copied</span>'; }); return c; }
      if (sb) {
        sb.link = sb.link || 'off';
        var modes = el('div', 'display:flex;flex-direction:column;gap:8px');
        [['off', 'No link', 'Only the people above open the board.', 'lock'], ['flat', 'Flat page', 'Anyone with the link sees the board as you see it, read only, without an account.', 'globe'], ['members', 'Contributors', 'Anyone with an account who opens the link may view and edit the board, with the work items they may see.', 'edit']].forEach(function (m) {
          var on = sb.link === m[0];
          var l = el('label', 'display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border:1px solid ' + (on ? '#3669a5' : '#e4e6ea') + ';border-radius:10px;background:' + (on ? '#f3f7fc' : '#ffffff') + ';cursor:pointer');
          var ic = el('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;background:' + (on ? '#3669a5' : '#f1f3f5') + ';color:' + (on ? '#ffffff' : '#3d4047')); ic.innerHTML = shi(m[3]);
          var t = el('span', 'flex:1;display:flex;flex-direction:column;gap:1px'); t.appendChild(el('strong', 'font-weight:700', m[1])); t.appendChild(meta(m[2]));
          var r = el('input', 'margin-top:9px;accent-color:var(--sc-primary,#3669a5)'); r.type = 'radio'; r.name = 'op-share-link'; r.value = m[0]; r.checked = on;
          r.addEventListener('change', function () { sb.link = m[0]; if (m[0] !== 'off' && !sb.token) sb.token = Math.random().toString(36).slice(2, 12) + Math.random().toString(36).slice(2, 12); store(); shareDialog(); });
          l.appendChild(ic); l.appendChild(t); l.appendChild(r); modes.appendChild(l);
        });
        lp.appendChild(modes);
        if (sb.link !== 'off') {
          var url = location.origin + '/shared_boards/' + sb.token, ur = el('div', 'display:flex;gap:8px');
          var inp = el('input', SEL + ';flex:1;min-width:0;padding-right:10px;font-size:13px;color:var(--sc-work-text,#3d4047);background:#f8f9fa'); inp.readOnly = true; inp.value = url; inp.setAttribute('aria-label', 'Link'); inp.setAttribute('data-share-url', '');
          ur.appendChild(inp); ur.appendChild(copyBtn(url)); lp.appendChild(ur);
          if (sb.link === 'flat') { var fo = button('Open the flat page', 'open'); fo.style.alignSelf = 'flex-start'; fo.setAttribute('data-share-flat', ''); fo.addEventListener('click', flatPage); lp.appendChild(fo); }
        }
      } else {
        lp.appendChild(meta('This link opens the board as it is now; save it to share it as a board of its own.'));
        var cb = copyBtn(location.href.split('#')[0]); cb.style.alignSelf = 'flex-start'; lp.appendChild(cb);
      }
      // Export: two tiles
      var ep = part('Export', 'download');
      ep.appendChild(meta('The board as you see it now, with its filter.'));
      var ex = el('div', 'display:grid;grid-template-columns:1fr 1fr;gap:8px');
      function tileBtn(icon, name, text, attr, fn) {
        var b = el('button', FONT + 'display:flex;align-items:center;gap:12px;padding:12px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;background:#ffffff;text-align:left;cursor:pointer;color:var(--sc-work-ink,#1b1c1d)'); b.type = 'button'; b.setAttribute(attr, '');
        var ic = el('span', 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;border-radius:8px;background:' + (icon === 'pdf' ? '#fdecea;color:#c92a2a' : '#e6f4ea;color:#1e7b34')); ic.innerHTML = shi(icon, 18);
        var t = el('span', 'display:flex;flex-direction:column;gap:1px'); t.appendChild(el('strong', 'font-size:14px;font-weight:700', name)); t.appendChild(el('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', text));
        b.appendChild(ic); b.appendChild(t); b.addEventListener('mouseenter', function () { b.style.borderColor = '#3669a5'; }); b.addEventListener('mouseleave', function () { b.style.borderColor = '#e4e6ea'; });
        b.addEventListener('click', fn); return b;
      }
      ex.appendChild(tileBtn('pdf', 'PDF', 'To print or send', 'data-share-pdf', function () { close(); printBoard(); }));
      ex.appendChild(tileBtn('csv', 'CSV', 'For a spreadsheet', 'data-share-csv', csv));
      ep.appendChild(ex);
      document.body.appendChild(back);
      (d.querySelector('select, button:not([aria-label="Close"])') || x).focus();
    }
    var PRIMARY_BTN = "display:inline-flex;align-items:center;justify-content:center;height:36px;padding:0 14px;border:0;border-radius:8px;background:var(--sc-primary,#3669a5);color:#ffffff;font:600 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer";
    // The board as it is now, read only: what a flat link shows.
    function flatPage() {
      var src = document.querySelector('[data-main-board]'); if (!src) return;
      var copy = src.cloneNode(true); Array.prototype.forEach.call(copy.querySelectorAll('button, [data-preview-as]'), function (b) { b.remove(); });
      Array.prototype.forEach.call(copy.querySelectorAll('a'), function (a) { a.removeAttribute('href'); });
      Array.prototype.forEach.call(copy.querySelectorAll('[draggable]'), function (a) { a.removeAttribute('draggable'); });
      var w = window.open('', '_blank'); if (!w) return;
      w.document.write('<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + title().replace(/</g, '&lt;') + '</title><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fira+Sans:wght@400;500;600;700&display=swap"><style>body{margin:0;font-family:var(--sc-font,Fira Sans),sans-serif;background:#f8f9fa;color:var(--sc-work-ink,#1b1c1d)}header{padding:12px 24px;background:linear-gradient(180deg,#1b4cc2,#1138a0);color:#fff;font-weight:700}main{padding:24px}h1{margin:0 0 4px;font-size:24px}p{margin:0 0 16px;color:var(--sc-work-muted,#5e6168);font-size:13px}</style></head><body><header>OpenProject</header><main><h1>' + title().replace(/</g, '&lt;') + '</h1><p>Shared by ' + MEN + ' · as of ' + new Date().toLocaleString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) + '</p>' + copy.outerHTML + '</main></body></html>');
      w.document.close();
    }
    function printBoard() {
      if (!document.getElementById('op-board-print')) { var st = document.createElement('style'); st.id = 'op-board-print'; st.textContent = '@media print{body *{visibility:hidden!important}[data-main-board],[data-main-board] *{visibility:visible!important}[data-main-board]{position:absolute;left:0;top:0;width:100%}[data-main-board] button{display:none!important}}'; document.head.appendChild(st); }
      setTimeout(function () { window.print(); }, 50);
    }
    // The board as CSV: one line per card on it, with its column and row.
    function csv() {
      var cfg = bp.cfg, cf = field(cfg, cfg.cols), rf = cfg.rows !== 'none' ? field(cfg, cfg.rows) : null;
      var rows = [cfg.cards === 'projects' ? ['Id', 'Name', 'Kind', 'Column', 'Row'] : ['Key', 'Title', 'Type', 'Project', 'Column', 'Row']];
      filtered(cfg).forEach(function (x) {
        if (cfg.cards === 'projects') rows.push([x.id, x.name, x.kind, cf ? cf[2](x) : '', rf ? rf[2](x) : '']);
        else rows.push(x.locked ? ['', 'No access', x.type, '', cf ? cf[2](x) : '', rf ? rf[2](x) : ''] : [x.key, x.title, x.type, (project(x.project) || {}).name || '', cf ? cf[2](x) : '', rf ? rf[2](x) : '']);
      });
      var text = '\ufeff' + rows.map(function (r) { return r.map(function (v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
      a.download = (title().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'board') + '.csv'; a.setAttribute('data-csv-download', '');
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    }
    function startPage() {
      if (!document.querySelector('[data-board-controls]')) return;
      document.addEventListener('click', function (e) {
        if (e.target.closest && e.target.closest('[data-board-save]')) saveDialog();
        if (e.target.closest && e.target.closest('[data-board-fav]')) {
          if (!bp.saved) { bp.wantFav = true; saveDialog(); return; }
          bp.saved.fav = !bp.saved.fav;
          keep(boardsKept().map(function (x) { if (x.id === bp.saved.id) x.fav = bp.saved.fav; return x; }));
          starMenu(); show(); return;
        }
        var sh = e.target.closest && e.target.closest('[data-board-share]'); if (sh) { shareDialog(); return; }
      });
      on(function () { if (bp.view === 'main') drawBuilt(document.querySelector('[data-main-board]'), bp.cfg); });
      starMenu();
      var m = /^#board-(\w+)/.exec(location.hash), b = m && boardsKept().filter(function (x) { return x.id === m[1]; })[0];
      if (b) openSaved(b); else show();
      window.addEventListener('hashchange', function () { var k = /^#board-(\w+)/.exec(location.hash), s = k && boardsKept().filter(function (x) { return x.id === k[1]; })[0]; if (s) openSaved(s); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(startPage, 30); }); else setTimeout(startPage, 30);

    function startBoards() {
      if (!document.querySelector('[data-board-new]')) return;
      document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-board-new]')) { e.preventDefault(); builder(fromView()); } });
      refresh();
      var m = /^#board-(\w+)/.exec(location.hash); if (m) setTimeout(function () { refresh(m[1]); }, 60);
      window.addEventListener('hashchange', function () { var k = /^#board-(\w+)/.exec(location.hash); if (k) refresh(k[1]); });
      on(function () { Array.prototype.forEach.call(document.querySelectorAll('[data-sb-board]'), function (p) { var b = boardsKept().filter(function (x) { return x.id === p.getAttribute('data-sb-board'); })[0]; if (b) paint(p, b); }); });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(startBoards, 0); }); else setTimeout(startBoards, 0);
  })();

  // ---- Every tab row moves (10 November 2026, ADR 0039): as on Portfolios (OpTabs, data-reorder), on every page and for
  // rows that script draws later. A row without its own data-reorder gets a key from the page and the row's label or
  // place. Drag a tab past 6 px to move it; the order is kept in this browser. A row OpTabs already wired is left alone.
  (function () {
    var TAB = '[role="tab"], .op-tab, .op-dtab', ROWS = '[role="tablist"], [data-reorder]';
    if (!document.getElementById('op-tab-drag-css')) {
      var css = document.createElement('style'); css.id = 'op-tab-drag-css';
      css.textContent = '.is-dragging{opacity:.55;outline:2px dashed var(--sc-primary,#3669a5);outline-offset:-2px;border-radius:6px}body.op-tab-busy,body.op-tab-busy *{user-select:none;cursor:grabbing!important}[data-op-tabs-movable] > [role="tab"],[data-op-tabs-movable] > .op-tab{touch-action:none}';
      (document.head || document.documentElement).appendChild(css);
    }
    function tabsOf(list) { return Array.prototype.filter.call(list.children, function (el) { return el.matches(TAB); }); }
    function tid(t) { return t.id || t.dataset.tab || t.getAttribute('href') || (t.textContent || '').trim(); }
    function keyOf(list) {
      if (list.dataset.reorder) return 'op-tab-order:' + list.dataset.reorder;
      var name = location.pathname.split('/').pop().replace(/\.html$/, ''), rows = Array.prototype.slice.call(document.querySelectorAll(ROWS));
      return 'op-tab-order:auto:' + name + ':' + (list.getAttribute('aria-label') || rows.indexOf(list));
    }
    function wire(list) {
      if (list.dataset.live || tabsOf(list).length < 2) return;
      list.dataset.live = '1'; list.setAttribute('data-op-tabs-movable', '');
      var KEY = keyOf(list), order = [];
      try { order = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { order = []; }
      if (order.length) {
        tabsOf(list).sort(function (a, b) { var i = order.indexOf(tid(a)), j = order.indexOf(tid(b)); return (i === -1 ? 99 : i) - (j === -1 ? 99 : j); }).forEach(function (t) { list.appendChild(t); });
        // With a kept order the first tab opens, as OpTabs does.
        var first = tabsOf(list)[0];
        setTimeout(function () { if (first && first.tagName === 'BUTTON' && first.classList.contains('op-tab') && first.getAttribute('aria-selected') !== 'true') first.click(); }, 50);
      }
      tabsOf(list).forEach(function (t) { if (t.tagName === 'A') t.setAttribute('draggable', 'false'); });
      var drag = null, swallowUntil = 0;
      list.addEventListener('click', function (e) { if (Date.now() < swallowUntil) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
      list.addEventListener('pointerdown', function (e) {
        var t = e.target.closest(TAB);
        if (t && t.parentElement === list && !e.button) drag = { t: t, x: e.clientX, y: e.clientY, moved: false };
      });
      document.addEventListener('pointermove', function (e) {
        if (!drag) return;
        if (!drag.moved) {
          if (Math.abs(e.clientX - drag.x) + Math.abs(e.clientY - drag.y) < 6) return;
          drag.moved = true; drag.t.classList.add('is-dragging'); document.body.classList.add('op-tab-busy');
        }
        var over = document.elementsFromPoint(e.clientX, e.clientY).map(function (n) { return n.closest(TAB); })
          .filter(function (n) { return n && n !== drag.t && n.parentElement === list; })[0];
        if (!over) return;
        var r = over.getBoundingClientRect();
        list.insertBefore(drag.t, e.clientX < r.left + r.width / 2 ? over : over.nextSibling);
      });
      function end() {
        if (!drag) return;
        var d = drag; drag = null;
        if (!d.moved) return;
        d.t.classList.remove('is-dragging'); document.body.classList.remove('op-tab-busy');
        swallowUntil = Date.now() + 300;
        try { localStorage.setItem(KEY, JSON.stringify(tabsOf(list).map(tid))); } catch (e) { /* storage blocked */ }
      }
      document.addEventListener('pointerup', end);
      document.addEventListener('pointercancel', end);
    }
    var queued = false;
    function all() { queued = false; Array.prototype.forEach.call(document.querySelectorAll(ROWS), wire); }
    function later() { if (!queued) { queued = true; setTimeout(all, 60); } }
    // After OpTabs has had its turn on the rows it knows, so the two never wire one row twice.
    function startTabs() { setTimeout(all, 0); if (window.MutationObserver) new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startTabs); else startTabs();
  })();

  // ---- Zoom on Timelines (9 November 2026, ADR 0039): − and + beside Export PDF make the chart smaller, to see more
  // time, or larger, to read it; rows and columns stay in line because the whole chart scales. Kept in this browser.
  (function () {
    var LEVELS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2], KEY = 'op-tl-zoom';
    // what scales: the scrolling chart of Roadmap and Gantt (SH), or the tab panel that holds the rows (EC)
    function charts() {
      var out = Array.prototype.slice.call(document.querySelectorAll('.op-tl-scroll'));
      Array.prototype.forEach.call(document.querySelectorAll('[role="tabpanel"], [data-panel]'), function (pn) {
        if (pn.querySelector('.op-tl-row') && !pn.querySelector('.op-tl-scroll') && !out.some(function (o) { return o.contains(pn) || pn.contains(o); })) out.push(pn);
      });
      return out;
    }
    function startZoom() {
      var exp = document.querySelector('[data-tl-share-wrap]') || Array.prototype.filter.call(document.querySelectorAll('main button, main a'), function (b) { return /Export PDF/.test(b.textContent) && b.offsetParent; })[0];
      if (!exp || !document.querySelector('.op-tl-row, .op-tl-scroll')) return;
      if (MIN) return rangeZoom(exp);
      var lvl = 1; try { lvl = parseFloat(localStorage.getItem(KEY)) || 1; } catch (e) {}
      var box = document.createElement('span');
      box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Zoom');
      box.style.cssText = 'display:inline-flex;align-items:stretch;height:40px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);overflow:hidden;background:#ffffff;font:700 14px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-work-ink,#1b1c1d)';
      function btn(label, txt) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.textContent = txt; b.style.cssText = 'width:36px;border:0;background:transparent;font:700 18px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer'; return b; }
      var out = btn('Zoom out', '\u2212'), inn = btn('Zoom in', '+'), val = document.createElement('button');
      val.type = 'button'; val.title = 'Back to 100 %'; val.style.cssText = 'min-width:58px;padding:0 6px;border:0;border-left:1px solid var(--sc-work-line,#e4e6ea);border-right:1px solid var(--sc-work-line,#e4e6ea);background:transparent;font:700 13px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer';
      box.appendChild(out); box.appendChild(val); box.appendChild(inn);
      function apply() {
        charts().forEach(function (c) { c.style.zoom = lvl === 1 ? '' : String(lvl); });
        val.textContent = Math.round(lvl * 100) + ' %'; val.setAttribute('aria-label', 'Zoom ' + Math.round(lvl * 100) + ' %, back to 100 %');
        out.disabled = lvl <= LEVELS[0]; inn.disabled = lvl >= LEVELS[LEVELS.length - 1];
        out.style.opacity = out.disabled ? .4 : 1; inn.style.opacity = inn.disabled ? .4 : 1;
        try { localStorage.setItem(KEY, String(lvl)); } catch (e) {}
      }
      function step(d) { var i = LEVELS.indexOf(lvl); if (i === -1) i = 3; lvl = LEVELS[Math.max(0, Math.min(LEVELS.length - 1, i + d))]; apply(); }
      out.addEventListener('click', function () { step(-1); }); inn.addEventListener('click', function () { step(1); }); val.addEventListener('click', function () { lvl = 1; apply(); });
      exp.parentNode.insertBefore(box, exp);
      apply();
      // a tab drawn later (Gantt, Milestones) zooms too
      document.addEventListener('click', function (e) { if (e.target.closest('[role="tab"]')) setTimeout(apply, 0); });
    }
    // Zoom on the dates (14 November 2026, ministry): − and + zoom the time scale of Roadmap and Gantt, not the page.
    // The chart shows 2026 and 2027; each step in takes a quarter off both ends (Q2 2026 to Q3 2027, then Q3 2026 to
    // Q2 2027, then Q4 2026 to Q1 2027), each step out gives them back. The middle says which quarters show; a click
    // on it shows both years again. Each row's time track holds its marks in an inner layer as wide as the two years,
    // moved and stretched so the chosen quarters fill the track; the rest is clipped. Kept in this browser.
    function rangeZoom(exp) {
      // Deeper than quarters, and moving left and right (14 November 2026): the steps show 24, 18, 12 and 6 months,
      // then 3 months, 6 weeks and 2 weeks. Zooming keeps the middle of what shows; ‹ and › move a quarter of the
      // width back or ahead, Today puts today in the middle, and a sideways scroll (or Shift and the wheel) on the
      // chart moves it too, all within 2026 and 2027. From 3 months on, the head of the chart shows months and weeks,
      // then weeks and days, instead of quarters and months.
      var Y0 = Date.UTC(2026, 0, 1), Y1 = Date.UTC(2028, 0, 1), SPANMS = Y1 - Y0, DAYMS = 864e5, TODAYMS = Date.UTC(2026, 10, 12);
      var LENS = [730, 548, 365, 182, 92, 42, 14];
      var RK = KEY + '-range', MAX = LENS.length - 1, k = 0, st = Y0;
      try { var sv = JSON.parse(localStorage.getItem(RK) || 'null'); if (sv && typeof sv === 'object') { k = Math.max(0, Math.min(MAX, sv.k | 0)); st = +sv.s || Y0; } else if (sv !== null) { k = Math.max(0, Math.min(3, parseInt(sv, 10) || 0)); st = Y0 + k * 91.25 * DAYMS; } } catch (e) {}
      var MS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], MF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      function len() { return LENS[k] * DAYMS; }
      function clamp() { st = Math.round(Math.max(Y0, Math.min(Y1 - len(), st)) / DAYMS) * DAYMS; }
      function dlab(t) { var d = new Date(t); return d.getUTCDate() + ' ' + MS[d.getUTCMonth()] + ' ' + d.getUTCFullYear(); }
      function isoWeek(t) { var d = new Date(t), day = (d.getUTCDay() + 6) % 7; d.setUTCDate(d.getUTCDate() - day + 3); var y = d.getUTCFullYear(), f = new Date(Date.UTC(y, 0, 4)); return 1 + Math.round(((d - f) / DAYMS - 3 + ((f.getUTCDay() + 6) % 7)) / 7); }
      function group(label) { var g = document.createElement('span'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', label); g.style.cssText = "display:inline-flex;align-items:stretch;height:40px;box-sizing:border-box;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);overflow:hidden;background:#ffffff;font:700 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)"; return g; }
      function btn(label, txt, wide) { var b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', label); b.title = label; b.textContent = txt; b.style.cssText = "min-width:36px;padding:0 " + (wide ? '12px' : '0') + ";border:0;background:transparent;font:700 " + (wide ? '14px' : '18px') + " var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer"; return b; }
      var box = group('Zoom the dates'), nav = group('Move through time');
      var out = btn('Show more time', '\u2212'), inn = btn('Show less time', '+');
      /* only − and + show (14 November 2026): no dates between them; the group's label says what shows */
      inn.style.borderLeft = '1px solid var(--sc-work-line,#e4e6ea)'; box.appendChild(out); box.appendChild(inn);
      var back = btn('Earlier', '\u2039'), today = btn('Today', 'Today', true), fwd = btn('Later', '\u203a');
      today.style.borderLeft = today.style.borderRight = '1px solid var(--sc-work-line,#e4e6ea)'; nav.appendChild(back); nav.appendChild(today); nav.appendChild(fwd);
      function tracks() { return document.querySelectorAll('[data-panel="roadmap"] div[style*="grid-template-columns"] > span:nth-child(3), [data-panel="gantt"] div[style*="grid-template-columns"] > span:nth-child(3)'); }
      function wrap(t) {
        var inner = t.__inner;
        if (!inner) { inner = document.createElement('span'); inner.className = 'op-tl-inner'; inner.style.cssText = 'position:absolute;top:0;bottom:0;display:block'; t.__inner = inner; t.appendChild(inner); }
        Array.prototype.slice.call(t.children).forEach(function (c) { if (c !== inner && !c.classList.contains('op-tl-scale') && !c.classList.contains('op-tl-pan')) inner.appendChild(c); });
        return inner;
      }
      // the head of the chart for weeks and days: a layer over the quarters and months, two lines of labels
      function scale(t) {
        var old = t.querySelector(':scope > .op-tl-scale'), sig = k + ':' + st;
        if (k < 4) { if (old) old.remove(); t.__scaleK = null; return; }
        if (old && t.__scaleK === sig) return; if (old) old.remove(); t.__scaleK = sig;
        var s0 = st, s1 = st + len(), L = document.createElement('span'); L.className = 'op-tl-scale';
        L.style.cssText = "position:absolute;inset:0;z-index:4;background:#fafbfc;font:400 12px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-text,#3d4047);overflow:hidden";
        function pc(x) { return Math.max(0, Math.min(100, (x - s0) / (s1 - s0) * 100)); }
        function cell(a, b, text, top, title) {
          if (b <= s0 || a >= s1) return null;
          /* a taller head (the ministry's, 60 px) keeps its upper line clear of the bar that moves through time */
          var c = document.createElement('span'); c.style.cssText = 'position:absolute;top:' + (Math.max(0, (t.clientHeight || 52) - 52) + (top ? 0 : 26)) + 'px;height:26px;left:' + pc(a) + '%;width:' + (pc(b) - pc(a)) + '%;box-sizing:border-box;padding:0 6px;border-left:1px solid var(--sc-work-line,#e4e6ea);display:flex;align-items:center;white-space:nowrap;overflow:hidden;' + (top ? 'font-weight:600;color:var(--sc-work-ink,#1b1c1d)' : 'justify-content:center');
          c.textContent = text; if (title) c.title = title; L.appendChild(c); return c;
        }
        var m0 = s0 - ((new Date(s0).getUTCDay() + 6) % 7) * DAYMS, n;
        if (k === 4) {
          for (var d = new Date(Date.UTC(new Date(s0).getUTCFullYear(), new Date(s0).getUTCMonth(), 1)); d.getTime() < s1; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)))
            cell(d.getTime(), Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1), MF[d.getUTCMonth()] + ' ' + d.getUTCFullYear(), true);
          for (n = m0; n < s1; n += 7 * DAYMS) cell(n, n + 7 * DAYMS, 'W' + isoWeek(n), false, 'Week ' + isoWeek(n) + ', from ' + dlab(n));
        } else {
          for (n = m0; n < s1; n += 7 * DAYMS) cell(n, n + 7 * DAYMS, 'Week ' + isoWeek(n) + ' \u00b7 ' + new Date(n).getUTCDate() + ' ' + MS[new Date(n).getUTCMonth()], true);
          for (n = s0; n < s1; n += DAYMS) { var dd = new Date(n), wd = dd.getUTCDay(), c = cell(n, n + DAYMS, (k === MAX ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][wd] + ' ' : '') + dd.getUTCDate(), false, dlab(n)); if (c && (wd === 0 || wd === 6)) c.style.color = '#828a95'; if (c && n === TODAYMS) { c.style.color = '#cc0000'; c.style.fontWeight = '700'; } }
        }
        t.appendChild(L);
      }
      function heads() { return Array.prototype.filter.call(tracks(), function (t) { return /Q1 2026/.test(t.textContent) && !t.closest('.op-tl-row'); }); }
      function apply() {
        clamp();
        var a = (st - Y0) / SPANMS * 100, w = len() / SPANMS * 100;
        Array.prototype.forEach.call(tracks(), function (t) {
          var inner = wrap(t); inner.style.left = (-a / w * 100) + '%'; inner.style.width = (100 / w * 100) + '%';
          t.style.overflowX = k ? 'clip' : '';
          // the lines behind the bars zoom too: months and quarters as they were, from 3 months on lines per week
          // (from Monday 5 January 2026) and from 6 weeks on per day, all counted from 1 January 2026
          if (t.__bg === undefined) { t.__bg = /repeating-linear-gradient/.test(t.style.background || '') ? t.style.background : null; if (t.__bg) t.style.background = 'none'; }
          if (t.__bg) {
            // from 3 months on the lines are drawn on the track itself, counted from the first day that shows
            var N = LENS[k], mon = (8 - new Date(st).getUTCDay()) % 7, line = function (per, off, col) { return 'repeating-linear-gradient(to right, transparent 0 calc(100% * ' + off + ' / ' + N + ' - 1px), ' + col + ' calc(100% * ' + off + ' / ' + N + ' - 1px) calc(100% * ' + off + ' / ' + N + '), transparent calc(100% * ' + off + ' / ' + N + ') calc(100% * ' + per + ' / ' + N + '))'; };
            inner.style.background = k < 4 ? t.__bg : 'none';
            t.style.background = k < 4 ? 'none' : k === 4 ? line(7, mon || 7, '#e4e6ea') + ', #ffffff' : line(7, mon || 7, '#d6d9de') + ', ' + line(1, 1, '#eef0f3') + ', #ffffff';
          }
        });
        heads().forEach(scale);
        var txt = dlab(st) + ' \u2013 ' + dlab(st + len() - DAYMS);
        box.title = 'Showing ' + txt; box.setAttribute('aria-label', 'Zoom the dates, showing ' + txt);
        out.disabled = k <= 0; inn.disabled = k >= MAX; out.style.opacity = out.disabled ? .4 : 1; inn.style.opacity = inn.disabled ? .4 : 1;
        back.disabled = st <= Y0; fwd.disabled = st + len() >= Y1; back.style.opacity = back.disabled ? .4 : 1; fwd.style.opacity = fwd.disabled ? .4 : 1;
        try { localStorage.setItem(RK, JSON.stringify({ k: k, s: st })); } catch (e) {}
      }
      function zoom(d) { var mid = st + len() / 2; k = Math.max(0, Math.min(MAX, k + d)); st = mid - len() / 2; apply(); }
      function pan(f) { st += f * len(); apply(); }
      out.addEventListener('click', function () { zoom(-1); });
      inn.addEventListener('click', function () { zoom(1); });
      back.addEventListener('click', function () { pan(-0.25); });
      fwd.addEventListener('click', function () { pan(0.25); });
      today.addEventListener('click', function () { st = TODAYMS - len() / 2; apply(); });
      // a sideways scroll on the chart, or Shift and the wheel, moves through time
      document.addEventListener('wheel', function (e) {
        var pn = e.target.closest && e.target.closest('[data-panel="roadmap"], [data-panel="gantt"]'); if (!pn || !k) return;
        var dx = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0; if (!dx) return;
        var t = heads()[0], wpx = t ? t.getBoundingClientRect().width : 1000; e.preventDefault(); pan(dx / wpx);
      }, { passive: false });
      // No ‹ Today › (15 November 2026, ADR 0039): grab the head of the chart, the quarters and months, and drag it left
      // or right to move through time; or drag the thin bar above it, which shows where the dates that show sit in
      // 2026 and 2027. Both only when zoomed in; at two years everything shows.
      exp.parentNode.insertBefore(box, exp);
      var grab = null;
      function bar(t) {
        var b = t.querySelector(':scope > .op-tl-pan');
        if (!b) {
          b = document.createElement('span'); b.className = 'op-tl-pan'; b.setAttribute('role', 'scrollbar'); b.setAttribute('aria-orientation', 'horizontal'); b.setAttribute('aria-label', 'Move through time');
          b.style.cssText = 'position:absolute;left:0;right:0;top:0;height:6px;z-index:6;background:var(--sc-work-soft,#eef0f3);cursor:grab';
          var th = document.createElement('span'); th.style.cssText = 'position:absolute;top:0;bottom:0;border-radius:3px;background:#1b4cc2;opacity:.55'; b.appendChild(th);
          b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); grab = { x: e.clientX, s: st, w: b.getBoundingClientRect().width, bar: true }; document.body.style.cursor = 'grabbing'; });
          t.appendChild(b);
        }
        var th0 = b.firstChild; th0.style.left = ((st - Y0) / SPANMS * 100) + '%'; th0.style.width = (len() / SPANMS * 100) + '%';
        b.style.display = k ? 'block' : 'none'; b.setAttribute('aria-valuenow', String(Math.round((st - Y0) / DAYMS)));
      }
      function headsReady() {
        heads().forEach(function (t) {
          bar(t);
          t.style.cursor = k ? 'grab' : ''; t.title = k ? 'Drag left or right to move through time' : '';
          if (t.__pan) return; t.__pan = true;
          t.addEventListener('pointerdown', function (e) { if (!k || e.button) return; e.preventDefault(); grab = { x: e.clientX, s: st, w: t.getBoundingClientRect().width }; t.style.cursor = 'grabbing'; });
        });
      }
      document.addEventListener('pointermove', function (e) {
        if (!grab) return;
        var dx = e.clientX - grab.x;
        // the head moves with the hand; the bar moves its thumb, over the two years
        st = grab.bar ? grab.s + dx / grab.w * SPANMS : grab.s - dx / grab.w * len();
        apply();
      });
      document.addEventListener('pointerup', function () { if (!grab) return; grab = null; document.body.style.cursor = ''; heads().forEach(function (t) { t.style.cursor = k ? 'grab' : ''; }); });
      var apply0 = apply; apply = function () { apply0(); headsReady(); };
      apply();
      // rows drawn later, and marks drawn again after a change, go into the inner layer too
      if (window.MutationObserver) { var busy = false; new MutationObserver(function () { if (busy) return; busy = true; setTimeout(function () { apply(); busy = false; }, 0); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true }); }
      window.OPT_TL_INNER = function (t) { return t.__inner || t; };
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(startZoom, 300); }); else setTimeout(startZoom, 300);
  })();

  // ---- The ministry's Finances (15 November 2026, ADR 0039): every project row has its project's icon before its name,
  // and the columns of its tables move: grab a column head and drop it left or right of another. Columns under one
  // shared cell, such as ID, project and fund under a phase row, move among themselves. Kept in this browser; a click
  // on a head still sorts.
  (function () {
    if (!MIN || !/OpMinFinances\./.test(location.pathname)) return;
    function icons() {
      if (!window.OPT || !OPT.pmIcon) return;
      Array.prototype.forEach.call(document.querySelectorAll('main tbody tr'), function (tr) {
        if (tr.__icon) return; var a = tr.querySelector('td a[href*="?p="]'); if (!a) return;
        var m = /[?&]p=(\d+)/.exec(a.getAttribute('href')), q = m && project(m[1]); if (!q) return;
        var name = Array.prototype.filter.call(tr.querySelectorAll('td a[href*="?p="]'), function (x) { return !/^#\d+$/.test(x.textContent.trim()); })[0]; if (!name) return;
        var box = name.closest('td'), inner = box.firstElementChild; if (!inner) return;
        var w = document.createElement('span'); w.innerHTML = OPT.pmIcon(q, 28);
        var row = document.createElement('span'); row.style.cssText = 'display:flex;align-items:center;gap:10px;min-width:0';
        box.insertBefore(row, inner); row.appendChild(w.firstChild); row.appendChild(inner); tr.__icon = true;
      });
    }
    function cellAt(tr, col) { var c = 0; for (var i = 0; i < tr.cells.length; i++) { var n = tr.cells[i].colSpan || 1; if (col < c + n) return tr.cells[i]; c += n; } return null; }
    // move column a before column b (or after, if after): every row moves its own cell; a row where both lie under one
    // shared cell stays as it is; a move that would split a shared cell is not made
    function canMove(t, a, b) { return Array.prototype.every.call(t.rows, function (tr) { var ca = cellAt(tr, a), cb = cellAt(tr, b); return !ca || !cb || ca === cb || (ca.colSpan === 1 && cb.colSpan === 1); }); }
    function move(t, a, b, after) {
      Array.prototype.forEach.call(t.rows, function (tr) { var ca = cellAt(tr, a), cb = cellAt(tr, b); if (!ca || !cb || ca === cb) return; tr.insertBefore(ca, after ? cb.nextSibling : cb); });
    }
    function key(t) { return 'op-min-fin-cols-' + Array.prototype.indexOf.call(document.querySelectorAll('main table'), t); }
    function heads(t) { return Array.prototype.slice.call(t.tHead ? t.tHead.rows[0].cells : []); }
    function save(t) { try { localStorage.setItem(key(t), JSON.stringify(heads(t).map(function (h) { return +h.getAttribute('data-col0'); }))); } catch (e) {} }
    function restore(t) {
      var want = null; try { want = JSON.parse(localStorage.getItem(key(t)) || 'null'); } catch (e) {}
      if (!Array.isArray(want)) return;
      want.forEach(function (orig, pos) {
        var hs = heads(t), cur = hs.map(function (h) { return +h.getAttribute('data-col0'); }).indexOf(orig);
        if (cur === -1 || cur === pos) return; if (canMove(t, cur, pos)) move(t, cur, pos, false);
      });
    }
    var drag = null, line = null, swallow = 0;
    function wire(t) {
      if (t.__cols || !t.tHead) return; t.__cols = true;
      heads(t).forEach(function (h, i) { h.setAttribute('data-col0', String(i)); h.style.cursor = 'grab'; if (!h.title) h.title = 'Drag to move the column; click to sort'; });
      restore(t);
      t.tHead.addEventListener('pointerdown', function (e) {
        var h = e.target.closest('th'); if (!h || e.button || (e.target.closest && e.target.closest('.op-rs-h, button, a'))) return;
        drag = { t: t, h: h, x: e.clientX, moved: false };
      });
      t.tHead.addEventListener('click', function (e) { if (Date.now() < swallow) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
    }
    document.addEventListener('pointermove', function (e) {
      if (!drag) return;
      if (!drag.moved) { if (Math.abs(e.clientX - drag.x) < 6) return; drag.moved = true; drag.h.style.opacity = '.5'; document.body.style.cursor = 'grabbing'; }
      var hs = heads(drag.t), a = hs.indexOf(drag.h), over = null, after = false;
      hs.forEach(function (h) { var r = h.getBoundingClientRect(); if (e.clientX >= r.left && e.clientX < r.right) { over = h; after = e.clientX > r.left + r.width / 2; } });
      if (!line) { line = document.createElement('div'); line.style.cssText = 'position:fixed;width:3px;border-radius:2px;background:#1b4cc2;z-index:50;pointer-events:none'; document.body.appendChild(line); }
      var b = over ? hs.indexOf(over) : -1, ok = over && over !== drag.h && canMove(drag.t, a, b);
      drag.to = ok ? [b, after] : null;
      if (ok) { var r = over.getBoundingClientRect(), tr = drag.t.getBoundingClientRect(); line.style.display = 'block'; line.style.left = ((after ? r.right : r.left) - 1) + 'px'; line.style.top = tr.top + 'px'; line.style.height = Math.min(tr.height, window.innerHeight - tr.top) + 'px'; }
      else line.style.display = 'none';
    });
    document.addEventListener('pointerup', function () {
      if (!drag) return; var d = drag; drag = null; if (line) line.style.display = 'none'; document.body.style.cursor = '';
      if (!d.moved) return; d.h.style.opacity = ''; swallow = Date.now() + 300;
      if (d.to) { move(d.t, heads(d.t).indexOf(d.h), d.to[0], d.to[1]); save(d.t); }
    });
    function all() { icons(); Array.prototype.forEach.call(document.querySelectorAll('main table'), wire); }
    function start() { if (!window.OPT) return setTimeout(start, 60); all(); new MutationObserver(function () { all(); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  // ---- The widgets of a ministry project's page (16 November 2026, ADR 0039): every widget of Add widget draws from
  // the project's own data, the registry and what the other pages work out the same way: the sprints and story points
  // of Backlogs and Sprints, the Scrum events of Meetings, the hours of Hours and the bookings of Budgets. A widget
  // with nothing to show says so; nothing is made up.
  (function () {
    if (!MIN || !/OpMinProject(\d+|Page)\./.test(location.pathname)) return;
    var mm = /OpMinProject(\d+)\./.exec(location.pathname), PID = mm ? mm[1] : new URLSearchParams(location.search).get('p');
    var TD = new Date(2026, 10, 12), MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], WD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    function E(tag, css, kids) { var e = document.createElement(tag); if (css) e.style.cssText = css; (kids || []).forEach(function (k) { if (k !== null && k !== undefined && k !== false) e.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k); }); return e; }
    function hsh(t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 9973; return n; }
    function pts(k) { return [1, 2, 3, 5, 8][hsh(k) % 5]; }
    function md(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
    function due(s) { s = String(s || ''); var d = md(s); if (d) return d; var m = /^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?$/.exec(s); if (m && MO.indexOf(m[2]) !== -1) return new Date(m[3] ? +m[3] : (MO.indexOf(m[2]) < 6 ? 2027 : 2026), MO.indexOf(m[2]), +m[1]); m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(s); if (m && MO.indexOf(m[1]) !== -1) return new Date(+m[2], MO.indexOf(m[1]) + 1, 0); return null; }
    function fmt(d, wd) { return d ? (wd ? WD[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MO[d.getMonth()] + (d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : '') : '–'; }
    function ext() { return location.pathname.indexOf('.dc.html') !== -1 ? '.dc.html' : '.html'; }
    function mod(m) { return 'OpMinProjectModule' + ext() + '?p=' + PID + '&m=' + m; }
    var DOT = { 'New': '#7bf4cc', 'In development': '#21c8de', 'In review': '#8ff09c', 'On hold': '#ff9d2e', 'Done': '#adb5bd' };
    var TYPEC = { Epic: '#005b77', Feature: '#538b28', 'User story': '#1a67a3', Task: '#08a5df', Bug: '#ab0000', Milestone: '#2f9e44', Deliverable: '#c98a12', Risk: '#b5700b', Issue: '#cc0000', 'Service request': '#1d6f7a', 'Change request': '#6b3fa0', Decision: '#3d4047' };
    function key(k) { return E('a', 'flex:none;font-weight:700;color:var(--sc-primary,#3669a5);text-decoration:none;min-width:44px', [k]); }
    function link(k) { var a = key(k); a.href = itemHref(k); a.setAttribute('data-no-link', ''); return a; }
    function status(c) { return E('span', 'display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px', [E('span', 'width:8px;height:8px;border-radius:50%;background:' + (DOT[c] || DOT.New)), c]); }
    function row(kids, css) { return E('div', 'display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #f1f2f4;font-size:14px;min-width:0' + (css || ''), kids); }
    function title(t) { return E('span', 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [t]); }
    function muted(t) { return E('p', 'margin:0;font-size:13px;color:var(--sc-work-muted,#5e6168);line-height:1.5', [t]); }
    function more() { return null; }
    function itemRow(it, right) { return row([link(it.key), title(it.title), right === undefined ? status(it.column) : right]); }
    function ini(n) { return n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); }
    function avatar(n) { return E('span', 'flex:none;width:26px;height:26px;border-radius:13px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700', [ini(n)]); }

    var q = project(PID); if (!q) return;
    var deepItems = function () { return itemsOf(PID, true); }, own = function () { return itemsOf(PID, false); };
    var openOwn = function () { return own().filter(function (it) { return it.column !== 'Done'; }); };
    var run = function () { return (q.sprints || []).filter(function (s) { return s[3] === 'Running' && s[1]; })[0] || null; };
    function inRun() { var r = run(); return r ? own().filter(function (it) { return it.sprint === r[0] && /^(User story|Task|Bug)$/.test(it.type); }) : []; }
    function sum(l) { return l.reduce(function (a, it) { return a + pts(it.key); }, 0); }
    function wdays(a, b) { var n = 0; for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) n++; return n; }
    function pplOf(items) { var o = {}; items.forEach(function (it) { if (it.assignee && /^[A-ZÀ-Ž][^ ]+ (?:(?:de|van|von|der|den|la|le) )*[A-ZÀ-Ž]/.test(it.assignee) && it.assignee.length < 30) (o[it.assignee] = o[it.assignee] || []).push(it); }); return o; }
    var NS = 'http://www.w3.org/2000/svg';
    function S(tag, a, kids) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
    function T(text) { var t = S('title'); t.textContent = text; return t; }
    function txt(x, y, s, anchor) { var t = S('text', { x: x, y: y, 'font-size': 11, fill: '#5e6168', 'text-anchor': anchor || 'middle' }); t.textContent = s; return t; }

    // the Scrum events of a team, as Meetings has them: refinement weekly at the team's own slot, review and
    // retrospective on the last day of a sprint, planning on its first
    function events(n) {
      var out = [], r = run(); if (!/team/i.test(q.kind || '')) return out;
      var kanban = /Kanban/.test(q.way || ''), SLOT = [[3, '09:30'], [3, '11:30'], [2, '10:00'], [4, '10:00'], [2, '13:30'], [4, '13:30'], [3, '14:00'], [2, '15:30']];
      var TEAMS = Object.keys(REG.projects).filter(function (id) { return /team/i.test(REG.projects[id].kind || ''); }).sort(function (a, b) { return a - b; });
      var sl = SLOT[TEAMS.indexOf(String(q.id)) % SLOT.length] || SLOT[0], len = kanban ? 45 : 60;
      var end = function (t, mins) { var a = +t.slice(0, 2) * 60 + +t.slice(3) + mins; return ('0' + Math.floor(a / 60)).slice(-2) + ':' + ('0' + a % 60).slice(-2); };
      for (var d = new Date(TD); out.length < 40 && d < new Date(2027, 0, 31); d.setDate(d.getDate() + 1)) {
        if (d.getDay() === sl[0]) out.push([new Date(d), sl[1], end(sl[1], len), kanban ? 'Replenishment' : 'Backlog refinement', 'Video call']);
      }
      (q.sprints || []).forEach(function (s) {
        var a = md(s[1]), e = md(s[2]); if (!a || s[3] === 'Closed') return;
        if (s[3] !== 'Running') out.push([a, '09:30', '11:00', 'Sprint planning, ' + s[0], 'Room 1.08']);
        out.push([e, '14:00', '15:00', 'Sprint review, ' + s[0], 'Video call']); out.push([e, '15:30', '16:30', 'Retrospective, ' + s[0], 'Room 1.08']);
      });
      return out.filter(function (x) { return x[0] >= TD; }).sort(function (a, b) { return a[0] - b[0] || a[1].localeCompare(b[1]); }).slice(0, n || 5);
    }
    // the work a meeting takes, as its agenda on Meetings: refinement the stories, features and bugs due next
    function agenda(ev) {
      var re = /refinement/i.test(ev[3]) ? /^(User story|Feature|Bug)$/ : /planning/i.test(ev[3]) ? /^(User story|Bug|Task)$/ : /review/i.test(ev[3]) ? /^(User story|Feature|Bug|Task)$/ : /Replenishment/.test(ev[3]) ? /^(Task|Service request|Deliverable)$/ : null;
      if (!re) return [];
      return own().filter(function (it) { return re.test(it.type) && it.column !== 'Done' && due(it.due); }).map(function (it) { var dd = (due(it.due) - ev[0]) / 864e5; return { it: it, s: /review/i.test(ev[3]) ? Math.abs(dd) : dd >= -3 ? dd : 400 - dd }; }).sort(function (a, b) { return a.s - b.s; }).slice(0, 3).map(function (x) { return x.it.key; });
    }
    function burnSvg(items, a, e, upto) {
      var days = wdays(a, e), total = sum(items), left = [], W = 340, H = 150, L = 26, R = 8, Tp = 10, B = 20, max = Math.max(1, total);
      for (var d = 1; d <= upto; d++) { var dd = new Date(a), k = 0; while (k < d - 1) { dd.setDate(dd.getDate() + 1); if (dd.getDay() % 6) k++; } left.push(total - items.filter(function (it) { var du = due(it.due); return it.column === 'Done' && du && du <= dd; }).reduce(function (s, it) { return s + pts(it.key); }, 0)); }
      var x = function (i) { return L + (i - 1) / (days - 1) * (W - L - R); }, y = function (v) { return Tp + (1 - v / max) * (H - Tp - B); };
      var s = S('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img', 'aria-label': 'Burndown: ' + left[left.length - 1] + ' of ' + total + ' points left on day ' + upto, style: "display:block;font-family:var(--sc-font,'Fira Sans'),sans-serif" });
      [0, max].forEach(function (v) { s.appendChild(S('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: '#eef0f3' })); s.appendChild(txt(L - 5, y(v) + 4, v, 'end')); });
      s.appendChild(txt(x(1), H - 5, 'day 1')); s.appendChild(txt(x(days), H - 5, 'day ' + days));
      s.appendChild(S('line', { x1: x(1), y1: y(total), x2: x(days), y2: y(0), stroke: '#9aa0a8', 'stroke-dasharray': '4 4' }, [T('Ideal')]));
      s.appendChild(S('polyline', { points: left.map(function (v, i) { return x(i + 1) + ',' + y(v); }).join(' '), fill: 'none', stroke: '#3669a5', 'stroke-width': 2.5 }));
      left.forEach(function (v, i) { s.appendChild(S('circle', { cx: x(i + 1), cy: y(v), r: 3.5, fill: '#3669a5' }, [T('Day ' + (i + 1) + ': ' + v + ' points left')])); });
      return [s, left[left.length - 1], total, Math.round(total - total * (upto - 1) / (days - 1)), days];
    }

    // A chart is drawn at the widget's own width in pixels, 11 to 12 px text and a fixed height, and again when the
    // widget is resized (16 November 2026): it no longer grows with the card.
    function chart(height, drawFn) {
      var box = E('div', 'position:relative;width:100%;height:' + height + 'px'), last = 0;
      function go() { var w = Math.round(box.clientWidth); if (!w || w === last) return; last = w; box.innerHTML = ''; box.appendChild(drawFn(w, height)); }
      setTimeout(go, 0); if (window.ResizeObserver) new ResizeObserver(go).observe(box);
      return box;
    }
    function legend(list) { return E('div', 'display:flex;flex-wrap:wrap;gap:12px;font-size:12px;color:var(--sc-work-text,#3d4047)', list.map(function (l) { return E('span', 'display:inline-flex;align-items:center;gap:6px', [E('span', l[1]), l[0]]); })); }
    function lineFacts(list) { return E('div', 'display:flex;flex-wrap:wrap;gap:4px 16px;font-size:13px;color:var(--sc-work-text,#3d4047)', list.map(function (x) { return E('span', '', [E('span', 'color:var(--sc-work-muted,#5e6168)', [x[0] + ' ']), E('span', 'font-weight:600;color:' + (x[2] || '#1b1c1d'), [x[1]])]); })); }
    function pillS(t, bg, ink) { return E('span', 'display:inline-flex;align-items:center;padding:1px 9px;border-radius:10px;font-size:12px;font-weight:700;background:' + bg + ';color:' + ink, [t]); }
    function burnData() {
      var r = run(); if (!r) return null;
      var a = md(r[1]), e = md(r[2]), its = inRun(), days = wdays(a, e), day = Math.min(wdays(a, TD), days), total = sum(its), left = [];
      for (var d = 1; d <= day; d++) { var dd = new Date(a), k = 0; while (k < d - 1) { dd.setDate(dd.getDate() + 1); if (dd.getDay() % 6) k++; } left.push(total - its.filter(function (it) { var du = due(it.due); return it.column === 'Done' && du && du <= dd; }).reduce(function (s2, it) { return s2 + pts(it.key); }, 0)); }
      var ideal = Math.round(total - total * (day - 1) / (days - 1));
      return { r: r, a: a, e: e, days: days, day: day, total: total, left: left, ideal: ideal };
    }
    var DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MOF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    function dayHead(d) { var diff = Math.round((d - TD) / 864e5); return (diff === 0 ? 'Today, ' : diff === 1 ? 'Tomorrow, ' : '') + DAYN[d.getDay()] + ' ' + d.getDate() + ' ' + MOF[d.getMonth()]; }
    function rhythm(e) { return /refinement|Replenishment/i.test(e[3]) ? '↻ Weekly' : '↻ Every 2 weeks'; }
    // Meetings in a widget (16 November 2026): one compact row each, a date tile, the title, and one line with the
    // time, the place and the work items on the agenda; Join only for a video call today. Meetings has the rest.
    function meetingList(n) {
      var ev = events(n); if (!ev.length) return [muted(q.name + ' has no meetings planned.')];
      return ev.map(function (e, i) {
        var today = e[0].toDateString() === TD.toDateString(), ag = agenda(e);
        var tile = E('span', 'flex:none;width:40px;display:flex;flex-direction:column;align-items:center;padding:3px 0;border-radius:6px;line-height:1.15;background:' + (today ? '#eaf0f7' : '#f5f6f8') + ';color:' + (today ? '#234a78' : '#3d4047'), [E('span', 'font-size:10px;font-weight:700;letter-spacing:.04em;text-transform:uppercase', [today ? 'Today' : WD[e[0].getDay()]]), E('span', 'font-size:15px;font-weight:600', [String(e[0].getDate())])]);
        var t = E('a', 'font-size:14px;font-weight:600;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [e[3]]); t.href = mod('meetings');
        var meta = E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [e[1] + '–' + e[2] + ' · ' + e[4]].concat(ag.length ? [' · '].concat(ag.map(function (k, j) { var a = link(k); a.style.fontSize = '12px'; a.textContent = k; return j ? [', ', a] : [a]; }).reduce(function (x, y) { return x.concat(y); }, [])) : []));
        var kids = [tile, E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px', [t, meta])];
        if (today && e[4] === 'Video call') { var j = E('a', "flex:none;display:inline-flex;align-items:center;height:26px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:6px;font:600 12px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);text-decoration:none", ['Join']); j.href = mod('meetings'); kids.push(j); }
        return E('div', 'display:flex;align-items:center;gap:10px;padding:7px 0;min-width:0' + (i ? ';border-top:1px solid #f1f2f4' : ''), kids);
      });
    }
    // the meetings of a working week as on the Calendar of Meetings: a column per day, each meeting at its time
    var WK = 0;
    function meetingWeek() {
      var mon = new Date(TD); mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7) + WK * 7);
      var days = [0, 1, 2, 3, 4].map(function (i) { var d = new Date(mon); d.setDate(d.getDate() + i); return d; }), fri = days[4];
      var ev = events(40).filter(function (e) { return e[0] >= days[0] && e[0] <= new Date(fri.getFullYear(), fri.getMonth(), fri.getDate(), 23); });
      var wrap = E('div', 'display:flex;flex-direction:column;gap:8px');
      var nav = function (lab, d) { var b = E('button', "width:30px;height:30px;border:1px solid #d6d9de;border-radius:8px;background:#ffffff;font:700 15px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer", [lab]); b.type = 'button'; b.setAttribute('aria-label', d < 0 ? 'Week before' : 'Next week'); b.addEventListener('click', function () { WK += d; var body = wrap.parentNode; if (body) draw(body); }); return b; };
      wrap.appendChild(E('div', 'display:flex;align-items:center;gap:8px', [nav('‹', -1), nav('›', 1), E('span', 'font-size:14px;font-weight:600', [days[0].getDate() + ' ' + (days[0].getMonth() !== fri.getMonth() ? MO[days[0].getMonth()] + ' ' : '') + 'to ' + fri.getDate() + ' ' + MO[fri.getMonth()]]), E('span', 'margin-left:auto;font-size:12px;color:var(--sc-work-muted,#5e6168)', [ev.length + (ev.length === 1 ? ' meeting' : ' meetings')])]));
      var HOURS = [9, 10, 11, 12, 13, 14, 15, 16], PX = 22, top = 9;
      var grid = E('div', 'display:grid;grid-template-columns:36px repeat(5,minmax(0,1fr));border:1px solid var(--sc-work-line,#e4e6ea);border-radius:8px;overflow:hidden;background:#ffffff');
      grid.appendChild(E('span', 'background:#fafbfc;border-bottom:1px solid var(--sc-work-soft,#eef0f3)'));
      days.forEach(function (d) { var today = d.toDateString() === TD.toDateString(); grid.appendChild(E('span', 'padding:6px 4px;text-align:center;font-size:12px;background:' + (today ? '#eaf0f7' : '#fafbfc') + ';border-bottom:1px solid var(--sc-work-soft,#eef0f3);border-left:1px solid var(--sc-work-soft,#eef0f3);color:' + (today ? '#234a78' : '#3d4047') + ';font-weight:' + (today ? 700 : 400), [WD[d.getDay()] + ' ' + d.getDate()])); });
      var times = E('div', 'position:relative;height:' + (HOURS.length * PX) + 'px'); HOURS.forEach(function (hh, i) { times.appendChild(E('span', 'position:absolute;right:4px;top:' + (i * PX - 1) + 'px;font-size:10px;color:var(--sc-work-muted,#5e6168)', [hh + ':00'])); }); grid.appendChild(times);
      days.forEach(function (d) {
        var col = E('div', 'position:relative;height:' + (HOURS.length * PX) + 'px;border-left:1px solid var(--sc-work-soft,#eef0f3);background:repeating-linear-gradient(to bottom,transparent 0 ' + (PX - 1) + 'px,#f1f2f4 ' + (PX - 1) + 'px ' + PX + 'px)' + (d.toDateString() === TD.toDateString() ? ';background-color:#f8fafd' : ''));
        ev.filter(function (e) { return e[0].toDateString() === d.toDateString(); }).forEach(function (e) {
          var f = +e[1].slice(0, 2) + +e[1].slice(3) / 60, t = +e[2].slice(0, 2) + +e[2].slice(3) / 60, col2 = /review/i.test(e[3]) ? '#2f9e44' : /Retrospective/.test(e[3]) ? '#6b3fa0' : /planning/i.test(e[3]) ? '#c98a12' : '#3669a5';
          var a = E('a', 'position:absolute;left:3px;right:3px;top:' + ((f - top) * PX + 1) + 'px;height:' + Math.max(18, (t - f) * PX - 2) + 'px;box-sizing:border-box;padding:2px 5px;border-radius:5px;background:#f1f4f8;border-left:3px solid ' + col2 + ';font-size:11px;line-height:1.25;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;z-index:1', [E('strong', 'font-weight:700', [e[1] + ' ']), e[3].replace(/, Sprint \d+/, '')]);
          a.href = mod('meetings'); a.title = e[1] + ' to ' + e[2] + ' · ' + e[3] + ' · ' + e[4] + (agenda(e).length ? ' · ' + agenda(e).join(', ') : ''); col.appendChild(a);
        });
        if (d.toDateString() === TD.toDateString()) col.insertBefore(E('span', 'position:absolute;left:0;right:0;top:' + ((10.5 - top) * PX) + 'px;border-top:2px solid var(--sc-accent,#cc0000)'), col.firstChild);
        grid.appendChild(col);
      });
      wrap.appendChild(grid);
      wrap.appendChild(legend([['Refinement', 'width:10px;height:10px;border-radius:2px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Review', 'width:10px;height:10px;border-radius:2px;background:#2f9e44;display:inline-block'], ['Retrospective', 'width:10px;height:10px;border-radius:2px;background:#6b3fa0;display:inline-block'], ['Planning', 'width:10px;height:10px;border-radius:2px;background:#c98a12;display:inline-block']]));
      return [wrap];
    }
    // A text of your own (16 November 2026), as Custom text on Home: a click writes it in place with the toolbar of
    // OpenProject's text fields, Save keeps it in this browser for this project; empty, it says what it is for.
    var ETOOLS = [['bold', 'Bold', '<b style="font:700 15px var(--sc-font,Fira Sans),sans-serif">B</b>'], ['italic', 'Italic', '<i style="font:italic 400 15px Georgia,serif">I</i>'],
      ['link', 'Link', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'],
      ['insertUnorderedList', 'Bulleted list', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>'],
      ['insertOrderedList', 'Numbered list', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6h11M10 12h11M10 18h11M4 4v4M3 18h3l-3 3h3M3 11h2.5l-2.5 3h3"/></svg>']];
    function textWidget() {
      var KEY = 'op-ptext-' + PID, html = null, editing = false, tools = null, acts = null; try { html = localStorage.getItem(KEY); } catch (e) {}
      var wrap = E('div', 'display:flex;flex-direction:column'), body = E('div', 'font-size:14px;line-height:1.55;min-height:24px;cursor:text;border-radius:4px;overflow-wrap:anywhere');
      body.title = 'Click to edit';
      function show() { body.innerHTML = html || ''; if (!html) body.appendChild(E('span', 'color:var(--sc-work-muted,#5e6168)', ['A text of your own for everyone who opens ' + q.name + ', a welcome or the team\u2019s agreements. Click to write it.'])); }
      function stop() { editing = false; body.contentEditable = 'false'; body.style.border = ''; body.style.padding = ''; body.style.minHeight = '24px'; body.style.borderRadius = '4px'; if (tools) tools.remove(); if (acts) acts.remove(); tools = acts = null; show(); refit(wrap); }
      function btn(t, css, fn) { var b = E('button', css, [t]); b.type = 'button'; b.addEventListener('click', fn); return b; }
      function start() {
        if (editing) return; editing = true; if (!html) body.innerHTML = '';
        body.contentEditable = 'true'; body.style.cssText += ';border:1px solid var(--sc-primary,#3669a5);border-radius:0 0 6px 6px;padding:10px 12px;outline:none;min-height:96px';
        tools = E('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:2px;padding:4px 6px;border:1px solid #c9ccd1;border-bottom:0;border-radius:6px 6px 0 0;background:#ffffff');
        tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Text formatting');
        ETOOLS.forEach(function (t) {
          var b = E('button', 'width:32px;height:32px;border:0;border-radius:4px;background:transparent;color:var(--sc-work-ink,#1b1c1d);display:inline-flex;align-items:center;justify-content:center;cursor:pointer'); b.type = 'button'; b.title = t[1]; b.setAttribute('aria-label', t[1]); b.innerHTML = t[2];
          b.addEventListener('mousedown', function (e) { e.preventDefault(); });
          b.addEventListener('click', function () { body.focus(); if (t[0] === 'link') { var u = window.prompt('Link to', 'https://'); if (u) document.execCommand('createLink', false, u); } else document.execCommand(t[0], false, null); });
          tools.appendChild(b);
        });
        var bc = "height:34px;padding:0 14px;border-radius:6px;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;";
        acts = E('div', 'display:flex;justify-content:flex-end;gap:8px;padding-top:10px', [
          btn('Cancel', bc + 'border:1px solid #c9ccd1;background:var(--sc-work-ground,#f5f6f8);color:var(--sc-work-ink,#1b1c1d)', stop),
          btn('Save', bc + 'border:1px solid #1e7a34;background:#1f883d;color:#ffffff;font-weight:600', function () { html = body.textContent.trim() ? body.innerHTML : null; try { if (html) localStorage.setItem(KEY, html); else localStorage.removeItem(KEY); } catch (e) {} stop(); })]);
        wrap.insertBefore(tools, body); wrap.appendChild(acts); body.focus(); refit(wrap);
      }
      body.addEventListener('click', function (e) { if (!editing && e.target.closest('a')) return; if (!editing) { e.preventDefault(); start(); } else if (e.target.closest('a')) e.preventDefault(); });
      wrap.addEventListener('keydown', function (e) { if (e.key === 'Escape' && editing) stop(); });
      show(); wrap.appendChild(body);
      return [wrap];
    }
    // Delivery widgets (16 November 2026, ADR 0039): what the project's Delivery page shows, small. The ministry's
    // releases, pull requests, pipelines and test plans come from its registry, as on the global Delivery page.
    var DVST = { Released: ['#e8e6f6', '#4a3f8f'], Ready: ['#e7f3ea', '#1e6b2a'], 'At risk': ['#fff4de', '#7a4f00'], 'Not ready': ['#fcedec', '#a30000'], Planned: ['#f0f1f3', '#3d4047'],
      Merged: ['#e8e6f6', '#4a3f8f'], Open: ['#e7f3ea', '#1e6b2a'], 'Changes asked': ['#fcedec', '#a30000'], Draft: ['#f0f1f3', '#3d4047'],
      Failed: ['#fcedec', '#a30000'], Running: ['#fff4de', '#7a4f00'], Waiting: ['#eaf0f7', '#234a78'], Passed: ['#e7f3ea', '#1e6b2a'], Failing: ['#fcedec', '#a30000'], 'In progress': ['#fff4de', '#7a4f00'], 'Not started': ['#f0f1f3', '#3d4047'] };
    function dvPill(t) { var c = DVST[t] || DVST.Planned; return pillS(t, c[0], c[1]); }
    function dvDot(st) { var c = /fail/i.test(st) ? '#ab0000' : /Healthy|pass/i.test(st) ? '#2f9e44' : /Running|Rehearsal|Waiting/.test(st) ? '#c98a12' : '#adb5bd'; return E('span', 'flex:none;display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:13px', [E('span', 'width:8px;height:8px;border-radius:50%;background:' + c), st]); }
    function dvRow(kids) { return E('div', 'display:flex;align-items:center;gap:10px;padding:7px 0;border-top:1px solid #f1f2f4;font-size:14px;min-width:0', kids); }
    function dvMain(a, b) { return E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.3', [E('span', 'overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [a]), b ? E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', b) : null]); }
    function dvBar(pct, col) { return E('span', 'flex:none;width:64px;height:6px;border-radius:3px;background:var(--sc-work-soft,#eef0f3);overflow:hidden', [E('span', 'display:block;height:100%;width:' + Math.max(0, Math.min(100, pct)) + '%;background:' + (col || '#3669a5'))]); }
    function dvWhen(v) { var d0 = deliveryOf(PID), x = d0 ? d0.date(v) : null; return x ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][x.getDay()] + ' ' + d0.fmt(x) : v; }
    var DVR = {
      delivery_overview: function () {
        return deliveryRows(PID).map(function (r) {
          var a = E('a', 'color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-weight:' + (r.level ? 400 : 600), [r.q.name]); a.href = projectHref(r.q.id);
          return dvRow([r.level ? E('span', 'flex:none;width:' + (r.level * 14 - 10) + 'px') : null, dvMain(a, [r.relLabel]), dvDot(r.state), E('span', 'flex:none;width:56px;text-align:right;font-size:13px;color:' + (r.tests === null ? '#5e6168' : r.tests < 80 ? '#7a4f00' : '#1e6b2a'), [r.tests === null ? '–' : r.tests + ' %']),
            E('span', "flex:none;padding:0 8px;border-radius:9px;font:700 12px ui-monospace,Consolas,monospace;" + (/None|old/.test(r.prod) ? 'background:var(--sc-work-chip,#f0f1f3);color:var(--sc-work-muted,#5e6168)' : 'background:#e7f3ea;color:#1e6b2a'), [r.prod])]);
        });
      },
      delivery_releases: function () {
        var d0 = deliveryOf(PID);
        if (d0) { var l = d0.releases.slice().sort(function (a, b) { return (a[8] === 'Released') - (b[8] === 'Released') || d0.date(a[3]) - d0.date(b[3]); });
          return l.length ? l.map(function (x) { return dvRow([dvMain(x[0], [dvWhen(x[3]) + ' · ' + x[1]]), dvBar(x[4], x[8] === 'Not ready' ? '#ab0000' : x[8] === 'At risk' ? '#c98a12' : '#2f9e44'), E('span', 'flex:none;width:36px;text-align:right;font-size:13px', [x[4] + '%']), dvPill(x[8])]); }) : [muted(q.name + ' has no release planned.')]; }
        var rr = deliveryRows(PID).filter(function (r) { return r.rel; });
        return rr.length ? rr.map(function (r) { return dvRow([link(r.rel.key), dvMain(r.rel.title, [r.q.name]), status(r.rel.column)]); }) : [muted(q.name + ' has no release planned.')];
      },
      delivery_prs: function () {
        var d0 = deliveryOf(PID), l = d0 ? d0.prs.slice().sort(function (a, b) { return (a[8] === 'Merged') - (b[8] === 'Merged'); }) : [];
        if (!l.length) { var n0 = deliveryRows(PID).reduce(function (s0, r) { return s0 + (r.prs || 0); }, 0); return [muted(n0 ? n0 + ' open pull requests in ' + deliveryRows(PID).filter(function (r) { return r.prs; }).map(function (r) { return r.repo; }).join(', ') + '.' : 'No open pull requests.')]; }
        return l.map(function (x) { return dvRow([E('span', 'flex:none;width:52px;font-weight:700;color:var(--sc-primary,#3669a5)', ['!' + x[0]]), dvMain(x[1], [x[3] + ' · ', link(x[2]), ' · ' + x[7]]), dvDot(x[6] === 'Pass' ? 'Checks pass' : x[6] === 'Fail' ? 'Checks fail' : x[6] === 'Running' ? 'Running' : 'No checks'), dvPill(x[8])]); });
      },
      delivery_pipelines: function () {
        var d0 = deliveryOf(PID), l = d0 ? d0.runs : [], SC = { ok: ['#e7f3ea', '#1e6b2a'], fail: ['#fcedec', '#a30000'], run: ['#fff4de', '#7a4f00'], wait: ['#eaf0f7', '#234a78'], todo: ['#f0f1f3', '#5e6168'] };
        if (!l.length) return deliveryRows(PID).filter(function (r) { return !r.classic; }).map(function (r) { return dvRow([dvMain(r.repo, [r.q.name]), dvDot(r.state)]); }).concat(deliveryRows(PID).some(function (r) { return !r.classic; }) ? [] : [muted(q.name + ' delivers through cut-overs and has no pipeline.')]);
        return l.map(function (x) { return E('div', 'display:flex;flex-direction:column;gap:5px;padding:8px 0;border-top:1px solid #f1f2f4;min-width:0', [
          E('div', 'display:flex;align-items:center;gap:10px;font-size:14px', [E('span', 'font-weight:700;color:var(--sc-primary,#3669a5)', ['#' + x[0]]), E('span', 'flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [x[1] + ' · ' + x[2]]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [x[6]]), dvPill(x[5])]),
          E('div', 'display:flex;flex-wrap:wrap;gap:4px', x[3].map(function (sg) { return E('span', 'padding:0 8px;border-radius:9px;font-size:11px;font-weight:700;background:' + SC[sg[1]][0] + ';color:' + SC[sg[1]][1], [sg[0]]); })),
          E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', ['Production waits for ' + x[4].charAt(0).toLowerCase() + x[4].slice(1)])]); });
      },
      delivery_tests: function () {
        var d0 = deliveryOf(PID), l = d0 ? d0.plans : [];
        if (!l.length) { var tr = deliveryRows(PID).filter(function (r) { return r.tests !== null; }); return tr.length ? tr.map(function (r) { return dvRow([dvMain('Regression, ' + r.repo.split('/')[1], [r.q.name]), dvBar(r.tests, '#2f9e44'), E('span', 'flex:none;width:44px;text-align:right;font-size:13px', [r.tests + ' %'])]); }) : [muted(q.name + ' has no test runs yet.')]; }
        return l.map(function (x) { var cases = x[3] + x[4] + x[5] + x[6], pc = cases ? Math.round(x[3] / cases * 100) : 0;
          return dvRow([dvMain(x[0], [x[3] + ' of ' + cases + ' passed' + (x[4] ? ', ' + x[4] + ' failed' : '') + (x[5] ? ', ' + x[5] + ' blocked' : '')]), dvBar(pc, x[4] ? '#c98a12' : '#2f9e44'), E('span', 'flex:none;width:40px;text-align:right;font-size:13px', [pc + ' %']), dvPill(x[7])]); });
      }
    };
    var R = {
      custom_text: function () { return textWidget(); },
      current_sprint: function () {
        var r = run(); if (!r) return [muted(q.name + ' does not work in sprints.')];
        var a = md(r[1]), e = md(r[2]), its = inRun(), n = wdays(a, e), day = Math.min(wdays(a, TD), n), total = sum(its), done = sum(its.filter(function (it) { return it.column === 'Done'; }));
        var COLS = [['New', /^New$/], ['In development', /^(In development|On hold)$/], ['In review', /^In review$/], ['Done', /^Done$/]];
        var top = E('div', 'display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 20px', [E('p', 'margin:0;flex:1 1 320px;min-width:0;font-size:14px', [E('span', 'font-weight:600', [r[0] + ', ' + fmt(a) + ' to ' + fmt(e) + ' · ']), E('span', 'color:var(--sc-work-muted,#5e6168)', ['Goal ']), (q.goals || {})[r[0]] || '–']), lineFacts([['Day', day + ' of ' + n], ['Done', done + ' of ' + total + ' points']])]);
        var grid = E('div', 'display:grid;grid-template-columns:repeat(4,minmax(170px,1fr));gap:12px;overflow-x:auto;padding-bottom:2px', COLS.map(function (c) {
          var l = its.filter(function (it) { return c[1].test(it.column); });
          var head = E('h3', 'margin:0;display:flex;align-items:center;gap:8px;padding:8px 10px;border-radius:8px;background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);font-size:14px;font-weight:700', [E('span', 'flex:none;width:10px;height:10px;border-radius:5px;background:' + DOT[c[0]]), E('span', 'flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [c[0]]), E('span', 'padding:1px 8px;border-radius:10px;background:var(--sc-work-soft,#eef0f3);font-size:12px;font-weight:400', [sum(l) + ' pts · ' + l.length])]);
          var cards = l.map(function (it) {
            var tc = TYPEC[it.type] || '#3669a5', hold = it.column === 'On hold';
            var cd = E('a', 'display:flex;flex-direction:column;gap:2px;padding:6px 8px 6px 10px;border-radius:8px;background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-left:3px solid ' + tc + ';color:var(--sc-work-ink,#1b1c1d);text-decoration:none;min-width:0', [
              E('span', 'display:flex;justify-content:space-between;gap:6px;font-size:11px;line-height:14px', [E('span', 'font-weight:700;text-transform:uppercase;color:' + tc, [it.type]), E('span', 'color:var(--sc-work-muted,#5e6168)', [it.key])]),
              E('span', 'font-size:13px;line-height:1.25;font-weight:600', [it.title]),
              E('span', 'display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:11px;line-height:14px;color:var(--sc-work-muted,#5e6168)', [E('span', 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [hold ? E('span', 'color:#7a4f00;font-weight:700', ['On hold · ']) : null, it.assignee || 'Unassigned']), E('span', 'flex:none', [pts(it.key) + (pts(it.key) === 1 ? ' pt' : ' pts')])])]);
            cd.href = itemHref(it.key); cd.title = it.key + ' ' + it.title; return cd;
          });
          return E('div', 'display:flex;flex-direction:column;gap:6px;min-width:0', [head].concat(cards.length ? cards : [E('span', 'padding:6px 2px;font-size:12px;color:var(--sc-work-muted,#5e6168)', ['No work items'])]));
        }));
        return [top, grid];
      },
      burndown: function () {
        var B = burnData(); if (!B) return [muted(q.name + ' has no sprint running.')];
        var now = B.left[B.left.length - 1], behind = now - B.ideal, st = behind <= 0 ? ['On track', '#e7f3ea', '#1e6b2a'] : behind <= B.total * 0.25 ? ['Behind', '#fff4de', '#7a4f00'] : ['At risk', '#fcedec', '#a30000'];
        var head = E('div', 'display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px', [E('span', 'font-size:14px;font-weight:600', [B.r[0]]), pillS(st[0], st[1], st[2]), E('span', 'font-size:13px;color:var(--sc-work-muted,#5e6168)', ['day ' + B.day + ' of ' + B.days])]);
        var c = chart(150, function (W, H) {
          var L = 28, Rr = 8, Tp = 8, Bt = 22, max = Math.max(1, B.total), x = function (i) { return L + (i - 1) / (B.days - 1) * (W - L - Rr); }, y = function (v) { return Tp + (1 - v / max) * (H - Tp - Bt); };
          var sv = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Burndown of ' + B.r[0] + ': ' + now + ' of ' + B.total + ' points left on day ' + B.day, style: "display:block;font-family:var(--sc-font,'Fira Sans'),sans-serif" });
          [0, Math.round(max / 2), max].forEach(function (v) { sv.appendChild(S('line', { x1: L, x2: W - Rr, y1: y(v), y2: y(v), stroke: '#eef0f3' })); sv.appendChild(txt(L - 6, y(v) + 4, v, 'end')); });
          for (var d = 1; d <= B.days; d++) sv.appendChild(txt(x(d), H - 6, d));
          sv.appendChild(S('line', { x1: x(B.day), x2: x(B.day), y1: Tp, y2: H - Bt, stroke: '#cc0000', 'stroke-width': 1 }, [T('Today, day ' + B.day)]));
          sv.appendChild(S('line', { x1: x(1), y1: y(B.total), x2: x(B.days), y2: y(0), stroke: '#9aa0a8', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, [T('Ideal')]));
          sv.appendChild(S('polyline', { points: B.left.map(function (v, i) { return x(i + 1) + ',' + y(v); }).join(' '), fill: 'none', stroke: '#3669a5', 'stroke-width': 2 }));
          B.left.forEach(function (v, i) { sv.appendChild(S('circle', { cx: x(i + 1), cy: y(v), r: 3, fill: '#3669a5' }, [T('Day ' + (i + 1) + ': ' + v + ' points left')])); });
          return sv;
        });
        return [head, c, legend([['Points left', 'width:14px;height:2px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Ideal', 'width:14px;border-top:2px dashed #9aa0a8;display:inline-block'], ['Today', 'width:2px;height:10px;background:var(--sc-accent,#cc0000);display:inline-block']]),
          lineFacts([['Left', now + ' of ' + B.total + ' points', behind > 0 ? '#a30000' : null], ['Ideal today', String(B.ideal)], ['Done', (B.total - now) + ' points']])];
      },
      velocity: function () {
        var h = q.sprintHistory || [], r = run(); if (!h.length) return [muted('No finished sprints in the registry for ' + q.name + ' yet.')];
        var rows = h.map(function (x) { return [x[0], x[3], x[4], false]; }); if (r) rows.push([r[0], sum(inRun()), sum(inRun().filter(function (it) { return it.column === 'Done'; })), true]);
        var avg = h.reduce(function (a, x) { return a + x[4]; }, 0) / h.length, max = Math.max.apply(null, rows.map(function (x) { return x[1]; })) * 1.25;
        var c = chart(150, function (W, H) {
          var L = 24, Bt = 22, Tp = 14, bw = (W - L) / rows.length, y = function (v) { return Tp + (1 - v / max) * (H - Tp - Bt); };
          var sv = S('svg', { width: W, height: H, viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Velocity per sprint', style: "display:block;font-family:var(--sc-font,'Fira Sans'),sans-serif" });
          [0, 5, 10].filter(function (v) { return v < max; }).forEach(function (v) { sv.appendChild(S('line', { x1: L, x2: W, y1: y(v), y2: y(v), stroke: '#eef0f3' })); sv.appendChild(txt(L - 6, y(v) + 4, v, 'end')); });
          rows.forEach(function (x, i) { var w = Math.min(22, bw * 0.28), cx = L + i * bw + bw / 2, x0 = cx - w - 2;
            sv.appendChild(S('rect', { x: x0, y: y(x[1]), width: w, height: y(0) - y(x[1]), rx: 3, fill: '#b5cdea' }, [T(x[0] + ': ' + x[1] + ' points committed')]));
            sv.appendChild(S('rect', { x: cx + 2, y: y(x[2]), width: w, height: Math.max(0, y(0) - y(x[2])), rx: 3, fill: x[3] ? '#ffffff' : '#3669a5', stroke: x[3] ? '#3669a5' : 'none', 'stroke-dasharray': x[3] ? '3 2' : null }, [T(x[0] + ': ' + x[2] + ' points done' + (x[3] ? ' so far' : ''))]));
            sv.appendChild(txt(x0 + w / 2, y(x[1]) - 4, x[1])); if (!x[3] || x[2]) sv.appendChild(txt(cx + 2 + w / 2, y(x[2]) - 4, x[2]));
            sv.appendChild(txt(cx, H - 6, x[0] + (x[3] ? ' (now)' : ''))); });
          sv.appendChild(S('line', { x1: L, x2: W, y1: y(avg), y2: y(avg), stroke: '#1b1c1d', 'stroke-width': 1, 'stroke-dasharray': '4 3' }, [T('Average done ' + Math.round(avg * 10) / 10)]));
          return sv;
        });
        return [c, legend([['Committed', 'width:10px;height:10px;border-radius:2px;background:#b5cdea;display:inline-block'], ['Done', 'width:10px;height:10px;border-radius:2px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Average ' + Math.round(avg * 10) / 10, 'width:14px;border-top:2px dashed var(--sc-work-ink,#1b1c1d);display:inline-block']])];
      },
      sprint_backlog: function () {
        var order = {}; try { order = JSON.parse(localStorage.getItem('op-min-bk-order-' + PID)) || {}; } catch (e) {}
        var bks = (q.buckets || []).map(function (b) { return b[0]; }), list = [];
        bks.forEach(function (b, i) { var o = order['b:' + b] || []; own().filter(function (it) { return !it.sprint && it.column !== 'Done' && /^(User story|Task|Bug|Service request|Deliverable)$/.test(it.type) && (it.bucket === b || (!it.bucket && i === 0)); }).sort(function (x, z) { var a2 = o.indexOf(x.key), b2 = o.indexOf(z.key); return (a2 < 0 ? 999 : a2) - (b2 < 0 ? 999 : b2); }).forEach(function (it) { list.push([b, it]); }); });
        if (!list.length) return [muted('Nothing waits in a backlog bucket of ' + q.name + '.')];
        return list.slice(0, 6).map(function (x) { return row([link(x[1].key), title(x[1].title), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168);white-space:nowrap', [x[0] + ' · ' + pts(x[1].key) + ' pts'])]); }).concat([more(mod('backlogs'), 'Open Backlogs')]);
      },
      team_members: function () {
        var team = q.team || Object.keys(pplOf(own())).map(function (n) { return [n, n === q.lead ? 'Lead' : 'Member']; }), r = run(), its = r ? inRun() : openOwn();
        return team.map(function (m) { var mine = its.filter(function (it) { return it.assignee === m[0]; }); return row([avatar(m[0]), E('span', 'flex:1 1 auto;display:flex;flex-direction:column;line-height:1.3;min-width:0', [E('span', 'font-weight:600', [m[0]]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [m[1]])]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168);white-space:nowrap', [mine.length ? mine.map(function (it) { return it.key; }).join(', ') : 'no work items' + (r ? ' in ' + r[0] : '')])]); }).concat([more(mod('members'), 'Open Members')]);
      },
      delivers_for: function () {
        var out = [], p = q.parent ? project(q.parent) : null; while (p) { out.push(row([E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168);min-width:90px', [p.kind]), (function () { var a = E('a', 'font-weight:600;color:var(--sc-primary,#3669a5);text-decoration:none', [p.name]); a.href = projectHref(p.id); return a; })(), E('span', 'margin-left:auto;font-size:12px;color:var(--sc-work-muted,#5e6168)', [p.status || ''])])); p = p.parent ? project(p.parent) : null; }
        var eps = own().filter(function (it) { return it.type === 'Epic'; });
        eps.forEach(function (ep) { var pe = ep.parent && item(ep.parent); out.push(row([link(ep.key), title(ep.title + (pe ? ', under ' + pe.key + ' of ' + (project(pe.project) || {}).name : '')), status(ep.column)])); });
        return out.length ? out : [muted(q.name + ' delivers for no other project.')];
      },
      impediments: function () {
        var l = openOwn().filter(function (it) { return it.type === 'Bug' || it.column === 'On hold' || /^(Risk|Issue)$/.test(it.type); });
        var dp = (REG.deps || []).filter(function (d) { var n = item(d.need); return n && String(n.project) === String(PID) && d.state !== 'Done'; });
        var out = l.map(function (it) { return row([link(it.key), E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.3', [E('span', '', [it.title]), it.desc ? E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [it.desc]) : null]), status(it.column)]); });
        dp.forEach(function (d) { out.push(row([link(d.need), E('span', 'flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.3', [E('span', '', ['needs ' + d.from + ' of ' + d.owner + ' by ' + fmt(md(d.by))]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [d.note || ''])]), E('span', 'font-size:12px;font-weight:700;color:' + (d.state === 'At risk' ? '#a30000' : '#3d4047'), [d.state])])); });
        return out.length ? out : [muted('Nothing stands in the way of ' + q.name + ': no open bugs, work on hold, risks or late dependencies.')];
      },
      coming_up: function () { return meetingList(3); },
      meetings: function () { return meetingList(5); },
      meetings_calendar: function () { return meetingWeek(); },
      status: function () {
        var l = openOwn(), cols = ['New', 'In development', 'In review', 'On hold'], max = Math.max(1, l.length);
        return cols.map(function (c) { var n = l.filter(function (it) { return it.column === c; }); return row([E('span', 'flex:none;width:120px', [status(c)]), E('span', 'flex:1 1 auto;height:8px;border-radius:4px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block', [E('span', 'display:block;height:100%;width:' + (n.length / max * 100) + '%;background:' + DOT[c])]), E('span', 'flex:none;width:90px;text-align:right;font-size:13px', [n.length + (n.length === 1 ? ' item' : ' items')])]); }).concat([muted(l.length + ' open work items in ' + q.name + '.'), more(mod('workitems'), 'Open Work items')]);
      },
      work_table: function () {
        var l = openOwn().sort(function (a, b) { return (due(a.due) || 9e15) - (due(b.due) || 9e15); });
        if (!l.length) return [muted('No open work items.')];
        return l.slice(0, 8).map(function (it) { return row([link(it.key), title(it.title), E('span', 'flex:none;font-size:11px;font-weight:700;text-transform:uppercase;color:' + (TYPEC[it.type] || '#3d4047'), [it.type]), E('span', 'flex:none;width:96px;font-size:12px;color:var(--sc-work-muted,#5e6168);text-align:right', [it.assignee || 'Unassigned']), E('span', 'flex:none;width:60px;font-size:12px;text-align:right', [fmt(due(it.due))])]); }).concat([muted(l.length > 8 ? 'The first 8 of ' + l.length + ', by due date.' : ''), more(mod('workitems'), 'Open Work items')]);
      },
      overdue: function () {
        var l = openOwn().filter(function (it) { var d = due(it.due); return d && d < TD; });
        if (l.length) return l.map(function (it) { return itemRow(it, E('span', 'flex:none;font-size:12px;color:var(--sc-accent-deep,#a30000)', [fmt(due(it.due))])); });
        var next = openOwn().filter(function (it) { return due(it.due); }).sort(function (a, b) { return due(a.due) - due(b.due); }).slice(0, 3);
        return [muted('Nothing in ' + q.name + ' is past its due date. Due next:')].concat(next.map(function (it) { return itemRow(it, E('span', 'flex:none;font-size:12px;color:var(--sc-work-text,#3d4047)', [fmt(due(it.due), true)])); }));
      },
      hierarchy: function () {
        var chain = [], p = q; while (p) { chain.unshift(p); p = p.parent ? project(p.parent) : null; }
        var out = chain.map(function (c, i) { var a = E('a', 'color:' + (String(c.id) === String(PID) ? '#1b1c1d;font-weight:700' : '#3669a5') + ';text-decoration:none', [c.name]); a.href = projectHref(c.id); return row([E('span', 'flex:none;width:' + (i * 16) + 'px'), a, E('span', 'margin-left:auto;font-size:12px;color:var(--sc-work-muted,#5e6168)', [c.kind])]); });
        subprojects(PID).forEach(function (c) { var a = E('a', 'color:var(--sc-primary,#3669a5);text-decoration:none', [c.name]); a.href = projectHref(c.id); out.push(row([E('span', 'flex:none;width:' + (chain.length * 16) + 'px'), a, E('span', 'margin-left:auto;font-size:12px;color:var(--sc-work-muted,#5e6168)', [c.kind])])); });
        return out;
      },
      dependencies: function () {
        var mine = {}; own().forEach(function (it) { mine[it.key] = 1; });
        var l = (REG.deps || []).filter(function (d) { return mine[d.need] || mine[d.from]; });
        if (!l.length) return [muted('No work of ' + q.name + ' waits on other work, or the other way round.')];
        return l.map(function (d) { return row([link(d.need), E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', ['needs']), link(d.from), title(' by ' + fmt(md(d.by)) + ' · ' + (d.note || '')), E('span', 'flex:none;font-size:12px;font-weight:700;color:' + (d.state === 'At risk' ? '#a30000' : '#1e6b2a'), [d.state])]); });
      },
      milestones: function () {
        var l = own().filter(function (it) { return it.type === 'Milestone' && it.column !== 'Done'; }), from = q.name, p = q;
        while (!l.length && p.parent) { p = project(p.parent); l = itemsOf(p.id, false).filter(function (it) { return it.type === 'Milestone' && it.column !== 'Done'; }); from = p.name; }
        if (!l.length) return [muted('No milestones ahead.')];
        return [muted(from === q.name ? 'Of ' + q.name : q.name + ' has none of its own; those of ' + from + ':')].concat(l.sort(function (a, b) { return (due(a.due) || 9e15) - (due(b.due) || 9e15); }).slice(0, 5).map(function (it) { return itemRow(it, E('span', 'flex:none;font-size:12px', [fmt(due(it.due), true)])); }));
      },
      board: function () {
        var l = openOwn(), cols = ['New', 'In development', 'In review', 'On hold'];
        return [E('div', 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px', cols.map(function (c) { var n = l.filter(function (it) { return it.column === c; });
          return E('div', 'display:flex;flex-direction:column;gap:4px;padding:6px;border-radius:6px;background:var(--sc-work-ground,#f5f6f8);min-width:0', [E('span', 'font-size:12px;font-weight:700', [c + ' · ' + n.length])].concat(n.slice(0, 6).map(function (it) { var a = E('a', 'display:block;padding:4px 6px;border-radius:4px;background:#ffffff;border-left:3px solid ' + (TYPEC[it.type] || '#3669a5') + ';font-size:12px;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [it.key + ' ' + it.title]); a.href = itemHref(it.key); return a; }))); })),
          more('OpMinProjectBoard' + ext() + '?p=' + PID, 'Open Boards')];
      },
      roadmap: function () {
        var l = own().filter(function (it) { return /^(Epic|Feature|Milestone|Deliverable)$/.test(it.type) && due(it.due); }).sort(function (a, b) { return due(a.due) - due(b.due); });
        if (!l.length) return [muted('Nothing on the roadmap of ' + q.name + '.')];
        var first = new Date(TD.getFullYear(), TD.getMonth(), 1), months = 6, W = 100 / months;
        var head = E('div', 'display:flex;font-size:11px;color:var(--sc-work-muted,#5e6168);margin-left:150px', []); for (var i = 0; i < months; i++) { var m = new Date(first.getFullYear(), first.getMonth() + i, 1); head.appendChild(E('span', 'flex:1;border-left:1px solid var(--sc-work-soft,#eef0f3);padding-left:4px', [MO[m.getMonth()] + (m.getMonth() === 0 ? ' ' + m.getFullYear() : '')])); }
        return [head].concat(l.slice(0, 7).map(function (it) {
          var d = due(it.due), pos = ((d.getFullYear() - first.getFullYear()) * 12 + d.getMonth() - first.getMonth() + d.getDate() / 31) * W;
          var start = it.type === 'Milestone' ? pos : Math.max(0, pos - (it.type === 'Epic' ? 4 : 1.5) * W);
          return E('div', 'display:flex;align-items:center;gap:0;padding:4px 0;border-top:1px solid #f1f2f4;font-size:13px', [E('span', 'flex:none;width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', [link(it.key), ' ' + it.title]), E('span', 'position:relative;flex:1;height:14px', [pos > 100 ? E('span', 'position:absolute;right:0;font-size:11px;color:var(--sc-work-muted,#5e6168)', [fmt(d) + ' →']) : E('span', 'position:absolute;top:2px;height:10px;border-radius:5px;left:' + Math.min(start, 99) + '%;width:' + Math.max(1.5, Math.min(100, pos) - Math.min(start, 99)) + '%;background:' + (TYPEC[it.type] || '#3669a5'), [])])]); })).concat([more('OpMinProjectModule' + ext() + '?p=' + PID + '&m=roadmaps', 'Open Roadmaps')]);
      },
      calendar: function () {
        var l = openOwn().filter(function (it) { return due(it.due); }).sort(function (a, b) { return due(a.due) - due(b.due); }), by = {};
        l.forEach(function (it) { var d = due(it.due), k = MO[d.getMonth()] + ' ' + d.getFullYear(); (by[k] = by[k] || []).push(it); });
        var out = []; Object.keys(by).slice(0, 4).forEach(function (k) { out.push(E('span', 'margin-top:6px;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', [k + ' · ' + by[k].length])); by[k].slice(0, 4).forEach(function (it) { out.push(itemRow(it, E('span', 'flex:none;font-size:12px;color:var(--sc-work-text,#3d4047)', [fmt(due(it.due), true)]))); }); });
        return out.length ? out : [muted('No work items with a date.')];
      },
      risks: function () {
        var l = openOwn().filter(function (it) { return /^(Risk|Issue)$/.test(it.type); }), from = q.name, p = q;
        if (!l.length) { var par = q.parent && project(q.parent); var pl = par ? itemsOf(par.id, false).filter(function (it) { return /^(Risk|Issue)$/.test(it.type) && it.column !== 'Done'; }) : []; if (!pl.length) return [muted('No open risks or issues in ' + q.name + '.')]; return [muted(q.name + ' has no open risks or issues of its own; those of ' + par.name + ':')].concat(pl.map(function (it) { return itemRow(it, E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', [it.assignee || ''])); })); }
        return l.map(function (it) { return itemRow(it, E('span', 'flex:none;font-size:12px;color:var(--sc-work-muted,#5e6168)', [it.assignee || ''])); });
      },
      members: function () {
        var ppl = pplOf(deepItems()), team = {}; (q.team || []).forEach(function (m) { team[m[0]] = m[1]; });
        var names = Object.keys(team).concat(Object.keys(ppl).filter(function (n) { return !team[n]; }));
        return names.map(function (n) { var l = (ppl[n] || []).filter(function (it) { return it.column !== 'Done'; }); return row([avatar(n), E('span', 'flex:1 1 auto;display:flex;flex-direction:column;line-height:1.3', [E('span', 'font-weight:600', [n]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [team[n] || (n === q.lead ? 'Lead' : 'Works on its items')])]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [l.length + ' open'])]); }).concat([more(mod('members'), 'Open Members')]);
      },
      project_hours: function () {
        // as Hours draws last week: per person and weekday, against their capacity
        var ppl = pplOf(deepItems()), names = Object.keys(ppl).sort();
        if (!names.length) return [muted('No hours logged.')];
        return names.map(function (n) { var cap = 16 + hsh(n + 'c') % 25, logged = [0, 1, 2, 3, 4].reduce(function (a, i) { return a + hsh(n + i) % 9; }, 0);
          return row([avatar(n), E('span', 'flex:none;width:120px', [n]), E('span', 'flex:1 1 auto;height:8px;border-radius:4px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block', [E('span', 'display:block;height:100%;width:' + Math.min(100, logged / cap * 100) + '%;background:' + (logged > cap ? '#cc0000' : '#3669a5'))]), E('span', 'flex:none;width:90px;text-align:right;font-size:13px', [logged + ' of ' + cap + ' h'])]); }).concat([muted('Logged last week, against each person\'s capacity.'), more(mod('hours'), 'Open Hours')]);
      },
      budget_per_project: function () {
        // as Budgets draws a team: its hours booked on what it delivers for, at € 95 an hour
        var forP = {}; deepItems().forEach(function (it) { var an = ancestors(it.key), top = an[0] || it.parent, t = top && item(top), q2 = t ? (project(t.project) || {}).name : null; if (q2 && q2 !== q.name) forP[q2] = (forP[q2] || 0) + 2 + hsh(it.key) % 5; });
        var ks = Object.keys(forP);
        var eur = function (v) { return v >= 1000 ? '€ ' + (Math.round(v / 10) / 100).toFixed(2) + 'm' : '€ ' + v + 'k'; };
        var fr = [q].concat(subprojects(PID)).map(function (x) { return financeOf(x.id); }).filter(Boolean);
        if (fr.length) return fr.map(function (f) {
          var sc = Math.max(f.budget, f.forecast) * 1.05, over = f.left < 0, c = { 'On track': ['#e7f3ea', '#1e6b2a'], Tight: ['#fff4de', '#7a4f00'], 'Over budget': ['#fcedec', '#a30000'] }[f.state];
          var barW = E('span', 'flex:none;position:relative;width:90px;height:8px;border-radius:4px;background:var(--sc-work-soft,#eef0f3)', [E('span', 'position:absolute;left:0;top:0;bottom:0;border-radius:4px;width:' + (f.forecast / sc * 100) + '%;background:' + (over ? '#ab0000' : '#b5cdea')), E('span', 'position:absolute;left:0;top:0;bottom:0;border-radius:4px;width:' + (f.spent / sc * 100) + '%;background:var(--sc-primary,#3669a5)'), E('span', 'position:absolute;top:-3px;bottom:-3px;width:2px;background:var(--sc-work-ink,#1b1c1d);left:calc(' + (f.budget / sc * 100) + '% - 1px)')]);
          return row([title((project(f.id) || {}).name), E('span', 'flex:none;font-size:13px;color:var(--sc-work-text,#3d4047)', [eur(f.spent) + ' of ' + eur(f.budget)]), barW, E('span', 'flex:none;font-size:13px;font-weight:600;color:' + (over ? '#a30000' : '#1e6b2a'), [(over ? '−' : '') + eur(Math.abs(f.left))]), pillS(f.state, c[0], c[1])]);
        }).concat(fr.filter(function (f) { return f.why && f.left < 0; }).map(function (f) { return muted((project(f.id) || {}).name + ' is forecast ' + eur(-f.left) + ' over its budget for 2026: ' + f.why.charAt(0).toLowerCase() + f.why.slice(1) + '.'); }));
        if (!/team/i.test(q.kind || '') || !ks.length) return [muted('See Budgets for the budget of ' + q.name + '.'), more(mod('budgets'), 'Open Budgets')];
        return [muted(q.name + ' has no budget of its own; its hours count for what it delivers for.')].concat(ks.map(function (k) { return row([title(k), E('span', 'flex:none;font-size:13px', [forP[k] * 8 + ' h']), E('span', 'flex:none;font-size:13px;color:var(--sc-work-muted,#5e6168)', ['€ ' + Math.round(forP[k] * 8 * 95 / 100) / 10 + 'k'])]); })).concat([more(mod('budgets'), 'Open Budgets')]);
      },
      attributes: function () {
        var p = q.parent && project(q.parent);
        return [['Kind', q.kind], ['Way of working', q.way], ['Lead', q.lead], ['Status', q.status], ['Part of', p ? p.name : '–'], ['Home team', q.dg], ['Sprint', run() ? run()[0] + ', ' + fmt(md(run()[1])) + ' to ' + fmt(md(run()[2])) : '–']].filter(function (x) { return x[1]; }).map(function (x) { return row([E('span', 'flex:none;width:120px;color:var(--sc-work-muted,#5e6168)', [x[0]]), title(x[1])]); });
      },
      description: function () {
        var w = (q.wiki || [])[0], first = w && (w[1] || []).filter(function (b) { return b[0] === 'p'; })[0];
        return [E('p', 'margin:0;font-size:14px;line-height:1.55', [q.desc || '']), first ? E('p', 'margin:0;font-size:14px;line-height:1.55;color:var(--sc-work-text,#3d4047)', [first[1]]) : null, E('p', 'margin:0;font-size:13px;color:var(--sc-work-muted,#5e6168)', [q.kind + ' · ' + (q.way || '') + ' · lead ' + q.lead])];
      },
      news: function () {
        // the news the data gives: sprints that ended and started, with their goal and result
        var out = [], h = q.sprintHistory || [], r = run();
        if (r) out.push([md(r[1]), r[0] + ' started', (q.goals || {})[r[0]] || '']);
        h.slice().reverse().forEach(function (x) { out.push([md(x[2]), x[0] + ' closed: goal ' + x[5].toLowerCase(), x[4] + ' of ' + x[3] + ' points done. ' + x[6]]); });
        if (!out.length) return [muted('No news of ' + q.name + ' yet.')];
        return out.slice(0, 4).map(function (n) { return row([E('span', 'flex:none;width:60px;font-size:12px;color:var(--sc-work-muted,#5e6168)', [fmt(n[0])]), E('span', 'flex:1 1 auto;display:flex;flex-direction:column;line-height:1.35', [E('span', 'font-weight:600', [n[1]]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [n[2]])])], ';align-items:flex-start'); });
      },
      wiki_page: function () {
        var w = (q.wiki || [])[0]; if (!w) return [muted(q.name + ' has no wiki page yet.')];
        var out = [E('strong', 'font-size:15px', [w[0]])];
        (w[1] || []).forEach(function (b) { if (b[0] === 'p') out.push(E('p', 'margin:0;font-size:14px;line-height:1.55', [b[1]])); if (b[0] === 'ul') out.push(E('ul', 'margin:0;padding-left:18px;font-size:14px;line-height:1.6', b[1].map(function (t) { return E('li', '', [t]); }))); });
        return out.concat([more(mod('wiki'), 'Open Wiki')]);
      }
    };
    var WIDE = { current_sprint: 8, board: 8, work_table: 8, roadmap: 8, meetings_calendar: 8 };
    var HEADLINK = { delivery_overview: ['delivery', 'Delivery'], delivery_releases: ['delivery', 'Delivery'], delivery_prs: ['delivery', 'Delivery'], delivery_pipelines: ['delivery', 'Delivery'], delivery_tests: ['delivery', 'Delivery'], current_sprint: ['sprints', 'Sprints'], burndown: ['sprints', 'Sprints'], velocity: ['sprints', 'Sprints'], sprint_backlog: ['backlogs', 'Backlogs'], team_members: ['members', 'Members'], members: ['members', 'Members'], impediments: ['workitems', 'Work items'], coming_up: ['meetings', 'Meetings'], meetings: ['meetings', 'Meetings'], meetings_calendar: ['meetings', 'Meetings'], status: ['workitems', 'Work items'], work_table: ['workitems', 'Work items'], overdue: ['workitems', 'Work items'], dependencies: ['workitems', 'Work items'], roadmap: ['roadmaps', 'Roadmaps'], calendar: ['roadmaps', 'Roadmaps'], milestones: ['roadmaps', 'Roadmaps'], project_hours: ['hours', 'Hours'], budget_per_project: ['budgets', 'Budgets'], wiki_page: ['wiki', 'Wiki'], description: ['wiki', 'Wiki'], risks: ['logs', 'Logs'], activity: ['activity', 'Activity'], news: ['activity', 'Activity'] };
    function headLink(w, k) {
      var hd = w.firstElementChild, L2 = HEADLINK[k]; if (!hd || !L2 || hd.querySelector('[data-head-link]')) return;
      var a = E('a', 'margin-left:auto;font-size:14px;font-weight:700;color:var(--sc-link, var(--sc-primary,#3669a5));text-decoration:none', [L2[1]]); a.href = k === 'board' ? 'OpMinProjectBoard' + ext() + '?p=' + PID : mod(L2[0]); a.setAttribute('data-head-link', ''); hd.appendChild(a);
    }
    Object.keys(DVR).forEach(function (k) { R[k] = DVR[k]; });
    function refit(node) { setTimeout(function () { var w = node.closest && node.closest('.op-w'), g = document.querySelector('.op-widgets'); if (w && g && g.opFit) g.opFit(w); }, 0); }
    function draw(body) {
      if (body.querySelector('[contenteditable="true"]')) return;
      var k = body.getAttribute('data-wfill'); body.innerHTML = '';
      try { R[k]().forEach(function (n) { if (n) body.appendChild(n); }); } catch (e) { body.appendChild(muted('This widget could not be drawn.')); }
      refit(body);
    }
    // the page's own blocks for the sprint, the team and the impediments are drawn from the data as well, under their
    // own head, so the page and Add widget show the same
    var OWN = { current_sprint: 1, team_members: 1, impediments: 1 };
    function fill() {
      // no widget has a subtitle (16 November 2026), also those the page draws itself (Dependencies)
      Array.prototype.forEach.call(document.querySelectorAll('.op-widgets > .op-w:not([data-key])'), function (w) {
        var hd1 = w.firstElementChild, sb = hd1 && hd1.querySelector('h2 + span, h3 + span'); if (sb && !sb.querySelector('a, button, svg') && /13px/.test(sb.getAttribute('style') || '')) sb.remove();
      });
      Array.prototype.forEach.call(document.querySelectorAll('.op-widgets > .op-w[data-key]'), function (w) {
        var k = w.getAttribute('data-key'), g = w.querySelector('.op-pw-generic');
        // no widget has a subtitle (16 November 2026): the line of text under its title goes
        var hd0 = w.firstElementChild, sub = hd0 && hd0.querySelector('h2 + span, h3 + span');
        if (sub && !sub.querySelector('a, button, svg') && /13px/.test(sub.getAttribute('style') || '')) sub.remove();
        if (!g && OWN[k] && R[k] && !w.querySelector('[data-wfill]') && w.children.length) {
          var head = w.firstElementChild;
          Array.prototype.slice.call(w.children, 1).forEach(function (c) { if (!/op-rz|resize/i.test(c.className || '')) c.remove(); });
          var nb = document.createElement('div'); nb.className = 'op-pw-body'; nb.style.cssText = 'padding:12px 20px 16px;display:flex;flex-direction:column;gap:4px'; nb.setAttribute('data-wfill', k); w.appendChild(nb); draw(nb);
          return;
        }
        if (!g || !R[k]) return;
        if (w.querySelector('[data-wfill]')) return;
        var body = g.parentNode; body.setAttribute('data-wfill', k); body.style.cssText += ';display:flex;flex-direction:column;gap:6px'; draw(body); headLink(w, k);
        if (WIDE[k] && !/span (8|12)/.test(w.style.gridColumn)) w.style.gridColumn = 'span ' + WIDE[k];
      });
    }
    // a change to a work item (here or on another page) draws the widgets again
    function liveFit(n) { var g = document.querySelector('.op-widgets'); if (g && g.opFit) Array.prototype.forEach.call(document.querySelectorAll('[data-wfill]'), refit); else if (n < 60) setTimeout(function () { liveFit(n + 1); }, 100); }
    function startW() { if (!document.querySelector('.op-widgets')) return setTimeout(startW, 100); fill(); liveFit(0); new MutationObserver(fill).observe(document.querySelector('.op-widgets'), { childList: true }); on(function () { Array.prototype.forEach.call(document.querySelectorAll('[data-wfill]'), draw); }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startW); else startW();
  })();

  // ---- A search on the ministry's Capacity (15 November 2026, ADR 0039), left of the Filter: as you type it keeps the
  // rows of the tab that shows that hold the words, a project with the projects above it, a person or team with their
  // details; what you typed stays when you change tabs.
  (function () {
    if (!MIN || !/OpMinResources\./.test(location.pathname)) return;
    var css = document.createElement('style'); css.textContent = '.op-cap-nomatch{display:none!important}'; document.head.appendChild(css);
    var q = '';
    function lists(pn) {
      // the rows of a list drawn with divs: each row of cells (seven or more), taken with the box around it up to the
      // list it sits in, so a person's details go with them; the head, the first in its list, stays
      var out = [];
      Array.prototype.forEach.call(pn.querySelectorAll('section div'), function (d) {
        if (d.children.length < 7 || d.closest('table')) return;
        var b = d; while (b.parentElement && b.parentElement.children.length <= 3 && b.parentElement.tagName !== 'SECTION') b = b.parentElement;
        if (b.parentElement && b.parentElement.children.length > 3 && b !== b.parentElement.firstElementChild && out.indexOf(b) === -1 && !out.some(function (o) { return o.contains(b); })) out.push(b);
      });
      return out;
    }
    function apply() {
      Array.prototype.forEach.call(document.querySelectorAll('main [role="tabpanel"]'), function (pn) {
        if (pn.id === 'panel-mine') return;
        var trs = Array.prototype.slice.call(pn.querySelectorAll('tbody tr'));
        if (trs.length) {
          var keep = trs.map(function (tr) { return !q || tr.textContent.toLowerCase().indexOf(q) !== -1; });
          // a project keeps the projects above it in the tree (by data-level, else by indent)
          var lvl = trs.map(function (tr) { var l = tr.getAttribute('data-level'); if (l !== null) return +l; var c = tr.cells[0]; return c ? parseFloat(getComputedStyle(c).paddingLeft) || 0 : 0; });
          if (q) for (var i = 0; i < trs.length; i++) if (keep[i] && !trs[i].__anc) { var need = lvl[i]; for (var j = i - 1; j >= 0 && need > lvl[0] - 0.1; j--) if (lvl[j] < need) { keep[j] = true; need = lvl[j]; } }
          trs.forEach(function (tr, i) { tr.classList.toggle('op-cap-nomatch', !keep[i]); });
        }
        lists(pn).forEach(function (r) { r.classList.toggle('op-cap-nomatch', !!q && r.textContent.toLowerCase().indexOf(q) === -1); });
      });
    }
    function start() {
      var fb = document.querySelector('main .op-filter-btn'); if (!fb) return setTimeout(start, 100);
      var host = fb.closest('span[style*="position: relative"]') || fb; if (document.querySelector('[data-cap-search]')) return;
      var box = document.createElement('span'); box.setAttribute('data-cap-search', ''); box.style.cssText = 'position:relative;display:inline-flex;width:300px;max-width:100%';
      box.innerHTML = '<span aria-hidden="true" style="position:absolute;left:12px;top:12px;display:flex"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5e6168" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.35-4.35"></path></svg></span>';
      var inp = document.createElement('input'); inp.type = 'search'; inp.placeholder = 'Search people, teams or projects'; inp.setAttribute('aria-label', 'Search capacity');
      inp.style.cssText = "width:100%;height:40px;box-sizing:border-box;padding:0 12px 0 36px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);background:#ffffff;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
      box.appendChild(inp); host.parentNode.insertBefore(box, host);
      inp.addEventListener('input', function () { q = inp.value.trim().toLowerCase(); apply(); });
      var busy = false; new MutationObserver(function () { if (!q || busy) return; busy = true; setTimeout(function () { apply(); busy = false; }, 0); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  // ---- A search on the ministry's Timelines (15 November 2026, ADR 0039), left of the Filter: as you type it keeps the
  // rows that hold the words, with the rows above them (their project and parents), on every tab; Filter and search
  // work together. What you typed stays when you change tabs.
  (function () {
    if (!MIN || !/OpMinTimelines\./.test(location.pathname)) return;
    var st = document.createElement('style'); st.textContent = '.op-tl-nomatch{display:none!important}'; document.head.appendChild(st);
    function rows() { return Array.prototype.slice.call(document.querySelectorAll('[data-panel] .op-tl-row, [data-panel] tr[data-wi-row]')); }
    function keyOf(r) { return r.getAttribute('data-tl-key') || r.getAttribute('data-wi-row') || ''; }
    var q = '';
    function apply() {
      var all = rows(), keep = {};
      if (q) all.forEach(function (r) { if (r.textContent.toLowerCase().indexOf(q) !== -1) { keep[keyOf(r)] = 1; (r.getAttribute('data-anc') || '').split(/\s+/).forEach(function (a) { if (a) keep[a] = 1; }); } });
      all.forEach(function (r) { r.classList.toggle('op-tl-nomatch', !!q && !keep[keyOf(r)]); });
    }
    function start() {
      var fb = document.querySelector('main .op-filter-btn'); if (!fb) return setTimeout(start, 100);
      var host = fb.parentElement; if (host.parentNode.querySelector('[data-tl-search]')) return;
      var box = document.createElement('span'); box.setAttribute('data-tl-search', ''); box.style.cssText = 'position:relative;display:inline-flex;width:300px;max-width:100%';
      box.innerHTML = '<span aria-hidden="true" style="position:absolute;left:12px;top:12px;display:flex"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5e6168" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.35-4.35"></path></svg></span>';
      var inp = document.createElement('input'); inp.type = 'search'; inp.placeholder = 'Search projects or work items'; inp.setAttribute('aria-label', 'Search the timeline');
      inp.style.cssText = "width:100%;height:40px;box-sizing:border-box;padding:0 12px 0 36px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);background:#ffffff;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
      box.appendChild(inp); host.parentNode.insertBefore(box, host);
      inp.addEventListener('input', function () { q = inp.value.trim().toLowerCase(); apply(); });
      // rows drawn again (a tab, folding, the Filter) are searched again
      new MutationObserver(function () { if (q) apply(); }).observe(document.querySelector('main') || document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  })();

  // ---- The welcome text is yours to edit (9 November 2026, ADR 0039): a click on the title or the text (not on a link)
  // makes them editable in place, links staying; a click elsewhere saves them in this browser, Escape leaves them, and
  // Use the administrator's text brings the original back (10 November 2026: no Edit button).
  (function () {
    var KEY = 'op-home-welcome';
    function startWelcome() {
      var sec = document.querySelector('section[aria-labelledby="h-welcome"]'); if (!sec) return;
      var h = sec.querySelector('#h-welcome'), body = h.parentNode.nextElementSibling; if (!body) return;
      var orig = { title: h.textContent, html: body.innerHTML }, mine = null, bar = null, editing = false;
      try { mine = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
      var note = h.parentNode.querySelector('span');
      function show() { var t = mine || orig; h.textContent = t.title; body.innerHTML = t.html; if (note) note.textContent = mine ? 'Your own text' : 'From the administrator'; }
      // Editing as in OpenProject's own text fields (10 November 2026): a toolbar above a framed text, Cancel and Save
      // under it. The title is edited in place.
      [h, body].forEach(function (x) { x.style.cursor = 'text'; x.title = 'Click to edit'; x.style.borderRadius = '4px'; });
      var TOOLS = [
        ['bold', 'Bold', '<b style="font:700 15px var(--sc-font,Fira Sans),sans-serif">B</b>'],
        ['italic', 'Italic', '<i style="font:italic 400 15px Georgia,serif">I</i>'],
        ['strikeThrough', 'Strikethrough', '<s style="font:400 15px var(--sc-font,Fira Sans),sans-serif">S</s>'],
        ['code', 'Code', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m8 7-5 5 5 5M16 7l5 5-5 5"/></svg>'],
        ['link', 'Link', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/></svg>'],
        ['|'],
        ['insertUnorderedList', 'Bulleted list', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6h12M9 12h12M9 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>'],
        ['insertOrderedList', 'Numbered list', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 6h11M10 12h11M10 18h11M4 4v4M3 18h3l-3 3h3M3 11h2.5l-2.5 3h3"/></svg>'],
        ['quote', 'Block quote', '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 18h5l2-5V6H4v7h3zM13 18h5l2-5V6h-7v7h3z"/></svg>'],
        ['|'],
        ['undo', 'Undo', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3"/></svg>'],
        ['redo', 'Redo', '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3"/></svg>']
      ];
      var tools = null, actions = null, before = null;
      function stop() {
        editing = false; h.contentEditable = 'false'; body.contentEditable = 'false';
        h.style.outline = ''; if (before !== null) body.style.cssText = before;
        if (tools) { tools.remove(); tools = null; } if (actions) { actions.remove(); actions = null; }
      }
      function save() { mine = { title: h.textContent.trim() || orig.title, html: body.innerHTML }; if (mine.title === orig.title && mine.html === orig.html) mine = null; try { if (mine) localStorage.setItem(KEY, JSON.stringify(mine)); else localStorage.removeItem(KEY); } catch (e) {} stop(); show(); }
      function esc(t) { return t.replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
      function run(cmd) {
        body.focus(); try { document.execCommand('styleWithCSS', false, true); } catch (e) {}
        if (cmd === 'code') document.execCommand('insertHTML', false, '<code style="font:13px Consolas,monospace;background:var(--sc-work-chip,#f0f1f3);padding:1px 4px;border-radius:3px">' + esc(String(window.getSelection() || '') || 'code') + '</code>');
        else if (cmd === 'link') { var url = window.prompt('Link to', 'https://'); if (url) document.execCommand('createLink', false, url); }
        else if (cmd === 'quote') document.execCommand('formatBlock', false, 'blockquote');
        else document.execCommand(cmd, false, null);
      }
      function start(target) {
        if (editing) return; editing = true; before = body.style.cssText;
        h.contentEditable = 'true'; h.style.outline = '1px dashed var(--sc-primary,#3669a5)'; h.style.outlineOffset = '4px';
        body.contentEditable = 'true';
        body.style.cssText = before + ';margin:0 20px;padding:14px 16px;border:1px solid var(--sc-primary,#3669a5);border-radius:0 0 6px 6px;outline:none;min-height:120px';
        tools = document.createElement('div'); tools.setAttribute('role', 'toolbar'); tools.setAttribute('aria-label', 'Text formatting');
        tools.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:2px;margin:14px 20px 0;padding:4px 6px;border:1px solid #c9ccd1;border-bottom:0;border-radius:6px 6px 0 0;background:#ffffff';
        TOOLS.forEach(function (t) {
          if (t[0] === '|') { var sep = document.createElement('span'); sep.style.cssText = 'width:1px;height:20px;background:#d5d8dc;margin:0 6px'; tools.appendChild(sep); return; }
          var btn = document.createElement('button'); btn.type = 'button'; btn.title = t[1]; btn.setAttribute('aria-label', t[1]); btn.innerHTML = t[2];
          btn.style.cssText = 'width:32px;height:32px;border:0;border-radius:4px;background:transparent;color:var(--sc-work-ink,#1b1c1d);display:inline-flex;align-items:center;justify-content:center;cursor:pointer';
          btn.addEventListener('mouseenter', function () { btn.style.background = '#eef0f3'; }); btn.addEventListener('mouseleave', function () { btn.style.background = 'transparent'; });
          btn.addEventListener('mousedown', function (e) { e.preventDefault(); }); btn.addEventListener('click', function () { run(t[0]); });
          tools.appendChild(btn);
        });
        actions = document.createElement('div'); actions.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;padding:12px 20px 16px';
        var btnCss = 'height:36px;padding:0 16px;border-radius:6px;font:400 14px var(--sc-font,Fira Sans),sans-serif;cursor:pointer;';
        if (mine) { var r = document.createElement('button'); r.type = 'button'; r.textContent = 'Use the administrator’s text'; r.style.cssText = 'margin-right:auto;border:0;background:none;padding:0;font:600 13px var(--sc-font,Fira Sans),sans-serif;color:var(--sc-primary,#3669a5);cursor:pointer'; r.addEventListener('click', function () { mine = null; try { localStorage.removeItem(KEY); } catch (er) {} stop(); show(); }); actions.appendChild(r); }
        var cancel = document.createElement('button'); cancel.type = 'button'; cancel.textContent = 'Cancel'; cancel.style.cssText = btnCss + 'border:1px solid #c9ccd1;background:var(--sc-work-ground,#f5f6f8);color:var(--sc-work-ink,#1b1c1d)';
        cancel.addEventListener('click', function () { stop(); show(); });
        var ok = document.createElement('button'); ok.type = 'button'; ok.textContent = 'Save'; ok.style.cssText = btnCss + 'border:1px solid #1e7a34;background:#1f883d;color:#ffffff;font-weight:600';
        ok.addEventListener('click', save);
        actions.appendChild(cancel); actions.appendChild(ok);
        body.parentNode.insertBefore(tools, body); body.parentNode.insertBefore(actions, body.nextSibling);
        target.focus();
      }
      [h, body].forEach(function (x) {
        x.addEventListener('pointerdown', function (e) { if (editing || x === h) e.stopPropagation(); });
        x.addEventListener('click', function (e) { if (!editing && e.target.closest('a')) return; if (!editing) { e.preventDefault(); start(x); } else if (e.target.closest('a')) e.preventDefault(); });
      });
      sec.addEventListener('keydown', function (e) { if (e.key === 'Escape' && editing) { stop(); show(); } });
      show();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startWelcome); else startWelcome();
  })();

  // ---- The project switcher as a tree with an icon per way of working (10 November 2026, ADR 0039, option C): every
  // project of the registry under its parent, folding by its chevron; a tile with an outline icon for its kind and
  // method (a briefcase for a portfolio, a train for a release train, a loop for a Scrum team, a flag for PRINCE2 ...)
  // and its label under its name. The current project is ticked.
  var PM_ICON = {
    portfolio: ['M3 7h18v13H3zM8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18', '#EEEDFE', '#534AB7'],
    solution: ['M6 21a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM6 17V11a4 4 0 0 1 4-4h6M18 7v6a4 4 0 0 1-4 4H8', '#EEEDFE', '#534AB7'],
    train: ['M6 3h12a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V5a2 2 0 0 1 2-2zM4 10h16M8 14h.01M16 14h.01M8 17l-2 4M16 17l2 4', '#EEEDFE', '#534AB7'],
    scrum: ['M20 11A8 8 0 0 0 5.6 6.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.4 4.4L20 16M20 20v-4h-4', '#E1F5EE', '#0F6E56'],
    kanban: ['M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z', '#E1F5EE', '#0F6E56'],
    program: ['M12 3 3 8l9 5 9-5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5', '#FAEEDA', '#854F0B'],
    prince2: ['M5 21V4M5 4h11l-2 4 2 4H5', '#FAEEDA', '#854F0B'],
    waterfall: ['M4 6h5v5h5v5h6', '#FAEEDA', '#854F0B'],
    pm2: ['M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM15.5 8.5l-2 5-5 2 2-5z', '#E6F1FB', '#185FA5'],
    pm2agile: ['M3 19a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM17 5a2 2 0 1 0 4 0 2 2 0 0 0-4 0zM7 19h5a3 3 0 0 0 3-3V8a3 3 0 0 1 3-3h1', '#E6F1FB', '#185FA5'],
    agifall: ['M4 18h5v-5h5V8h6M17 5l3 3-3 3', '#E6F1FB', '#185FA5'],
    simple: ['M9 6h11M9 12h11M9 18h11M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17', '#F1EFE8', '#5F5E5A'],
    project: ['M4 6h6l2 2h8v10H4z', '#F1EFE8', '#5F5E5A']
  };
  function pmKind(q) {
    var k = q.kind || '', w = q.way || '';
    if (/Portfolio/.test(k)) return 'portfolio';
    if (/Simple/i.test(k) || /Task list/i.test(w)) return 'simple';
    if (/Solution train/i.test(k)) return 'solution';
    if (/train/i.test(k)) return 'train';
    if (/Kanban/i.test(k) || /Kanban/.test(w) && /team/i.test(k)) return 'kanban';
    if (/team/i.test(k)) return 'scrum';
    if (/Program/i.test(k)) return 'program';
    if (/PRINCE2/.test(w + k)) return 'prince2';
    if (/PM².?Agile|PM2-Agile/.test(w + k)) return 'pm2agile';
    if (/PM²|PM2/.test(w + k)) return 'pm2';
    if (/Agifall/i.test(w + k)) return 'agifall';
    if (/Waterfall|Classic|Contract/i.test(w + k)) return 'waterfall';
    if (/Kanban/.test(w)) return 'kanban';
    if (/Scrum|SAFe/.test(w)) return 'scrum';
    return 'project';
  }
  function pmIcon(q, size) {
    var ic = PM_ICON[pmKind(q)], s = size || 26;
    return '<span aria-hidden="true" style="flex:none;width:' + s + 'px;height:' + s + 'px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:' + ic[1] + ';color:' + ic[2] + '"><svg width="' + Math.round(s * 0.62) + '" height="' + Math.round(s * 0.62) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="' + ic[0] + '"/></svg></span>';
  }
  // A project or team named in a list gets its icon before its name (16 November 2026, ADR 0039): wherever the ministry's
  // pages show a project's name on its own (a table cell, a link, a title), its icon from the project switcher goes in
  // front of it, unless it has one already. Not in the menus, the header or form controls.
  function pmIconsIn(root) {
    if (!MIN || !root) return;
    var NAMES0 = {}; Object.keys(REG.projects).forEach(function (k) { NAMES0[REG.projects[k].name] = REG.projects[k]; });
    Array.prototype.forEach.call(root.querySelectorAll('span, a, strong, td, h3, b'), function (e) {
      if (e.childElementCount || e.__pmi) return;
      var t = (e.textContent || '').trim(), q = NAMES0[t]; if (!q) return;
      if (e.closest('nav, header, button, select, option, label, [role="listbox"], [role="menu"], [role="dialog"], .op-proj-switch, svg, [data-no-pm-icon], [contenteditable="true"]')) return;
      // an icon right before it, or before the box it stands in, is enough
      for (var x = e, n = 0; x && n < 3; x = x.parentElement, n++) { var pv = x.previousElementSibling; /* an icon box of the page's own, an svg with no text beside it, counts too (16 November 2026) */
        if (pv && ((pv.querySelector && pv.tagName !== 'BUTTON' && !pv.querySelector('button') && pv.querySelector('svg') && !(pv.textContent || '').trim()) || pv.classList.contains('op-pmi') || (pv.querySelector && pv.querySelector('svg') && pv.getAttribute('aria-hidden') === 'true') || (pv.tagName === 'SPAN' && pv.querySelector && pv.querySelector(':scope > span[aria-hidden="true"] > svg')))) return; if (x.parentElement && x.parentElement.firstElementChild !== x) break; }
      e.__pmi = true;
      var w = document.createElement('span'); w.className = 'op-pmi'; w.innerHTML = pmIcon(q, 20);
      var ic = w.firstChild; ic.classList.add('op-pmi'); ic.style.verticalAlign = 'middle'; ic.style.marginRight = '8px'; ic.style.position = 'relative'; ic.style.top = '-1px';
      e.insertBefore(ic, e.firstChild);
    });
  }
  function pmIconsWatch() {
    if (!MIN) return;
    var main = document.querySelector('main') || document.body, t = null;
    pmIconsIn(main);
    new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { pmIconsIn(main); }, 150); }).observe(main, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(pmIconsWatch, 300); }); else setTimeout(pmIconsWatch, 300);
  // A portfolio with work of more than one family of ways under it (agile, classic, hybrid) says Mixed (10 November 2026).
  function family(w) { return /Agifall|PM².?Agile|PM2-Agile|Hybrid/i.test(w) ? 'hybrid' : /SAFe|Scrum|Kanban|Lean/i.test(w) ? 'agile' : /Waterfall|PM²|PM2|PRINCE2|Contract|Classic|PMBOK|PMflex/i.test(w) ? 'classic' : ''; }
  function wayOf(q) {
    if (!/^Portfolio$/.test(q.kind || '')) return q.way || '';
    var fam = {};
    (function walk(id) { subprojects(id).forEach(function (c) { var f = family(c.way || ''); if (f) fam[f] = 1; walk(c.id); }); })(q.id);
    return Object.keys(fam).length > 1 ? 'Mixed' : q.way || '';
  }
  // The round label of a kind of project, as on the Projects page (14 November 2026, ADR 0039).
  var KIND_PILL = { Portfolio: ['#eceef1', '#3d4047'], 'Directorate-general': ['#eceef1', '#3d4047'], Program: ['#f3eef9', '#4b2a75'], 'Solution train': ['#e3f1f3', '#1d5e66'], 'Release train': ['#e3f1f3', '#1d5e66'], 'Scrum team': ['#eaf0f7', '#234a78'], 'Kanban team': ['#eaf0f7', '#234a78'], Project: ['#fff4de', '#7a4f00'] };
  // A team of the ministry that works in a Kanban flow is a Kanban team wherever its kind is named (28 November 2026,
  // ADR 0039); the registry keeps one kind for teams and says Kanban in its way of working.
  function kindName(q) { var k = (q && q.kind) || 'Project'; return MIN && /team/i.test(k) && /Kanban/.test(q.way || '') ? 'Kanban team' : k; }
  function kindPill(kind) {
    if (kind && typeof kind === 'object') kind = kindName(kind);
    var k = kind || 'Project', c = KIND_PILL[k] || KIND_PILL.Project, s = document.createElement('span');
    s.className = 'op-kind-pill'; s.textContent = k;
    s.style.cssText = "display:inline-block;padding:1px 10px;border-radius:12px;font:400 12px/18px var(--sc-font,'Fira Sans'),sans-serif;white-space:nowrap;background:" + c[0] + ';color:' + c[1];
    return s;
  }
  function pmLabel(q) { var k = kindName(q), w = wayOf(q); return w && w !== k && k.indexOf(w) === -1 ? k + ' · ' + w : k; }
  function projectTree() {
    var menu = document.getElementById('op-proj-menu'); if (!menu || menu.__tree) return; menu.__tree = true;
    var P = REG.projects, ids = Object.keys(P), cur = String(here() || '');
    var kids = {}; ids.forEach(function (id) { var par = P[id].parent; var k = par && P[String(par)] ? String(par) : ''; (kids[k] = kids[k] || []).push(id); });
    var FOLD = 'op-proj-fold'; var shut = {}; try { shut = JSON.parse(localStorage.getItem(FOLD)) || {}; } catch (e) {}
    // open the way to the current project
    for (var c = P[cur] && P[cur].parent; c && P[String(c)]; c = P[String(c)].parent) delete shut[String(c)];
    // All projects goes to the organisation's own Projects page (20 November 2026)
    if (EC) Array.prototype.forEach.call(menu.querySelectorAll('a.op-proj-item[href*="PfProjects"]'), function (a) { a.setAttribute('href', PFX + 'Projects' + EXT); });
    var old = Array.prototype.filter.call(menu.querySelectorAll('a.op-proj-item'), function (a) { return !/Op(Min|Ec)?Projects\./.test(a.getAttribute('href') || ''); });
    var anchor = old.length ? old[0] : null, holder = document.createElement('div');
    holder.style.cssText = 'max-height:min(62vh,560px);overflow-y:auto;display:flex;flex-direction:column;gap:1px';
    holder.setAttribute('role', 'group');
    // Search, All and Favorites at the top of the switcher, as in classic OpenProject (28 November 2026, ADR 0039,
    // the ministry): typing keeps the projects whose name or kind matches, with the projects above them; Favorites
    // lists your favourite projects; the star on a row adds or takes off a favourite.
    var MODEKEY = 'op-proj-mode', mode = 'all', query = '', tools = null, input = null, note = null;
    try { mode = localStorage.getItem(MODEKEY) === 'fav' ? 'fav' : 'all'; } catch (e) {}
    var FAV = window.OPT_PROJFAV, STARP = 'm12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z';
    function isFav(id) { return !!(FAV && FAV.has(id)); }
    function row(id, depth, opt) {
      opt = opt || {};
      var q = P[id], has = !opt.flat && (kids[id] || []).filter(function (k) { return !opt.keep || opt.keep[k]; }).length, on = id === cur, open = opt.keep ? true : !shut[id];
      var a = document.createElement('a'); a.className = 'op-proj-item'; a.href = projectHref(id); a.setAttribute('role', 'menuitemradio'); a.setAttribute('aria-checked', String(on)); a.setAttribute('data-no-link', '');
      a.style.cssText = 'display:flex;align-items:center;gap:8px;min-height:38px;padding:2px 8px 2px ' + (4 + depth * 16) + 'px;border-radius:6px;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px;font-weight:' + (on ? 600 : 400) + ';background:' + (on ? '#eaf0f7' : 'transparent');
      a.innerHTML = '<span class="op-proj-chev" data-id="' + id + '" role="button" aria-label="' + (has ? (open ? 'Fold ' : 'Unfold ') + q.name : '') + '" style="flex:none;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;color:var(--sc-work-muted,#5e6168)">' + (has ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="transform:rotate(' + (open ? 0 : -90) + 'deg)"><path d="m6 9 6 6 6-6"/></svg>' : '') + '</span>'
        + pmIcon(q) + '<span style="flex:1 1 auto;min-width:0;display:flex;flex-direction:column;line-height:1.2"><span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span><span style="font-size:11px;font-weight:400;color:var(--sc-work-muted,#5e6168);white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></span></span>'
        + (on ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3669a5" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M20 6 9 17l-5-5"/></svg>' : '');
      var texts = a.querySelectorAll('span[style*="flex-direction:column"] > span'); texts[0].textContent = q.name; texts[1].textContent = pmLabel(q);
      a.title = q.name + ', ' + pmLabel(q);
      if (MIN && FAV) {
        var fv = isFav(id), st = document.createElement('span'); st.className = 'op-proj-star'; st.setAttribute('role', 'button'); st.setAttribute('data-id', id);
        st.setAttribute('aria-pressed', String(fv)); st.setAttribute('aria-label', (fv ? 'Remove ' + q.name + ' from' : 'Add ' + q.name + ' to') + ' your favourites'); st.title = st.getAttribute('aria-label');
        st.style.cssText = 'flex:none;display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:6px;cursor:pointer';
        st.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="' + (fv ? '#e8a33d' : 'none') + '" stroke="' + (fv ? '#e8a33d' : '#5e6168') + '" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="' + STARP + '"/></svg>';
        var tick = on ? a.lastElementChild : null; if (tick && tick.tagName.toLowerCase() === 'svg') a.insertBefore(st, tick); else a.appendChild(st);
      }
      holder.appendChild(a);
      if (has && open) kids[id].forEach(function (k) { if (!opt.keep || opt.keep[k]) row(k, depth + 1, opt); });
    }
    function empty(t) { var p0 = document.createElement('p'); p0.setAttribute('data-proj-empty', ''); p0.style.cssText = 'margin:0;padding:12px 10px;font-size:13px;color:var(--sc-work-muted,#5e6168);line-height:1.4'; p0.textContent = t; holder.appendChild(p0); }
    function draw() {
      holder.innerHTML = '';
      var ql = query.trim().toLowerCase();
      function hit(id) { var q = P[id]; return !ql || (q.name + ' ' + pmLabel(q)).toLowerCase().indexOf(ql) !== -1; }
      if (MIN && mode === 'fav') {
        var fl = ids.filter(function (id) { return isFav(id) && hit(id); });
        fl.forEach(function (id) { row(id, 0, { flat: true }); });
        if (!fl.length) empty(ql ? 'None of your favourite projects matches “' + query.trim() + '”.' : 'No favourite projects yet. Star a project under All to add it here.');
      } else if (MIN && ql) {
        var keep = {};
        ids.forEach(function (id) { if (!hit(id)) return; keep[id] = 1; for (var u = P[id].parent; u && P[String(u)]; u = P[String(u)].parent) keep[String(u)] = 1; });
        (kids[''] || []).forEach(function (id) { if (keep[id]) row(id, 0, { keep: keep }); });
        if (!Object.keys(keep).length) empty('No project matches “' + query.trim() + '”.');
      } else (kids[''] || []).forEach(function (id) { row(id, 0); });
      if (tools) Array.prototype.forEach.call(tools.querySelectorAll('[data-proj-mode]'), function (b) {
        var onb = b.getAttribute('data-proj-mode') === mode; b.setAttribute('aria-pressed', String(onb));
        b.style.background = onb ? '#ffffff' : 'transparent'; b.style.boxShadow = onb ? '0 0 0 1px #c9ced6' : 'none'; b.style.fontWeight = onb ? '600' : '400';
      });
      var hd = menu.querySelector('[data-proj-head]'); if (hd) hd.textContent = mode === 'fav' ? 'Favorite projects' : ql ? 'Matching projects' : 'Your projects';
    }
    holder.addEventListener('click', function (e) {
      var sr = e.target.closest('.op-proj-star');
      if (sr) { e.preventDefault(); e.stopPropagation(); FAV.toggle(sr.getAttribute('data-id')); draw(); return; }
      var ch = e.target.closest('.op-proj-chev'); if (!ch || !ch.firstChild) return;
      e.preventDefault(); e.stopPropagation();
      var id = ch.dataset.id; if (shut[id]) delete shut[id]; else shut[id] = 1;
      try { localStorage.setItem(FOLD, JSON.stringify(shut)); } catch (er) {}
      draw();
    });
    if (anchor) anchor.parentNode.insertBefore(holder, anchor); else menu.appendChild(holder);
    old.forEach(function (a) { a.remove(); });
    var head = menu.firstElementChild; if (head && /by label/i.test(head.textContent)) head.textContent = 'Your projects';
    if (MIN && head) {
      head.setAttribute('data-proj-head', '');
      tools = document.createElement('div'); tools.setAttribute('data-proj-tools', '');
      tools.style.cssText = 'display:flex;align-items:center;gap:8px;padding:2px 2px 10px';
      tools.innerHTML = '<label style="position:relative;flex:1 1 auto;min-width:0;display:flex;align-items:center">'
        + '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5e6168" stroke-width="2" stroke-linecap="round" aria-hidden="true" style="position:absolute;left:10px;pointer-events:none"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>'
        + '<input type="search" data-proj-search aria-label="Search projects" placeholder="Search projects" autocomplete="off" style="width:100%;height:34px;box-sizing:border-box;padding:0 30px 0 34px;border:1px solid #c9ced6;border-radius:4px;font-size:14px;font-family:inherit;color:var(--sc-work-ink,#1b1c1d);background:#ffffff">'
        + '<button type="button" data-proj-clear aria-label="Clear the search" title="Clear the search" style="position:absolute;right:6px;display:none;align-items:center;justify-content:center;width:20px;height:20px;padding:0;border:0;border-radius:10px;background:var(--sc-work-muted,#5e6168);color:#ffffff;cursor:pointer"><svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button></label>'
        + '<span role="group" aria-label="Show" style="flex:none;display:inline-flex;gap:2px;padding:2px;border-radius:8px;background:var(--sc-work-soft,#eef0f3)">'
        + '<button type="button" data-proj-mode="all" style="height:30px;padding:0 12px;border:0;border-radius:6px;font:inherit;font-size:14px;color:var(--sc-work-ink,#1b1c1d);cursor:pointer">All</button>'
        + '<button type="button" data-proj-mode="fav" style="height:30px;padding:0 12px;border:0;border-radius:6px;font:inherit;font-size:14px;color:var(--sc-work-ink,#1b1c1d);cursor:pointer">Favorites</button></span>';
      menu.insertBefore(tools, menu.firstElementChild);
      input = tools.querySelector('[data-proj-search]'); var clr = tools.querySelector('[data-proj-clear]');
      input.addEventListener('input', function () { query = input.value; clr.style.display = query ? 'inline-flex' : 'none'; draw(); });
      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { var first = holder.querySelector('a.op-proj-item'); if (first) { e.preventDefault(); location.href = first.href; } }
        else if (e.key === 'Escape' && input.value) { e.stopPropagation(); input.value = ''; query = ''; clr.style.display = 'none'; draw(); }
      });
      clr.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); input.value = ''; query = ''; clr.style.display = 'none'; draw(); input.focus(); });
      tools.addEventListener('click', function (e) {
        var b = e.target.closest('[data-proj-mode]'); if (!b) return; e.preventDefault(); e.stopPropagation();
        mode = b.getAttribute('data-proj-mode'); try { localStorage.setItem(MODEKEY, mode); } catch (er) {} draw();
      });
      // the field is ready to type in as soon as the list opens
      document.addEventListener('click', function (e) { if (e.target.closest('.op-proj-switch')) setTimeout(function () { if (getComputedStyle(menu).display !== 'none' && menu.getBoundingClientRect().height > 0) input.focus(); }, 30); });
      menu.style.width = '400px';
    }
    draw();
    var count = menu.querySelector('a[href*="PfProjects"] span:last-child'); if (count && /^\d+$/.test(count.textContent.trim())) count.textContent = String(ids.length);
    if (!tools) menu.style.width = '340px';
  }

  // The same icon wherever a project shows its letters (10 November 2026): a small tile of two or three capitals right
  // before a project's name (the switcher, My projects and teams, tables and cards) becomes its kind's icon.
  function projectBadges(root) {
    var byName = {}; Object.keys(REG.projects).forEach(function (id) { byName[REG.projects[id].name] = REG.projects[id]; });
    var cur = project(here());
    // A tile a board marks itself (data-pm-name, data-pm-kind, 10 November 2026): drawn also when its row is folded.
    Array.prototype.forEach.call((root || document).querySelectorAll('[data-pm-name], [data-pm-kind]'), function (el) {
      if (el.__pm) return;
      var q = byName[el.getAttribute('data-pm-name')] || { name: el.getAttribute('data-pm-name') || '', kind: el.getAttribute('data-pm-kind') || '', way: el.getAttribute('data-pm-way') || '' };
      var ic = PM_ICON[pmKind(q)], sz = parseInt(el.style.width, 10) || 28;
      el.__pm = true; el.title = q.name ? q.name + ', ' + pmLabel(q) : pmLabel(q);
      el.style.background = ic[1]; el.style.color = ic[2];
      el.innerHTML = '<svg width="' + Math.round(sz * 0.62) + '" height="' + Math.round(sz * 0.62) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ic[0] + '"/></svg>';
    });
    Array.prototype.forEach.call((root || document).querySelectorAll('span, div'), function (el) {
      if (el.__pm || el.children.length || !/^[A-Z]{1,3}$/.test((el.textContent || '').trim())) return;
      var r = el.getBoundingClientRect(); if (r.width < 14 || r.width > 44 || Math.abs(r.width - r.height) > 6) return;
      var next = el.nextElementSibling, q = null;
      var txt = next ? (next.textContent || '').trim() : '';
      Object.keys(byName).forEach(function (n) { if (txt.indexOf(n) === 0 && (!q || n.length > q.name.length)) q = byName[n]; });
      if (!q && next && el.closest('.op-proj-switch') && cur) q = cur;
      if (!q) return;
      var ic = PM_ICON[pmKind(q)], sz = Math.round(r.width / Z());
      el.__pm = true; el.title = q.name + ', ' + pmLabel(q);
      el.style.background = ic[1]; el.style.color = ic[2];
      el.innerHTML = '<svg width="' + Math.round(sz * 0.62) + '" height="' + Math.round(sz * 0.62) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + ic[0] + '"/></svg>';
    });
  }

  // A simple project only holds work items (10 November 2026): its menu keeps Overview, Work items, Boards, Members and
  // Project settings, and a section left empty goes too.
  function simpleMenu() {
    var p = project(here()); if (!p || p.kind !== 'Simple project') return;
    var keep = /^(Overview|Work items|Boards|Members|Project settings)\b/;
    Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] a'), function (a) {
      if (a.closest('.op-proj-switch') || a.closest('#op-proj-menu')) return;
      var t = (a.textContent || '').trim(); if (t && !keep.test(t)) (a.closest('li') || a).style.display = 'none';
    });
    Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] ul'), function (ul) {
      var shown = Array.prototype.some.call(ul.children, function (li) { return li.style.display !== 'none'; });
      if (!shown) { ul.style.display = 'none'; var h = ul.previousElementSibling; if (h && !h.querySelector('a')) h.style.display = 'none'; }
    });
  }

  function start() {
    var st = document.createElement('style');
    // at 90 % a page that holds little still fills the window: its grey page and the menu reach the bottom (10 November 2026); the ministry's page is white (24 November 2026)
    st.textContent = 'html{zoom:' + ZOOM + ';background:' + (MIN ? '#ffffff' : '#f8fafc') + '}body{min-height:calc(100vh / ' + ZOOM + ')}body>.op-calm,body>x-dc>.op-calm,.op-calm:only-child{min-height:calc(100vh / ' + ZOOM + ')!important}.op-drop-on{outline:2px dashed var(--sc-primary,#3669a5);outline-offset:-2px;background:#f4f8fc!important}[data-wi][draggable="true"]:active{cursor:grabbing}a.op-wi-link:hover{text-decoration:underline!important}';
    document.head.appendChild(st);
    // Every project menu as classic OpenProject draws it (12 November 2026, ADR 0039): the system font at 15 px in
    // regular weight, 20 px outline icons with thin lines, rows of 42 px (the ministry's sizes, for all), the current page grey with a blue bar on its
    // left, the group names small and grey. The structure stays.
    var classic = document.createElement('style'); classic.id = 'op-classic-menu';
    classic.textContent = 'nav[aria-label="Project menu"]{--op-classic-font:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif;font-family:var(--op-classic-font)!important;color:#1f2328!important}nav[aria-label="Project menu"] *{font-family:var(--op-classic-font)!important}nav[aria-label="Project menu"] li>a[aria-current]{min-height:42px!important;gap:14px!important;padding:0 12px!important;border-radius:6px!important;font-size:15px!important;font-weight:400!important;color:#1f2328!important;background:transparent!important}nav[aria-label="Project menu"] li>a[aria-current]:hover{background:#f3f4f6!important}nav[aria-label="Project menu"] li>a[aria-current="page"]{background:#eceef1!important;color:#1f2328!important;font-weight:400!important;box-shadow:inset 4px 0 0 #0d47b8;border-top-left-radius:4px!important;border-bottom-left-radius:4px!important}nav[aria-label="Project menu"] li>a[aria-current] svg{width:20px!important;height:20px!important;stroke-width:1.5!important;color:#1f2328}nav[aria-label="Project menu"] li>a[aria-current]>span:first-of-type{font-weight:400!important}nav[aria-label="Project menu"] span[style*="text-transform: uppercase"]{font-size:13px!important;font-weight:600!important;letter-spacing:.02em!important;text-transform:none!important;color:#59636e!important;padding-left:12px!important}nav[aria-label="Project menu"] .op-proj-switch{background:#f6f8fa!important;color:#1f2328!important}nav[aria-label="Project menu"] .op-proj-switch span{font-size:15px}';
    document.head.appendChild(classic);
    // The menus of the header (all apps, account, favourites) open over the project menu, which stays in view at z-index 50 (12 November 2026).
    classic.textContent += '.op-hd-menu,[role="menu"][aria-label="Account menu"],.op-hd-fav{z-index:70!important}div:has(+ .op-hd-menu),div:has(+ [role="menu"][aria-label="Account menu"]){z-index:71!important}';
    // The blue top bar is 4 px higher (13 November 2026, ADR 0039): 52 px; what opens under it moves down with it.
    classic.textContent += 'html body .op-hd.op-hd-classic header[data-sc-header="app"],html body header[data-sc-header="app"]{min-height:52px!important;height:52px!important}'
      + 'html body .op-hd-classic div[style*="position: absolute"][style*="top: 62px"]{top:46px!important}html body .op-hd-classic div[style*="position: absolute"][style*="top: 72px"]{top:62px!important}'
      + 'html body .op-hd-classic #op-search-pop,html body .op-hd-classic #op-add-menu{top:44px!important}#op-wi-pane,#op-mt-pane{top:52px!important}';
    // The project menu stays in view while the page scrolls (12 November 2026, ADR 0039): it is as high as the window,
    // scrolls on its own when it holds more, and keeps Members and Project settings at its foot.
    classic.textContent += ':has(> nav[aria-label="Project menu"]){position:sticky!important;top:0;z-index:50;align-self:flex-start!important;height:calc(100vh / ' + ZOOM + ')!important;min-height:0!important}'
      // Members and Project settings are a block of their own at the foot of the menu, not laid over it (13 November
      // 2026): the menu is a column, the items above them scroll in a part of their own, the foot never covers them.
      + 'nav[aria-label="Project menu"]{height:100%!important;min-height:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important}'
      + 'nav[aria-label="Project menu"]>.op-nav-scroll{flex:1 1 auto;min-height:0;overflow-y:auto;overscroll-behavior:contain;display:flex;flex-direction:column;gap:inherit}'
      + 'nav[aria-label="Project menu"]>div[style*="margin-top: auto"]{flex:none!important;margin-top:0!important;position:static!important;background:#ffffff;border-top:1px solid transparent!important}';
    // put everything above the foot into its own scrolling part
    function wrapNav() {
      Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"]'), function (nav) {
        if (nav.querySelector(':scope > .op-nav-scroll')) return;
        var foot = Array.prototype.filter.call(nav.children, function (c) { return /margin-top:\s*auto/.test(c.getAttribute('style') || ''); })[0];
        if (!foot) return;
        var box = document.createElement('div'); box.className = 'op-nav-scroll';
        var g = getComputedStyle(nav).rowGap; if (g && g !== 'normal') box.style.gap = g;
        while (nav.firstChild && nav.firstChild !== foot) box.appendChild(nav.firstChild);
        nav.insertBefore(box, foot);
      });
    }
    (function () { function go() { wrapNav(); var n = 0, mo = new MutationObserver(function () { wrapNav(); if (++n > 60) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); }
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go(); })();
    // Under the header at the top of the page the menu is as high as what is left of the window, so its foot (Members,
    // Project settings) is never cut off; scrolled down it fills the window (12 November 2026).
    function fitMenu() {
      Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"]'), function (nav) {
        var w = nav.parentElement; if (!w) return;
        var top = Math.max(0, w.getBoundingClientRect().top);
        w.style.setProperty('height', Math.max(200, (window.innerHeight - top) / ZOOM) + 'px', 'important');
      });
    }
    window.addEventListener('scroll', fitMenu, { passive: true }); window.addEventListener('resize', fitMenu);
    // The project switcher's list opens on top of the page, under its button, also when the menu is folded to icons
    // (the menu scrolls on its own, so a list inside it would be cut off; 12 November 2026).
    function placeSwitcher() {
      var menu = document.getElementById('op-proj-menu'), btn = document.querySelector('.op-proj-switch');
      if (!menu || !btn || menu.style.display === 'none') return;
      var r = btn.getBoundingClientRect();
      menu.style.position = 'fixed'; menu.style.zIndex = '300';
      menu.style.left = Math.round(r.left / ZOOM) + 'px'; menu.style.top = Math.round((r.bottom + 6) / ZOOM) + 'px';
      menu.style.maxHeight = Math.round((window.innerHeight - r.bottom - 16) / ZOOM) + 'px'; menu.style.overflowY = 'auto';
    }
    document.addEventListener('click', function (e) { if (e.target.closest('.op-proj-switch')) setTimeout(placeSwitcher, 0); });
    window.addEventListener('scroll', placeSwitcher, { passive: true }); window.addEventListener('resize', placeSwitcher);
    [0, 300, 1000, 2500].forEach(function (t) { setTimeout(fitMenu, t); });
    // and the ministry's name in the header smaller too, 14 px (12 November 2026)
    if (MIN) classic.textContent += '.op-hd-app-name+span{font-size:14px!important;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI","Noto Sans",Helvetica,Arial,sans-serif!important}';
    // Today's date where a page asks for it (data-op-today, the ministry's Home): always the current day, filled in when
    // the page opens, not when it was built (12 November 2026, ADR 0039).
    (function fillToday() {
      var d = new Date(), days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var text = days[d.getDay()] + ' ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear();
      Array.prototype.forEach.call(document.querySelectorAll('[data-op-today]'), function (e) { e.textContent = text; });
      if (!fillToday.later) { fillToday.later = true; [300, 1200].forEach(function (t) { setTimeout(fillToday, t); }); }
    })();
    normalise(document.body); link(document.body); linkCards(document.body); sync(document);
    try { projectTree(); } catch (e) {}
    // The page ends where its content ends (16 November 2026, ADR 0039): the board's frame kept the height of its
    // preview (1900 px), so a page with fewer widgets showed a white area under them. The frame now follows the page,
    // and the body has the page's colour.
    try { var calm = document.querySelector('.op-calm'); if (calm) { var fr = calm.parentElement; if (fr && fr !== document.body && /min-height/.test(fr.getAttribute('style') || '')) fr.style.minHeight = '0'; var pbg = getComputedStyle(calm).backgroundColor; if (pbg && !/rgba\(0, 0, 0, 0\)|transparent/.test(pbg)) document.body.style.background = pbg; } } catch (e) {}
    try { simpleMenu(); } catch (e) {}
    try { projectBadges(document); setTimeout(function () { projectBadges(document); }, 600); } catch (e) {}
    // Every project has a board (PfProjectBoard): the project menu's Boards opens it, unless the project has a board
    // page of its own (Northwind rollout Lyon: OpBoards).
    var sw = document.querySelector('nav[aria-label="Project menu"] .op-proj-switch strong');
    var pid = sw && NAMES[(sw.textContent || '').trim()];
    if (pid !== undefined && !(Number(pid) === 41 && !EC) && !/Op(Ec|Min)?Project(Board)?\./.test(location.pathname)) {
      Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] .op-nav-li[data-label="Boards"] a'), function (a) { a.setAttribute('href', boardHref(pid)); });
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-op-board]'), function (b) { board(b); });
    renderAllDeps(); setTimeout(drawDeps, 400);
    navFor(pid !== undefined ? pid : (new URLSearchParams(location.search).get('p')));
    new MutationObserver(function (changes) {
      changes.forEach(function (c) { Array.prototype.forEach.call(c.addedNodes, function (a) { if (a.nodeType === 1 && !(a.classList && a.classList.contains('op-wi-link'))) { normalise(a); link(a); linkCards(a); } }); });
    }).observe(document.body, { childList: true, subtree: true });
  }
  listeners.push(function () { setTimeout(renderAllDeps, 0); });
  // ---- Widget titles you name yourself (12 November 2026, ADR 0039): on every page with widgets (Home, a project's or
  // portfolio's overview) the title of a widget can be changed. The pencil beside it, or a double click on it, makes the
  // title editable; Enter or leaving it keeps the new title, Escape gives up, an empty title brings back the original.
  // The names are kept in this browser, per page and widget.
  (function () {
    var TKEY = KEY + '-wtitles';
    function names() { try { return JSON.parse(localStorage.getItem(TKEY) || '{}') || {}; } catch (e) { return {}; } }
    function keep(all) { try { localStorage.setItem(TKEY, JSON.stringify(all)); } catch (e) {} }
    function wid(w) {
      var g = w.closest('.op-widgets'), p = new URLSearchParams(location.search).get('p');
      return location.pathname.split('/').pop().replace(/\.(dc\.)?html$/, '') + (p ? '?p=' + p : '') + '|' + ((g && g.getAttribute('data-store')) || '') + '|' + (w.getAttribute('data-key') || w.getAttribute('aria-labelledby') || '');
    }
    var PEN = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path></svg>';
    if (!document.getElementById('op-wt-style')) {
      var st = document.createElement('style'); st.id = 'op-wt-style';
      st.textContent = ".op-wt-edit{flex:none;display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;margin-left:6px;border:0;border-radius:6px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer;opacity:0;vertical-align:middle;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif}"
        + ".op-w:hover .op-wt-edit,.op-wt-edit:focus-visible{opacity:1}.op-wt-edit:hover{background:var(--sc-work-chip,#f0f1f3);color:var(--sc-work-ink,#1b1c1d)}"
        + ".op-wt-title[contenteditable=\"true\"]{outline:2px solid var(--sc-primary,#3669a5);outline-offset:2px;border-radius:4px;padding:0 4px;cursor:text;font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif}";
      document.head.appendChild(st);
    }
    function title(w) { return w.querySelector('h2 .op-wt-title'); }
    function edit(w) {
      var h = title(w); if (!h || h.getAttribute('contenteditable') === 'true') return;
      var before = h.textContent;
      h.setAttribute('contenteditable', 'true'); h.setAttribute('spellcheck', 'false'); h.focus();
      var r = document.createRange(); r.selectNodeContents(h); var sel = getSelection(); sel.removeAllRanges(); sel.addRange(r);
      function done(save) {
        h.removeEventListener('keydown', key); h.removeEventListener('blur', blur);
        h.setAttribute('contenteditable', 'false');
        var all = names(), id = wid(w), t = h.textContent.replace(/\s+/g, ' ').trim();
        if (!save) { h.textContent = before; return; }
        if (!t || t === h.getAttribute('data-orig')) { delete all[id]; h.textContent = h.getAttribute('data-orig'); } else { all[id] = t; h.textContent = t; }
        keep(all);
      }
      function key(e) { if (e.key === 'Enter') { e.preventDefault(); done(true); h.blur(); } else if (e.key === 'Escape') { e.preventDefault(); done(false); h.blur(); } }
      function blur() { if (h.getAttribute('contenteditable') === 'true') done(true); }
      h.addEventListener('keydown', key); h.addEventListener('blur', blur);
    }
    function wire(w) {
      var h2 = w.querySelector('h2'); if (!h2 || h2.__wt) return; h2.__wt = true;
      // the title in a span of its own, the pencil beside it inside the heading, so the head keeps its layout
      // (a heading with an icon or a count keeps them: only its first words become the title)
      var tn = null; (function find(n) { for (var c = n.firstChild; c && !tn; c = c.nextSibling) { if (c.nodeType === 3 && c.nodeValue.trim()) tn = c; else if (c.nodeType === 1 && !/svg|button/i.test(c.tagName)) find(c); } })(h2);
      if (!tn) return;
      var h = document.createElement('span'); h.className = 'op-wt-title'; h.textContent = tn.nodeValue.trim();
      h.setAttribute('data-orig', h.textContent);
      tn.parentNode.replaceChild(h, tn);
      var mine = names()[wid(w)]; if (mine) h.textContent = mine;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'op-wt-edit'; b.innerHTML = PEN;
      b.setAttribute('aria-label', 'Rename the widget ' + h.getAttribute('data-orig')); b.title = 'Rename widget';
      b.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); edit(w); });
      b.addEventListener('pointerdown', function (e) { e.stopPropagation(); });
      h2.appendChild(b);
      h.addEventListener('dblclick', function (e) { e.preventDefault(); edit(w); });
    }
    function all() { Array.prototype.forEach.call(document.querySelectorAll('.op-widgets > .op-w'), wire); }
    function go() {
      all();
      var t = null; new MutationObserver(function () { clearTimeout(t); t = setTimeout(all, 60); }).observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();

  // Projects: grouped by portfolio, portfolio phase or project phase (12 November 2026, ADR 0039). The Filter's
  // "Grouped by" choice (OpFilter's toggle with the key groupby, a third pill added here) regroups the rows under grey
  // group bars. Two kinds of phases:
  // - A portfolio phase is a phase of the portfolio's own life cycle and runs across its projects (the ministry's
  //   analysis, inventory, plan, migration, operations; the PM² phases of Customer rollouts). A project sits in the
  //   one it starts in, or the one its attribute "Portfolio phase" names; a team where its program is. A portfolio
  //   without phases keeps its own bar and says so.
  // - A project phase is a phase of the project's own life cycle, the one it is in today. Only classic and hybrid
  //   projects have them: an agile team, train or simple project sits in the phase of the phased project it belongs
  //   to, else under "Agile, no phases"; a phased project without phases under "No phases set".
  // Both can be true of one project: the bar is the portfolio phase, its own phase is in the line under its name.
  // The instance does the same (?group=portfolio_phase, ?group=phase on /projects). Kept per page in this browser.
  (function () {
    var NO_PH = 'No phases set', AGILE = 'Agile, no phases', NOT_SET = 'Portfolio phase not set';
    var SH_ORDER = ['Initiating', 'Pre-project', 'Initiation', 'Initiation stage', 'Planning', 'Design', 'Executing', 'Build', 'Delivery stage', 'Test', 'Final delivery stage', 'Closing'];
    // The project phase each project is in now, as its own line on the page says it
    var PHASE = MIN ? {
      'Compliance and frameworks analysis': 'Closing', 'IT landscape inventory': 'Closing', 'Sovereignty roadmap and business case': 'Closing',
      'Migration program': 'Build', 'Change and training': 'Executing', 'Licence exit and procurement': 'Delivery stage'
    } : EC ? {
      'Grants portal': 'Executing', 'EU audit trail': 'Planning', 'Data centre Luxembourg move': 'Delivery stage', 'Hall B fit-out': 'Delivery stage',
      'Customs data model 2027': 'Executing', 'Customs decisions portal': 'Executing', 'Patient summary exchange pilot': 'Executing',
      'Web presence renewal': 'Executing'
    } : {
      'Northwind rollout Lyon': 'Closing', 'Netzausbau Nord': 'Test', 'Malmo Energi pilot': 'Initiating', 'Northwind rollout Lyon, phase 1': 'Closing',
      'Data centre move Kiel': 'Build', 'Server migration Kiel': 'Build', 'Network migration': 'Design', 'Records archive migration': 'Planning',
      'Scanning and indexing': 'Planning', 'Archive system tender': 'Design', 'Project lead training Kassel': 'Initiation'
    };
    // The portfolios with phases of their own, and the portfolio phase each of their projects starts in (as on the instance)
    var PPH = MIN || EC ? {} : {
      'Customer rollouts': { phases: ['Initiating', 'Planning', 'Executing', 'Closing'],
        of: { 'Northwind rollout Lyon, phase 1': 'Initiating', 'Malmo Energi pilot': 'Planning', 'Northwind rollout Lyon': 'Planning', 'Netzausbau Nord': 'Executing' } }
    };
    var AGILE_WAYS = /^(Scrum|Kanban|SAFe|Task list|Simple)/i, AGILE_KINDS = /train|team|simple/i;
    var GKEY = KEY + '-groupby';
    var WORDS = { portfolio: 'Grouped by portfolio', pphase: 'Grouped by portfolio phase', phase: 'Grouped by project phase', none: 'Not grouped' };
    function css() {
      if (document.getElementById('op-gb-css')) return;
      var s = document.createElement('style'); s.id = 'op-gb-css';
      s.textContent = ".op-gb-off,.op-gb-folded{display:none!important}"
        + ".op-gb-fold{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;padding:0;border:0;border-radius:4px;background:transparent;color:var(--sc-work-muted,#5e6168);cursor:pointer}"
        + ".op-gb-fold:hover{background:#eceef1}.op-gb-fold svg{transition:transform .15s}.op-gb-fold[aria-expanded=\"false\"] svg{transform:rotate(-90deg)}";
      document.head.appendChild(s);
    }
    function stored() { try { return JSON.parse(localStorage.getItem(GKEY) || '{}'); } catch (e) { return {}; } }
    function keep(page, v) { try { var all = stored(); all[page] = v; localStorage.setItem(GKEY, JSON.stringify(all)); } catch (e) {} }
    function setup(label) {
      var table = label.closest('[role="tabpanel"], main').querySelector('table');
      var body = table && Array.prototype.find.call(table.tBodies, function (b) { return b.querySelector('[data-pm-name]'); });
      var pills = document.querySelectorAll('.op-tg[data-toggle="groupby"]');
      if (!body || label.__gb || pills.length < 2) return;
      label.__gb = true; css();
      // the ministry's own bars are its portfolio phases; SH and EC are grouped by portfolio
      var native = /phase/i.test(label.textContent) ? 'pphase' : 'portfolio';
      var page = location.pathname.split('/').pop();
      var orig = null, mine = [];
      function snapshot() {
        orig = Array.prototype.slice.call(body.rows);
        orig.forEach(function (r) { var n = r.querySelector('[data-pm-name]'); if (n && r.__pad === undefined) r.__pad = n.closest('td').style.paddingLeft; });
      }
      function restore() {
        mine.forEach(function (r) { r.remove(); }); mine = [];
        if (!orig) return;
        orig.forEach(function (r) {
          r.classList.remove('op-gb-off', 'op-gb-folded');
          var n = r.querySelector('[data-pm-name]'); if (n) n.closest('td').style.paddingLeft = r.__pad;
          body.appendChild(r);
        });
      }
      function head(g, count) {
        var tr = document.createElement('tr'); tr.setAttribute('data-op-group', 'portfolios'); tr.className = 'op-gb-head';
        tr.style.cssText = 'border-top: 1px solid var(--sc-work-line,#e4e6ea); background: var(--sc-work-ground,#f5f6f8)';
        var cols = 0; Array.prototype.forEach.call(body.rows[0] ? body.rows[0].cells : [], function (c) { cols += c.colSpan || 1; });
        var td1 = document.createElement('td'); td1.style.cssText = 'padding: 6px 10px 6px 20px; font-size: 14px';
        if (g.id) { var a = document.createElement('a'); a.href = g.href || '#'; a.textContent = g.id; a.style.cssText = 'color: var(--sc-link, var(--sc-primary,#3669a5)); text-decoration: none'; td1.appendChild(a); }
        var td2 = document.createElement('td'); td2.colSpan = Math.max(1, cols - 1); td2.style.cssText = 'padding: 6px 20px 6px 10px; font-size: 14px';
        td2.innerHTML = '<span style="display: inline-flex; flex-wrap: wrap; align-items: center; gap: 6px"><button type="button" class="op-gb-fold" aria-expanded="true"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z"></path></svg></button>'
          + '<span data-k style="color: var(--sc-work-muted,#5e6168)"></span> <strong data-n style="color: var(--sc-work-ink,#1b1c1d)"></strong> <span data-c style="color: var(--sc-work-muted,#5e6168)"></span></span>';
        var k = td2.querySelector('[data-k]'); if (g.kind) k.textContent = g.kind; else k.remove();
        td2.querySelector('[data-n]').textContent = g.label;
        td2.querySelector('[data-c]').textContent = (g.note ? '· ' + g.note + ' ' : '') + '· ' + count + (count === 1 ? ' project' : ' projects');
        td2.querySelector('button').setAttribute('aria-label', 'Fold or unfold ' + g.label + (g.note ? ', ' + g.note : ''));
        tr.appendChild(td1); tr.appendChild(td2);
        return tr;
      }
      function regroup(mode) {
        restore();
        if (mode === native) return;
        snapshot();
        // Not grouped (12 November 2026): the pressed choice clicked again leaves one long list, without group bars.
        if (mode === 'none') { orig.forEach(function (r) { if (r.hasAttribute('data-op-group')) r.classList.add('op-gb-off'); }); return; }
        var rows = orig.filter(function (r) { return r.querySelector('[data-pm-name]') && !r.hasAttribute('data-op-group'); });
        var groupRows = orig.filter(function (r) { return r.hasAttribute('data-op-group'); });
        var tail = orig.filter(function (r) { return rows.indexOf(r) < 0 && groupRows.indexOf(r) < 0; });
        var info = rows.map(function (r) {
          var n = r.querySelector('[data-pm-name]'), td = n.closest('td');
          var gr = groupRows.filter(function (g) { return g.compareDocumentPosition(r) & 4; }).pop();
          return { r: r, td: td, name: n.getAttribute('data-pm-name'), kind: n.getAttribute('data-pm-kind') || '', way: n.getAttribute('data-pm-way') || '',
                   pad: parseFloat(getComputedStyle(td).paddingLeft) || 0, shown: getComputedStyle(r).display !== 'none', group: gr };
        });
        var base = Math.min.apply(null, info.map(function (x) { return x.pad; }));
        // the parent of a row: the nearest row above it in its own group with less indent
        info.forEach(function (x, i) {
          for (var j = i - 1; j >= 0; j--) { var y = info[j]; if (y.group !== x.group) break; if (y.pad < x.pad) { x.parent = y; break; } }
        });
        var agile = function (x) { return AGILE_WAYS.test(x.way) || AGILE_KINDS.test(x.kind); };
        var groups = [];
        function add(g) { if (!groups.some(function (h) { return h.key === g.key; })) groups.push(g); }
        if (mode === 'phase') {
          info.forEach(function (x) { x.own = agile(x) ? null : PHASE[x.name] || null; });
          info.forEach(function (x) { var y = x; while (y && !y.own) y = y.parent; x.g = y ? y.own : agile(x) ? AGILE : NO_PH; });
          SH_ORDER.concat([NO_PH, AGILE]).forEach(function (g) {
            if (info.some(function (x) { return x.g === g; })) add({ key: g, label: g, kind: g === NO_PH || g === AGILE ? '' : 'Phase' });
          });
        } else if (mode === 'pphase') {
          // per portfolio: its phases in order, or the portfolio itself when it has none
          info.forEach(function (x) {
            var gr = x.group, link = gr && gr.cells[1] && gr.cells[1].querySelector('a[style*="font-weight: 700"], strong');
            var pf = link ? link.textContent.trim() : 'Uncategorized', id = gr && gr.cells[0] ? gr.cells[0].textContent.trim() : '';
            var href = gr && gr.cells[0] && gr.cells[0].querySelector('a') ? gr.cells[0].querySelector('a').getAttribute('href') : '#';
            var own = PPH[pf];
            if (!own) { x.g = pf; add({ key: pf, label: pf, kind: id ? 'Portfolio' : '', note: id ? 'no portfolio phases' : '', id: id, href: href }); return; }
            own.phases.concat([NOT_SET]).forEach(function (ph) { add({ key: pf + ' · ' + ph, label: ph, kind: ph === NOT_SET ? '' : 'Phase', note: pf, id: id, href: href, pf: pf }); });
            x.pf = pf; x.own = own.of[x.name] || null;
          });
          info.forEach(function (x) {
            if (!x.pf) return;
            var y = x; while (y && !y.own && y.pf === x.pf) y = y.parent;
            x.g = x.pf + ' · ' + (y && y.own ? y.own : NOT_SET);
          });
          groups = groups.filter(function (g) { return info.some(function (x) { return x.g === g.key; }); });
        } else {
          // one portfolio: the ministry's
          info.forEach(function (x) { x.g = 'Digital Sovereignty'; });
          add({ key: 'Digital Sovereignty', label: 'Digital Sovereignty', kind: 'Portfolio', id: '#600', href: 'OpMinDs.dc.html' });
        }
        groupRows.forEach(function (r) { r.classList.add('op-gb-off'); });
        groups.forEach(function (g) {
          var list = info.filter(function (x) { return x.g === g.key; });
          // the count says the rows the page shows, not the ones it keeps out of sight
          var h = head(g, list.filter(function (x) { return x.shown; }).length); mine.push(h); body.appendChild(h);
          h.querySelector('.op-gb-fold').addEventListener('click', function () {
            var open = this.getAttribute('aria-expanded') !== 'false';
            this.setAttribute('aria-expanded', open ? 'false' : 'true');
            list.forEach(function (x) { x.r.classList.toggle('op-gb-folded', open); });
          });
          list.forEach(function (x) {
            x.level = x.parent && x.parent.g === x.g ? x.parent.level + 1 : 0;
            x.td.style.paddingLeft = (base + x.level * 34) + 'px';
            body.appendChild(x.r);
          });
        });
        tail.forEach(function (r) { body.appendChild(r); });
      }
      // three pills: Portfolio, Portfolio phase, Project phase
      var pf = Array.prototype.find.call(pills, function (p) { return /^portfolio$/i.test(p.textContent.trim()); });
      var ph = Array.prototype.find.call(pills, function (p) { return /^phase$/i.test(p.textContent.trim()); });
      if (!pf || !ph) return;
      var pp = ph.cloneNode(true); pp.textContent = 'Portfolio phase'; pp.setAttribute('data-gb', 'pphase');
      pf.setAttribute('data-gb', 'portfolio'); ph.setAttribute('data-gb', 'phase'); ph.textContent = 'Project phase';
      ph.parentNode.appendChild(pf); ph.parentNode.appendChild(pp); ph.parentNode.appendChild(ph);
      document.documentElement.classList.remove('op-hide-portfolios', 'op-hide-groupby');
      var cur = native;
      function apply(v) {
        cur = v; regroup(v);
        [pf, pp, ph].forEach(function (p) { p.setAttribute('aria-pressed', String(p.getAttribute('data-gb') === v)); });
        label.textContent = WORDS[v];
      }
      document.addEventListener('click', function (e) {
        var t = e.target.closest('.op-tg[data-toggle="groupby"]');
        if (t) { var v = t.getAttribute('data-gb'); if (v === cur) v = 'none'; keep(page, v); setTimeout(function () { document.documentElement.classList.remove('op-hide-groupby'); apply(v); }, 0); }
      });
      // a header sort draws the rows again in their tree: group them again after it
      document.addEventListener('click', function (e) { if (e.target.closest('.op-sort, .op-proj-clear') && cur !== native) setTimeout(function () { orig = null; mine.forEach(function (r) { r.remove(); }); mine = []; regroup(cur); }, 0); });
      var v = stored()[page]; if (!WORDS[v]) v = native; setTimeout(function () { apply(v); }, 0);
    }
    function scan() {
      Array.prototype.forEach.call(document.querySelectorAll('span'), function (s) {
        if (!s.__gb && s.children.length === 0 && /^Grouped by (portfolio|phase)$/.test(s.textContent.trim())) setup(s);
      });
    }
    function go() {
      scan();
      var t = null, n = 0; var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { scan(); if (++n > 40) mo.disconnect(); }, 80); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();

  // Work items: grouped by project, portfolio, phase, type, status, department or not at all (12 November 2026, ADR
  // 0039). A "Grouped by" choice at the top of the Filter regroups the rows of the list under grey bars; the pressed
  // choice clicked again leaves one long list. Project is the page's own grouping. What can be chosen follows the
  // facets the rows carry: on the ministry Portfolio is its one portfolio and the phase is a choice of its own; on EC
  // Portfolio and DG; on SH Type, Status and Priority. Kept per page in this browser.
  (function () {
    var LABEL = { type: 'Type', status: 'Status', priority: 'Priority', portfolio: MIN ? 'Phase' : 'Portfolio', department: 'Department', dg: 'DG' };
    var GKEY = KEY + '-wigroup';
    function stored() { try { return JSON.parse(localStorage.getItem(GKEY) || '{}'); } catch (e) { return {}; } }
    function keep(page, v) { try { var a = stored(); a[page] = v; localStorage.setItem(GKEY, JSON.stringify(a)); } catch (e) {} }
    // A group that is a project or a portfolio shows its icon before its name, as in the project lists (12 November 2026).
    function byName(n) { var hit = null; Object.keys(REG.projects).forEach(function (id) { if (REG.projects[id].name === n) hit = REG.projects[id]; }); return hit; }
    // the icon goes right before the element with the name
    function iconBefore(el, name, kind) {
      if (!el || el.__wic) return; el.__wic = true;
      var q = byName(name) || { name: name, kind: kind || 'Project', way: '' };
      var tmp = document.createElement('span'); tmp.innerHTML = pmIcon(q, 22); var ic = tmp.firstChild;
      ic.style.verticalAlign = 'middle'; ic.style.marginRight = '8px'; ic.style.display = 'inline-flex';
      el.parentNode.insertBefore(ic, el);
    }
    // The name in a group bar stands a little left of the work items under it, so the list reads as a hierarchy
    // (12 November 2026): the ID keeps its column; the name and what follows move 40 px to the left.
    function spanLeft(tr) {
      if (tr.__left || tr.cells.length < 2 || tr.hasAttribute('data-tree')) return; tr.__left = true; // a project tree keeps its own indent
      // never over the ID (12 November 2026): the shift stops 10 px right of the ID, so a fold chevron before the name stays clear of it
      var id = tr.cells[0].querySelector('a, span, strong'), kid = tr.cells[1].firstElementChild, sh = 40;
      if (id && kid && id.getBoundingClientRect().width) {
        var z = (kid.getBoundingClientRect().width / (kid.offsetWidth || 1)) || 1;
        sh = Math.max(0, Math.min(40, Math.floor((kid.getBoundingClientRect().left - id.getBoundingClientRect().right) / z) - 10));
      }
      Array.prototype.forEach.call(tr.cells[1].children, function (el) { el.style.position = 'relative'; el.style.left = (-sh) + 'px'; });
    }
    function headIcons(body) {
      Array.prototype.forEach.call(body.querySelectorAll('tr.op-wi-ghead'), function (tr) {
        var td = tr.cells[1]; if (!td) return;
        var a = Array.prototype.find.call(td.querySelectorAll('a, strong'), function (x) { return /700/.test(x.getAttribute('style') || '') || x.tagName === 'STRONG'; });
        var name = a ? a.textContent.trim() : ''; if (!name || name === 'Uncategorized') return;
        iconBefore(a, name);
      });
      Array.prototype.forEach.call(body.querySelectorAll('tr.op-wi-ghead'), spanLeft);
    }
    function setup(body) {
      headIcons(body);
      if (body.__wig) return;
      var panel = document.querySelector('.op-filter-panel');
      var first = panel && panel.querySelector('fieldset, [role="group"]');
      if (!first) return;
      body.__wig = true;
      if (!document.getElementById('op-wig-css')) { var st = document.createElement('style'); st.id = 'op-wig-css'; st.textContent = '.op-gb-off{display:none!important}'; document.head.appendChild(st); }
      var page = location.pathname.split('/').pop();
      var rows0 = Array.prototype.slice.call(body.querySelectorAll('tr.op-wi-row'));
      if (!rows0.length) return;
      var facets = Object.keys(LABEL).filter(function (k) { return rows0.some(function (r) { return r.hasAttribute('data-f-' + k); }); });
      var modes = [['project', 'Project']];
      if (MIN) modes.push(['pf', 'Portfolio']);
      if (MIN) modes.push(['portfolio', 'Phase']);
      facets.forEach(function (k) { if (!(MIN && k === 'portfolio')) modes.push([k, LABEL[k]]); });
      var orig = null, mine = [];
      function snapshot() {
        orig = Array.prototype.slice.call(body.rows);
        orig.forEach(function (r) { var c = r.cells[1]; if (c && r.__pad === undefined) r.__pad = c.style.paddingLeft; });
      }
      function restore() {
        mine.forEach(function (r) { r.remove(); }); mine = [];
        if (!orig) return;
        orig.forEach(function (r) { r.classList.remove('op-gb-off'); if (r.__pad !== undefined && r.cells[1]) r.cells[1].style.paddingLeft = r.__pad; body.appendChild(r); });
      }
      function head(label, kind, count) {
        var tr = document.createElement('tr'); tr.className = 'op-wig-head';
        tr.style.cssText = 'border-top: 1px solid var(--sc-work-line,#e4e6ea); background: var(--sc-work-ground,#f5f6f8)';
        var cols = 0; Array.prototype.forEach.call(rows0[0].cells, function (c) { cols += c.colSpan || 1; });
        var td1 = document.createElement('td'); td1.style.cssText = 'padding: 8px 10px 8px 20px';
        var td2 = document.createElement('td'); td2.colSpan = cols - 1; td2.style.cssText = 'padding: 8px 20px 8px 10px; font-size: 14px';
        td2.innerHTML = '<span style="color: var(--sc-work-muted,#5e6168)"></span> <strong style="color: var(--sc-work-ink,#1b1c1d)"></strong> <span style="color: var(--sc-work-muted,#5e6168)"></span>';
        /* no kind word before the value (14 November 2026): shifted left it hid under the ID column, leaving only its last letter */
        td2.children[0].style.display = 'none'; td2.children[1].textContent = label; td2.children[2].textContent = '· ' + count + (count === 1 ? ' work item' : ' work items');
        if (kind === 'Portfolio' || kind === 'Project') iconBefore(td2.children[1], label, kind);
        tr.appendChild(td1); tr.appendChild(td2); return tr; /* not shifted left: the ID column would cover the start of the name */
      }
      function regroup(mode) {
        restore();
        if (mode === 'project') return;
        snapshot();
        var heads = orig.filter(function (r) { return r.classList.contains('op-wi-ghead'); });
        var rows = orig.filter(function (r) { return r.classList.contains('op-wi-row'); });
        var rest = orig.filter(function (r) { return heads.indexOf(r) < 0 && rows.indexOf(r) < 0; });
        heads.forEach(function (r) { r.classList.add('op-gb-off'); });
        var base = rows.reduce(function (m, r) { var p = parseFloat((r.cells[1] && r.cells[1].style.paddingLeft) || '0'); return Math.min(m, p || m); }, 999);
        if (mode === 'none') return;
        rows.forEach(function (r) { if (r.cells[1] && base < 999) r.cells[1].style.paddingLeft = base + 'px'; });
        var val = function (r) { return mode === 'pf' ? (MIN ? 'Digital Sovereignty' : r.getAttribute('data-f-portfolio')) : (r.getAttribute('data-f-' + mode) || 'Not set'); };
        var order = [];
        // the order of the Filter's own values, then the rest as they come
        var fs = panel.querySelector('fieldset[data-facet="' + (mode === 'pf' ? 'portfolio' : mode) + '"]');
        if (fs && !(MIN && mode === 'pf')) Array.prototype.forEach.call(fs.querySelectorAll('input'), function (i) { if (order.indexOf(i.value) < 0) order.push(i.value); });
        rows.forEach(function (r) { var v = val(r); if (order.indexOf(v) < 0) order.push(v); });
        var kind = { pf: 'Portfolio', portfolio: MIN ? 'Phase' : 'Portfolio' }[mode] || LABEL[mode];
        var shown = function (r) { return !r.classList.contains('op-filtered-out') && r.style.display !== 'none'; };
        order.forEach(function (v) {
          var list = rows.filter(function (r) { return val(r) === v; });
          if (!list.length) return;
          var n = list.filter(shown).length;
          var h = head(v, kind, n); if (!n) h.classList.add('op-gb-off'); mine.push(h); body.appendChild(h);
          list.forEach(function (r) { body.appendChild(r); });
        });
        rest.forEach(function (r) { body.appendChild(r); });
      }
      var box = document.createElement('div'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Grouped by');
      box.style.cssText = 'display: flex; flex-direction: column; gap: 6px';
      box.innerHTML = '<span style="padding: 0 0 6px; font-size: 12px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; color: var(--sc-work-muted,#5e6168)">Grouped by</span><span style="display: flex; flex-wrap: wrap; gap: 6px"></span>';
      var wrap = box.children[1];
      modes.forEach(function (m) { var b = document.createElement('button'); b.type = 'button'; b.className = 'op-tg'; b.setAttribute('data-toggle', 'wigroup'); b.setAttribute('data-wig', m[0]); b.textContent = m[1]; wrap.appendChild(b); });
      first.parentNode.insertBefore(box, first);
      var note = Array.prototype.find.call(document.querySelectorAll('span'), function (s) { return !s.children.length && /^Grouped by project/.test(s.textContent.trim()); });
      var cur = 'project';
      function apply(v) {
        cur = v; regroup(v);
        Array.prototype.forEach.call(wrap.children, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-wig') === v)); });
        if (note) note.textContent = v === 'none' ? 'Not grouped' : 'Grouped by ' + (modes.filter(function (m) { return m[0] === v; })[0] || ['', 'project'])[1].toLowerCase();
      }
      wrap.addEventListener('click', function (e) {
        var b = e.target.closest('[data-wig]'); if (!b) return;
        var v = b.getAttribute('data-wig'); if (v === cur) v = 'none';
        keep(page, v); setTimeout(function () { document.documentElement.classList.remove('op-hide-wigroup'); apply(v); }, 0);
      });
      var v = stored()[page]; setTimeout(function () { apply(v && (v === 'none' || modes.some(function (m) { return m[0] === v; })) ? v : 'project'); }, 0);
    }
    function scan() { var b = document.querySelector('tbody.op-wi-body'); if (b) setup(b); }
    function go() {
      scan();
      var t = null, n = 0; var mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { scan(); if (++n > 40) mo.disconnect(); }, 80); });
      mo.observe(document.body, { childList: true, subtree: true });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();

  // Folding a group keeps the columns where they are (12 November 2026, ADR 0039): before the first fold the table's
  // column widths are fixed as they are drawn, so a folded group does not make the other columns jump. A new window
  // width lets them follow again.
  (function () {
    function lock(table) {
      if (!table || table.__colsLocked) return;
      var head = table.tHead && table.tHead.rows[0]; if (!head) return;
      Array.prototype.forEach.call(head.cells, function (th) { th.style.boxSizing = 'border-box'; th.style.width = th.offsetWidth + 'px'; });
      table.style.tableLayout = 'fixed'; table.__colsLocked = true;
    }
    function unlock() {
      Array.prototype.forEach.call(document.querySelectorAll('table'), function (t) {
        if (!t.__colsLocked) return; t.__colsLocked = false; t.style.tableLayout = '';
        Array.prototype.forEach.call(t.tHead.rows[0].cells, function (th) { th.style.width = ''; th.style.boxSizing = ''; });
      });
    }
    document.addEventListener('click', function (e) {
      var f = e.target.closest('.op-fold, .op-proj-fold, .op-gb-fold, .op-proj-chev'); if (!f) return;
      lock(f.closest('table'));
    }, true);
    var t = null; window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(unlock, 150); });
  })();

  // Meetings under Plan in the menu of the portfolio Digital Sovereignty (12 November 2026, ADR 0039): its board meets to
  // plan, so its meetings sit with Roadmaps, Hours and Budgets. Only that portfolio; every other menu keeps its order.
  (function () {
    if (!MIN) return;
    function move() {
      Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"]'), function (nav) {
        var sw = nav.querySelector('.op-proj-switch strong'); if (!sw || sw.textContent.trim() !== 'Digital Sovereignty') return;
        var mt = nav.querySelector('.op-nav-li[data-label="Meetings"]'), bu = nav.querySelector('.op-nav-li[data-label="Budgets"]');
        if (mt && bu && bu.nextElementSibling !== mt) bu.parentNode.insertBefore(mt, bu.nextElementSibling);
      });
    }
    function go() { move(); var n = 0, mo = new MutationObserver(function () { move(); if (++n > 80) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  (function () {
    if (!MIN) return;
    function pidHere() { var q = new URLSearchParams(location.search); if (q.get('p')) return String(q.get('p')); if (/OpMinDsSettings/.test(location.pathname)) return '600'; return here(); }
    function fields(root) { return Array.prototype.filter.call(root.querySelectorAll('input[aria-label], select[aria-label], textarea[aria-label]'), function (f) { return f.closest('.ps-card'); }); }
    function valOf(f) { return f.type === 'checkbox' ? (f.checked ? 'on' : 'off') : f.value; }
    function fill() {
      var e = projEdits()[pidHere()]; if (!e) return;
      fields(document).forEach(function (f) { var v = e[f.getAttribute('aria-label')]; if (v === undefined || f.__filled) return; f.__filled = true; if (f.type === 'checkbox') f.checked = v === 'on'; else f.value = v; });
    }
    function head() {
      // the head of the project's pages: its name in the menu and on the Overview, and its description under it
      var pid = pidHere(), pr = REG.projects[pid], o = PEORIG[pid]; if (!pr || !o) return;
      Array.prototype.forEach.call(document.querySelectorAll('nav[aria-label="Project menu"] .op-proj-switch strong'), function (st) { if (st.textContent.trim() === o.name) st.textContent = pr.name; });
      var h1 = document.querySelector('main h1');
      if (h1 && h1.textContent.trim() === o.name) h1.textContent = pr.name;
      if (h1 && h1.textContent.trim() === pr.name && /OpMinDs\.|OpMinProject\d+\./.test(location.pathname)) {
        var sec = h1.closest('section') || h1.parentElement.parentElement;
        var sub = Array.prototype.filter.call(sec.querySelectorAll('span, p'), function (x) { return !x.children.length && x.textContent.trim().length > 40 && !x.contains(h1); })[0];
        if (sub && pr.desc && sub.textContent !== pr.desc) sub.textContent = pr.desc;
      }
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-ps-save]'); if (!b) return;
      var card = b.closest('.ps-card'); if (!card) return;
      var all = projEdits(), pid = pidHere(), cur = all[pid] = all[pid] || {};
      fields(card).forEach(function (f) { cur[f.getAttribute('aria-label')] = valOf(f); });
      try { localStorage.setItem(PEKEY, JSON.stringify(all)); } catch (x) {}
      applyEdits(); head();
      var m = card.querySelector('.ps-saved'); if (m) { m.textContent = 'Saved: shows on every page of ' + REG.projects[pid].name; m.style.display = 'inline'; setTimeout(function () { m.style.display = 'none'; }, 3500); }
    }, true);
    document.addEventListener('click', function (e) {
      var c = e.target.closest && e.target.closest('.ps-foot .ps-btn:not([data-ps-save])'); if (!c || c.textContent.trim() !== 'Cancel') return;
      var card = c.closest('.ps-card'), ed = projEdits()[pidHere()] || {};
      fields(card).forEach(function (f) { if (ed[f.getAttribute('aria-label')] !== undefined) { if (f.type === 'checkbox') f.checked = ed[f.getAttribute('aria-label')] === 'on'; else f.value = ed[f.getAttribute('aria-label')]; } else if (f.defaultValue !== undefined && f.tagName !== 'SELECT') f.value = f.defaultValue; });
    }, true);
    function go() { fill(); head(); var n = 0, mo = new MutationObserver(function () { fill(); head(); if (++n > 80) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  // No rows of stat boxes on any OpenProject page (13 November 2026, ADR 0039): a row of three or more small cards that
  // each hold a short label and one big number ("Open risks 4", "Logged last week 589 h") is not drawn. The facts stay
  // in the page's text, its tabs and its tables. Widgets on an Overview and the insights behind the sparkle keep theirs.
  (function () {
    var css = document.createElement('style'); css.id = 'op-no-tiles';
    css.textContent = '.op-pp-facts{display:none!important}';
    document.head.appendChild(css);
    var SKIP = '.op-insights, #op-insights, .op-w, [data-modal], dialog, table, nav, header, [role="dialog"], [role="menu"], #op-wi-pane, #op-mt-pane, [data-op-board], [data-main-board], [data-projects-board]';
    function big(n) { var out = null; Array.prototype.some.call(n.querySelectorAll('strong, span, div, b'), function (x) { if (x.children.length) return false; var fs = parseFloat(getComputedStyle(x).fontSize); if (fs >= 20 && x.textContent.trim().length && x.textContent.trim().length <= 26) { out = x; return true; } return false; }); return out; }
    function tileRow(c) {
      if (c.__tiles !== undefined) return c.__tiles;
      var kids = Array.prototype.filter.call(c.children, function (k) { return k.offsetParent !== null || getComputedStyle(k).display !== 'none'; });
      if (kids.length < 3 || kids.length > 8) return (c.__tiles = false);
      var ok = kids.every(function (k) {
        if (/^(TABLE|UL|OL|A|BUTTON|H1|H2|H3)$/.test(k.tagName)) return false;
        var r = k.getBoundingClientRect(), txt = k.textContent.trim();
        if (r.height > 170 || txt.length > 160 || k.querySelector('table, ul, ol, svg[width="100%"], canvas, input, select, button, img')) return false;
        return !!big(k);
      });
      return (c.__tiles = ok);
    }
    // the confidence votes of a PI and the sprint cards with their retro score are content, not stat boxes
    function scan() {
      if (/PfPiPlanning|PfSprints/.test(location.pathname)) return;
      Array.prototype.forEach.call(document.querySelectorAll('main div, main section'), function (c) {
        if (c.__tilesHidden || c.closest(SKIP)) return;
        var d = getComputedStyle(c).display; if (d !== 'grid' && d !== 'flex') return;
        if (tileRow(c)) { c.style.setProperty('display', 'none', 'important'); c.__tilesHidden = true; c.setAttribute('data-op-tiles-hidden', ''); }
      });
    }
    function go() { scan(); var n = 0, t = null, mo = new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { scan(); if (++n > 120) mo.disconnect(); }, 80); }); mo.observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  // The same space between a page's title and its subtitle everywhere (13 November 2026, ADR 0039): 12 px from the
  // bottom of the title to the top of the subtitle, as on the Boards of Digital Sovereignty.
  (function () {
    function fix() {
      var h1 = document.querySelector('main h1'); if (!h1) return;
      var sec = h1.closest('section') || h1.parentElement; if (!sec) return;
      var row = h1; while (row.parentElement && row.parentElement !== sec) row = row.parentElement;
      var sub = row.nextElementSibling;
      if (!sub || sub.__gap || sub.querySelector('input, select, button, table') || sub.textContent.trim().length < 10) return;
      var hb = h1.getBoundingClientRect(), sb = sub.getBoundingClientRect(); if (!hb.height || !sb.height) return;
      var z = (hb.height / (h1.offsetHeight || hb.height)) || 1;
      var d = (sb.top - hb.bottom) / z, cur = parseFloat(getComputedStyle(sub).marginTop) || 0;
      sub.style.marginTop = (cur + 12 - d) + 'px'; sub.__gap = true;
    }
    window.__opSubGap = fix; // the tab space below uses it first (20 November 2026)
    // at once, before the page is painted, so the subtitle does not move after the page opened (20 November 2026)
    function go() { fix(); var n = 0, mo = new MutationObserver(function () { fix(); if (++n > 400) mo.disconnect(); }); mo.observe(document.body, { childList: true, subtree: true }); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
  })();
  // Portraits of the people of the ministry (13 November 2026, ADR 0039), drawn as the header draws the others: Sophia
  // Kovač first, so her avatar in the header and everywhere shows her face, not SK.
  (function () {
    if (!MIN) return;
    var P = [['SK', 'Sophia Kovač', '#ebe7f7', '#f1c7a5', '#6b3e26', 'bun', '#6b3fa0', 0], ['DN', 'Daniel Novak', '#e3f1f3', '#e8b48f', '#2b2118', 'short', '#1d5e66', 0],
      ['MW', 'Marek Wójcik', '#f0f1f3', '#f3cfb0', '#a3743a', 'short', '#3d4047', 1], ['CD', 'Claire Dubois', '#f6eaf0', '#f1c7a5', '#2b2118', 'bob', '#8a2f5a', 0],
      ['AB', 'Anna Bauer', '#e8eef7', '#f2cdb0', '#c9a26b', 'long', '#234a78', 0], ['LH', 'Lea Hoffmann', '#fbf3e4', '#eebc98', '#7a4a2a', 'bob', '#7a4f00', 1],
      ['ED', 'Elif Demir', '#f1ecf8', '#d8a07a', '#1b1410', 'long', '#4a3f8f', 0], ['LM', 'Luca Moretti', '#e7f3ea', '#e2a882', '#2b2118', 'curly', '#2e7d5b', 0],
      ['NH', 'Noor Haddad', '#fbeee4', '#a8714e', '#14100d', 'bun', '#8a4a12', 0], ['SL', 'Sofia Lindqvist', '#e3f1f3', '#f4d2b8', '#d9b26a', 'long', '#1d8a99', 0],
      ['TO', 'Tomás Ortega', '#f4ede4', '#c98b62', '#2b2118', 'short', '#5e6168', 1], ['PJ', 'Pieter Janssens', '#f0f1f3', '#f3d0b4', '#8a8f98', 'bald', '#3d4047', 1],
      ['IC', 'Ines Carvalho', '#f6eaf0', '#d99c74', '#3a2a22', 'curly', '#8a2f5a', 0]];
    function url(p) {
      var hair = p[4], H = { short: '<path d="M18 27c0-10 6-15 14-15s14 5 14 15c-3-5-8-7-14-7s-11 2-14 7z" fill="' + hair + '"/>', long: '<path d="M16 46c-2-14 1-34 16-34s18 20 16 34c-3-2-4-8-4-14 0-6-5-11-12-11s-12 5-12 11c0 6-1 12-4 14z" fill="' + hair + '"/>',
        bun: '<circle cx="32" cy="9" r="6" fill="' + hair + '"/><path d="M18 28c0-10 6-15 14-15s14 5 14 15c-4-6-9-8-14-8s-10 2-14 8z" fill="' + hair + '"/>', bob: '<path d="M17 38c-2-16 4-26 15-26s17 10 15 26c-2-2-3-7-3-12-3 2-8 3-12-1-4 4-9 3-12 1 0 5-1 10-3 12z" fill="' + hair + '"/>',
        curly: '<g fill="' + hair + '"><circle cx="22" cy="18" r="6"/><circle cx="30" cy="13" r="6"/><circle cx="38" cy="14" r="6"/><circle cx="44" cy="20" r="5"/><circle cx="19" cy="25" r="4"/><circle cx="45" cy="27" r="4"/></g>', bald: '<path d="M19 30c0-3 1-5 2-6M45 30c0-3-1-5-2-6" stroke="' + hair + '" stroke-width="3" stroke-linecap="round" fill="none"/>' };
      var g = p[7] ? '<g fill="none" stroke="#1b1c1d" stroke-width="1.6"><circle cx="26.5" cy="31" r="4"/><circle cx="37.5" cy="31" r="4"/><path d="M30.5 31h3"/></g>' : '';
      var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="32" fill="' + p[2] + '"/><path d="M12 64c1-12 9-18 20-18s19 6 20 18z" fill="' + p[6] + '"/><rect x="28" y="40" width="8" height="8" rx="3" fill="' + p[3] + '"/><ellipse cx="32" cy="30" rx="12" ry="14" fill="' + p[3] + '"/>' + H[p[5]] + '<circle cx="27" cy="31" r="1.4" fill="#1b1c1d"/><circle cx="37" cy="31" r="1.4" fill="#1b1c1d"/><path d="M28 38c2 2 6 2 8 0" stroke="#7a3b2a" stroke-width="1.6" fill="none" stroke-linecap="round"/>' + g + '</svg>';
      return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) + '")';
    }
    (function wait(n) {
      var BY = window.OP_PORTRAITS; if (!BY) { if (n < 100) setTimeout(function () { wait(n + 1); }, 50); return; }
      P.forEach(function (p) { BY[p[0]] = { name: p[1], url: url(p) }; });
      // the header looks again when something changes
      var poke = function () { var t = document.createElement('span'); t.hidden = true; document.body.appendChild(t); setTimeout(function () { t.remove(); }, 200); };
      if (document.body) poke(); else document.addEventListener('DOMContentLoaded', poke);
    })(0);
  })();
  // Departments (13 November 2026, ADR 0039): the list of departments, their code, staff and an optional note,
  // comes from the registry (departments); a project's department is its attribute dg. Administration (OpMinAdmin)
  // changes the list and Project settings a project's department; both are kept in this browser, like every change.
  var DEPK = KEY + '-departments', PDGK = KEY + '-project-dg';
  function jget(k, d) { try { var v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } }
  function jput(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function departments() { var l = jget(DEPK, null); return (Array.isArray(l) ? l : (REG.departments || [])).map(function (d) { var o = {}; for (var k in d) o[k] = d[k]; return o; }); }
  function setDepartments(l) { jput(DEPK, l); }
  function deptOf(id) { var o = jget(PDGK, {}), p = project(id); return o[String(id)] || (p && p.dg) || ''; }
  function setDeptOf(id, name) { var o = jget(PDGK, {}); o[String(id)] = name; jput(PDGK, o); }
  function resetDepartments() { try { localStorage.removeItem(DEPK); localStorage.removeItem(PDGK); } catch (e) {} }
  // ---- Workflows of the ministry (16 November 2026, ADR 0039): one editor for the global Workflows page and a project's
  // Workflows. The list on the left picks a workflow; its steps stand on the canvas, a trigger, conditions, an approval
  // and the actions of each outcome. A step opens its settings on the right, where its title, its line and every field
  // can be changed, and where it can be deleted. A + on the canvas adds a step from the palette, by a click or by dragging
  // a step of the palette onto it. On, Draft and Off switch a workflow; New workflow starts one; Test run runs it on a
  // real work item, step by step, with the outcome you pick for an approval. Save keeps everything in this browser.
  var WF_KEY = KEY + '-workflows';
  var WF_ICON = { bolt: 'M13 2 3 14h9l-1 8 10-12h-9z', filter: 'M22 3H2l8 9.46V19l4 2v-8.54z', check: 'M9 11l3 3 8-8M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11',
    edit: 'M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z', bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0', plus: 'M12 5v14M5 12h14', news: 'M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z',
    folder: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z', chat: 'M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z', clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2' };
  var WF_KIND = { trigger: ['Trigger', '#6b3fa0', '#f1ecf8'], condition: ['Condition', '#7a4f00', '#fff4de'], approval: ['Approval', '#234a78', '#eaf0f7'], action: ['Action', '#1e6b2a', '#e7f3ea'] };
  var WF_STATE = { On: ['#e7f3ea', '#1e6b2a'], Draft: ['#f0f1f3', '#3d4047'], Off: ['#fcedec', '#a30000'] };
  // the steps of the palette: [name, kind, icon, line, fields]
  var WF_PAL = [
    ['Status changed', 'trigger', 'bolt', 'A work item moves to a status', [['When', 'A work item changes status'], ['Type', 'Any'], ['New status', 'In review']]],
    ['Date reached', 'trigger', 'bolt', 'A date of a work item is near', [['When', 'A date is reached'], ['Date', 'Due date'], ['Before', '5 working days']]],
    ['Project created', 'trigger', 'bolt', 'A project or team is created', [['When', 'A project is created'], ['Under', MIN ? 'Digital Sovereignty' : EC ? 'Digital Commission' : 'All projects']]],
    ['Budget passes a limit', 'trigger', 'bolt', 'The forecast passes the budget', [['When', 'The forecast of a project changes'], ['Limit', '100 % of the budget for 2026']]],
    ['Sprint or PI ends', 'trigger', 'bolt', 'The last day of a sprint or PI', [['When', 'A sprint or PI ends'], ['Of', 'Any team or train']]],
    ['Project label is', 'condition', 'filter', 'Only for projects with a label', [['Field', 'Project label'], ['Is', 'Migration']]],
    ['Way of working is', 'condition', 'filter', 'Only for some ways of working', [['Field', 'Project attribute Way of working'], ['Is one of', 'Scrum, Kanban']]],
    ['Type is', 'condition', 'filter', 'Only for some types', [['Field', 'Type'], ['Is one of', 'Bug']]],
    ['Field equals', 'condition', 'filter', 'Only when a field has a value', [['Field', 'Priority'], ['Equals', 'High']]],
    ['Ask for approval', 'approval', 'check', 'One person approves', [['Ask', 'The project manager'], ['Decide within', '5 working days'], ['Outcomes', 'Approved, Rejected']]],
    ['Ask a group', 'approval', 'check', 'A board or group approves', [['Ask', 'The portfolio board'], ['Decide within', '10 working days'], ['Outcomes', 'Approved, Rejected']]],
    ['Set a field', 'action', 'edit', 'Change a field of the work item', [['Set field', 'Status'], ['To', 'In review']]],
    ['Create a work item', 'action', 'plus', 'A new work item for someone', [['Type', 'Task'], ['Assignee', 'The project manager'], ['Due', '5 working days']]],
    ['Notify', 'action', 'bell', 'A notification in the app and by mail', [['To', 'The assignee'], ['By', 'In the app and by mail']]],
    ['Post news', 'action', 'news', 'News of the project', [['Project', 'The project of the work item'], ['Title', '{id} changed']]],
    ['Create a Nextcloud folder', 'action', 'folder', 'A managed folder in Nextcloud', [['Folder', 'The project folder'], ['Shared with', 'The project members']]],
    ['Message in Element', 'action', 'chat', 'A message in a room', [['Channel', 'The project channel'], ['Message', '{id}: {title}']]],
    ['Wait', 'action', 'clock', 'Wait before the next step', [['For', '2 working days']]]
  ];
  var WF_GATED = /^(Waterfall|PM²|PM²-Agile|PRINCE2|Agifall)$/;
  // [id, name, meta, state, scope (gated, all or project ids), runs, last run, chain, branches, settings]
  function wfDefaults() {
    var S = function (k, kind, icon, t, x) { return [k, kind, icon, t, x]; };
    // the Commission's own workflows (20 November 2026, ADR 0039), on its work items, wherever its editor opens
    if (EC && !MIN) {
      var TEAMS = [11, 201, 202, 203, 211, 212, 213, 214, 215, 216, 221, 222, 223, 224, 225, 226, 227, 228, 231, 232, 233, 234, 235];
      return [
        { id: 'W-1', name: 'Phase gate approval for PM² projects', meta: 'Projects with phases and gates', state: 'On', scope: 'gated', runs: 4, last: 'Tue 10 Nov',
          chain: [S('trigger', 'trigger', 'bolt', 'Gate is ready for a decision', 'A gate milestone moves to Ready for decision'), S('cond', 'condition', 'filter', 'Way of working has phases', 'PM², PM²-Agile or PRINCE2'), S('approve', 'approval', 'check', 'The steering committee approves', 'Or the IT board for a portfolio, within 5 working days')],
          branches: [['Approved', 'ok', [S('next', 'action', 'edit', 'Start the next phase', 'Set Phase to the next one, close the gate'), S('post', 'action', 'news', 'Post project news', 'Gate passed, with the decision log')]], ['Rejected', 'no', [S('task', 'action', 'plus', 'Task for the project manager', 'Rework the phase-exit review, due in 10 days'), S('notify', 'action', 'bell', 'Notify the project owner', 'With the reason of the committee')]]],
          set: { trigger: [['When', 'A work item changes status'], ['Type', 'Gate'], ['New status', 'Ready for decision'], ['In', 'All projects with gates']], cond: [['Field', 'Project attribute Way of working'], ['Is one of', 'PM², PM²-Agile, PRINCE2'], ['Otherwise', 'Stop, nothing happens']], approve: [['Ask', 'The project steering committee, or the IT board for a portfolio'], ['Also inform', 'Henrik Lund, portfolio office'], ['Decide within', '5 working days, then remind daily'], ['Shows', 'The gate, the phase-exit review and the decision log'], ['Outcomes', 'Approved, Rejected']], next: [['Set field', 'Phase'], ['To', 'The next phase of the project'], ['And', 'Close the gate work item']], post: [['Project', 'The project of the gate'], ['Title', '{title}: passed'], ['Text', 'Decision and conditions from the log']], task: [['Type', 'Task'], ['Assignee', 'Project manager of the project'], ['Due', '10 working days after the decision']], notify: [['To', 'The project owner'], ['Message', '{title}: rejected, {reason}']] } },
        { id: 'W-2', name: 'Change request to the IT board', meta: 'Above € 1m to the IT board', state: 'On', scope: 'all', runs: 6, last: 'Thu 12 Nov',
          chain: [S('trigger', 'trigger', 'bolt', 'Change request is submitted', 'A work item of type Change request moves to Waiting'), S('cond', 'condition', 'filter', 'Cost above € 1m', 'Otherwise the project steering committee'), S('approve', 'approval', 'check', 'The IT board decides', 'At its next meeting, within 10 working days')],
          branches: [['Approved', 'ok', [S('plan', 'action', 'edit', 'Plan the change', 'Set status to Approved, add it to the plan'), S('post', 'action', 'news', 'Post project news', 'The change and what it costs')]], ['Rejected', 'no', [S('notify', 'action', 'bell', 'Notify the requester', 'In the app and by mail, with the reason')]]],
          set: { trigger: [['When', 'A work item changes status'], ['Type', 'Change request'], ['New status', 'Waiting']], cond: [['Field', 'Cost impact'], ['Greater than', '€ 1,000,000'], ['Otherwise', 'Ask the project steering committee']], approve: [['Ask', 'The IT board'], ['Also inform', 'The owner of the portfolio'], ['Decide within', '10 working days'], ['Outcomes', 'Approved, Rejected']], plan: [['Set field', 'Status'], ['To', 'Approved'], ['And', 'Add it to the plan of the project']], post: [['Project', 'The project of the change'], ['Title', 'Change {id} approved']], notify: [['To', 'The requester'], ['Message', 'Change {id} rejected: {reason}']] } },
        { id: 'W-3', name: 'Sprint change in the Digital Commission', meta: 'Teams of the three release trains', state: 'On', scope: TEAMS, runs: 6, last: 'Thu 12 Nov',
          chain: [S('trigger', 'trigger', 'bolt', 'Sprint change is asked', 'A work item of type Sprint change moves to Waiting'), S('approve', 'approval', 'check', 'The release train engineer approves', 'With the product owner, within 2 working days')],
          branches: [['Approved', 'ok', [S('dates', 'action', 'edit', 'Move the sprint dates', 'Set the new start or end of the sprint'), S('sync', 'action', 'bell', 'Notify the train', 'Put it on the agenda of the ART sync')]], ['Rejected', 'no', [S('keep', 'action', 'bell', 'Notify the team', 'The sprint keeps its dates')]]],
          set: { trigger: [['When', 'A work item changes status'], ['Type', 'Sprint change'], ['New status', 'Waiting']], approve: [['Ask', 'The release train engineer of the train'], ['Also ask', 'The product owner of the team'], ['Decide within', '2 working days'], ['Outcomes', 'Approved, Rejected']], dates: [['Set field', 'Sprint dates'], ['To', 'As asked in the sprint change']], sync: [['To', 'The ART sync of the train'], ['Message', '{id} {title}: approved']], keep: [['To', 'The team'], ['Message', '{id} {title}: rejected, {reason}']] } },
        { id: 'W-4', name: 'Dependency not agreed two weeks before it is needed', meta: 'Dependencies between trains and projects', state: 'On', scope: 'all', runs: 3, last: 'Mon 9 Nov',
          chain: [S('trigger', 'trigger', 'bolt', 'Dependency is needed in 10 working days', 'A work item of type Dependency, its date minus 10 working days'), S('cond', 'condition', 'filter', 'Not agreed yet', 'Status is not Agreed or Done'), S('task', 'action', 'plus', 'Put it on the ART sync agenda', 'A task for the release train engineer'), S('notify', 'action', 'bell', 'Notify the owner', 'In the app and by mail')],
          branches: [],
          set: { trigger: [['When', 'A date is reached'], ['Type', 'Dependency'], ['Date', 'Needed by'], ['Before', '10 working days']], cond: [['Field', 'Status'], ['Is not', 'Agreed, Done'], ['Otherwise', 'Stop, nothing happens']], task: [['Type', 'Task'], ['Assignee', 'The release train engineer'], ['Due', '2 working days']], notify: [['To', 'The owner of the dependency'], ['Message', '{id} {title} is needed on {due} and not agreed']] } },
        { id: 'W-5', name: 'Go or no-go for a release', meta: 'Releases of the trains and PM² projects', state: 'On', scope: [211, 212, 214, 215, 221, 232, 313, 330], runs: 2, last: 'Tue 10 Nov',
          chain: [S('trigger', 'trigger', 'bolt', 'Release is four weeks away', 'A release milestone, minus 20 working days'), S('approve', 'approval', 'check', 'The change advisory board decides', 'Go or no-go, with the readiness checks')],
          branches: [['Go', 'ok', [S('deploy', 'action', 'edit', 'Plan the deployment', 'Set the production date, tell the service desk'), S('post', 'action', 'news', 'Post project news', 'The release and what it brings')]], ['No-go', 'no', [S('task', 'action', 'plus', 'Task for the failing checks', 'For the team that owns the release'), S('notify', 'action', 'bell', 'Notify the business owner', 'The release moves')]]],
          set: { trigger: [['When', 'A date is reached'], ['Type', 'Milestone'], ['Before', '20 working days']], approve: [['Ask', 'The change advisory board'], ['Checks', 'Scope, pull requests, checks, tests, security review'], ['Outcomes', 'Go, No-go']], deploy: [['Set field', 'Production date'], ['To', 'The date of the release'], ['And', 'Tell the service desk']], post: [['Project', 'The project of the release'], ['Title', '{title} on {due}']], task: [['Type', 'Task'], ['Assignee', 'The team of the release'], ['Due', '5 working days']], notify: [['To', 'The business owner'], ['Message', '{title} on {due} is a no-go: {reason}']] } },
        { id: 'W-6', name: 'Forecast above the budget of a portfolio', meta: 'Every portfolio, to the portfolio office', state: 'Draft', scope: 'all', runs: 0, last: '',
          chain: [S('trigger', 'trigger', 'bolt', 'Forecast passes the budget', 'The forecast of a portfolio changes'), S('approve', 'approval', 'check', 'The portfolio office reviews', 'Henrik Lund, within 5 working days')],
          branches: [['Accepted', 'ok', [S('move', 'action', 'plus', 'Ask for a transfer', 'A request to move budget between portfolios')]], ['Not accepted', 'no', [S('task', 'action', 'plus', 'Task for the portfolio manager', 'Bring the forecast back under the budget')]]],
          set: { trigger: [['When', 'The forecast of a portfolio changes'], ['Limit', '100 % of the budget for 2026']], approve: [['Ask', 'Henrik Lund, portfolio office'], ['Decide within', '5 working days'], ['Outcomes', 'Accepted, Not accepted']], move: [['Type', 'Request'], ['Assignee', 'The portfolio manager'], ['Due', '10 working days']], task: [['Type', 'Task'], ['Assignee', 'The portfolio manager'], ['Due', '10 working days']] } },
        { id: 'W-7', name: 'Reminder for overdue work items', meta: 'All projects, daily at 08:00', state: 'Off', scope: 'all', runs: 0, last: '',
          chain: [S('trigger', 'trigger', 'bolt', 'Every working day at 08:00', 'A schedule'), S('cond', 'condition', 'filter', 'Work item is overdue', 'Due date before today, not closed'), S('notify', 'action', 'bell', 'Notify the assignee', 'In the app and by mail')],
          branches: [],
          set: { trigger: [['When', 'A schedule'], ['At', '08:00, Monday to Friday']], cond: [['Field', 'Due date'], ['Is before', 'Today'], ['And', 'Status is not closed']], notify: [['To', 'The assignee'], ['By', 'In the app and by mail']] } }
      ];
    }
    return [
      { id: 'W-1', name: 'Gate approval for projects and phases', meta: 'Projects and phases with gates', state: 'On', scope: 'gated', runs: 9, last: 'Tue 10 Nov',
        chain: [S('trigger', 'trigger', 'bolt', 'Gate is ready for a decision', 'A work item of type Gate moves to Ready for decision'), S('cond', 'condition', 'filter', 'Way of working has phases', 'Waterfall, PM², PM²-Agile, PRINCE2 or Agifall'), S('approve', 'approval', 'check', 'The board approves', 'ART sync, or the portfolio board for a phase, within 5 working days')],
        branches: [['Approved', 'ok', [S('next', 'action', 'edit', 'Start the next phase', 'Set Phase to the next one, close the gate'), S('post', 'action', 'news', 'Post project news', 'Gate passed, with the decision log')]], ['Rejected', 'no', [S('task', 'action', 'plus', 'Task for the project manager', 'Rework the gate documents, due in 10 days'), S('notify', 'action', 'bell', 'Notify in Element', 'Message the project channel with the reason')]]],
        set: { trigger: [['When', 'A work item changes status'], ['Type', 'Gate'], ['New status', 'Ready for decision'], ['In', 'All projects with gates']], cond: [['Field', 'Project attribute Way of working'], ['Is one of', 'Waterfall, PM², PM²-Agile, PRINCE2, Agifall'], ['Otherwise', 'Stop, nothing happens']], approve: [['Ask', 'ART sync, or the portfolio board for a phase gate'], ['Also inform', 'Sophia Kovač, the project manager'], ['Decide within', '5 working days, then remind daily'], ['Shows', 'The gate, its documents and the decision log'], ['Outcomes', 'Approved, Rejected']], next: [['Set field', 'Phase'], ['To', 'The next phase of the project'], ['And', 'Close the gate work item']], post: [['Project', 'The project of the gate'], ['Title', '{title}: passed'], ['Text', 'Decision and conditions from the log']], task: [['Type', 'Task'], ['Assignee', 'Project manager of the project'], ['Due', '10 working days after the decision']], notify: [['Channel', 'The project channel'], ['Message', '{title}: rejected, {reason}']] } },
      { id: 'W-2', name: 'Change request to the program or portfolio board', meta: 'Above € 100k to the portfolio board', state: 'On', scope: 'all', runs: 6, last: 'Mon 9 Nov',
        chain: [S('trigger', 'trigger', 'bolt', 'Change request is submitted', 'A work item of type Change request moves to Submitted'), S('cond', 'condition', 'filter', 'Cost above € 100k', 'Otherwise the program board, or the project board'), S('approve', 'approval', 'check', 'The portfolio board decides', 'At its next sync, within 10 working days')],
        branches: [['Approved', 'ok', [S('plan', 'action', 'edit', 'Plan the change', 'Set status to Approved, rank it in the backlog'), S('post', 'action', 'news', 'Post project news', 'The change and what it costs')]], ['Rejected', 'no', [S('notify', 'action', 'bell', 'Notify the requester', 'Message in Element with the reason')]]],
        set: { trigger: [['When', 'A work item changes status'], ['Type', 'Change request'], ['New status', 'Submitted']], cond: [['Field', 'Cost impact'], ['Greater than', '€ 100,000'], ['Otherwise', 'Ask the program board, or the project board']], approve: [['Ask', 'The portfolio board'], ['Decide within', '10 working days'], ['Outcomes', 'Approved, Rejected']], plan: [['Set field', 'Status'], ['To', 'Approved'], ['And', 'Add it to the backlog of the project']], post: [['Project', 'The project of the change'], ['Title', 'Change {id} approved']], notify: [['To', 'The requester'], ['Message', 'Change {id} rejected: {reason}']] } },
      { id: 'W-3', name: 'Licence exit: exit plan, export, contract ended', meta: 'Every system at its exit date', state: 'On', scope: [608], runs: 3, last: 'Fri 6 Nov',
        chain: [S('trigger', 'trigger', 'bolt', 'Exit date is four weeks away', 'The exit date of a system, minus 20 working days'), S('cond', 'condition', 'filter', 'Data export is tested', 'The export work item of the system is closed')],
        branches: [['Tested', 'ok', [S('end', 'action', 'edit', 'End the contract', 'Set the contract to Ended on the exit date'), S('post', 'action', 'news', 'Post project news', 'The system and its replacement')]], ['Not tested', 'no', [S('task', 'action', 'plus', 'Task for the export test', 'For the system owner, due in 5 days'), S('notify', 'action', 'bell', 'Notify Legal', 'The exit date may slip')]]],
        set: { trigger: [['When', 'A date is reached'], ['Type', 'Deliverable'], ['Date', 'Exit date of the system'], ['Before', '20 working days']], cond: [['Field', 'Status of the export work item'], ['Is', 'Closed']], end: [['Set field', 'Contract'], ['To', 'Ended'], ['On', 'The exit date']], post: [['Project', 'Licence exit and procurement'], ['Title', '{title} ended']], task: [['Type', 'Task'], ['Assignee', 'The system owner'], ['Due', '5 working days']], notify: [['To', 'Legal'], ['Message', 'Export for {title} not tested yet']] } },
      { id: 'W-4', name: 'Go-live readiness, four weeks before a go-live', meta: 'Training, champions and mailboxes', state: 'On', scope: [606, 611, 612, 613, 614, 615, 607, 608], runs: 1, last: 'Mon 2 Nov',
        chain: [S('trigger', 'trigger', 'bolt', 'Go-live is four weeks away', 'A milestone of type Go-live, minus 20 working days'), S('approve', 'approval', 'check', 'The release train engineer confirms', 'Training, champions and mailboxes are ready')],
        branches: [['Ready', 'ok', [S('post', 'action', 'news', 'Post project news', 'The go-live date to all staff who move')]], ['Not ready', 'no', [S('task', 'action', 'plus', 'Task for the gaps', 'For the team that owns each gap'), S('notify', 'action', 'bell', 'Notify in Element', 'The channel of the Migration program')]]],
        set: { trigger: [['When', 'A date is reached'], ['Type', 'Milestone'], ['Before', '20 working days']], approve: [['Ask', 'The release train engineer'], ['Checks', 'Training, champions, mailboxes'], ['Outcomes', 'Ready, Not ready']], post: [['Project', 'Migration program'], ['Title', 'Your move on {due}']], task: [['Type', 'Task'], ['Assignee', 'The team of the gap'], ['Due', '10 working days']], notify: [['Channel', 'Migration program'], ['Message', '{title} on {due} is not ready: {reason}']] } },
      { id: 'W-5', name: 'Open source contribution: licence and security check', meta: 'The OSPO and Legal', state: 'Draft', scope: [605], runs: 0, last: '',
        chain: [S('trigger', 'trigger', 'bolt', 'Contribution is ready', 'A contribution moves to In review'), S('approve', 'approval', 'check', 'Legal checks the licence', 'And the OSPO checks security, within 5 working days')],
        branches: [['Approved', 'ok', [S('publish', 'action', 'edit', 'Mark it for release', 'Set status to Approved for release')]], ['Rejected', 'no', [S('task', 'action', 'plus', 'Task for the contributor', 'The findings of Legal and the OSPO')]]],
        set: { trigger: [['When', 'A work item changes status'], ['Type', 'Task'], ['New status', 'In review']], approve: [['Ask', 'Legal, then the OSPO'], ['Decide within', '5 working days'], ['Outcomes', 'Approved, Rejected']], publish: [['Set field', 'Status'], ['To', 'Approved for release']], task: [['Type', 'Task'], ['Assignee', 'The contributor'], ['Due', '10 working days']] } },
      { id: 'W-6', name: 'Reminder for overdue work items', meta: 'All projects, daily at 08:00', state: 'Off', scope: 'all', runs: 0, last: '',
        chain: [S('trigger', 'trigger', 'bolt', 'Every working day at 08:00', 'A schedule'), S('cond', 'condition', 'filter', 'Work item is overdue', 'Due date before today, not closed'), S('notify', 'action', 'bell', 'Notify the assignee', 'In the app and by mail')],
        branches: [],
        set: { trigger: [['When', 'A schedule'], ['At', '08:00, Monday to Friday']], cond: [['Field', 'Due date'], ['Is before', 'Today'], ['And', 'Status is not closed']], notify: [['To', 'The assignee'], ['By', 'In the app and by mail']] } }
    ];
  }
  function wfLoad() { try { var v = JSON.parse(localStorage.getItem(WF_KEY)); if (Array.isArray(v) && v.length) return v; } catch (e) {} return wfDefaults(); }
  function wfSave(list) { try { localStorage.setItem(WF_KEY, JSON.stringify(list)); } catch (e) {} }
  function wfRuns(w, q) {
    if (!q) return true;
    if (w.scope === 'all') return true;
    if (w.scope === 'gated') return WF_GATED.test(q.way || '');
    return Array.isArray(w.scope) && w.scope.indexOf(Number(q.id)) !== -1;
  }
  function wfApp(host, opts) {
    opts = opts || {};
    var FONT = "font-family:var(--sc-font,'Fira Sans'),system-ui,sans-serif";
    var all = wfLoad(), P = opts.project || null;
    function scope(q) { var ids = [q]; (function walk(id) { subprojects(id).forEach(function (c) { ids.push(c); walk(c.id); }); })(q.id); return ids; }
    function list() { return all.filter(function (w) { return !P || scope(P).some(function (q) { return wfRuns(w, q); }) || (Array.isArray(w.scope) && w.scope.indexOf(Number(P.id)) !== -1); }); }
    var cur = (list()[0] || {}).id, step = null, dirty = {}, pick = null;
    function W() { return all.filter(function (w) { return w.id === cur; })[0]; }
    function E(t, css, kids) { var e = document.createElement(t); if (css) e.style.cssText = css; (kids || []).forEach(function (k) { if (k !== null && k !== undefined && k !== false) e.appendChild(typeof k === 'string' ? document.createTextNode(k) : k); }); return e; }
    function ico(d, s) { var w = E('span', 'flex:none;display:inline-flex'); w.innerHTML = '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; return w; }
    function btn(text, css, fn) { var b = E('button', FONT + ';display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 12px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;' + css, [text]); b.type = 'button'; if (fn) b.addEventListener('click', fn); return b; }
    function toast(t) { var x = E('div', FONT + ';position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:400;padding:10px 16px;border-radius:8px;background:var(--sc-work-ink,#1b1c1d);color:#ffffff;font-size:14px', [t]); x.setAttribute('role', 'status'); document.body.appendChild(x); setTimeout(function () { x.remove(); }, 2200); }
    function steps(w) { return w.chain.concat.apply(w.chain, w.branches.map(function (b) { return b[2]; })); }
    function stepOf(w, k) { return steps(w).filter(function (s) { return s[0] === k; })[0]; }
    function mark() { dirty[cur] = true; }
    function save(silent) { wfSave(all); dirty = {}; if (!silent) toast(cur + ' saved'); draw(); }
    // a new step from the palette, after a step of the chain (at = index) or at the end of a branch (br = index)
    function insert(pal, where) {
      var w = W(), k = 's' + Date.now().toString(36), s = [k, pal[1], pal[2], pal[0], pal[3]];
      w.set[k] = pal[4].map(function (f) { return f.slice(); });
      if (where.br !== undefined) w.branches[where.br][2].push(s);
      else {
        w.chain.splice(where.at + 1, 0, s);
        // an approval at the end of a workflow without outcomes gets its two branches
        if (pal[1] === 'approval' && !w.branches.length) w.branches = [['Approved', 'ok', []], ['Rejected', 'no', []]];
      }
      step = k; mark(); draw();
    }
    function remove(k) {
      var w = W(), s = stepOf(w, k); if (!s) return;
      w.chain = w.chain.filter(function (x) { return x[0] !== k; });
      w.branches.forEach(function (b) { b[2] = b[2].filter(function (x) { return x[0] !== k; }); });
      if (s[1] === 'approval' && !w.chain.some(function (x) { return x[1] === 'approval'; })) w.branches = [];
      delete w.set[k]; step = null; mark(); draw();
    }
    function menu(anchor, where) {
      var old = document.querySelector('[data-wf-menu]'); if (old) old.remove();
      var m = E('div', FONT + ';position:absolute;z-index:50;width:260px;max-height:320px;overflow:auto;padding:6px;background:#ffffff;border:1px solid #d6d9de;border-radius:10px;box-shadow:0 12px 32px rgba(27,28,29,.18);font-size:13px');
      m.setAttribute('data-wf-menu', ''); m.setAttribute('role', 'menu');
      ['trigger', 'condition', 'approval', 'action'].forEach(function (kd) {
        if (kd === 'trigger' && where.br !== undefined) return;
        m.appendChild(E('div', 'padding:6px 8px 2px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + WF_KIND[kd][1], [WF_KIND[kd][0] + 's']));
        WF_PAL.filter(function (x) { return x[1] === kd; }).forEach(function (x) {
          var b = E('button', FONT + ';display:flex;align-items:center;gap:8px;width:100%;padding:6px 8px;border:0;border-radius:6px;background:transparent;font-size:13px;color:var(--sc-work-ink,#1b1c1d);text-align:left;cursor:pointer', [ico(WF_ICON[x[2]], 14), x[0]]);
          b.type = 'button'; b.setAttribute('role', 'menuitem'); b.style.color = '#1b1c1d';
          b.addEventListener('mouseenter', function () { b.style.background = '#f5f6f8'; }); b.addEventListener('mouseleave', function () { b.style.background = 'transparent'; });
          b.addEventListener('click', function () { m.remove(); insert(x, where); });
          m.appendChild(b);
        });
      });
      var r = anchor.getBoundingClientRect(), hr = host.getBoundingClientRect();
      m.style.left = Math.max(0, r.left - hr.left - 118) + 'px'; m.style.top = (r.bottom - hr.top + 6) + 'px';
      host.appendChild(m);
      setTimeout(function () { document.addEventListener('click', function off(e) { if (!m.contains(e.target)) { m.remove(); document.removeEventListener('click', off); } }); }, 0);
    }
    function plus(where, label) {
      var b = E('button', 'display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:13px;border:1px solid #c9cdd3;background:#ffffff;color:var(--sc-work-muted,#5e6168);font-size:16px;line-height:1;cursor:pointer;padding:0', ['+']);
      b.type = 'button'; b.setAttribute('aria-label', label); b.title = 'Add a step';
      b.addEventListener('click', function (e) { e.stopPropagation(); menu(b, where); });
      b.addEventListener('dragover', function (e) { e.preventDefault(); b.style.background = '#eaf0f7'; b.style.borderColor = '#3669a5'; });
      b.addEventListener('dragleave', function () { b.style.background = '#ffffff'; b.style.borderColor = '#c9cdd3'; });
      b.addEventListener('drop', function (e) { e.preventDefault(); var n = (e.dataTransfer && e.dataTransfer.getData('text/plain')) || ''; var x = WF_PAL.filter(function (y) { return y[0] === n; })[0]; if (x && !(x[1] === 'trigger' && where.br !== undefined)) insert(x, where); });
      return b;
    }
    function line() { return E('span', 'display:block;width:2px;height:14px;background:#b3b8bf'); }
    function node(s) {
      var k = WF_KIND[s[1]], on = step === s[0];
      var b = E('button', FONT + ';display:block;width:100%;max-width:320px;box-sizing:border-box;padding:10px 14px;text-align:left;cursor:pointer;border:1px solid ' + (on ? '#3669a5' : '#d6d9de') + ';border-left:4px solid ' + k[1] + ';border-radius:8px;background:#ffffff;color:var(--sc-work-ink,#1b1c1d)' + (on ? ';box-shadow:0 0 0 3px rgba(54,105,165,.18)' : ''));
      b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.setAttribute('data-wf-step', s[0]);
      var ib = E('span', 'flex:none;width:26px;height:26px;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;background:' + k[2] + ';color:' + k[1], [ico(WF_ICON[s[2]] || WF_ICON.bolt)]);
      b.appendChild(E('span', 'display:flex;align-items:center;gap:8px', [ib, E('span', 'font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + k[1], [k[0]])]));
      b.appendChild(E('span', 'display:block;margin-top:6px;font-size:15px;font-weight:600', [s[3]]));
      b.appendChild(E('span', 'display:block;font-size:13px;color:var(--sc-work-muted,#5e6168)', [s[4]]));
      b.addEventListener('click', function () { step = s[0]; draw(); });
      return b;
    }
    var left = E('section', 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;overflow:hidden'), mid = E('section', 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;overflow:hidden;display:flex;flex-direction:column'), right = E('aside', 'display:flex;flex-direction:column;gap:20px');
    left.setAttribute('aria-label', 'Workflows'); mid.setAttribute('aria-label', 'Steps');
    host.innerHTML = ''; host.style.position = 'relative';
    host.appendChild(E('div', 'display:grid;grid-template-columns:' + (opts.narrow ? '280px minmax(0,1fr) 300px' : '300px minmax(0,1fr) 320px') + ';gap:20px;align-items:start', [left, mid, right]));
    function draw() {
      var L = list(), w = W();
      if (!w && L.length) { cur = L[0].id; w = W(); }
      left.innerHTML = ''; mid.innerHTML = ''; right.innerHTML = '';
      left.appendChild(E('div', 'display:flex;align-items:center;justify-content:space-between;padding:14px 16px', [E('h2', 'margin:0;font-size:16px;font-weight:700', ['Workflows ', E('span', 'margin-left:6px;padding:0 6px;border-radius:10px;background:var(--sc-work-line,#e4e6ea);color:var(--sc-work-text,#3d4047);font-size:12px;font-weight:600', [String(L.length)])])]));
      L.forEach(function (x) {
        var on = x.id === cur, st = WF_STATE[x.state];
        var li = E('button', FONT + ';display:flex;flex-direction:column;gap:2px;width:100%;padding:10px 16px;border:0;border-top:1px solid var(--sc-work-soft,#eef0f3);text-align:left;cursor:pointer;color:var(--sc-work-ink,#1b1c1d);background:' + (on ? '#eaf0f7;box-shadow:inset 3px 0 0 var(--sc-primary,#3669a5)' : '#ffffff'), [
          E('span', 'display:flex;align-items:center;gap:8px;width:100%', [E('span', 'font-size:13px;font-weight:600;color:var(--sc-primary,#3669a5)', [x.id]), dirty[x.id] ? E('span', 'font-size:11px;color:#7a4f00', ['unsaved']) : null, E('span', 'flex:1'), E('span', 'padding:0 8px;border-radius:9px;font-size:11px;font-weight:700;background:' + st[0] + ';color:' + st[1], [x.state])]),
          E('span', 'font-size:14px;font-weight:600;line-height:1.3', [x.name]), E('span', 'font-size:12px;color:var(--sc-work-muted,#5e6168)', [x.meta + (x.runs ? ' · ' + x.runs + (x.runs === 1 ? ' run' : ' runs') : '')])]);
        li.type = 'button'; li.setAttribute('aria-pressed', String(on)); li.setAttribute('data-filter-row', ''); li.setAttribute('data-f-state', x.state); li.setAttribute('data-hs-row', ''); li.setAttribute('data-f-State', x.state);
        li.addEventListener('click', function () { cur = x.id; step = null; draw(); });
        left.appendChild(li);
      });
      if (!w) { mid.appendChild(E('p', 'margin:0;padding:20px;color:var(--sc-work-muted,#5e6168)', ['No workflow yet. Start one with New workflow.'])); return; }
      if (!step || !stepOf(w, step)) { var ap = w.chain.filter(function (s) { return s[1] === 'approval'; })[0]; step = (ap || w.chain[0] || [null])[0]; }
      // the head: id, name (click to rename), its state, its runs, and Test run and Save
      var nm = E('h2', 'margin:0;font-size:18px;font-weight:700;cursor:text', [w.name]); nm.title = 'Click to rename';
      nm.addEventListener('click', function () {
        var i = E('input', FONT + ';height:32px;padding:0 8px;border:1px solid var(--sc-primary,#3669a5);border-radius:6px;font-size:16px;font-weight:700;color:var(--sc-work-ink,#1b1c1d);min-width:320px'); i.value = w.name;
        nm.replaceWith(i); i.focus(); i.select();
        var done = function (keep) { if (keep && i.value.trim() && i.value.trim() !== w.name) { w.name = i.value.trim(); mark(); } draw(); };
        i.addEventListener('keydown', function (e) { if (e.key === 'Enter') done(true); if (e.key === 'Escape') done(false); }); i.addEventListener('blur', function () { done(true); });
      });
      var seg = E('span', 'display:inline-flex;border:1px solid #c9cdd3;border-radius:8px;overflow:hidden', ['On', 'Draft', 'Off'].map(function (s, i) {
        var on = w.state === s, c = WF_STATE[s], b = E('button', FONT + ';height:28px;padding:0 10px;border:0;' + (i ? 'border-left:1px solid #c9cdd3;' : '') + 'font-size:12px;font-weight:700;cursor:pointer;background:' + (on ? c[0] : '#ffffff') + ';color:' + (on ? c[1] : '#5e6168'), [s]);
        b.type = 'button'; b.setAttribute('aria-pressed', String(on)); b.addEventListener('click', function () { if (w.state === s) return; w.state = s; save(true); toast(w.id + ' is ' + s.toLowerCase()); }); return b; }));
      var headR = E('span', 'display:inline-flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:13px;color:var(--sc-work-muted,#5e6168)', [seg, E('span', '', [w.runs ? w.runs + (w.runs === 1 ? ' run' : ' runs') + (w.last ? ', last on ' + w.last : '') : 'Not run yet'])]);
      if (opts.inline) { headR.appendChild(btn('Test run', 'border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d)', function () { testRun(); })); headR.appendChild(btn('Save', 'border:1px solid #1e7a34;background:#1f883d;color:#ffffff', function () { save(); })); }
      mid.appendChild(E('div', 'display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)', [E('span', 'display:flex;flex-direction:column;line-height:1.3;min-width:0', [E('span', 'font-size:13px;font-weight:600;color:var(--sc-primary,#3669a5)', [w.id + (dirty[w.id] ? ' · unsaved changes' : '')]), nm]), headR]));
      var cv = E('div', 'padding:24px 20px 28px;background-color:#fafbfc;background-image:radial-gradient(#dfe2e7 1px, transparent 1px);background-size:18px 18px;display:flex;flex-direction:column;align-items:center');
      if (!w.chain.length) cv.appendChild(plus({ at: -1 }, 'Add the first step'));
      w.chain.forEach(function (s, i) { if (i) cv.appendChild(line()); cv.appendChild(node(s)); if (i < w.chain.length - 1 || !w.branches.length) { cv.appendChild(line()); cv.appendChild(plus({ at: i }, 'Add a step after ' + s[3])); } });
      if (w.branches.length) {
        cv.appendChild(line()); cv.appendChild(plus({ at: w.chain.length - 1 }, 'Add a step before the outcomes')); cv.appendChild(line());
        var br = E('div', 'width:100%;max-width:640px;display:grid;grid-template-columns:repeat(' + w.branches.length + ',1fr);gap:24px;padding-top:18px;border-top:2px solid #b3b8bf');
        w.branches.forEach(function (b, bi) {
          var col = E('div', 'display:flex;flex-direction:column;align-items:center', [E('span', 'padding:1px 10px;border-radius:10px;font-size:12px;font-weight:700;background:' + (b[1] === 'ok' ? '#e7f3ea;color:#1e6b2a' : '#fcedec;color:var(--sc-accent-deep,#a30000)'), [b[0]])]);
          b[2].forEach(function (s) { col.appendChild(line()); col.appendChild(node(s)); });
          col.appendChild(line()); col.appendChild(plus({ br: bi }, 'Add a step to ' + b[0]));
          br.appendChild(col);
        });
        cv.appendChild(br);
      }
      mid.appendChild(cv);
      // the settings of the step: its title, line and fields, all to change; Delete
      var st = stepOf(w, step), card = E('section', 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;overflow:hidden');
      card.appendChild(E('div', 'padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)', [E('h2', 'margin:0;font-size:16px;font-weight:700', ['Step settings'])]));
      if (st) {
        var box = E('div', 'display:flex;flex-direction:column;gap:12px;padding:14px 20px 18px');
        box.appendChild(E('span', 'font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + WF_KIND[st[1]][1], [WF_KIND[st[1]][0]]));
        var field = function (label, val, set) {
          var i = E('input', FONT + ';height:36px;box-sizing:border-box;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);font-size:14px;color:var(--sc-work-ink,#1b1c1d);width:100%'); i.value = val;
          i.addEventListener('input', function () { set(i.value); mark(); var nd = mid.querySelector('[data-wf-step="' + st[0] + '"]'); if (nd) { nd.children[1].textContent = st[3]; nd.children[2].textContent = st[4]; } var hd = mid.querySelector('span > span'); if (hd) hd.textContent = w.id + ' · unsaved changes'; });
          return E('label', 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600;color:var(--sc-work-text,#3d4047)', [label, i]);
        };
        box.appendChild(field('Title', st[3], function (v) { st[3] = v; }));
        box.appendChild(field('Line under it', st[4], function (v) { st[4] = v; }));
        (w.set[st[0]] = w.set[st[0]] || []).forEach(function (f) { box.appendChild(field(f[0], f[1], function (v) { f[1] = v; })); });
        var del = btn('Delete step', 'align-self:flex-start;border:1px solid var(--sc-accent-deep,#a30000);background:#ffffff;color:var(--sc-accent-deep,#a30000)', function () { remove(st[0]); });
        if (st[1] === 'trigger' && w.chain.filter(function (x) { return x[1] === 'trigger'; }).length === 1) { del.disabled = true; del.style.opacity = '.45'; del.style.cursor = 'not-allowed'; del.title = 'A workflow needs a trigger'; }
        box.appendChild(E('div', 'display:flex;gap:8px;flex-wrap:wrap;padding-top:4px', [del]));
        card.appendChild(box);
      }
      right.appendChild(card);
      // the palette: drag a step onto a +, or click a + and choose
      var pal = E('section', 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;overflow:hidden', [E('div', 'padding:14px 20px 6px', [E('h2', 'margin:0;font-size:16px;font-weight:700', ['Steps']), E('span', 'font-size:13px;color:var(--sc-work-muted,#5e6168)', ['Drag a step onto a + on the canvas, or click a +'])])]);
      ['trigger', 'condition', 'approval', 'action'].forEach(function (kd) {
        pal.appendChild(E('div', 'padding:8px 20px 4px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:' + WF_KIND[kd][1], [WF_KIND[kd][0] + 's']));
        var row = E('div', 'display:flex;flex-wrap:wrap;gap:6px;padding:0 20px 10px');
        WF_PAL.filter(function (x) { return x[1] === kd; }).forEach(function (x) {
          var c = E('span', 'display:inline-flex;padding:3px 10px;border:1px solid #d6d9de;border-left:3px solid ' + WF_KIND[kd][1] + ';border-radius:6px;background:#ffffff;font-size:13px;cursor:grab', [x[0]]);
          c.draggable = true; c.setAttribute('data-wf-pal', x[0]);
          c.addEventListener('dragstart', function (e) { try { e.dataTransfer.setData('text/plain', x[0]); e.dataTransfer.effectAllowed = 'copy'; } catch (er) {} });
          row.appendChild(c);
        });
        pal.appendChild(row);
      });
      right.appendChild(pal);
    }
    // ---- a test run on a real work item: the trigger's type picks the work items it can run on
    function fill(t, it, reason) {
      return String(t).replace(/\{(\w+)\}/g, function (_, k) { return k === 'id' ? it.key : k === 'title' ? it.title : k === 'due' ? (it.due || 'no date') : k === 'reason' ? (reason || 'the reason given') : '{' + k + '}'; });
    }
    function fieldOf(w, k, name) { var f = (w.set[k] || []).filter(function (x) { return x[0] === name; })[0]; return f ? f[1] : ''; }
    function candidates(w) {
      var tr = w.chain.filter(function (s) { return s[1] === 'trigger'; })[0], type = tr ? fieldOf(w, tr[0], 'Type') : '';
      var its = Object.keys(REG.items).map(item).filter(function (it) { return it && (!P || scope(P).some(function (q) { return Number(q.id) === Number(it.project); })); });
      if (/^gate$/i.test(type)) its = its.filter(function (it) { return /gate/i.test(it.title); });
      else if (type && !/^any$/i.test(type)) { var ts = type.split(/,\s*/); its = its.filter(function (it) { return ts.some(function (x) { return it.type.toLowerCase() === x.toLowerCase(); }); }); }
      // without a type, the open work items with a due date come first, the earliest first
      else its = its.filter(function (it) { return it.column !== 'Done' && dvDate(it.due); }).sort(function (a, b) { return dvDate(a.due) - dvDate(b.due); });
      return its.slice(0, 60);
    }
    function testRun() {
      var w = W(); if (!w) return;
      var back = E('div', 'position:fixed;inset:0;z-index:300;background:rgba(27,28,29,.35);display:flex;align-items:center;justify-content:center;padding:16px');
      var dlg = E('div', FONT + ';width:620px;max-width:100%;max-height:90vh;overflow:auto;display:flex;flex-direction:column;gap:12px;padding:20px 24px;background:#ffffff;border-radius:12px;box-shadow:0 16px 48px rgba(27,28,29,.25);color:var(--sc-work-ink,#1b1c1d);font-size:14px');
      dlg.setAttribute('role', 'dialog'); dlg.setAttribute('aria-modal', 'true'); dlg.setAttribute('aria-label', 'Test run of ' + w.id);
      var hd = E('div', 'display:flex;align-items:center;gap:10px', [E('span', 'flex:none;width:32px;height:32px;border-radius:8px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);display:inline-flex;align-items:center;justify-content:center', [ico('M5 3l14 9-14 9z', 18)]), E('h2', 'margin:0;font-size:18px;font-weight:700', ['Test run: ' + w.id + ' ' + w.name])]);
      dlg.appendChild(hd);
      dlg.appendChild(E('p', 'margin:0;color:var(--sc-work-text,#3d4047)', ['A test run goes through the steps with a real work item. It changes nothing: actions say what they would do.']));
      var cs = candidates(w), sel = E('select', FONT + ';height:36px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);font-size:14px;color:var(--sc-work-ink,#1b1c1d);background:#ffffff');
      if (!cs.length) sel.appendChild(E('option', '', ['No work item fits the trigger']));
      cs.forEach(function (it) { var o = E('option', '', [it.key + ' ' + it.title + ' · ' + it.type]); o.value = it.key; sel.appendChild(o); });
      dlg.appendChild(E('label', 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700', ['Work item', sel]));
      var outSel = null;
      if (w.branches.length) { outSel = E('select', FONT + ';height:36px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);font-size:14px;color:var(--sc-work-ink,#1b1c1d);background:#ffffff'); w.branches.forEach(function (b, i) { var o = E('option', '', [b[0]]); o.value = String(i); outSel.appendChild(o); }); dlg.appendChild(E('label', 'display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:700', [w.chain.some(function (s) { return s[1] === 'approval'; }) ? 'The approver decides' : 'The condition comes out as', outSel])); }
      var res = E('ol', 'margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px');
      var foot = E('div', 'display:flex;gap:10px;justify-content:flex-end;padding-top:8px;border-top:1px solid var(--sc-work-soft,#eef0f3)');
      var close = function () { back.remove(); };
      var run = btn('Run', 'height:36px;border:1px solid #1e7a34;background:#1f883d;color:#ffffff', function () {
        var it = item(sel.value); res.innerHTML = ''; if (!it) return;
        var q = project(it.project) || {}, ok = true, today = new Date(2026, 10, 12);
        var rowR = function (s, okk, why) { res.appendChild(E('li', 'display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border:1px solid var(--sc-work-line,#e4e6ea);border-left:4px solid ' + WF_KIND[s[1]][1] + ';border-radius:8px', [E('span', 'flex:none;width:20px;height:20px;border-radius:10px;display:inline-flex;align-items:center;justify-content:center;color:#ffffff;font-size:12px;font-weight:700;background:' + (okk ? '#2f9e44' : '#ab0000'), [okk ? '✓' : '✕']), E('span', 'display:flex;flex-direction:column;gap:2px', [E('span', 'font-weight:600', [WF_KIND[s[1]][0] + ': ' + s[3]]), E('span', 'font-size:13px;color:var(--sc-work-text,#3d4047)', [why])])])); };
        w.chain.forEach(function (s) {
          if (!ok) return;
          if (s[1] === 'trigger') rowR(s, true, it.key + ' ' + it.title + ' (' + it.type + ', ' + (q.name || '') + ')');
          else if (s[1] === 'condition') {
            var fld = fieldOf(w, s[0], 'Field'), one = fieldOf(w, s[0], 'Is one of'), pass = true, why = 'Not checked in a test run: taken as true';
            if (/way of working/i.test(fld)) { var ways = one.split(/,\s*/); pass = ways.indexOf(q.way || '') !== -1; why = q.name + ' works ' + (q.way || 'without a way of working') + (pass ? ', one of ' : ', not one of ') + one; }
            else if (/due date/i.test(fld)) { var d = dvDate(it.due); pass = !!d && d < today && it.column !== 'Done'; why = it.due ? 'Due ' + it.due + (pass ? ', overdue and not closed' : ', not overdue or closed') : 'It has no due date'; }
            else if (/^type$/i.test(fld)) { var tl = (one || fieldOf(w, s[0], 'Is')).split(/,\s*/); pass = tl.some(function (x) { return x.toLowerCase() === it.type.toLowerCase(); }); why = 'Its type is ' + it.type; }
            else if (/priority/i.test(fld)) { var eq = fieldOf(w, s[0], 'Equals'); pass = String(it.priority || 'normal').toLowerCase() === eq.toLowerCase(); why = 'Its priority is ' + (it.priority || 'normal'); }
            rowR(s, pass, why); if (!pass) { ok = false; res.appendChild(E('li', 'padding:6px 10px;color:var(--sc-accent-deep,#a30000);font-weight:600', ['Stops here: nothing happens.'])); }
          } else if (s[1] === 'approval') rowR(s, true, 'Asks ' + (fieldOf(w, s[0], 'Ask') || 'the approver') + (outSel ? ': ' + w.branches[+outSel.value][0] : ''));
          else rowR(s, true, 'Would: ' + fill(s[4], it) + (fieldOf(w, s[0], 'Message') ? ' · "' + fill(fieldOf(w, s[0], 'Message'), it) + '"' : ''));
        });
        if (ok && w.branches.length) {
          var b = w.branches[outSel ? +outSel.value : 0];
          res.appendChild(E('li', 'padding:4px 2px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', [b[0]]));
          b[2].forEach(function (s) { var msg = fieldOf(w, s[0], 'Message') || fieldOf(w, s[0], 'Title'); rowR(s, true, 'Would: ' + fill(s[4], it) + (msg ? ' · "' + fill(msg, it) + '"' : '')); });
          if (!b[2].length) res.appendChild(E('li', 'padding:6px 10px;color:var(--sc-work-muted,#5e6168)', ['No step for ' + b[0] + ' yet.']));
        }
        w.runs = (w.runs || 0) + 1; w.last = 'Thu 12 Nov'; wfSave(all); run.textContent = 'Run again';
        setTimeout(draw, 0);
      });
      foot.appendChild(btn('Close', 'height:36px;border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d)', close)); foot.appendChild(run);
      if (!cs.length) { run.disabled = true; run.style.opacity = '.45'; }
      dlg.appendChild(res); dlg.appendChild(foot);
      back.appendChild(dlg); document.body.appendChild(back);
      back.addEventListener('click', function (e) { if (e.target === back) close(); });
      document.addEventListener('keydown', function esc(e) { if (e.key === 'Escape') { close(); document.removeEventListener('keydown', esc); } });
      sel.focus();
    }
    function newFlow() {
      var n = all.reduce(function (m, x) { var v = parseInt(String(x.id).replace(/\D/g, ''), 10) || 0; return Math.max(m, v); }, 0) + 1, id = 'W-' + n;
      all.push({ id: id, name: 'New workflow', meta: P ? P.name : 'All projects', state: 'Draft', scope: P ? [Number(P.id)] : 'all', runs: 0, last: '',
        chain: [['trigger', 'trigger', 'bolt', 'Status changed', 'A work item moves to a status']], branches: [], set: { trigger: WF_PAL[0][4].map(function (f) { return f.slice(); }) } });
      cur = id; step = 'trigger'; dirty[id] = true; draw(); toast(id + ' started: add its steps, then Save');
    }
    draw();
    return { draw: draw, save: function () { save(); }, test: testRun, add: newFlow };
  }
  window.OPT = { openFull: function (k, el) { paneOpen(k, el); }, wayOf: wayOf, navFor: navFor, deps: deps, renderDeps: renderAllDeps, iterIndex: iterIndex, reg: REG, item: item, set: set, reset: reset, on: on, project: project, projectHref: projectHref, itemHref: itemHref, boardHref: boardHref,
    children: children, ancestors: ancestors, projectChain: projectChain, subprojects: subprojects, itemsOf: itemsOf, deliveryRows: deliveryRows, deliveryOf: deliveryOf, mdaRepo: mdaRepo, minNotes: minNotes, activityOf: activityOf, setNoteRead: setNoteRead, me: ME0, finance: financeOf, wfApp: wfApp, column: column, COLUMNS: COLUMNS,
    page: page, board: board, sync: sync, byKey: byKey, ec: EC, min: MIN, pfx: PFX, changes: changes, create: function () { open(); }, createWith: openWith, pmIcon: pmIcon, kindPill: kindPill, kindName: kindName, portrait: portrait, quickDraw: function () { if (quickAll) quickAll(null); },
    departments: departments, setDepartments: setDepartments, deptOf: deptOf, setDeptOf: setDeptOf, resetDepartments: resetDepartments };
  // Create new work package at the foot of a work items list, and New work item (13 November 2026): both open
  // Create work item, with the project you are in already filled in.
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-op-create]'); if (!b) return; e.preventDefault(); open(); });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
