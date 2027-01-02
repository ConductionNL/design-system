/* The agile pages of a Scrum team and a release train (9 November 2026, ADR 0039), built from OpenProject's own agile
   list (Stream agile): what OpenProject plans or misses, shown working on the twin.

   A team page (PfTeam, PfTeamCore) gets the tabs Overview, Sprint, Sprint report and Flow:
   - Sprint: the sprint board with WIP limits and a status mapping per column (AGILE-14, AGILE-34), quick filters for me,
     bugs, blocked and labels (AGILE-15, AGILE-67, AGILE-429), swimlanes (AGILE-8), the parent and the backlog rank on
     each card (AGILE-7, AGILE-19), multi-select with an action bar (AGILE-181), the sprint goal with its result
     (AGILE-298), capacity per member in the unit the project chooses (AGILE-32, AGILE-198), the scope change since the
     start (AGILE-455) and Complete sprint, which moves the open work (AGILE-151, AGILE-339).
   - Sprint report: every sprint with previous and next (AGILE-64, AGILE-354), burndown and burnup with the scope line
     (AGILE-10, AGILE-58, AGILE-308), created against resolved over 7 sprints (AGILE-60), the tables completed,
     unfinished, added and removed (AGILE-304), epic progress (AGILE-310) and widgets you switch on and off (AGILE-400).
   - Flow: cumulative flow (AGILE-12), cycle time and lead time (AGILE-444, AGILE-445).
   A release train page (PfReleaseTrain) gets PI, Team cadence, ART backlog, Board, Predictability, ROAM and Rules:
   - PI: the PI as an object with iterations, objectives, business value and the confidence vote (AGILE-409).
   - Team cadence: each team's sprints inside the PI's iterations (AGILE-446).
   - ART backlog: features of all teams in one list, by WSJF, filtered per team (AGILE-63, AGILE-1, AGILE-2).
   - Board: a 2D board with axes you choose and templates (AGILE-265, AGILE-267), cards drag (op-twin.js).
   - Predictability: planned against actual business value over four PIs; epic progress (AGILE-310).
   - ROAM: risks by Resolved, Owned, Accepted, Mitigated, and by likelihood and impact (AGILE-422).
   - Rules: board automation the train switches on (AGILE-88).
   Changes are kept in this browser (localStorage), as everything on the twin. */
(function () {
  var KEYP = 'op-agile-';
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(KEYP + k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(KEYP + k, JSON.stringify(v)); } catch (e) {} }
  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    for (var k in attrs || {}) { var v = attrs[k]; if (v === null || v === undefined || v === false) continue; if (k === 'text') e.textContent = v; else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
    (kids || []).forEach(function (c) { if (c !== null && c !== undefined && c !== false) e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return e;
  }
  var CARD = 'background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:var(--sc-radius-lg, 10px);overflow:hidden';
  var HEAD = 'display:flex;justify-content:space-between;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)';
  var H2 = 'margin:0;font-size:16px;font-weight:700';
  var MUTED = 'font-size:13px;color:var(--sc-work-muted,#5e6168)';
  var CHIP = "height:30px;padding:0 12px;border:1px solid #d6d9de;border-radius:15px;background:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-text,#3d4047);cursor:pointer";
  var BTN = "display:inline-flex;align-items:center;height:36px;padding:0 14px;border-radius:8px;font:700 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;";
  var PRIMARY = BTN + 'border:1px solid var(--sc-primary-deep,#234a78);background:var(--sc-primary,#3669a5);color:#ffffff';
  var SECOND = BTN + 'border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d)';
  var TYPEC = { Feature: '#538b28', 'User story': 'var(--sc-primary,#3669a5)', Task: 'var(--sc-work-muted,#5e6168)', Bug: 'var(--sc-accent-deep,#a30000)', Epic: '#6b3fa0', Enabler: '#7a4f00' };
  var LABELC = { sso: ['var(--sc-primary-light,#eaf0f7)', 'var(--sc-primary-deep,#234a78)'], folders: ['#e7f3ea', '#1e6b2a'], customer: ['#fbf3e4', '#7a4f00'], release: ['#f1ecf8', '#5a2f8a'], boards: ['#e3f1f3', '#0f4f57'], tech: ['var(--sc-work-chip,#f0f1f3)', 'var(--sc-work-text,#3d4047)'] };
  function section(title, note, body, right) {
    return h('section', { style: CARD }, [h('div', { style: HEAD }, [h('div', { style: 'display:flex;flex-direction:column;gap:2px' }, [h('h2', { style: H2, text: title }), note ? h('span', { style: MUTED, text: note }) : null]), right || null]), body]);
  }
  function pill(text, bg, ink) { return h('span', { 'data-no-link': '', style: 'display:inline-flex;align-items:center;padding:1px 10px;border-radius:10px;font-size:12px;font-weight:700;white-space:nowrap;background:' + bg + ';color:' + ink, text: text }); }
  function keyOf(id) { var R = window.OPT && OPT.reg; if (!R) return id; var m = /^#(\d+)$/.exec(id); if (m && R.nums && R.nums[m[1]]) return R.nums[m[1]]; return id; }
  function wiLink(id, text) { var k = keyOf(id); return h('a', { href: window.OPT ? OPT.itemHref(k) : '#', 'data-no-link': '', style: 'color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-weight:600', text: text || k }); }

  // ------------------------------------------------------------------ the teams
  // [id, type, subject, status, assignee, points, parent, labels, rank in the backlog, added on day (0 = at the start)]
  var TEAMS = {
    'Team Lyon': {
      key: 'lyon', sprint: 21, dates: '12 to 23 October', day: 4, days: 10, capacity: 24, velocity: [15, 18, 16, 17],
      goal: 'Lyon signs in through Keycloak and the project folders are linked before the review on 15 October.',
      members: [['Olivia Brandt', 'Product owner', 24, 4], ['Tom Achterberg', 'Scrum master and developer', 62, 9], ['Priya Raman', 'Developer', 22, 6], ['Hanna Vogel', 'UX designer', 16, 5]],
      items: [
        ['#58440', 'Task', 'Send OIDC client settings to Lyon', 'In development', 'Tom Achterberg', 3, 'F-390', ['sso', 'customer'], 2, 0],
        ['#58390', 'Feature', 'Single sign-on through Keycloak', 'In review', 'Tom Achterberg', 8, 'E-19', ['sso'], 1, 0],
        ['#58231', 'Bug', 'Gantt PDF export drops trailing columns', 'In development', 'Priya Raman', 5, 'Northwind rollout Lyon', ['customer'], 4, 0],
        ['#58455', 'Task', 'Prepare demo for Malmo Energi', 'New', 'Olivia Brandt', 2, 'Northwind rollout Lyon', ['customer'], 5, 2],
        ['#58301', 'Task', 'Quote for project lead training Kassel', 'Blocked', 'Olivia Brandt', 1, 'Project lead training Kassel', ['customer'], 6, 3],
        ['#58521', 'User story', 'Share the folder with the project members', 'New', 'Priya Raman', 5, 'F-412', ['folders'], 3, 0],
        ['#58441', 'Task', 'Move kick-off to the afternoon', 'Done', 'Olivia Brandt', 1, 'Northwind rollout Lyon', ['customer'], 7, 0]
      ],
      removed: [['#58102', 'Bug', 'Folder link breaks on rename', 3, 'Back to the backlog on day 2: waits for the Nextcloud fix']],
      history: [[17, 18, 15, 2, 9, 7], [18, 20, 18, 0, 11, 10], [19, 17, 16, 3, 8, 9], [20, 19, 17, 1, 10, 12]], // [sprint, planned, done, added, created, resolved]
      remaining: [24, 24, 22, 21, 19], scope: [24, 24, 26, 27, 27], doneDay: [0, 1, 2, 4, 6]
    },
    // The Open Source Program Office works in sprints since 14 November 2026 (ministry): sprint 10, 9 to 20 November.
    'Open Source Program Office': {
      key: 'ospo', sprint: 10, dates: '9 to 20 November', day: 4, days: 10, capacity: 20, velocity: [15, 16, 13, 17],
      goal: 'The contribution guide is in the wiki and the Collabora fix is merged upstream before the review on 20 November.',
      members: [['Elif Demir', 'Product owner', 30, 10], ['Tomás Ortega', 'Scrum master', 16, 3], ['Ines Carvalho', 'Developer', 48, 12]],
      items: [
        ['US-18', 'User story', 'Contribution guide for the teams in the wiki', 'In development', 'Elif Demir', 5, 'E-5', [], 1, 0],
        ['T-23', 'Task', 'Upstream fix: screen reader labels in Collabora', 'In review', 'Ines Carvalho', 3, 'F-2', [], 2, 0],
        ['US-17', 'User story', 'Publish our Keycloak theme under EUPL-1.2', 'In development', 'Ines Carvalho', 5, 'E-5', [], 3, 0],
        ['T-24', 'Task', 'Inner source guidelines for the teams', 'In development', 'Elif Demir', 3, 'Open Source Program Office', [], 4, 0],
        ['T-25', 'Task', 'Community of practice, first meeting', 'New', 'Elif Demir', 1, 'Open Source Program Office', [], 5, 0],
        ['US-19', 'User story', 'List of the components we depend on, with their support', 'New', 'Ines Carvalho', 3, 'E-5', [], 6, 2]
      ],
      removed: [],
      history: [[6, 15, 15, 1, 6, 7], [7, 17, 16, 0, 5, 6], [8, 16, 13, 2, 7, 6], [9, 17, 17, 1, 6, 8]],
      remaining: [17, 17, 20, 19, 17], scope: [17, 17, 20, 20, 20], doneDay: [0, 0, 0, 1, 3]
    },
    'Team Core': {
      key: 'core', sprint: 21, dates: '12 to 23 October', day: 4, days: 10, capacity: 24, velocity: [22, 25, 23, 24],
      goal: 'Board counts are right after a filter and the release notes for 16.5 are ready.',
      members: [['Nina Vogt', 'Scrum master', 16, 3], ['Priya Raman', 'Developer', 20, 6], ['Lars Jensen', 'Developer', 64, 10], ['Jana Köhler', 'Data specialist', 12, 3]],
      items: [
        ['#58488', 'Feature', 'Board counts after a filter', 'In development', 'Priya Raman', 8, 'E-19', ['boards', 'release'], 1, 0],
        ['#58531', 'Task', 'Fix the count query for filtered boards', 'In development', 'Priya Raman', 5, '#58488', ['boards'], 2, 0],
        ['#58532', 'Task', 'Regression tests for board filters', 'New', 'Lars Jensen', 3, '#58488', ['boards', 'tech'], 3, 0],
        ['#58471', 'Task', 'Release notes for 16.5', 'In review', 'Nina Vogt', 3, 'E-19', ['release'], 4, 0],
        ['#58560', 'User story', 'Burndown chart: data per day', 'In development', 'Lars Jensen', 5, 'F-70', ['boards'], 5, 0],
        ['#58561', 'User story', 'Burndown chart: draw the chart', 'Blocked', 'Lars Jensen', 3, 'F-70', ['boards'], 6, 1]
      ],
      removed: [],
      history: [[17, 24, 22, 1, 12, 11], [18, 26, 25, 0, 10, 12], [19, 25, 23, 2, 14, 13], [20, 24, 24, 0, 11, 12]],
      remaining: [24, 24, 22, 19, 17], scope: [24, 27, 27, 27, 27], doneDay: [0, 0, 2, 5, 7]
    }
  };
  var COLS = [['New', ['New'], 0], ['In development', ['In development', 'Blocked'], 3], ['In review', ['In review', 'In test'], 2], ['Done', ['Done'], 0]];
  var UNITS = { points: ['points', 1], hours: ['hours', 4], days: ['days', 0.5] };
  var ME = 'Tom Achterberg';

  function teamItems(T) {
    var st = load(T.key + '-status', {});
    return T.items.map(function (r) { return { id: r[0], key: keyOf(r[0]), type: r[1], subject: r[2], status: st[r[0]] || r[3], who: r[4], points: r[5], parent: r[6], labels: r[7], rank: r[8], added: r[9] }; });
  }
  function setStatus(T, ids, status) { var st = load(T.key + '-status', {}); ids.forEach(function (id) { st[id] = status; }); save(T.key + '-status', st); }

  // --- Sprint tab
  function sprintTab(T, panel) {
    panel.innerHTML = '';
    var unit = load('unit', 'points'), U = UNITS[unit];
    var items = teamItems(T), completed = load(T.key + '-completed', null);
    var planned = items.filter(function (i) { return !i.added; }).reduce(function (s, i) { return s + i.points; }, 0);
    var added = items.filter(function (i) { return i.added; }).reduce(function (s, i) { return s + i.points; }, 0);
    var done = items.filter(function (i) { return i.status === 'Done'; }).reduce(function (s, i) { return s + i.points; }, 0);
    var goalState = load(T.key + '-goal', 'On track');
    var u = function (p) { var v = Math.round(p * U[1] * 10) / 10; return v + ' ' + (v === 1 ? U[0].replace(/s$/, '') : U[0]); };

    // header: goal, numbers, unit, complete
    var unitSel = h('select', { 'aria-label': 'Unit for velocity, effort and capacity', style: "height:36px;border:1px solid var(--sc-work-field,#828a95);border-radius:8px;padding:0 8px;font:400 14px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { save('unit', this.value); sprintTab(T, panel); } },
      Object.keys(UNITS).map(function (k) { var o = h('option', { value: k, text: 'In ' + UNITS[k][0] }); if (k === unit) o.selected = true; return o; }));
    var goalSel = h('select', { 'aria-label': 'Sprint goal result', style: "height:30px;border:1px solid #d6d9de;border-radius:15px;padding:0 8px;font:600 13px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { save(T.key + '-goal', this.value); } },
      ['On track', 'At risk', 'Met', 'Partly met', 'Not met'].map(function (k) { var o = h('option', { value: k, text: k }); if (k === goalState) o.selected = true; return o; }));
    var complete = h('button', { type: 'button', style: completed ? SECOND : PRIMARY, text: completed ? 'Sprint ' + T.sprint + ' completed' : 'Complete sprint', disabled: completed ? true : null, onclick: function () { completeDialog(T, panel); } });
    panel.appendChild(h('section', { style: CARD + ';padding:16px 20px;display:flex;flex-direction:column;gap:12px' }, [
      h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:12px' }, [
        h('h2', { style: 'margin:0;font-size:20px;font-weight:700', text: 'Sprint ' + T.sprint }), h('span', { style: MUTED, text: T.dates + ' · day ' + T.day + ' of ' + T.days }),
        h('span', { style: 'flex:1' }), unitSel, complete]),
      h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px;font-size:14px' }, [h('strong', { text: 'Sprint goal' }), h('span', { style: 'flex:1 1 300px;min-width:0', text: T.goal }), goalSel]),
      h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px' }, [
        stat('Planned', u(planned), 'capacity ' + u(T.capacity)),
        stat('Scope change', (added ? '+' : '') + u(added), added ? items.filter(function (i) { return i.added; }).length + ' added after the start, ' + T.removed.length + ' removed' : 'nothing added', added ? '#7a4f00' : 'var(--sc-work-ink,#1b1c1d)'),
        stat('Done', u(done), Math.round(done / (planned + added) * 100) + ' % of the sprint'),
        stat('Velocity', u(Math.round(T.velocity.reduce(function (a, b) { return a + b; }, 0) / T.velocity.length)), 'average of the last 4 sprints')])
    ]));
    // capacity per member
    var cap = h('div', { style: 'display:flex;flex-direction:column' });
    T.members.forEach(function (m) {
      var load2 = items.filter(function (i) { return i.who === m[0]; }).reduce(function (s, i) { return s + i.points; }, 0), max = m[3];
      var over = load2 > max;
      cap.appendChild(h('div', { style: 'display:grid;grid-template-columns:180px minmax(0,1fr) 150px;gap:12px;align-items:center;padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
        h('span', { style: 'display:flex;flex-direction:column;line-height:1.3' }, [h('strong', { text: m[0] }), h('span', { style: 'font-size:12px;color:var(--sc-work-muted,#5e6168)', text: m[1] })]),
        h('span', { style: 'height:10px;border-radius:5px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block' }, [h('span', { style: 'display:block;height:100%;width:' + Math.min(100, load2 / max * 100) + '%;background:' + (over ? 'var(--sc-accent,#cc0000)' : 'var(--sc-primary,#3669a5)') })]),
        h('span', { style: 'font-size:13px;color:' + (over ? 'var(--sc-accent-deep,#a30000)' : 'var(--sc-work-text,#3d4047)') + ';font-weight:' + (over ? 700 : 400), text: u(load2) + ' of ' + u(max) + (over ? ', over' : '') })]));
    });
    panel.appendChild(section('Capacity', 'Per member, in ' + U[0] + ' (project setting)', cap));

    // board: quick filters, swimlanes, multi-select
    var f = load(T.key + '-filters', []), lanesBy = load(T.key + '-lanes', 'none'), sel = {};
    var bar = h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:12px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' });
    var FILTERS = [['me', 'Me'], ['bug', 'Bugs'], ['blocked', 'Blocked'], ['added', 'Added after start']].concat(Object.keys(LABELC).filter(function (l) { return items.some(function (i) { return i.labels.indexOf(l) !== -1; }); }).map(function (l) { return ['label:' + l, l]; }));
    bar.appendChild(h('span', { style: 'font-size:14px;font-weight:700;color:var(--sc-work-text,#3d4047)', text: 'Quick filters' }));
    FILTERS.forEach(function (q) {
      var on = f.indexOf(q[0]) !== -1, lab = q[0].indexOf('label:') === 0 ? LABELC[q[1]] : null;
      bar.appendChild(h('button', { type: 'button', 'aria-pressed': String(on), style: CHIP + (on ? ';background:var(--sc-primary-deep,#234a78);border-color:var(--sc-primary-deep,#234a78);color:#ffffff' : lab ? ';background:' + lab[0] + ';color:' + lab[1] + ';border-color:' + lab[0] : ''), text: q[1], onclick: function () { var i = f.indexOf(q[0]); if (i === -1) f.push(q[0]); else f.splice(i, 1); save(T.key + '-filters', f); sprintTab(T, panel); } }));
    });
    bar.appendChild(h('span', { style: 'flex:1' }));
    bar.appendChild(h('label', { style: 'font-size:13px;color:var(--sc-work-text,#3d4047);display:flex;align-items:center;gap:6px' }, ['Swimlanes', h('select', { style: "height:30px;border:1px solid #d6d9de;border-radius:8px;font:400 13px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { save(T.key + '-lanes', this.value); sprintTab(T, panel); } },
      [['none', 'None'], ['who', 'Assignee'], ['parent', 'Parent'], ['type', 'Type']].map(function (o) { var e = h('option', { value: o[0], text: o[1] }); if (o[0] === lanesBy) e.selected = true; return e; }))]));
    var shown = items.filter(function (i) {
      return f.every(function (q) { return q === 'me' ? i.who === ME : q === 'bug' ? i.type === 'Bug' : q === 'blocked' ? i.status === 'Blocked' : q === 'added' ? i.added > 0 : q.indexOf('label:') === 0 ? i.labels.indexOf(q.slice(6)) !== -1 : true; });
    });
    var action = h('div', { role: 'toolbar', 'aria-label': 'Selected work packages', style: 'display:none;align-items:center;gap:10px;padding:10px 20px;background:var(--sc-primary-deep,#234a78);color:#ffffff;font-size:14px' });
    function refreshBar() {
      var ids = Object.keys(sel).filter(function (k) { return sel[k]; });
      action.style.display = ids.length ? 'flex' : 'none'; action.innerHTML = '';
      if (!ids.length) return;
      action.appendChild(h('strong', { text: ids.length + ' selected' }));
      COLS.forEach(function (c) { action.appendChild(h('button', { type: 'button', style: "height:30px;padding:0 10px;border:1px solid #ffffff;border-radius:8px;background:transparent;color:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", text: 'Move to ' + c[0], onclick: function () { setStatus(T, ids, c[0]); sprintTab(T, panel); } })); });
      action.appendChild(h('button', { type: 'button', style: "height:30px;padding:0 10px;border:0;background:transparent;color:#ffffff;font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;margin-left:auto", text: 'Clear', onclick: function () { sel = {}; Array.prototype.forEach.call(panel.querySelectorAll('[data-ag-card]'), function (c) { c.style.outline = ''; }); refreshBar(); } }));
    }
    var laneKey = function (i) { return lanesBy === 'who' ? i.who : lanesBy === 'parent' ? (keyOf(i.parent) || 'No parent') : lanesBy === 'type' ? i.type : ''; };
    var lanes = []; shown.forEach(function (i) { if (lanes.indexOf(laneKey(i)) === -1) lanes.push(laneKey(i)); }); if (!lanes.length) lanes = [''];
    var grid = h('div', { style: 'display:flex;flex-direction:column' });
    var heads = h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:12px 20px 0' });
    COLS.forEach(function (c) {
      var n = items.filter(function (i) { return c[1].indexOf(i.status) !== -1; }).length, over = c[2] && n > c[2];
      heads.appendChild(h('div', { style: 'display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;border:1px solid ' + (over ? 'var(--sc-accent,#cc0000)' : 'var(--sc-work-line,#e4e6ea)') + ';background:' + (over ? '#fcedec' : '#ffffff') }, [
        h('span', { style: 'display:flex;flex-direction:column;line-height:1.25' }, [h('strong', { style: 'font-size:14px', text: c[0] }), c[1].length > 1 ? h('span', { style: 'font-size:11px;color:var(--sc-work-muted,#5e6168)', text: 'holds ' + c[1].join(', ') }) : null]),
        h('span', { title: c[2] ? 'WIP limit ' + c[2] : 'No WIP limit', style: 'font-size:12px;font-weight:700;color:' + (over ? 'var(--sc-accent-deep,#a30000)' : 'var(--sc-work-text,#3d4047)'), text: c[2] ? n + ' / ' + c[2] : String(n) })]));
    });
    grid.appendChild(heads);
    lanes.forEach(function (ln) {
      if (lanesBy !== 'none') grid.appendChild(h('div', { style: 'padding:12px 20px 0;font-size:13px;font-weight:700;color:var(--sc-work-text,#3d4047)', text: ln || 'None' }));
      var row = h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:8px 20px 4px' });
      COLS.forEach(function (c) {
        var cell = h('div', { 'data-ag-col': c[0], style: 'min-height:80px;padding:6px;border-radius:8px;background:var(--sc-work-ground,#f5f6f8);display:flex;flex-direction:column;gap:6px' });
        cell.addEventListener('dragover', function (e) { e.preventDefault(); cell.style.background = 'var(--sc-primary-light,#eaf0f7)'; });
        cell.addEventListener('dragleave', function () { cell.style.background = 'var(--sc-work-ground,#f5f6f8)'; });
        cell.addEventListener('drop', function (e) { e.preventDefault(); var id = e.dataTransfer.getData('text/plain'); var ids = sel[id] ? Object.keys(sel).filter(function (k) { return sel[k]; }) : [id]; setStatus(T, ids, c[1][0]); sprintTab(T, panel); });
        shown.filter(function (i) { return laneKey(i) === ln && c[1].indexOf(i.status) !== -1; }).sort(function (a, b) { return a.rank - b.rank; }).forEach(function (i) {
          var parentKey = keyOf(i.parent), pIt = window.OPT && OPT.item(parentKey), gp = pIt && pIt.parent;
          var dep = window.OPT && OPT.deps ? OPT.deps().filter(function (d) { return d.need === i.key && d.health !== 'done'; })[0] : null;
          var card = h('div', { 'data-ag-card': i.id, draggable: 'true', tabindex: '0', role: 'button', 'aria-label': i.key + ' ' + i.subject + ', ' + i.status, style: 'cursor:grab;padding:8px 10px;border-radius:6px;background:#ffffff;border:1px solid var(--sc-work-line,#e4e6ea);border-left:3px solid ' + (TYPEC[i.type] || 'var(--sc-work-muted,#5e6168)') + ';display:flex;flex-direction:column;gap:3px;font-size:13px;line-height:1.3' + (i.status === 'Blocked' ? ';background:#fff8f8' : '') }, [
            h('span', { style: 'display:flex;justify-content:space-between;gap:6px;font-size:11px' }, [h('span', { style: 'font-weight:700;color:' + (TYPEC[i.type] || 'var(--sc-work-muted,#5e6168)') }, [i.type.toUpperCase() + ' ', wiLink(i.id)]), h('span', { title: 'Rank in the backlog', style: 'color:var(--sc-work-muted,#5e6168);font-weight:700', text: '#' + i.rank })]),
            h('span', { style: 'font-weight:600', text: i.subject }),
            h('span', { style: 'display:flex;flex-wrap:wrap;gap:4px;align-items:center' }, [
              /^[A-Z]+-\d/.test(parentKey) ? h('span', { title: 'Parent', style: 'font-size:11px;color:var(--sc-work-text,#3d4047);padding:0 6px;border-radius:8px;background:var(--sc-work-chip,#f0f1f3)', text: (gp ? gp + ' › ' : '') + parentKey }) : h('span', { style: 'font-size:11px;color:var(--sc-work-muted,#5e6168)', text: i.parent }),
              i.labels.map(function (l) { return h('span', { style: 'font-size:11px;font-weight:700;padding:0 6px;border-radius:8px;background:' + LABELC[l][0] + ';color:' + LABELC[l][1], text: l }); }).reduce(function (a, b) { return a.concat([b]); }, [])[0] || null,
              i.labels[1] ? h('span', { style: 'font-size:11px;font-weight:700;padding:0 6px;border-radius:8px;background:' + LABELC[i.labels[1]][0] + ';color:' + LABELC[i.labels[1]][1], text: i.labels[1] }) : null,
              i.status === 'Blocked' ? pill('Blocked', '#fcedec', 'var(--sc-accent-deep,#a30000)') : null,
              i.added ? pill('Added day ' + i.added, '#fff4de', '#7a4f00') : null,
              dep ? pill('needs ' + dep.from, dep.health === 'late' ? '#fcedec' : '#fff4de', dep.health === 'late' ? 'var(--sc-accent-deep,#a30000)' : '#7a4f00') : null]),
            h('span', { style: 'display:flex;justify-content:space-between;font-size:12px;color:var(--sc-work-muted,#5e6168)' }, [h('span', { text: i.who }), h('strong', { style: 'color:var(--sc-work-ink,#1b1c1d)', text: u(i.points) })])]);
          card.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', i.id); });
          card.addEventListener('click', function (e) {
            if (e.target.closest('a')) return;
            if (!(e.shiftKey || e.ctrlKey || e.metaKey) && !Object.keys(sel).some(function (k) { return sel[k]; })) return;
            sel[i.id] = !sel[i.id]; card.style.outline = sel[i.id] ? '2px solid var(--sc-primary,#3669a5)' : ''; refreshBar();
          });
          cell.appendChild(card);
        });
        row.appendChild(cell);
      });
      grid.appendChild(row);
    });
    panel.appendChild(section('Sprint board', 'Drag a card, or shift-click to select several. In development and In review have WIP limits; a column can hold more statuses.', h('div', {}, [bar, action, grid]),
      h('a', { href: 'OpBoards.dc.html', style: 'font-size:14px;font-weight:600;color:var(--sc-primary,#3669a5);text-decoration:none', text: 'All boards' })));
  }
  function stat(label, value, sub, ink) {
    return h('div', { style: 'padding:10px 14px;border:1px solid var(--sc-work-soft,#eef0f3);border-radius:8px;display:flex;flex-direction:column;gap:2px' }, [
      h('span', { style: 'font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text: label }),
      h('strong', { style: 'font-size:22px;line-height:1.2;color:' + (ink || 'var(--sc-work-ink,#1b1c1d)'), text: value }), h('span', { style: MUTED, text: sub })]);
  }
  function completeDialog(T, panel) {
    var items = teamItems(T).filter(function (i) { return i.status !== 'Done'; });
    var back = h('div', { style: 'position:fixed;inset:0;z-index:300;background:rgba(27,28,29,.45);display:flex;align-items:flex-start;justify-content:center;padding:72px 24px' });
    var choice = {};
    var list = h('div', { style: 'display:flex;flex-direction:column;max-height:50vh;overflow:auto' });
    items.forEach(function (i) {
      choice[i.id] = 'next';
      var s = h('select', { style: "height:32px;border:1px solid var(--sc-work-field,#828a95);border-radius:8px;font:400 13px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { choice[i.id] = this.value; } }, [h('option', { value: 'next', text: 'To Sprint ' + (T.sprint + 1) }), h('option', { value: 'backlog', text: 'Back to the backlog' })]);
      list.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 190px;gap:12px;align-items:center;padding:8px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [h('span', {}, [h('strong', { text: i.key + ' ' }), i.subject + ' · ' + i.status]), s]));
    });
    var box = h('div', { role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Complete sprint', style: 'width:100%;max-width:640px;background:#ffffff;border-radius:10px;box-shadow:0 16px 48px rgba(27,28,29,.28);overflow:hidden' }, [
      h('div', { style: 'padding:20px 24px 12px' }, [h('h2', { style: 'margin:0;font-size:20px', text: 'Complete Sprint ' + T.sprint }), h('p', { style: 'margin:6px 0 0;color:var(--sc-work-muted,#5e6168)', text: items.length + ' work packages are not done. Choose where each goes; the sprint report keeps them as unfinished.' })]),
      list,
      h('div', { style: 'display:flex;justify-content:flex-end;gap:10px;padding:14px 24px;border-top:1px solid var(--sc-work-soft,#eef0f3)' }, [
        h('button', { type: 'button', style: SECOND, text: 'Cancel', onclick: function () { back.remove(); } }),
        h('button', { type: 'button', style: PRIMARY, text: 'Complete sprint', onclick: function () { save(T.key + '-completed', choice); back.remove(); sprintTab(T, panel); var r = document.querySelector('[data-ag-tab="reports"], #tab-ag-reports'); if (r) r.click(); } })])]);
    back.appendChild(box); back.addEventListener('click', function (e) { if (e.target === back) back.remove(); });
    document.body.appendChild(back);
  }

  // --- Sprint report tab
  function svgLine(points, color, dash) { return '<polyline points="' + points + '" fill="none" stroke="' + color + '" stroke-width="2.5"' + (dash ? ' stroke-dasharray="5 4"' : '') + '/>'; }
  function reportTab(T, panel) {
    panel.innerHTML = '';
    var hist = T.history.slice(), cur = load(T.key + '-report', T.sprint);
    var items = teamItems(T), completed = load(T.key + '-completed', null);
    var sprints = hist.map(function (x) { return x[0]; }).concat([T.sprint]);
    var idx = sprints.indexOf(cur); if (idx === -1) { idx = sprints.length - 1; cur = T.sprint; }
    var W = load(T.key + '-widgets', { burn: true, burnup: true, cvr: true, tables: true, epics: true });
    var nav = h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:10px' }, [
      h('button', { type: 'button', style: SECOND, disabled: idx === 0 ? true : null, text: '‹ Sprint ' + (sprints[idx - 1] || ''), onclick: function () { save(T.key + '-report', sprints[idx - 1]); reportTab(T, panel); } }),
      h('h2', { style: 'margin:0;font-size:20px;font-weight:700', text: 'Sprint ' + cur + ' report' }),
      h('button', { type: 'button', style: SECOND, disabled: idx === sprints.length - 1 ? true : null, text: 'Sprint ' + (sprints[idx + 1] || '') + ' ›', onclick: function () { save(T.key + '-report', sprints[idx + 1]); reportTab(T, panel); } }),
      h('span', { style: MUTED, text: cur === T.sprint ? (completed ? 'Completed' : 'Active, day ' + T.day + ' of ' + T.days) : 'Completed' }),
      h('span', { style: 'flex:1' })]);
    [['burn', 'Burndown'], ['burnup', 'Burnup'], ['cvr', 'Created vs resolved'], ['tables', 'Work package tables'], ['epics', 'Epic progress']].forEach(function (w) {
      nav.appendChild(h('button', { type: 'button', 'aria-pressed': String(!!W[w[0]]), style: CHIP + (W[w[0]] ? ';background:var(--sc-primary-deep,#234a78);border-color:var(--sc-primary-deep,#234a78);color:#ffffff' : ''), text: w[1], onclick: function () { W[w[0]] = !W[w[0]]; save(T.key + '-widgets', W); reportTab(T, panel); } }));
    });
    panel.appendChild(h('section', { style: CARD + ';padding:14px 20px' }, [nav]));
    var past = cur !== T.sprint, hrow = past ? hist[idx] : null;
    var planned = past ? hrow[1] : items.filter(function (i) { return !i.added; }).reduce(function (s, i) { return s + i.points; }, 0);
    var X = function (d) { return 40 + d * 65; }, Y = function (v, max) { return 170 - v / max * 150; };
    var grid2 = h('div', { style: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px' });
    var rem = past ? [planned, planned * .9, planned * .75, planned * .6, planned * .5, planned * .4, planned * .3, planned * .2, planned * .1, planned - hrow[2]].map(Math.round) : T.remaining;
    var scope = past ? rem.map(function () { return planned + hrow[3]; }) : T.scope, max = Math.max.apply(null, scope.concat(rem)) + 2;
    if (W.burn) grid2.appendChild(section('Burndown', 'Remaining work per day, against the ideal line',
      h('div', { style: 'padding:10px 16px', html: '<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Burndown of Sprint ' + cur + '"><line x1="40" y1="20" x2="40" y2="170" stroke="var(--sc-work-line,#e4e6ea)"/><line x1="40" y1="170" x2="690" y2="170" stroke="var(--sc-work-line,#e4e6ea)"/>' +
        svgLine(X(0) + ',' + Y(planned, max) + ' ' + X(10) + ',170', '#b3b8bf', true) + svgLine(rem.map(function (v, d) { return X(d) + ',' + Y(v, max); }).join(' '), 'var(--sc-primary,#3669a5)') +
        '<text x="40" y="186" font-size="11" fill="var(--sc-work-muted,#5e6168)">day 1</text><text x="660" y="186" font-size="11" fill="var(--sc-work-muted,#5e6168)">day 10</text></svg>' })));
    if (W.burnup) grid2.appendChild(section('Burnup', 'Work done against the scope; a step in the scope is work added',
      h('div', { style: 'padding:10px 16px', html: '<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Burnup of Sprint ' + cur + '"><line x1="40" y1="20" x2="40" y2="170" stroke="var(--sc-work-line,#e4e6ea)"/><line x1="40" y1="170" x2="690" y2="170" stroke="var(--sc-work-line,#e4e6ea)"/>' +
        svgLine(scope.map(function (v, d) { return X(d) + ',' + Y(v, max); }).join(' '), '#c98a12') + svgLine((past ? rem.map(function (v) { return planned - v; }) : T.doneDay).map(function (v, d) { return X(d) + ',' + Y(v, max); }).join(' '), '#2f9e44') +
        '<text x="50" y="16" font-size="12" fill="#7a4f00">scope</text><text x="120" y="16" font-size="12" fill="#1e6b2a">done</text></svg>' })));
    if (W.cvr) {
      var rows = hist.concat([[T.sprint, 0, 0, 0, 9, 6]]).slice(-7), m2 = Math.max.apply(null, rows.map(function (r) { return Math.max(r[4], r[5]); })) + 2;
      var bars = rows.map(function (r, i) { var x = 60 + i * 120; return '<rect x="' + x + '" y="' + (170 - r[4] / m2 * 150) + '" width="34" height="' + (r[4] / m2 * 150) + '" fill="#e8a33d"/><rect x="' + (x + 38) + '" y="' + (170 - r[5] / m2 * 150) + '" width="34" height="' + (r[5] / m2 * 150) + '" fill="#2f9e44"/><text x="' + (x + 10) + '" y="186" font-size="11" fill="var(--sc-work-muted,#5e6168)">S' + r[0] + '</text>'; }).join('');
      grid2.appendChild(section('Created vs resolved', 'Work packages created and resolved per sprint, working days only',
        h('div', { style: 'padding:10px 16px', html: '<svg viewBox="0 0 700 190" width="100%" role="img" aria-label="Created against resolved per sprint">' + bars + '<text x="560" y="16" font-size="12" fill="#7a4f00">created</text><text x="630" y="16" font-size="12" fill="#1e6b2a">resolved</text></svg>' })));
    }
    if (W.epics) {
      var epics = {}; items.forEach(function (i) { var k = keyOf(i.parent), p = window.OPT && OPT.item(k); var e = p && p.type === 'Epic' ? k : p && p.parent && /^E-/.test(p.parent) ? p.parent : null; if (e) { epics[e] = epics[e] || [0, 0]; epics[e][0] += i.points; if (i.status === 'Done') epics[e][1] += i.points; } });
      var body = h('div', {});
      Object.keys(epics).forEach(function (e) {
        var all = window.OPT ? OPT.itemsOf ? null : null : null, it = window.OPT && OPT.item(e), kids = window.OPT ? OPT.children(e) : [], doneK = kids.filter(function (k) { var x = OPT.item(k); return x && x.column === 'Done'; }).length;
        var pct = kids.length ? Math.round(doneK / kids.length * 100) : 0;
        body.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 200px 140px;gap:12px;align-items:center;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
          h('span', {}, [wiLink(e, e + ' ' + (it ? it.title : ''))]),
          h('span', { style: 'height:10px;border-radius:5px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block' }, [h('span', { style: 'display:block;height:100%;width:' + pct + '%;background:#6b3fa0' })]),
          h('span', { style: MUTED, text: doneK + ' of ' + kids.length + ' children done · ' + epics[e][1] + ' of ' + epics[e][0] + ' points this sprint' })]));
      });
      grid2.appendChild(section('Epic progress', 'The epics this sprint works on', body));
    }
    panel.appendChild(grid2);
    if (W.tables) {
      var lists = past ? { Completed: [['', '', hrow[2] + ' points in ' + Math.round(hrow[2] / 3) + ' work packages', '']], Unfinished: [['', '', (hrow[1] - hrow[2] + hrow[3]) + ' points moved to Sprint ' + (cur + 1), '']], Added: [['', '', hrow[3] + ' points added after the start', '']], Removed: [] } : {
        Completed: items.filter(function (i) { return i.status === 'Done'; }),
        Unfinished: items.filter(function (i) { return i.status !== 'Done'; }),
        Added: items.filter(function (i) { return i.added; }),
        Removed: T.removed.map(function (r) { return { id: r[0], key: keyOf(r[0]), type: r[1], subject: r[2], points: r[3], note: r[4] }; }) };
      var tb = h('div', {});
      Object.keys(lists).forEach(function (n) {
        tb.appendChild(h('div', { style: 'padding:8px 20px;background:#fafbfc;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text: n + ' (' + lists[n].length + ')' }));
        lists[n].forEach(function (i) {
          if (Array.isArray(i)) { tb.appendChild(h('div', { style: 'padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;color:var(--sc-work-text,#3d4047)', text: i[2] })); return; }
          var to = completed && completed[i.id] ? (completed[i.id] === 'next' ? 'to Sprint ' + (T.sprint + 1) : 'back to the backlog') : '';
          tb.appendChild(h('div', { style: 'display:grid;grid-template-columns:110px minmax(0,1fr) 120px 90px;gap:12px;align-items:center;padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
            wiLink(i.id), h('span', { text: i.subject + (i.note ? ' · ' + i.note : '') + (n === 'Unfinished' && to ? ' · ' + to : '') }), h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: i.status || i.type }), h('strong', { style: 'text-align:right', text: i.points + ' pts' })]));
        });
      });
      panel.appendChild(section('Work packages', 'Completed, unfinished, added and removed', tb));
    }
  }


  // ---- Reports: the figures of the last eight sprints, as charts
  function statsTab(T, panel) {
    panel.innerHTML = '';
    var hs = function (t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 9973; return n; };
    var H = []; var base = T.history.slice();
    for (var i = 0; i < 4; i++) { var k = T.sprint - 8 + i, v = base[0][2] - 3 + hs(T.key + k) % 6; H.push([k, v + 2 + hs(T.key + 'p' + k) % 4, v, hs(T.key + 'a' + k) % 5, 6 + hs(T.key + 'c' + k) % 8, 5 + hs(T.key + 'r' + k) % 9]); }
    H = H.concat(base);
    var items = teamItems(T), planned = items.filter(function (x) { return !x.added; }).reduce(function (a, x) { return a + x.points; }, 0), doneNow = items.filter(function (x) { return x.status === 'Done'; }).reduce(function (a, x) { return a + x.points; }, 0);
    var avg = Math.round(H.reduce(function (a, r) { return a + r[2]; }, 0) / H.length);
    var sayDo = H.map(function (r) { return Math.round(r[2] / r[1] * 100); }), sd = Math.round(sayDo.reduce(function (a, b) { return a + b; }, 0) / sayDo.length);
    var scope = Math.round(H.reduce(function (a, r) { return a + r[3] / r[1]; }, 0) / H.length * 100);
    var goals = H.map(function (r, i) { var x = hs(T.key + 'g' + r[0]) % 10; return x < 6 ? 'Met' : x < 9 ? 'Partly met' : 'Not met'; });
    var met = goals.filter(function (g) { return g === 'Met'; }).length;
    var bugs = items.filter(function (x) { return x.type === 'Bug'; }).length;
    var tile = function (label, value, sub, ink) { return h('div', { style: 'padding:12px 14px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:10px;background:#ffffff;display:flex;flex-direction:column;gap:2px' }, [h('span', { style: 'font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text: label }), h('strong', { style: 'font-size:26px;font-weight:400;line-height:1.2;color:' + (ink || 'var(--sc-work-ink,#1b1c1d)'), text: value }), h('span', { style: MUTED, text: sub })]); };
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px' }, [
      tile('Velocity', avg + ' pts', 'average of the last 8 sprints'), tile('Say / do', sd + ' %', 'done against committed', sd < 85 ? '#7a4f00' : '#1e6b2a'),
      tile('Sprint goals met', met + ' of 8', goals.filter(function (g) { return g === 'Partly met'; }).length + ' partly met'), tile('Scope change', '+' + scope + ' %', 'added after the start, on average', scope > 10 ? '#7a4f00' : 'var(--sc-work-ink,#1b1c1d)'),
      tile('Cycle time', (2 + hs(T.key + 'ct') % 4) + '.' + (hs(T.key) % 9) + ' days', '85 % within ' + (5 + hs(T.key + 'c85') % 4) + ' days'), tile('Throughput', (4 + hs(T.key + 'tp') % 4) + ' items', 'done a week, last 4 weeks'),
      tile('This sprint', doneNow + ' of ' + planned + ' pts', 'day ' + T.day + ' of ' + T.days), tile('Bugs', bugs + ' open', Math.round(bugs / Math.max(1, items.length) * 100) + ' % of the sprint', bugs ? 'var(--sc-accent-deep,#a30000)' : 'var(--sc-work-ink,#1b1c1d)')]));
    var W = 700, Hh = 200, max = Math.max.apply(null, H.map(function (r) { return r[1]; })) + 4;
    var y = function (v) { return 170 - v / max * 150; };
    var bars = H.map(function (r, i) { var x = 50 + i * 80; return '<rect x="' + x + '" y="' + y(r[1]) + '" width="26" height="' + (170 - y(r[1])) + '" fill="#c9d9ec"><title>Sprint ' + r[0] + ' committed ' + r[1] + '</title></rect><rect x="' + (x + 28) + '" y="' + y(r[2]) + '" width="26" height="' + (170 - y(r[2])) + '" fill="var(--sc-primary,#3669a5)"><title>Sprint ' + r[0] + ' done ' + r[2] + '</title></rect><text x="' + (x + 10) + '" y="186" font-size="11" fill="var(--sc-work-muted,#5e6168)">S' + r[0] + '</text>'; }).join('');
    var avgLine = '<line x1="40" x2="690" y1="' + y(avg) + '" y2="' + y(avg) + '" stroke="#c98a12" stroke-dasharray="5 4"/><text x="600" y="' + (y(avg) - 4) + '" font-size="11" fill="#7a4f00">average ' + avg + '</text>';
    var chart = function (title, note, svg) { return section(title, note, h('div', { style: 'padding:10px 16px', html: svg })); };
    var sdPts = sayDo.map(function (v, i) { return (63 + i * 80) + ',' + (170 - (v - 50) / 60 * 150); }).join(' ');
    var types = {}; items.forEach(function (x) { types[x.type] = (types[x.type] || 0) + x.points; });
    var TYPEC2 = { Feature: '#538b28', 'User story': 'var(--sc-primary,#3669a5)', Task: 'var(--sc-work-field,#828a95)', Bug: 'var(--sc-accent,#cc0000)', Enabler: '#c98a12' };
    var tot = Object.keys(types).reduce(function (a, k) { return a + types[k]; }, 0) || 1, ang = 0, slices = '', legend = '';
    Object.keys(types).forEach(function (k, i) { var a2 = ang + types[k] / tot * Math.PI * 2, large = a2 - ang > Math.PI ? 1 : 0; var x1 = 100 + 70 * Math.sin(ang), y1 = 100 - 70 * Math.cos(ang), x2 = 100 + 70 * Math.sin(a2), y2 = 100 - 70 * Math.cos(a2);
      slices += '<path d="M100 100 L' + x1 + ' ' + y1 + ' A70 70 0 ' + large + ' 1 ' + x2 + ' ' + y2 + ' Z" fill="' + (TYPEC2[k] || '#6b3fa0') + '"><title>' + k + ': ' + types[k] + ' points</title></path>';
      legend += '<rect x="200" y="' + (40 + i * 22) + '" width="12" height="12" rx="2" fill="' + (TYPEC2[k] || '#6b3fa0') + '"/><text x="218" y="' + (51 + i * 22) + '" font-size="12" fill="var(--sc-work-ink,#1b1c1d)">' + k + ' · ' + Math.round(types[k] / tot * 100) + ' %</text>'; ang = a2; });
    var who = {}; items.forEach(function (x) { who[x.who] = (who[x.who] || 0) + (x.status === 'Done' ? x.points : 0) + Math.round(x.points / 2); });
    var wmax = Math.max.apply(null, Object.keys(who).map(function (k) { return who[k]; }).concat([1]));
    var people = Object.keys(who).map(function (k, i) { return '<text x="0" y="' + (22 + i * 30) + '" font-size="12" fill="var(--sc-work-ink,#1b1c1d)">' + k + '</text><rect x="130" y="' + (10 + i * 30) + '" width="' + (who[k] / wmax * 220) + '" height="16" rx="3" fill="#6b3fa0"/><text x="' + (136 + who[k] / wmax * 220) + '" y="' + (22 + i * 30) + '" font-size="11" fill="var(--sc-work-muted,#5e6168)">' + who[k] + ' pts</text>'; }).join('');
    var GC = { Met: '#2f9e44', 'Partly met': '#c98a12', 'Not met': 'var(--sc-accent,#cc0000)' };
    var goalStrip = H.map(function (r, i) { return '<rect x="' + (10 + i * 82) + '" y="20" width="74" height="34" rx="6" fill="' + GC[goals[i]] + '" opacity=".85"/><text x="' + (16 + i * 82) + '" y="42" font-size="12" fill="#ffffff" font-weight="700">S' + r[0] + ' ' + (goals[i] === 'Met' ? '✓' : goals[i] === 'Partly met' ? '½' : '✗') + '</text>'; }).join('');
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px' }, [
      chart('Velocity', 'Committed (light) and done (dark) per sprint, with the average', '<svg viewBox="0 0 700 195" width="100%" role="img" aria-label="Velocity per sprint">' + bars + avgLine + '</svg>'),
      chart('Say / do ratio', 'Done against committed per sprint; 85 % and more is steady', '<svg viewBox="0 0 700 195" width="100%" role="img" aria-label="Say do ratio"><rect x="40" y="' + (170 - 35 / 60 * 150) + '" width="650" height="' + (25 / 60 * 150) + '" fill="#e7f3ea"/><polyline points="' + sdPts + '" fill="none" stroke="var(--sc-primary,#3669a5)" stroke-width="2.5"/>' + sayDo.map(function (v, i) { return '<circle cx="' + (63 + i * 80) + '" cy="' + (170 - (v - 50) / 60 * 150) + '" r="4" fill="var(--sc-primary,#3669a5)"><title>' + v + ' %</title></circle><text x="' + (55 + i * 80) + '" y="186" font-size="11" fill="var(--sc-work-muted,#5e6168)">S' + H[i][0] + '</text>'; }).join('') + '</svg>'),
      chart('Work by type', 'Points of the running sprint', '<svg viewBox="0 0 420 200" width="100%" role="img" aria-label="Work by type">' + slices + '<circle cx="100" cy="100" r="36" fill="#ffffff"/><text x="100" y="105" font-size="14" text-anchor="middle" font-weight="700" fill="var(--sc-work-ink,#1b1c1d)">' + tot + ' pts</text>' + legend + '</svg>'),
      chart('Throughput per person', 'Points finished and in progress this sprint', '<svg viewBox="0 0 420 ' + (20 + Object.keys(who).length * 30) + '" width="100%" role="img" aria-label="Throughput per person">' + people + '</svg>'),
      chart('Sprint goals', 'Met, partly met or not met, the last eight sprints', '<svg viewBox="0 0 680 70" width="100%" role="img" aria-label="Sprint goals">' + goalStrip + '</svg>'),
      chart('Scope change', 'Points added after the start, per sprint', '<svg viewBox="0 0 700 120" width="100%" role="img" aria-label="Scope change">' + H.map(function (r, i) { return '<rect x="' + (50 + i * 80) + '" y="' + (90 - r[3] * 14) + '" width="40" height="' + (r[3] * 14) + '" fill="#e8a33d"><title>+' + r[3] + '</title></rect><text x="' + (54 + i * 80) + '" y="108" font-size="11" fill="var(--sc-work-muted,#5e6168)">S' + r[0] + '</text>'; }).join('') + '</svg>')]));
  }
  function reportsTab(T, panel) {
    panel.innerHTML = '';
    var a = h('div', { style: 'display:flex;flex-direction:column;gap:16px' }), b = h('div', { style: 'display:flex;flex-direction:column;gap:16px' }), c = h('div', { style: 'display:flex;flex-direction:column;gap:16px' });
    panel.appendChild(a);
    panel.appendChild(h('h2', { style: 'margin:12px 0 0;font-size:18px;font-weight:700', text: 'Sprint report' })); panel.appendChild(b);
    panel.appendChild(h('h2', { style: 'margin:12px 0 0;font-size:18px;font-weight:700', text: 'Flow' })); panel.appendChild(c);
    statsTab(T, a); reportTab(T, b); flowTab(T, c);
  }
  // --- Flow tab
  function flowTab(T, panel) {
    panel.innerHTML = '';
    var days = 20, cols = [['Done', '#2f9e44'], ['In review', '#6b3fa0'], ['In development', 'var(--sc-primary,#3669a5)'], ['New', '#b9bfc7']];
    var base = T.key === 'core' ? [2, 3, 4, 6] : [1, 2, 3, 5];
    var series = cols.map(function (c, ci) { var out = []; for (var d = 0; d <= days; d++) out.push(ci === 0 ? Math.round(d * (base[0] + 0.6)) : base[ci] + Math.round(Math.sin(d / 3 + ci) * 1.5 + 1.5)); return out; });
    var stack = []; for (var d = 0; d <= days; d++) { var acc = 0; stack.push(series.map(function (s) { acc += s[d]; return acc; })); }
    var max = stack[days][3] + 2, X = function (d) { return 40 + d * 32; }, Y = function (v) { return 180 - v / max * 160; };
    var areas = cols.map(function (c, ci) {
      var top = stack.map(function (s, d) { return X(d) + ',' + Y(s[ci]); }), bot = stack.map(function (s, d) { return X(d) + ',' + Y(ci ? s[ci - 1] : 0); }).reverse();
      return '<polygon points="' + top.concat(bot).join(' ') + '" fill="' + c[1] + '" fill-opacity="0.75"/>';
    }).reverse().join('');
    var legend = cols.map(function (c, i) { return '<rect x="' + (60 + i * 140) + '" y="6" width="10" height="10" fill="' + c[1] + '"/><text x="' + (76 + i * 140) + '" y="15" font-size="12" fill="var(--sc-work-text,#3d4047)">' + c[0] + '</text>'; }).join('');
    panel.appendChild(section('Cumulative flow', 'Work packages per status over the last 20 working days; a widening band is a queue',
      h('div', { style: 'padding:10px 16px', html: '<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Cumulative flow diagram">' + legend + areas + '<line x1="40" y1="180" x2="680" y2="180" stroke="var(--sc-work-field,#828a95)"/></svg>' })));
    var items = teamItems(T), pts = items.map(function (i, n) { var c = 1 + ((i.points * 7 + n * 3) % 9), l = c + 2 + (n % 5); return { i: i, cycle: c, lead: l }; });
    var avg = function (k) { return (pts.reduce(function (s, p) { return s + p[k]; }, 0) / pts.length).toFixed(1); };
    var p85 = function (k) { var a = pts.map(function (p) { return p[k]; }).sort(function (a, b) { return a - b; }); return a[Math.floor(a.length * 0.85)]; };
    var scatter = pts.map(function (p, n) { return '<circle cx="' + (60 + n * 85) + '" cy="' + (180 - p.cycle * 15) + '" r="6" fill="' + (TYPEC[p.i.type] || 'var(--sc-work-muted,#5e6168)') + '"><title>' + p.i.key + ': ' + p.cycle + ' days</title></circle>'; }).join('');
    var g = h('div', { style: 'display:grid;grid-template-columns:2fr 1fr;gap:16px' }, [
      section('Cycle time', 'From In development to Done, per work package; the line is the 85th percentile',
        h('div', { style: 'padding:10px 16px', html: '<svg viewBox="0 0 700 200" width="100%" role="img" aria-label="Cycle time per work package"><line x1="40" y1="' + (180 - p85('cycle') * 15) + '" x2="680" y2="' + (180 - p85('cycle') * 15) + '" stroke="var(--sc-accent,#cc0000)" stroke-dasharray="5 4"/><text x="600" y="' + (174 - p85('cycle') * 15) + '" font-size="12" fill="var(--sc-accent-deep,#a30000)">85 %: ' + p85('cycle') + ' days</text>' + scatter + '<line x1="40" y1="180" x2="680" y2="180" stroke="var(--sc-work-field,#828a95)"/></svg>' })),
      section('Lead time', 'From created to Done', h('div', { style: 'padding:14px 20px;display:flex;flex-direction:column;gap:10px' }, [stat('Average lead time', avg('lead') + ' days', '85 % within ' + p85('lead') + ' days'), stat('Average cycle time', avg('cycle') + ' days', '85 % within ' + p85('cycle') + ' days'), stat('Throughput', String(T.velocity[3] / 3 | 0) + ' items a week', 'last 4 weeks')]))]);
    panel.appendChild(g);
  }

  // ------------------------------------------------------------------ the release train
  var PI = { name: 'PI 26.4', iters: [['I1', '12 to 23 Oct'], ['I2', '26 Oct to 6 Nov'], ['I3', '9 to 20 Nov'], ['I4', '23 Nov to 4 Dec'], ['I5', '7 to 18 Dec'], ['IP', '21 Dec to 8 Jan']] };
  var ART = 31;
  function artTeams() { return window.OPT ? OPT.subprojects(ART).filter(function (q) { return /team/i.test(q.kind); }) : []; }
  function artFeatures() {
    var ids = artTeams().map(function (t) { return t.id; }).concat([ART]).concat(ART === 31 ? [41] : []);
    var out = [];
    Object.keys(OPT.reg.items).forEach(function (k) { var it = OPT.item(k); if (it && it.type === 'Feature' && ids.indexOf(it.project) !== -1) { it.key = k; out.push(it); } });
    return out;
  }
  function wsjf(k) { var n = 0; for (var i = 0; i < k.length; i++) n = (n * 31 + k.charCodeAt(i)) % 997; var bv = 3 + n % 8, tc = 2 + (n >> 2) % 8, rr = 1 + (n >> 4) % 5, sz = 2 + (n >> 1) % 8; return { bv: bv, tc: tc, rr: rr, size: sz, score: Math.round((bv + tc + rr) / sz * 10) / 10 }; }
  function iterOfItem(it) { var i = OPT.iterIndex ? OPT.iterIndex(it.key) : null; return i === null || i === undefined ? -1 : i; }

  function piTab(panel) {
    panel.innerHTML = '';
    var votes = load('art-votes', { 'Team Lyon': 4, 'Team Core': 3 });
    var it = h('div', { style: 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:14px 20px' }, PI.iters.map(function (x, i) {
      return h('div', { style: 'padding:10px;border-radius:8px;border:1px solid var(--sc-work-line,#e4e6ea);background:' + (i === 0 ? '#f4f8fc' : i === 5 ? '#fafbfc' : '#ffffff') }, [h('strong', { text: x[0] }), h('div', { style: MUTED, text: x[1] }), h('div', { style: 'font-size:12px;color:var(--sc-work-text,#3d4047);margin-top:4px', text: i === 0 ? 'Now' : i === 5 ? 'Innovation and planning' : 'System demo at the end' })]);
    }));
    panel.appendChild(section('PI 26.4', (OPT.ec ? '5 October 2026 to 15 January 2027' : '12 October 2026 to 8 January 2027') + ' · 5 iterations of two weeks and an innovation and planning iteration · a PI is its own object: teams plan their sprints inside it', it));
    var OBJ = [['Lyon phase 2 live for 1,200 users', 'Team Lyon', 10, 8, false], ['Release 16.5 with SSO and folder links', 'Team Core', 9, 9, false], ['Burndown chart in Backlogs', 'Team Core', 7, 5, false], ['WIP limits and quick filters on boards', 'Team Core', 5, 0, true]];
    var ob = h('div', {});
    ob.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 130px 90px 90px;gap:12px;padding:8px 20px;background:#fafbfc;font-size:13px;font-weight:700;color:var(--sc-work-muted,#5e6168)' }, [h('span', { text: 'Objective' }), h('span', { text: 'Team' }), h('span', { style: 'text-align:right', text: 'Planned BV' }), h('span', { style: 'text-align:right', text: 'Actual BV' })]));
    OBJ.forEach(function (o) { ob.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 130px 90px 90px;gap:12px;padding:9px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [h('span', {}, [o[4] ? pill('stretch', 'var(--sc-work-chip,#f0f1f3)', 'var(--sc-work-text,#3d4047)') : null, ' ' + o[0]]), h('span', { text: o[1] }), h('span', { style: 'text-align:right', text: String(o[2]) }), h('strong', { style: 'text-align:right', text: o[3] ? String(o[3]) : '–' })])); });
    var vote = h('div', { style: 'padding:14px 20px;display:flex;flex-direction:column;gap:10px' });
    Object.keys(votes).forEach(function (t) {
      var row = h('div', { style: 'display:flex;align-items:center;gap:10px;font-size:14px' }, [h('strong', { style: 'width:120px', text: t })]);
      [1, 2, 3, 4, 5].forEach(function (n) { row.appendChild(h('button', { type: 'button', 'aria-pressed': String(votes[t] === n), 'aria-label': t + ' votes ' + n, style: 'width:34px;height:34px;border-radius:17px;border:1px solid ' + (votes[t] === n ? 'var(--sc-primary-deep,#234a78)' : '#d6d9de') + ';background:' + (votes[t] === n ? 'var(--sc-primary,#3669a5)' : '#ffffff') + ';color:' + (votes[t] === n ? '#ffffff' : 'var(--sc-work-text,#3d4047)') + ";font:700 14px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", text: String(n), onclick: function () { votes[t] = n; save('art-votes', votes); piTab(panel); } })); });
      vote.appendChild(row);
    });
    var avgV = Object.keys(votes).reduce(function (s, k) { return s + votes[k]; }, 0) / Object.keys(votes).length;
    vote.appendChild(h('span', { style: 'font-size:14px;color:' + (avgV < 3 ? 'var(--sc-accent-deep,#a30000)' : '#1e6b2a'), text: 'Average ' + avgV.toFixed(1) + (avgV < 3 ? ': below 3, plan again' : ': the train commits to the PI') }));
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:3fr 2fr;gap:16px' }, [section('PI objectives', 'Business value planned at PI planning, actual at the PI demo', ob), section('Confidence vote', 'Fist of five per team, at the end of PI planning', vote)]));
  }
  function cadenceTab(panel) {
    panel.innerHTML = '';
    var start = new Date(2026, 9, 12), end = new Date(2027, 0, 8), span = end - start, X = function (d) { return 160 + (d - start) / span * 520; };
    var CAD = [['Team Lyon', 0, 14, 'Scrum, 2 weeks, Monday'], ['Team Core', 0, 14, 'Scrum, 2 weeks, Monday'], ['Team Identity', 0, 14, 'Scrum, 2 weeks, Monday · Identity ART'], ['Team Kiel', 2, 14, 'Kanban, replenishment every other Wednesday · Citizen ART'], ['Team Flensburg', 0, 21, 'Scrum, 3 weeks · Citizen ART']];
    var svg = '<svg viewBox="0 0 700 ' + (60 + CAD.length * 40) + '" width="100%" role="img" aria-label="Team sprints inside the PI iterations">';
    PI.iters.forEach(function (x, i) { var a = new Date(2026, 9, 12 + i * 14), b = new Date(2026, 9, 12 + (i + 1) * 14); svg += '<rect x="' + X(a) + '" y="10" width="' + (X(b) - X(a) - 2) + '" height="24" fill="' + (i === 5 ? '#eceef1' : '#e8eef7') + '"/><text x="' + (X(a) + 6) + '" y="27" font-size="12" fill="var(--sc-primary-deep,#234a78)" font-weight="700">' + x[0] + '</text>'; });
    CAD.forEach(function (c, r) {
      var y = 50 + r * 40; svg += '<text x="8" y="' + (y + 16) + '" font-size="13" font-weight="700" fill="var(--sc-work-ink,#1b1c1d)">' + c[0] + '</text>';
      for (var s = 0, d = new Date(2026, 9, 12 + c[1]); d < end; s++, d = new Date(d.getTime() + c[2] * 864e5)) {
        var e = new Date(Math.min(end, d.getTime() + c[2] * 864e5)); var off = c[1] || c[2] !== 14;
        svg += '<rect x="' + X(d) + '" y="' + y + '" width="' + Math.max(4, X(e) - X(d) - 3) + '" height="24" rx="4" fill="' + (off ? '#fff4de' : '#d9eedd') + '" stroke="' + (off ? '#c98a12' : '#538b28') + '"/>';
      }
    });
    svg += '</svg>';
    var notes = h('div', {}, CAD.map(function (c) { var off = c[1] || c[2] !== 14; return h('div', { style: 'display:grid;grid-template-columns:150px minmax(0,1fr) 120px;gap:12px;padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [h('strong', { text: c[0] }), h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: c[3] }), off ? pill('Off the cadence', '#fff4de', '#7a4f00') : pill('In step', '#e7f3ea', '#1e6b2a')]); }));
    panel.appendChild(section('Team cadence', 'Each team keeps its own sprints, inside the PI\'s iterations. A sprint that crosses a system demo shows in amber.', h('div', {}, [h('div', { style: 'padding:10px 16px', html: svg }), notes])));
  }
  function backlogTab(panel) {
    panel.innerHTML = '';
    var teams = artTeams(), only = load('art-backlog-team', 'all'), sub = load('art-backlog-sub', true);
    var bar = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [h('span', { style: 'font-weight:700;font-size:14px', text: 'Team' })]);
    [{ id: 'all', name: 'All teams' }].concat(teams).forEach(function (t) { var on = String(only) === String(t.id); bar.appendChild(h('button', { type: 'button', 'aria-pressed': String(on), style: CHIP + (on ? ';background:var(--sc-primary-deep,#234a78);border-color:var(--sc-primary-deep,#234a78);color:#ffffff' : ''), text: t.name, onclick: function () { save('art-backlog-team', t.id); backlogTab(panel); } })); });
    bar.appendChild(h('label', { style: 'margin-left:auto;font-size:13px;display:flex;align-items:center;gap:6px' }, [h('input', { type: 'checkbox', checked: sub ? true : null, onchange: function () { save('art-backlog-sub', this.checked); backlogTab(panel); } }), 'Include the projects the teams deliver for']));
    var list = artFeatures().filter(function (f) { return (only === 'all' || String(f.project) === String(only)) && (sub || f.project !== 41); }).map(function (f) { f.w = wsjf(f.key); return f; }).sort(function (a, b) { return b.w.score - a.w.score; });
    var body = h('div', {}, [h('div', { style: 'display:grid;grid-template-columns:40px 90px minmax(0,1fr) 130px 70px 70px 70px 60px 70px 110px;gap:10px;padding:8px 20px;background:#fafbfc;font-size:12px;font-weight:700;color:var(--sc-work-muted,#5e6168)' },
      ['#', 'Key', 'Feature', 'Team', 'BV', 'TC', 'RR|OE', 'Size', 'WSJF', 'Status'].map(function (t) { return h('span', { text: t }); }))]);
    list.forEach(function (f, n) {
      var pr = OPT.project(f.project) || {};
      body.appendChild(h('div', { style: 'display:grid;grid-template-columns:40px 90px minmax(0,1fr) 130px 70px 70px 70px 60px 70px 110px;gap:10px;align-items:center;padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
        h('span', { style: 'color:var(--sc-work-muted,#5e6168)', text: String(n + 1) }), wiLink(f.key), h('span', { text: f.title }), h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: pr.name || '' }),
        h('span', { text: String(f.w.bv) }), h('span', { text: String(f.w.tc) }), h('span', { text: String(f.w.rr) }), h('span', { text: String(f.w.size) }), h('strong', { style: 'color:' + (f.w.score >= 3 ? '#1e6b2a' : 'var(--sc-work-ink,#1b1c1d)'), text: String(f.w.score) }), h('span', { style: 'font-size:13px', text: f.column || f.status || '' })]));
    });
    panel.appendChild(section('ART backlog', list.length + ' features of ' + (only === 'all' ? 'all teams' : (OPT.project(only) || {}).name) + ', by WSJF: (business value + time criticality + risk reduction) / job size', h('div', {}, [bar, body])));
  }
  function boardTab(panel) {
    panel.innerHTML = '';
    var rowsBy = load('art-rows', 'team'), colsBy = load('art-cols', 'iter');
    var TEMPLATES = [['Program board', 'team', 'iter'], ['Status by team', 'team', 'status'], ['Feature by epic', 'epic', 'iter']];
    var bar = h('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [h('span', { style: 'font-weight:700;font-size:14px', text: 'Templates' })]);
    TEMPLATES.forEach(function (t) { var on = rowsBy === t[1] && colsBy === t[2]; bar.appendChild(h('button', { type: 'button', 'aria-pressed': String(on), style: CHIP + (on ? ';background:var(--sc-primary-deep,#234a78);border-color:var(--sc-primary-deep,#234a78);color:#ffffff' : ''), text: t[0], onclick: function () { save('art-rows', t[1]); save('art-cols', t[2]); boardTab(panel); } })); });
    function axis(label, key, val, opts) { return h('label', { style: 'font-size:13px;display:flex;align-items:center;gap:6px;margin-left:12px' }, [label, h('select', { style: "height:30px;border:1px solid #d6d9de;border-radius:8px;font:400 13px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { save(key, this.value); boardTab(panel); } }, opts.map(function (o) { var e = h('option', { value: o[0], text: o[1] }); if (o[0] === val) e.selected = true; return e; }))]); }
    bar.appendChild(axis('Rows', 'art-rows', rowsBy, [['team', 'Team'], ['epic', 'Epic']]));
    bar.appendChild(axis('Columns', 'art-cols', colsBy, [['iter', 'Iteration'], ['status', 'Status']]));
    var feats = artFeatures();
    var rowKeys = rowsBy === 'team' ? artTeams().map(function (t) { return [String(t.id), t.name]; }) : feats.map(function (f) { return f.parent; }).filter(function (v, i, a) { return v && a.indexOf(v) === i; }).map(function (e) { var it = OPT.item(e); return [e, e + (it ? ' ' + it.title : '')]; });
    var colKeys = colsBy === 'iter' ? PI.iters.map(function (x) { return [x[0], x[0] + ' · ' + x[1]]; }).concat([['later', 'Later']]) : OPT.COLUMNS.map(function (c) { return [c, c]; });
    var root = h('div', { 'data-op-board': '', style: 'display:grid;grid-template-columns:180px repeat(' + colKeys.length + ',minmax(130px,1fr));min-width:' + (180 + colKeys.length * 135) + 'px' });
    root.appendChild(h('span', { style: 'padding:8px 12px;font-size:13px;font-weight:700;color:var(--sc-work-muted,#5e6168);background:#fafbfc' }));
    colKeys.forEach(function (c) { root.appendChild(h('span', { style: 'padding:8px 10px;font-size:13px;font-weight:700;background:#fafbfc;border-left:1px solid var(--sc-work-soft,#eef0f3)', text: c[1] })); });
    rowKeys.forEach(function (r) {
      root.appendChild(h('span', { style: 'padding:10px 12px;font-size:14px;font-weight:700;border-top:1px solid var(--sc-work-soft,#eef0f3)', text: r[1] }));
      colKeys.forEach(function (c, ci) {
        var attrs = { style: 'padding:6px;border-left:1px solid var(--sc-work-soft,#eef0f3);border-top:1px solid var(--sc-work-soft,#eef0f3);display:flex;flex-direction:column;gap:5px;min-height:56px' };
        if (colsBy === 'iter' && c[0] !== 'later') { attrs['data-drop-iter'] = c[0]; attrs['data-drop-iter-due'] = ['23 Oct', '6 Nov', '20 Nov', '4 Dec', '18 Dec', '8 Jan'][ci]; }
        if (colsBy === 'status') attrs['data-drop-status'] = { New: 'new', 'In development': 'in development', 'On hold': 'on hold', Done: 'done' }[c[0]] || c[0];
        attrs['data-drop-lane'] = r[0];
        var cell = h('div', attrs);
        feats.filter(function (f) { return (rowsBy === 'team' ? String(f.project) : f.parent) === r[0]; }).filter(function (f) {
          if (colsBy === 'status') return f.column === c[0];
          var i = iterOfItem(f); return c[0] === 'later' ? (i < 0 || i >= 6) : PI.iters[i] && PI.iters[i][0] === c[0];
        }).forEach(function (f) {
          var dep = OPT.deps ? OPT.deps().filter(function (d) { return d.need === f.key && d.health !== 'done'; })[0] : null;
          cell.appendChild(h('a', { href: OPT.itemHref(f.key), 'data-wi': f.key, 'data-lane': r[0], 'data-no-link': '', style: 'display:flex;flex-direction:column;gap:1px;padding:5px 7px;border-radius:5px;text-decoration:none;color:var(--sc-work-ink,#1b1c1d);font-size:12px;line-height:1.3;background:' + (dep ? '#fcedec' : '#d9eedd') + ';border-left:3px solid ' + (dep ? '#ab0000' : '#538b28') }, [h('strong', { style: 'color:' + (dep ? 'var(--sc-accent-deep,#a30000)' : '#3d6b2a'), text: f.key }), h('span', { text: f.title })]));
        });
        root.appendChild(cell);
      });
    });
    panel.appendChild(section('Board', 'A board with the axes you choose. Drag a feature to another iteration or status; every other board follows.', h('div', {}, [bar, h('div', { style: 'overflow-x:auto' }, [root])])));
    if (OPT.board) OPT.board(root);
  }
  function predictTab(panel) {
    panel.innerHTML = '';
    var P = [['PI 25.4', 82, 88], ['PI 26.1', 79, 91], ['PI 26.2', 90, 84], ['PI 26.3', 86, 92]];
    var svg = '<svg viewBox="0 0 700 220" width="100%" role="img" aria-label="Predictability per PI"><rect x="40" y="' + (190 - 0.8 * 170) + '" width="640" height="' + (0.2 * 170) + '" fill="#e7f3ea"/><text x="600" y="' + (186 - 0.8 * 170 + 30) + '" font-size="11" fill="#1e6b2a">80 to 100 %</text>';
    P.forEach(function (p, i) { var x = 90 + i * 150; svg += '<rect x="' + x + '" y="' + (190 - p[1] / 100 * 170) + '" width="40" height="' + (p[1] / 100 * 170) + '" fill="var(--sc-primary,#3669a5)"/><rect x="' + (x + 44) + '" y="' + (190 - p[2] / 100 * 170) + '" width="40" height="' + (p[2] / 100 * 170) + '" fill="#6b3fa0"/><text x="' + (x + 10) + '" y="208" font-size="12" fill="var(--sc-work-muted,#5e6168)">' + p[0] + '</text><text x="' + x + '" y="' + (184 - p[1] / 100 * 170) + '" font-size="11" fill="var(--sc-primary-deep,#234a78)">' + p[1] + '%</text><text x="' + (x + 44) + '" y="' + (184 - p[2] / 100 * 170) + '" font-size="11" fill="#5a2f8a">' + p[2] + '%</text>'; });
    svg += '<text x="50" y="14" font-size="12" fill="var(--sc-primary-deep,#234a78)">Team Lyon</text><text x="140" y="14" font-size="12" fill="#5a2f8a">Team Core</text></svg>';
    panel.appendChild(section('Predictability', 'Actual against planned business value of the PI objectives, per team, last four PIs. The green band is the SAFe target.', h('div', { style: 'padding:10px 16px', html: svg })));
    var epics = {}; artFeatures().forEach(function (f) { if (f.parent && /^E-/.test(f.parent)) { epics[f.parent] = epics[f.parent] || []; epics[f.parent].push(f); } });
    var body = h('div', {});
    Object.keys(epics).forEach(function (e) {
      var fs = epics[e], done = fs.filter(function (f) { return f.column === 'Done'; }).length, it = OPT.item(e), last = Math.max.apply(null, fs.map(iterOfItem));
      body.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 240px 220px;gap:12px;align-items:center;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
        wiLink(e, e + ' ' + (it ? it.title : '')), h('span', { style: 'height:10px;border-radius:5px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block' }, [h('span', { style: 'display:block;height:100%;width:' + Math.round(done / fs.length * 100) + '%;background:#6b3fa0' })]),
        h('span', { style: MUTED, text: done + ' of ' + fs.length + ' features done · forecast ' + (last >= 6 ? 'after this PI' : 'end of ' + (PI.iters[last] || ['I1'])[0]) })]));
    });
    panel.appendChild(section('Epic progress', 'Features of each epic in this train, with the iteration the last one is planned in', body));
  }
  function roamTab(panel) {
    panel.innerHTML = '';
    var R = [['R-14', 'Keycloak realms for Lyon late', 4, 4], ['R-17', 'Cable data owner unclear', 3, 4], ['R-20', 'Team Core over capacity in I1', 4, 2], ['R-21', 'Test environment shared with the Citizen ART', 2, 3], ['R-22', 'Release 16.5 slips a week', 2, 5]];
    var state = load('art-roam', { 'R-14': 'Owned', 'R-17': 'Accepted', 'R-20': 'Mitigated', 'R-21': 'Resolved', 'R-22': 'Owned' });
    var COLR = { Resolved: '#2f9e44', Owned: 'var(--sc-primary,#3669a5)', Accepted: '#c98a12', Mitigated: '#6b3fa0' };
    var board = h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:14px 20px' });
    Object.keys(COLR).forEach(function (c) {
      var col = h('div', { style: 'border-radius:8px;background:var(--sc-work-ground,#f5f6f8);padding:8px;min-height:120px;display:flex;flex-direction:column;gap:6px' }, [h('strong', { style: 'color:' + COLR[c], text: c })]);
      col.addEventListener('dragover', function (e) { e.preventDefault(); });
      col.addEventListener('drop', function (e) { e.preventDefault(); state[e.dataTransfer.getData('text/plain')] = c; save('art-roam', state); roamTab(panel); });
      R.filter(function (r) { return state[r[0]] === c; }).forEach(function (r) {
        var card = h('div', { draggable: 'true', style: 'cursor:grab;padding:7px 9px;border-radius:6px;background:#ffffff;border-left:3px solid ' + COLR[c] + ';font-size:13px' }, [h('strong', { text: r[0] + ' ' }), r[1], h('div', { style: 'font-size:11px;color:var(--sc-work-muted,#5e6168)', text: 'likelihood ' + r[2] + ' · impact ' + r[3] })]);
        card.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', r[0]); });
        col.appendChild(card);
      });
      board.appendChild(col);
    });
    var grid = '<svg viewBox="0 0 340 300" width="100%" role="img" aria-label="Risks by likelihood and impact">';
    for (var l = 1; l <= 5; l++) for (var i = 1; i <= 5; i++) { var sc = l * i; grid += '<rect x="' + (40 + (i - 1) * 56) + '" y="' + (10 + (5 - l) * 52) + '" width="54" height="50" fill="' + (sc >= 15 ? '#fcedec' : sc >= 8 ? '#fff4de' : '#e7f3ea') + '"/>'; }
    R.forEach(function (r, n) { grid += '<circle cx="' + (40 + (r[3] - 1) * 56 + 27 + (n % 2) * 10 - 5) + '" cy="' + (10 + (5 - r[2]) * 52 + 25) + '" r="13" fill="' + COLR[state[r[0]]] + '"/><text x="' + (40 + (r[3] - 1) * 56 + 27 + (n % 2) * 10 - 5) + '" y="' + (10 + (5 - r[2]) * 52 + 29) + '" font-size="9" fill="#ffffff" text-anchor="middle">' + r[0].slice(2) + '</text>'; });
    grid += '<text x="150" y="290" font-size="11" fill="var(--sc-work-muted,#5e6168)">impact</text><text x="4" y="140" font-size="11" fill="var(--sc-work-muted,#5e6168)">likely</text></svg>';
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:2fr 1fr;gap:16px' }, [section('ROAM', 'Drag a risk to Resolved, Owned, Accepted or Mitigated', board), section('Likelihood and impact', 'Each risk in the colour of its ROAM state', h('div', { style: 'padding:10px 16px', html: grid }))]));
  }
  function rulesTab(panel) {
    panel.innerHTML = '';
    var RULES = [['blocked', 'When a card is set to Blocked', 'notify the release train engineer and the product owner'], ['epicdone', 'When every feature of an epic is Done', 'move the epic to Done on the portfolio board'], ['late', 'When a dependency turns late', 'add it to the agenda of the next ART sync'], ['wip', 'When a column passes its WIP limit', 'mark the column and tell the Scrum master'], ['sprintend', 'When a sprint is completed', 'remove its sprint board and keep the report']];
    var on = load('art-rules', { blocked: true, late: true });
    var body = h('div', {});
    RULES.forEach(function (r) {
      body.appendChild(h('label', { style: 'display:grid;grid-template-columns:44px minmax(0,1fr);gap:12px;align-items:center;padding:12px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;cursor:pointer' }, [
        h('input', { type: 'checkbox', role: 'switch', checked: on[r[0]] ? true : null, style: 'width:20px;height:20px', onchange: function () { on[r[0]] = this.checked; save('art-rules', on); } }),
        h('span', {}, [h('strong', { text: r[1] }), ', ' + r[2] + '.'])]));
    });
    panel.appendChild(section('Rules', 'Automation the train switches on for its boards', body));
  }

  // ------------------------------------------------------------------ tabs on the page
  function tabs(main, list, ownLabel) {
    if (!main) return;
    var first = main.querySelector(':scope > section');
    var keep = main.id === 'op-pp-main' ? Array.prototype.slice.call(main.children, 0, 2) : [first];
    var overview = h('div', { 'data-ag-panel': 'overview', style: 'display:flex;flex-direction:column;gap:20px' });
    var kids = Array.prototype.slice.call(main.children).filter(function (c) { return keep.indexOf(c) === -1; });
    kids.forEach(function (c) { overview.appendChild(c); });
    var bar = h('div', { role: 'tablist', 'aria-label': 'Team pages', style: 'display:flex;flex-wrap:wrap;gap:4px;border-bottom:1px solid var(--sc-work-line,#e4e6ea)' });
    var panels = { overview: overview };
    var current = load('tab-' + location.pathname + location.search, ownLabel ? 'overview' : list[0][0]);
    function show(key) {
      Object.keys(panels).forEach(function (k) { panels[k].style.display = k === key ? 'flex' : 'none'; });
      Array.prototype.forEach.call(bar.children, function (b) { var on = b.getAttribute('data-ag-tab') === key; b.setAttribute('aria-selected', String(on)); b.style.borderBottomColor = on ? 'var(--sc-primary,#3669a5)' : 'transparent'; b.style.fontWeight = on ? '700' : '400'; });
      var l = list.filter(function (x) { return x[0] === key; })[0]; if (l && l[2]) l[2](panels[key]);
      save('tab-' + location.pathname + location.search, key);
    }
    (ownLabel ? [['overview', ownLabel]] : []).concat(list).forEach(function (t) {
      bar.appendChild(h('button', { type: 'button', role: 'tab', 'data-ag-tab': t[0], style: "height:42px;padding:0 14px;margin-bottom:-1px;border:0;border-bottom:2px solid transparent;background:transparent;font:400 15px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer;color:var(--sc-work-ink,#1b1c1d)", text: t[1], onclick: function () { show(t[0]); } }));
      if (t[0] !== 'overview') { panels[t[0]] = h('div', { 'data-ag-panel': t[0], role: 'tabpanel', style: 'display:none;flex-direction:column;gap:16px' }); }
    });
    main.appendChild(bar); Object.keys(panels).forEach(function (k) { if (k !== 'overview' || ownLabel) main.appendChild(panels[k]); });
    show(panels[current] && (current !== 'overview' || ownLabel) ? current : (ownLabel ? 'overview' : list[0][0]));
  }
  // A team without hand-made data: its sprint from its own open work packages, points from their type, the members from
  // their assignees, the history and the burndown worked out from those.
  function hsh(t) { var n = 7; for (var i = 0; i < t.length; i++) n = (n * 31 + t.charCodeAt(i)) % 9973; return n; }
  function fromRegistry(q) {
    var all = OPT.itemsOf(q.id, false).filter(function (it) { return /User story|Task|Bug|Feature|Enabler/.test(it.type); });
    if (!all.length) return null;
    var PTS = [1, 2, 3, 5, 8], STAT = { New: 'New', 'In development': 'In development', 'In review': 'In review', 'On hold': 'Blocked', Done: 'Done' };
    // A team whose sprints are in the registry (Workplace, 15 November 2026, ADR 0039): the running sprint holds what
    // Backlogs put in it, in the order there; what was put in after the start says so.
    var run = !q.cadence && (q.sprints || []).filter(function (s) { return s[3] === 'Running' && s[1]; })[0];
    if (run) {
      var ord = []; try { ord = (JSON.parse(localStorage.getItem('op-min-bk-order-' + q.id)) || {})['s:' + run[0]] || []; } catch (e) {}
      var inRun = all.filter(function (it) { return it.sprint === run[0]; }).sort(function (a, b) { var x = ord.indexOf(a.key), y = ord.indexOf(b.key); return (x < 0 ? 999 : x) - (y < 0 ? 999 : y); });
      var MN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var d1 = run[1].split('-'), d2 = run[2].split('-');
      var runItems = inRun.map(function (it, i) { return [it.key, it.type, it.title, STAT[it.column] || 'New', it.assignee || q.lead, PTS[hsh(it.key) % 5], it.parent || q.name, [], i + 1, (OPT.reg.items[it.key] || {}).sprint !== run[0] ? 2 : 0]; });
      var g = fromItems(q, runItems, +run[0].replace(/\D/g, '') || 1);
      g.dates = +d1[2] + (d1[1] === d2[1] ? '' : ' ' + MN[+d1[1] - 1]) + ' to ' + (+d2[2]) + ' ' + MN[+d2[1] - 1];
      return g;
    }
    var open = all.filter(function (it) { return it.column !== 'Done'; }), done = all.filter(function (it) { return it.column === 'Done'; });
    var pick = open.slice(0, 8).concat(done.slice(0, 2));
    var items = pick.map(function (it, i) { var h = hsh(it.key); return [it.key, it.type === 'Enabler' ? 'Enabler' : it.type, it.title, STAT[it.column] || 'New', it.assignee || q.lead, PTS[h % 5], it.parent || q.name, [], i + 1, h % 7 === 0 ? 2 : 0]; });
    return fromItems(q, items, 3 + hsh(q.name) % 18);
  }
  function fromItems(q, items, n) {
    var who = {}; items.forEach(function (r) { if (r[4]) who[r[4]] = (who[r[4]] || 0) + r[5]; });
    var members = Object.keys(who).map(function (n, i) { return [n, i ? 'Developer' : (q.lead === n ? 'Product owner' : 'Developer'), 0, Math.max(3, Math.round(who[n] * (0.8 + (hsh(n) % 6) / 10)))]; });
    var planned = items.filter(function (r) { return !r[9]; }).reduce(function (a, r) { return a + r[5]; }, 0), added = items.filter(function (r) { return r[9]; }).reduce(function (a, r) { return a + r[5]; }, 0);
    var doneP = items.filter(function (r) { return r[3] === 'Done'; }).reduce(function (a, r) { return a + r[5]; }, 0);
    var v = [0, 1, 2, 3].map(function (i) { return Math.max(8, (q.velocity || planned) - 4 + (hsh(q.name + i) % 7)); });
    var day = 4, rem = [], sc = [], dd = [];
    for (var d = 0; d <= day; d++) { var got = Math.round(doneP * d / day); dd.push(got); sc.push(planned + (d >= 2 ? added : 0)); rem.push(sc[d] - got); }
    return { key: 'gen-' + q.id, sprint: n, dates: OPT.ec ? '9 to 20 November' : '12 to 23 October', day: day, days: 10, capacity: Math.round(planned * 1.1),
      velocity: v, goal: q.desc || (q.name + ' finishes what it planned for this sprint.'), members: members, items: items, removed: [],
      history: v.map(function (x, i) { return [n - 4 + i, x + 2, x, hsh(q.name + 'a' + i) % 4, 6 + hsh(q.name + 'c' + i) % 8, 5 + hsh(q.name + 'r' + i) % 8]; }),
      remaining: rem, scope: sc, doneDay: dd };
  }
  function currentProject(name) {
    var id = new URLSearchParams(location.search).get('p');
    if (id && OPT.project(id)) return OPT.project(id);
    var R = OPT.reg.projects; for (var k in R) if (R[k].name === name) return R[k];
    return null;
  }

  // Join the tabs a page already has (OpTabs: a tablist of .op-tab buttons and [data-panel] panels); a page without
  // tabs gets its own bar, its own content first under the page's name.
  function joinTabs(main, list, ownLabel) {
    var tl = main.querySelector('[role="tablist"]'), proto = tl && tl.querySelector('.op-tab');
    if (!proto) { tabs(main, list, ownLabel); return; }
    var lastPanel = Array.prototype.slice.call(document.querySelectorAll('[data-panel]')).pop();
    list.forEach(function (t) {
      var b = proto.cloneNode(false); b.id = 'tab-ag-' + t[0]; b.setAttribute('aria-controls', 'panel-ag-' + t[0]); b.setAttribute('aria-selected', 'false'); b.textContent = t[1];
      tl.appendChild(b);
      var panel = h('div', { id: 'panel-ag-' + t[0], 'data-panel': 'ag-' + t[0], 'data-ag-panel': t[0], role: 'tabpanel', style: 'display:none;flex-direction:column;gap:16px' });
      lastPanel.parentNode.insertBefore(panel, lastPanel.nextSibling); lastPanel = panel;
      b.addEventListener('click', function () { t[2](panel); });
    });
  }
  // ------------------------------------------------------------------ Sprints of a ministry team (15 November 2026, ADR 0039)
  // For a team with its sprints, history and goals in the registry (Workplace first): Current sprint, Coming sprints and
  // Reports, all worked out from the work packages as Backlogs plans them. Points are the story points of Backlogs.
  var MTODAY = new Date(2026, 10, 12), MWD = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MMO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var MMOF = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function md(s) { var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  function mfmt(d, wd) { return (wd ? MWD[d.getDay()] + ' ' : '') + d.getDate() + ' ' + MMO[d.getMonth()] + (d.getFullYear() !== 2026 ? ' ' + d.getFullYear() : ''); }
  function mrange(a, b) { return mfmt(a, true) + ' – ' + mfmt(b, true); }
  function workdays(a, b) { var n = 0; for (var d = new Date(a); d <= b; d.setDate(d.getDate() + 1)) if (d.getDay() % 6) n++; return n; }
  function mdue(s) { s = String(s || ''); var d = md(s); if (d) return d; var m = /^(\d{1,2}) ([A-Z][a-z]{2})(?: (\d{4}))?$/.exec(s); if (m && MMO.indexOf(m[2]) !== -1) return new Date(m[3] ? +m[3] : (MMO.indexOf(m[2]) < 6 ? 2027 : 2026), MMO.indexOf(m[2]), +m[1]); return null; }
  function mpts(k) { return [1, 2, 3, 5, 8][hsh(k) % 5]; }
  function minTeam(q) {
    var all = OPT.itemsOf(q.id, false).filter(function (it) { return /^(User story|Task|Bug)$/.test(it.type); });
    var run = q.sprints.filter(function (s) { return s[3] === 'Running'; })[0];
    var start = md(run[1]), end = md(run[2]), day = Math.min(10, workdays(start, MTODAY)), days = workdays(start, end);
    var inRun = all.filter(function (it) { return it.sprint === run[0]; });
    var hist = q.sprintHistory || [], done = hist.map(function (x) { return x[4]; });
    var avg = done.length ? done.reduce(function (a, b) { return a + b; }, 0) / done.length : (q.velocity || 10);
    return { all: all, run: run, start: start, end: end, day: day, days: days, inRun: inRun, hist: hist, avg: avg,
      committed: inRun.filter(function (it) { return (OPT.reg.items[it.key] || {}).sprint === run[0]; }), added: inRun.filter(function (it) { return (OPT.reg.items[it.key] || {}).sprint !== run[0]; }) };
  }
  function sum(list) { return list.reduce(function (a, it) { return a + mpts(it.key); }, 0); }
  function plural(n, w) { return n + ' ' + w + (n === 1 ? '' : 's'); }
  function avatar(name) { var ini = name.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase(); return h('span', { 'aria-hidden': 'true', style: 'flex:none;width:28px;height:28px;border-radius:14px;background:var(--sc-primary-light,#eaf0f7);color:var(--sc-primary-deep,#234a78);display:inline-flex;align-items:center;justify-content:center;font-size:11px;font-weight:700', text: ini }); }
  function facts(rows) {
    // label and value on one line each, a quiet list instead of tiles
    return h('dl', { style: 'margin:0;display:grid;grid-template-columns:minmax(0,auto) minmax(0,1fr);gap:8px 16px;font-size:14px;align-content:start' }, rows.reduce(function (a, r) {
      a.push(h('dt', { style: 'color:var(--sc-work-muted,#5e6168)', text: r[0] })); a.push(h('dd', { style: 'margin:0;color:' + (r[2] || 'var(--sc-work-ink,#1b1c1d)'), text: r[1] })); return a; }, []));
  }
  var NS = 'http://www.w3.org/2000/svg';
  function svgEl(tag, attrs, kids) { var e = document.createElementNS(NS, tag); for (var k in attrs) e.setAttribute(k, attrs[k]); (kids || []).forEach(function (c) { if (c) e.appendChild(c); }); return e; }
  function tip(text) { var t = svgEl('title'); t.textContent = text; return t; }
  // remaining points per working day: from the due dates of what is done, the rest still open
  function burn(items, start, days, upto) {
    var total = sum(items), out = [];
    for (var d = 1; d <= upto; d++) {
      var dayDate = new Date(start); var k = 0; while (k < d - 1) { dayDate.setDate(dayDate.getDate() + 1); if (dayDate.getDay() % 6) k++; }
      var left = total - items.filter(function (it) { var dd = mdue(it.due); return it.column === 'Done' && dd && dd <= dayDate; }).reduce(function (a, it) { return a + mpts(it.key); }, 0);
      out.push(left);
    }
    return { total: total, left: out, days: days };
  }
  function burnChart(b, w, hgt) {
    var W = w || 520, H = hgt || 200, L = 34, R = 10, T = 12, B = 26, max = Math.max(1, b.total);
    var x = function (d) { return L + (d - 1) / (b.days - 1) * (W - L - R); }, y = function (v) { return T + (1 - v / max) * (H - T - B); };
    var s = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img', 'aria-label': 'Burndown: ' + b.left[b.left.length - 1] + ' of ' + b.total + ' points left on day ' + b.left.length + ' of ' + b.days, style: "display:block;max-width:" + W + "px;font-family:var(--sc-font,'Fira Sans'),sans-serif" });
    [0, Math.round(max / 2), max].forEach(function (v) { s.appendChild(svgEl('line', { x1: L, x2: W - R, y1: y(v), y2: y(v), stroke: 'var(--sc-work-soft,#eef0f3)' })); var t = svgEl('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--sc-work-muted,#5e6168)' }); t.textContent = v; s.appendChild(t); });
    for (var d = 1; d <= b.days; d++) { var t2 = svgEl('text', { x: x(d), y: H - 8, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--sc-work-muted,#5e6168)' }); t2.textContent = d; s.appendChild(t2); }
    s.appendChild(svgEl('line', { x1: x(1), y1: y(b.total), x2: x(b.days), y2: y(0), stroke: '#9aa0a8', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }, [tip('Ideal: the same share every day')]));
    var pts = b.left.map(function (v, i) { return x(i + 1) + ',' + y(v); }).join(' ');
    s.appendChild(svgEl('polyline', { points: pts, fill: 'none', stroke: 'var(--sc-primary,#3669a5)', 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    b.left.forEach(function (v, i) { s.appendChild(svgEl('circle', { cx: x(i + 1), cy: y(v), r: 4, fill: 'var(--sc-primary,#3669a5)', stroke: '#ffffff', 'stroke-width': 2 }, [tip('Day ' + (i + 1) + ': ' + v + ' points left')])); });
    return s;
  }
  function legend(list) { return h('div', { style: 'display:flex;flex-wrap:wrap;gap:14px;font-size:12px;color:var(--sc-work-text,#3d4047)' }, list.map(function (l) { return h('span', { style: 'display:inline-flex;align-items:center;gap:6px' }, [h('span', { style: l[1] }), l[0]]); })); }
  function goalPill(g) { var c = { Met: ['#e7f3ea', '#1e6b2a'], 'Partly met': ['#fff4de', '#7a4f00'], 'Not met': ['#fcedec', 'var(--sc-accent-deep,#a30000)'], 'On track': ['#e7f3ea', '#1e6b2a'], Behind: ['#fff4de', '#7a4f00'], 'At risk': ['#fcedec', 'var(--sc-accent-deep,#a30000)'] }[g] || ['var(--sc-work-soft,#eef0f3)', 'var(--sc-work-text,#3d4047)']; return pill(g, c[0], c[1]); }

  // --- Current sprint: where it stands, what needs attention, who holds what, then its board
  /* Current sprint (20 November 2026, ADR 0039): what a team needs while the sprint runs, in the order it looks:
     the sprint (name, state, dates, the day it is on, its goal); its burndown, the numbers and what comes next (the
     next daily, the review, the retrospective and the next planning, as Meetings has them) with who is away in the
     sprint (the registry's absences); then the sprint board; then what holds the sprint up: work on hold, late work,
     bugs still open and a column over its limit, each with its work package. Velocity and the sprint report, which look
     back, are on Sprint review. */
  function minNow(q, T, panel) {
    panel.innerHTML = '';
    var D = minTeam(q), run = D.run, items = D.inRun, total = sum(items);
    var doneP = sum(items.filter(function (it) { return it.column === 'Done'; })), reviewL = items.filter(function (it) { return it.column === 'In review'; });
    var b = burn(items, D.start, D.days, D.day), left = b.left[b.left.length - 1], ideal = Math.round(total - total * (D.day - 1) / (D.days - 1));
    var behind = left - ideal, state = behind <= 0 ? 'On track' : behind <= total * 0.25 ? 'Behind' : 'At risk';
    var goal = (q.goals || {})[run[0]] || q.desc;
    var LBL = 'font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)';
    var bar = h('span', { 'aria-hidden': 'true', style: 'display:block;height:6px;border-radius:3px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;flex:1 1 160px;max-width:240px' }, [h('span', { style: 'display:block;height:100%;width:' + (D.day / D.days * 100) + '%;background:var(--sc-primary,#3669a5)' })]);
    // what comes next in the sprint, as Meetings has the events of a team
    var wtxt = JSON.stringify(q.wiki || []), dm = /Daily stand-up at (\d{1,2}):(\d\d), (\d+) minutes/.exec(wtxt);
    var dA = dm ? +dm[1] * 60 + +dm[2] : 570, dB = dA + (dm ? +dm[3] : 15), hm = function (x) { return String(Math.floor(x / 60)).padStart(2, '0') + ':' + String(x % 60).padStart(2, '0'); };
    var nd = new Date(MTODAY); do { nd.setDate(nd.getDate() + 1); } while (!(nd.getDay() % 6));
    var nextRun = (q.sprints || []).filter(function (x) { return md(x[1]) > D.end; })[0];
    var EV = [['Daily stand-up', nd, hm(dA) + ' to ' + hm(dB)], ['Sprint review', D.end, '14:00 to 15:00'], ['Retrospective', D.end, '15:30 to 16:30']];
    if (nextRun) EV.push(['Sprint planning, ' + nextRun[0], md(nextRun[1]), '09:30 to 11:00']);
    var mtHref = 'PfProjectModule' + (location.pathname.match(/\.[a-z]+$/) || ['.html'])[0] + '?p=' + q.id + '&m=meetings';
    var next = h('div', { style: 'display:flex;flex-direction:column;gap:8px;min-width:0;padding:14px 20px 18px', 'data-sprint-next': '' }, [h('span', { style: LBL, text: 'Coming up' })].concat(EV.map(function (e) {
      return h('a', { href: mtHref, 'data-no-link': '', style: 'display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;align-items:baseline;font-size:14px;color:var(--sc-work-ink,#1b1c1d);text-decoration:none' }, [
        h('span', { style: 'color:var(--sc-work-muted,#5e6168)', text: mfmt(e[1], true) }), h('span', { style: 'min-width:0' }, [h('span', { style: 'font-weight:600', text: e[0] }), h('span', { style: 'color:var(--sc-work-muted,#5e6168)', text: ' · ' + e[2] })])]); })));
    var away = (q.absences || []).filter(function (a) { return md(a[1]) <= D.end && md(a[2]) >= D.start; });
    if (away.length) {
      next.appendChild(h('span', { style: LBL + ';margin-top:8px', text: 'Away in this sprint' }));
      away.forEach(function (a) { var r = (q.team || []).filter(function (t) { return t[0] === a[0]; })[0];
        next.appendChild(h('div', { 'data-sprint-away': a[0], style: 'display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;font-size:14px' }, [h('span', { style: 'font-weight:600', text: a[0] }), h('span', { style: 'color:var(--sc-work-muted,#5e6168)', text: (r ? r[1] + ' · ' : '') + a[3] + ' ' + mfmt(md(a[1])) + ' – ' + mfmt(md(a[2])) })])); });
    }
    // the meetings of the sprint in a block of their own (20 November 2026), beside the sprint
    var mtCard = h('section', { 'data-sprint-meetings': '', style: CARD + ';display:flex;flex-direction:column' }, [
      h('div', { style: 'display:flex;align-items:center;gap:12px;padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [h('h2', { style: 'margin:0;font-size:16px;font-weight:700', text: 'Meetings' }), h('span', { style: 'flex:1' }),
        h('a', { href: mtHref, 'data-no-link': '', style: 'font-size:13px;font-weight:600;color:var(--sc-primary,#3669a5);text-decoration:none', text: 'All meetings' })]), next]);
    var nowCard = h('section', { 'data-sprint-now': '', style: CARD + ';display:flex;flex-direction:column' }, [
      h('div', { style: 'display:flex;flex-direction:column;gap:10px;padding:16px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [
        h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px' }, [h('h2', { style: 'margin:0;font-size:20px;font-weight:700', text: run[0] }), goalPill(state),
          h('span', { style: 'font-size:14px;color:var(--sc-work-text,#3d4047)', text: mrange(D.start, D.end) }), h('span', { style: 'flex:1' }),
          h('span', { style: 'display:inline-flex;align-items:center;gap:10px;font-size:13px;color:var(--sc-work-muted,#5e6168);flex:0 1 420px' }, [bar, 'Day ' + D.day + ' of ' + D.days + ' · ' + plural(D.days - D.day, 'working day') + ' left'])]),
        h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;font-size:15px' }, [h('span', { style: LBL, text: 'Sprint goal' }), h('span', { text: goal })])]),
      h('div', { style: 'display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:24px;align-items:start;padding:16px 20px' }, [
        h('div', { style: 'display:flex;flex-direction:column;gap:6px;min-width:0' }, [h('span', { style: LBL, text: 'Burndown' }), burnChart(b, 460, 180), legend([['Points left', 'width:16px;height:3px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Ideal', 'width:16px;height:0;border-top:2px dashed #9aa0a8;display:inline-block']])]),
        h('div', { style: 'display:flex;flex-direction:column;gap:8px;min-width:0' }, [h('span', { style: LBL, text: 'Points' }), facts([
          ['Committed', plural(sum(D.committed), 'point') + ' in ' + plural(D.committed.length, 'work package')],
          ['Done', plural(doneP, 'point') + (total ? ', ' + Math.round(doneP / total * 100) + ' %' : ''), doneP ? null : '#7a4f00'],
          ['In review', reviewL.length ? plural(sum(reviewL), 'point') + ' (' + reviewL.map(function (i) { return i.key; }).join(', ') + ')' : 'nothing'],
          ['Left today', plural(left, 'point') + ', ideal ' + ideal, behind > 0 ? 'var(--sc-accent-deep,#a30000)' : '#1e6b2a'],
          ['Added after start', D.added.length ? plural(sum(D.added), 'point') + ' (' + D.added.map(function (i) { return i.key; }).join(', ') + ')' : 'nothing'],
          ['Velocity', Math.round(D.avg) + ' a sprint; this one ' + (total - Math.round(D.avg) > 0 ? '+' : '') + (total - Math.round(D.avg)), total > D.avg * 1.15 ? '#7a4f00' : null]])]),
        ])]);
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,2.3fr) minmax(300px,1fr);gap:16px;align-items:stretch' }, [nowCard, mtCard]));
    // the sprint board, as before
    var holder = h('div', {}); sprintTab(T, holder);
    Array.prototype.slice.call(holder.children).forEach(function (c) { var t = c.querySelector('h2'); if (t && t.textContent === 'Sprint board') panel.appendChild(c); });
    // what holds the sprint up, each with its work package
    var held = [];
    items.forEach(function (it) {
      if (it.column === 'Done') return;
      var due = mdue(it.due), why = [];
      if (/On hold|Blocked/.test(it.status || '') || it.column === 'On hold') why.push(['On hold', 'var(--sc-accent-deep,#a30000)']);
      if (due && due < MTODAY) why.push(['Late since ' + mfmt(due), 'var(--sc-accent-deep,#a30000)']);
      if (it.type === 'Bug') why.push(['Open bug', '#7a4f00']);
      if (why.length) held.push([it, why]);
    });
    var WIP = { 'In development': 3, 'In review': 2 }, over = Object.keys(WIP).filter(function (c) { return items.filter(function (it) { return it.column === c || (c === 'In development' && /On hold|Blocked/.test(it.status || '')); }).length > WIP[c]; });
    if (held.length || over.length) {
      var GR = 'display:grid;grid-template-columns:64px minmax(0,1fr) 220px 150px 120px;gap:12px;align-items:center;padding:9px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px';
      panel.appendChild(h('section', { 'data-sprint-held': '', style: CARD }, [
        h('div', { style: 'display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 12px;padding:14px 20px' }, [h('h2', { style: 'margin:0;font-size:16px;font-weight:700', text: 'Impediments' }), h('span', { style: 'font-size:13px;color:var(--sc-work-muted,#5e6168)', text: 'work on hold, late work, open bugs and columns over their limit' })])]
        .concat(over.map(function (c) { var n = items.filter(function (it) { return it.column === c; }).length; return h('div', { style: GR }, [h('span', { style: 'color:var(--sc-accent-deep,#a30000);font-weight:700', text: n + ' / ' + WIP[c] }), h('span', { text: c + ' is over its limit of ' + WIP[c] }), h('span'), h('span'), h('span')]); }))
        .concat(held.map(function (x) { var it = x[0]; return h('div', { style: GR, 'data-held': it.key }, [h('a', { href: OPT.itemHref(it.key), 'data-no-link': '', style: 'font-weight:700;color:var(--sc-primary,#3669a5);text-decoration:none', text: it.key }), h('span', { style: 'min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: it.title }),
          h('span', { style: 'display:flex;flex-wrap:wrap;gap:4px' }, x[1].map(function (w) { return pill(w[0], w[1] === 'var(--sc-accent-deep,#a30000)' ? '#fcedec' : '#fff4de', w[1]); })), h('span', { style: 'font-size:13px', text: it.assignee || 'Unassigned' }), h('span', { style: 'font-size:13px;color:var(--sc-work-text,#3d4047)', text: it.status || it.column })]); }))));
    }
  }

  /* --- Sprint review (20 November 2026, ADR 0039): every review the team held, newest first, from the registry (reviews):
     when and where, who led it and which departments came, the sprint goal and whether it was met, the points done of
     those committed and what carried over (sprintHistory), what was shown, the feedback of the guests and the decisions
     for the backlog, each with the work package it is about. */
  function minReviews(q, panel) {
    panel.innerHTML = '';
    var WDF = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    var key = function (k) { var it = OPT.item(k); return it ? h('a', { href: OPT.itemHref(k), 'data-no-link': '', title: k + ' ' + it.title, style: 'flex:none;font-weight:700;color:var(--sc-primary,#3669a5);text-decoration:none', text: k }) : h('span', { text: k }); };
    var head = function (t) { return h('div', { style: 'padding:10px 20px 6px;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text: t }); };
    var line = function (kids) { return h('div', { style: 'display:flex;align-items:baseline;gap:12px;padding:6px 20px;font-size:14px;line-height:1.45' }, kids); };
    q.reviews.slice().sort(function (a, b) { return b.date < a.date ? -1 : 1; }).forEach(function (r) {
      var x = (q.sprintHistory || []).filter(function (y) { return y[0] === r.for; })[0] || [], d = md(r.date);
      var carried = (x[7] || []).filter(function (k) { return OPT.item(k); });
      var sec = h('section', { style: CARD, 'data-review': r.for });
      sec.appendChild(h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:14px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [
        h('h2', { style: 'margin:0;font-size:16px;font-weight:700', text: 'Sprint review, ' + r.for }),
        h('span', { style: 'font-size:13px;color:var(--sc-work-muted,#5e6168)', text: WDF[d.getDay()] + ' ' + d.getDate() + ' ' + MMOF[d.getMonth()] + ', ' + r.time + ' to ' + r.end + ' · ' + r.place }),
        x[5] ? goalPill(x[5]) : null, h('span', { style: 'flex:1' }),
        h('span', { style: 'font-size:13px;color:var(--sc-work-text,#3d4047)', text: 'Led by ' + r.by + ' · with ' + r.guests.join(' and ') })]));
      sec.appendChild(h('div', { style: 'display:flex;flex-direction:column;gap:6px;padding:12px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)' }, [
        h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;font-size:14px' }, [h('span', { style: 'font-size:12px;font-weight:600;color:var(--sc-work-muted,#5e6168);text-transform:uppercase;letter-spacing:.06em', text: 'Sprint goal' }), h('span', { text: x[6] || '' })]),
        h('div', { style: 'display:flex;flex-wrap:wrap;gap:4px 18px;font-size:13px;color:var(--sc-work-text,#3d4047)' }, [
          h('span', { text: (x[4] !== undefined ? x[4] + ' of ' + plural(x[3], 'point') + ' done' : '') + (x[1] ? ' · ' + mrange(md(x[1]), md(x[2])) : '') }),
          h('span', {}, carried.length ? ['Carried over: '].concat(carried.reduce(function (a, k, i) { if (i) a.push(', '); a.push(key(k)); return a; }, [])) : ['Nothing carried over'])])]));
      var cols = h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);border-bottom:1px solid var(--sc-work-soft,#eef0f3)' });
      var shown = h('div', { style: 'padding-bottom:8px' }, [head('Shown')].concat(r.shown.map(function (z) { return line([h('span', { style: 'flex:1;min-width:0', text: z[0] }), key(z[1])]); })));
      var fb = h('div', { style: 'padding-bottom:8px;border-left:1px solid var(--sc-work-soft,#eef0f3)' }, [head('Feedback')].concat(r.feedback.map(function (z) { return line([h('span', { style: 'flex:1;min-width:0' }, [z[0], h('span', { style: 'color:var(--sc-work-muted,#5e6168)', text: ' · ' + z[1] })]), key(z[2])]); })));
      cols.appendChild(shown); cols.appendChild(fb); sec.appendChild(cols);
      sec.appendChild(head('Decisions for the backlog'));
      r.decisions.forEach(function (z) {
        var it = OPT.item(z[1]) || {};
        sec.appendChild(h('div', { style: 'display:grid;grid-template-columns:70px minmax(0,1fr) minmax(0,1.2fr) 140px 120px;gap:12px;align-items:baseline;padding:7px 20px;border-top:1px solid #f3f4f6;font-size:14px' }, [
          key(z[1]), h('span', { text: z[0] }), h('span', { style: 'color:var(--sc-work-muted,#5e6168);overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: it.title || '' }),
          h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: it.assignee || 'Unassigned' }), h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: it.status || '' })]));
      });
      sec.appendChild(h('div', { style: 'height:8px' }));
      panel.appendChild(sec);
    });
    // how the sprints went, after the reviews (20 November 2026): velocity and the report of a sprint
    if (q.sprintHistory && q.sprints) minReports(q, panel, ['velocity', 'report']);
  }

  // --- Coming sprints: what is planned, how it compares with the velocity, and what follows after the break
  function minPlan(q, panel) {
    panel.innerHTML = '';
    var D = minTeam(q), avg = D.avg, ahead = q.sprints.filter(function (s) { return s[3] === 'In planning'; });
    ahead.forEach(function (s) {
      var list = D.all.filter(function (it) { return it.sprint === s[0]; }), p = sum(list), a = md(s[1]), e = md(s[2]);
      var over = p - Math.round(avg), wd = workdays(new Date(MTODAY.getTime() + 864e5), a) - 1;
      var unassigned = list.filter(function (it) { return !it.assignee; });
      var scale = Math.max(p, avg) * 1.15 || 1;
      var meter = h('span', { role: 'img', 'aria-label': p + ' points planned against an average velocity of ' + Math.round(avg), style: 'position:relative;display:block;height:10px;border-radius:5px;background:var(--sc-work-soft,#eef0f3);flex:1 1 200px' }, [
        h('span', { style: 'position:absolute;left:0;top:0;bottom:0;border-radius:5px;width:' + (p / scale * 100) + '%;background:' + (over > 2 ? '#c98a12' : 'var(--sc-primary,#3669a5)') }),
        h('span', { title: 'Average velocity ' + Math.round(avg), style: 'position:absolute;top:-4px;bottom:-4px;width:2px;background:var(--sc-work-ink,#1b1c1d);left:calc(' + (avg / scale * 100) + '% - 1px)' })]);
      var checks = [[true, 'Sprint goal set'], [list.every(function (it) { return mpts(it.key); }), 'Every work package estimated'], [!unassigned.length, unassigned.length ? unassigned.map(function (i) { return i.key; }).join(', ') + ' without an assignee' : 'Every work package assigned'], [over <= 2, over > 2 ? plural(over, 'point') + ' more than the team usually does' : 'Fits the velocity']];
      var tbl = h('table', { style: 'width:100%;border-collapse:collapse;font-size:14px' }, [h('tbody', {}, list.map(function (it) {
        return h('tr', { style: 'border-top:1px solid var(--sc-work-soft,#eef0f3)' }, [h('td', { style: 'padding:8px 10px 8px 20px;width:70px' }, [h('a', { href: OPT.itemHref(it.key), 'data-no-link': '', style: 'font-weight:700;color:var(--sc-primary,#3669a5);text-decoration:none', text: it.key })]),
          h('td', { style: 'padding:8px 10px', text: it.title }), h('td', { style: 'padding:8px 10px;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:' + (TYPEC[it.type] || 'var(--sc-work-muted,#5e6168)'), text: it.type }),
          h('td', { style: 'padding:8px 10px;color:' + (it.assignee ? 'var(--sc-work-ink,#1b1c1d)' : 'var(--sc-accent-deep,#a30000)'), text: it.assignee || 'Unassigned' }), h('td', { style: 'padding:8px 20px 8px 10px;text-align:right;white-space:nowrap', text: plural(mpts(it.key), 'point') })]); }))]);
      panel.appendChild(h('section', { style: CARD }, [
        h('div', { style: 'display:flex;flex-direction:column;gap:12px;padding:16px 20px' }, [
          h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px' }, [h('h2', { style: 'margin:0;font-size:18px;font-weight:700', text: s[0] }), pill('In planning', 'var(--sc-work-soft,#eef0f3)', 'var(--sc-work-text,#3d4047)'), h('span', { style: 'font-size:14px;color:var(--sc-work-text,#3d4047)', text: mrange(a, e) }), h('span', { style: MUTED, text: 'starts in ' + plural(wd, 'working day') }), h('span', { style: 'flex:1' }), h('a', { href: 'PfProjectModule' + (location.pathname.indexOf('.dc.html') !== -1 ? '.dc.html' : '.html') + '?p=' + q.id + '&m=backlogs', style: 'font-size:14px;font-weight:600;color:var(--sc-primary,#3669a5);text-decoration:none', text: 'Plan in Backlogs' })]),
          h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;font-size:15px' }, [h('span', { style: 'font-size:13px;font-weight:700;color:var(--sc-work-muted,#5e6168);text-transform:uppercase;letter-spacing:.05em', text: 'Sprint goal' }), h('span', { text: (q.goals || {})[s[0]] || 'Not set yet' })]),
          h('div', { style: 'display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;font-size:14px' }, [h('span', { style: 'min-width:150px;font-weight:600', text: plural(p, 'point') + ' planned' }), meter, h('span', { style: 'color:' + (over > 2 ? '#7a4f00' : 'var(--sc-work-text,#3d4047)'), text: 'average ' + Math.round(avg) + (over > 2 ? ', ' + over + ' over' : '') })]),
          h('ul', { style: 'margin:0;padding:0;list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:13px' }, checks.map(function (c) { return h('li', { style: 'display:inline-flex;align-items:center;gap:6px;color:' + (c[0] ? '#1e6b2a' : '#7a4f00') }, [h('span', { 'aria-hidden': 'true', text: c[0] ? '✓' : '!' }), c[1]]); }))]),
        tbl]));
    });
    // after the planned sprints: the break, and the buckets at the velocity of the team
    var last = md(ahead.length ? ahead[ahead.length - 1][2] : D.run[2]), next = new Date(last); next.setDate(next.getDate() + 3);
    var breakNote = null;
    // a break of the team in the registry (its Christmas break) moves the next sprint to the Monday after it
    (q.breaks || []).forEach(function (bk) { var a = md(bk[1]), e = md(bk[2]); if (next >= a && next <= e) { breakNote = bk[0] + ' from ' + mfmt(a, true) + ' to ' + mfmt(e, true); next = new Date(e); next.setDate(next.getDate() + 1); while (next.getDay() !== 1) next.setDate(next.getDate() + 1); } });
    var buckets = (q.buckets || []).map(function (bk, i) { var list = D.all.filter(function (it) { return !it.sprint && (it.bucket === bk[0] || (!it.bucket && i === 0)) && it.column !== 'Done'; }); return [bk[0], sum(list), list.length]; }).filter(function (x) { return x[1]; });
    var cum = 0, n0 = (+(ahead.length ? ahead[ahead.length - 1][0] : D.run[0]).replace(/\D/g, '')) + 1, rowsF = [];

    // the feature a bucket's work packages belong to, when they share one, with its due date
    function featOf(name) { var ps = []; D.all.forEach(function (it) { if (!it.sprint && it.bucket === name && it.parent && ps.indexOf(it.parent) === -1) ps.push(it.parent); }); var f = ps.length === 1 && OPT.item(ps[0]); return f && f.due ? [f.key, f.due] : null; }
    buckets.forEach(function (bk) {
      var from = Math.floor(cum / avg), to = Math.ceil((cum + bk[1]) / avg) - 1; cum += bk[1];
      var sEnd = new Date(next); sEnd.setDate(sEnd.getDate() + to * 14 + 11);
      var f = featOf(bk[0]), late = false;
      if (f) { var m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(f[1]), endOf = m ? new Date(+m[2], MMO.indexOf(m[1]) + 1, 0) : mdue(f[1]); late = !!endOf && sEnd > endOf; }
      rowsF.push(h('tr', { style: 'border-top:1px solid var(--sc-work-soft,#eef0f3)' }, [h('td', { style: 'padding:9px 10px 9px 20px;font-weight:600', text: bk[0] }), h('td', { style: 'padding:9px 10px', text: plural(bk[2], 'work package') + ', ' + plural(bk[1], 'point') }),
        h('td', { style: 'padding:9px 10px', text: 'Sprint ' + (n0 + from) + (to > from ? ' to ' + (n0 + to) : '') }), h('td', { style: 'padding:9px 10px', text: 'done by ' + mfmt(sEnd, true) }),
        h('td', { style: 'padding:9px 20px 9px 10px;color:' + (late ? 'var(--sc-accent-deep,#a30000)' : '#1e6b2a') }, [f ? (late ? 'After ' + f[0] + "'s due date, " + f[1] : 'Before ' + f[0] + "'s due date, " + f[1]) : ''])]));
    });
    var afterSec = section('After ' + (ahead.length ? ahead[ahead.length - 1][0] : D.run[0]), (breakNote ? breakNote + '; ' : '') + 'Sprint ' + n0 + ' starts ' + mfmt(next, true) + '. The backlog buckets at ' + Math.round(avg) + ' points a sprint, the velocity of the last sprints:',
      h('table', { style: 'width:100%;border-collapse:collapse;font-size:14px' }, [h('tbody', {}, rowsF)]));
    panel.appendChild(afterSec);
    minReports(q, panel, ['goals']);
  }

  // --- Reports: velocity, say and do, goals, and the report of a sprint
  // parts: 'velocity', 'goals', 'report' (15 November 2026: no Reports tab; velocity and burndowns under Current sprint,
  // the sprints and their goals under Coming sprints)
  function minReports(q, panel, parts) {
    var want = function (k) { return !parts || parts.indexOf(k) !== -1; };
    var D = minTeam(q), runTotal = sum(D.inRun), runDone = sum(D.inRun.filter(function (it) { return it.column === 'Done'; }));
    var rows = D.hist.map(function (x) { return { name: x[0], a: md(x[1]), e: md(x[2]), c: x[3], d: x[4], goal: x[5], text: x[6], carried: x[7] || [] }; });
    rows.push({ name: D.run[0], a: D.start, e: D.end, c: runTotal, d: runDone, goal: 'Running', text: (q.goals || {})[D.run[0]] || '', carried: [], running: true });
    // velocity: committed and done per sprint, the average as a line
    var W = 560, H = 220, L = 34, B = 28, T = 14, max = Math.max.apply(null, rows.map(function (r) { return r.c; })) * 1.2, bw = (W - L - 10) / rows.length;
    var y = function (v) { return T + (1 - v / max) * (H - T - B); };
    var s = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + H, width: '100%', role: 'img', 'aria-label': 'Velocity per sprint', style: "display:block;max-width:" + W + "px;font-family:var(--sc-font,'Fira Sans'),sans-serif" });
    [0, 5, 10].concat(max > 15 ? [15] : []).forEach(function (v) { s.appendChild(svgEl('line', { x1: L, x2: W - 10, y1: y(v), y2: y(v), stroke: 'var(--sc-work-soft,#eef0f3)' })); var t = svgEl('text', { x: L - 6, y: y(v) + 4, 'text-anchor': 'end', 'font-size': 11, fill: 'var(--sc-work-muted,#5e6168)' }); t.textContent = v; s.appendChild(t); });
    rows.forEach(function (r, i) {
      var x0 = L + i * bw + bw * 0.18, w = bw * 0.3;
      s.appendChild(svgEl('rect', { x: x0, y: y(r.c), width: w, height: y(0) - y(r.c), rx: 3, fill: '#b5cdea' }, [tip(r.name + ': ' + r.c + ' points committed')]));
      s.appendChild(svgEl('rect', { x: x0 + w + 4, y: y(r.d), width: w, height: Math.max(0, y(0) - y(r.d)), rx: 3, fill: r.running ? 'none' : 'var(--sc-primary,#3669a5)', stroke: r.running ? 'var(--sc-primary,#3669a5)' : 'none', 'stroke-dasharray': r.running ? '3 3' : null }, [tip(r.name + ': ' + r.d + ' points done' + (r.running ? ' so far' : ''))]));
      [[x0 + w / 2, r.c], [x0 + w * 1.5 + 4, r.d]].forEach(function (p2) { var t = svgEl('text', { x: p2[0], y: y(p2[1]) - 4, 'text-anchor': 'middle', 'font-size': 11, fill: 'var(--sc-work-text,#3d4047)' }); t.textContent = p2[1]; s.appendChild(t); });
      var lb = svgEl('text', { x: L + i * bw + bw / 2, y: H - 8, 'text-anchor': 'middle', 'font-size': 12, fill: 'var(--sc-work-ink,#1b1c1d)' }); lb.textContent = r.name + (r.running ? ' (now)' : ''); s.appendChild(lb);
    });
    s.appendChild(svgEl('line', { x1: L, x2: W - 10, y1: y(D.avg), y2: y(D.avg), stroke: 'var(--sc-work-ink,#1b1c1d)', 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }, [tip('Average velocity ' + Math.round(D.avg * 10) / 10)]));
    var vel = h('div', { style: 'display:grid;grid-template-columns:minmax(0,3fr) minmax(240px,2fr);gap:24px;padding:16px 20px;align-items:start' }, [
      h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, [s, legend([['Committed', 'width:12px;height:12px;border-radius:3px;background:#b5cdea;display:inline-block'], ['Done', 'width:12px;height:12px;border-radius:3px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Average done, ' + Math.round(D.avg * 10) / 10, 'width:16px;height:0;border-top:2px dashed var(--sc-work-ink,#1b1c1d);display:inline-block']])]),
      facts([['Average velocity', Math.round(D.avg * 10) / 10 + ' points a sprint'], ['Trend', rows.length > 2 && D.hist[D.hist.length - 1][4] > D.hist[0][4] ? 'Up, from ' + D.hist[0][4] + ' to ' + D.hist[D.hist.length - 1][4] + ' points' : 'Steady'],
        ['Say / do', Math.round(D.hist.reduce(function (a, x) { return a + x[4]; }, 0) / D.hist.reduce(function (a, x) { return a + x[3]; }, 0) * 100) + ' % of what was committed was done'],
        ['Goals', D.hist.filter(function (x) { return x[5] === 'Met'; }).length + ' of ' + D.hist.length + ' met'], [D.run[0], runTotal + ' points committed, ' + (runTotal > D.avg * 1.15 ? 'more than the average' : 'about the average'), runTotal > D.avg * 1.15 ? '#7a4f00' : null]])]);
    if (want('velocity')) panel.appendChild(section('Velocity', 'Story points committed and done per sprint; ' + D.run[0] + ' is still running', vel));
    // the sprints, one row each
    var tb = h('tbody', {}, rows.slice().reverse().map(function (r) {
      var sd = r.c ? Math.round(r.d / r.c * 100) : 0;
      return h('tr', { style: 'border-top:1px solid var(--sc-work-soft,#eef0f3);vertical-align:top' }, [
        h('td', { style: 'padding:10px 10px 10px 20px;white-space:nowrap' }, [h('span', { style: 'display:flex;flex-direction:column;line-height:1.3' }, [h('strong', { text: r.name }), h('span', { style: 'font-size:12px;color:var(--sc-work-muted,#5e6168)', text: mrange(r.a, r.e) })])]),
        h('td', { style: 'padding:10px', text: r.text }),
        h('td', { style: 'padding:10px;text-align:right;white-space:nowrap', text: r.c + ' / ' + r.d }),
        h('td', { style: 'padding:10px;text-align:right;white-space:nowrap;color:' + (r.running ? 'var(--sc-work-muted,#5e6168)' : sd >= 85 ? '#1e6b2a' : '#7a4f00'), text: r.running ? 'running' : sd + ' %' }),
        h('td', { style: 'padding:10px' }, [goalPill(r.running ? 'Running' : r.goal)]),
        h('td', { style: 'padding:10px 20px 10px 10px;font-size:13px;color:var(--sc-work-text,#3d4047)', text: r.carried.length ? 'Carried over: ' + r.carried.join(', ') : '–' })]); }));
    if (want('goals')) panel.appendChild(section('Sprints and their goals', 'Committed / done in story points, say / do, and whether the goal was met', h('div', { style: 'overflow-x:auto' }, [h('table', { style: 'width:100%;border-collapse:collapse;font-size:14px' }, [
      h('thead', {}, [h('tr', { style: 'background:#fafbfc;color:var(--sc-work-muted,#5e6168);font-size:13px;text-align:left' }, [['Sprint', 'padding:10px 10px 10px 20px'], ['Goal', 'padding:10px'], ['Committed / done', 'padding:10px;text-align:right'], ['Say / do', 'padding:10px;text-align:right'], ['Result', 'padding:10px'], ['Carried over', 'padding:10px 20px 10px 10px']].map(function (c) { return h('th', { style: c[1] + ';font-weight:700', text: c[0] }); }))]), tb])])));
    // the report of one sprint: the running one or the last closed one, with its burndown and its work packages
    var pick = load('min-rep-' + q.id, D.hist.length ? D.hist[D.hist.length - 1][0] : D.run[0]), host = h('div', {});
    var withItems = [D.hist.length ? D.hist[D.hist.length - 1][0] : null, D.run[0]].filter(Boolean);
    function draw() {
      host.innerHTML = '';
      var isRun = pick === D.run[0], hs = D.hist.filter(function (x) { return x[0] === pick; })[0];
      var a = isRun ? D.start : md(hs[1]), e = isRun ? D.end : md(hs[2]), days = workdays(a, e);
      var list = D.all.filter(function (it) { return it.sprint === pick; }).concat(hs ? (hs[7] || []).map(function (k) { return OPT.item(k); }).filter(Boolean).map(function (o) { var c = {}; for (var f in o) c[f] = o[f]; c.column = 'Carried over'; return c; }) : []);
      var b = burn(list.filter(function (it) { return it.column !== 'Carried over'; }).concat(list.filter(function (it) { return it.column === 'Carried over'; })), a, days, isRun ? D.day : days);
      var groups = [['Done', list.filter(function (it) { return it.column === 'Done'; })], ['Carried over to the next sprint', list.filter(function (it) { return it.column === 'Carried over'; })], ['Not done yet', list.filter(function (it) { return it.column !== 'Done' && it.column !== 'Carried over'; })]];
      host.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,3fr) minmax(260px,2fr);gap:24px;padding:16px 20px;align-items:start' }, [
        h('div', { style: 'display:flex;flex-direction:column;gap:8px' }, [h('strong', { style: 'font-size:14px', text: 'Burndown, ' + pick }), burnChart(b), legend([['Points left', 'width:16px;height:3px;background:var(--sc-primary,#3669a5);display:inline-block'], ['Ideal', 'width:16px;height:0;border-top:2px dashed #9aa0a8;display:inline-block']])]),
        h('div', { style: 'display:flex;flex-direction:column;gap:12px' }, groups.filter(function (g) { return g[1].length; }).map(function (g) {
          return h('div', { style: 'display:flex;flex-direction:column;gap:4px' }, [h('span', { style: 'font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;color:var(--sc-work-muted,#5e6168)', text: g[0] + ' · ' + plural(sum(g[1]), 'point') })].concat(g[1].map(function (it) {
            return h('a', { href: OPT.itemHref(it.key), 'data-no-link': '', style: 'display:flex;gap:8px;align-items:baseline;padding:4px 0;color:var(--sc-work-ink,#1b1c1d);text-decoration:none;font-size:14px;border-top:1px solid #f1f2f4' }, [h('strong', { style: 'flex:none;width:50px;color:var(--sc-primary,#3669a5)', text: it.key }), h('span', { style: 'flex:1 1 auto;min-width:0', text: it.title }), h('span', { style: 'flex:none;color:var(--sc-work-muted,#5e6168);font-size:13px', text: plural(mpts(it.key), 'point') })]); }))); }))]));
    }
    var sel = h('select', { 'aria-label': 'Which sprint', style: "height:36px;border:1px solid var(--sc-work-field,#828a95);border-radius:8px;padding:0 8px;font:400 14px var(--sc-font,'Fira Sans'),sans-serif", onchange: function () { pick = this.value; save('min-rep-' + q.id, pick); draw(); } },
      withItems.map(function (n) { var o = h('option', { value: n, text: n + (n === D.run[0] ? ', running' : '') }); if (n === pick) o.selected = true; return o; }));
    if (withItems.indexOf(pick) === -1) pick = D.run[0];
    draw();
    if (want('report')) panel.appendChild(section('Sprint report', 'The burndown and the work packages of a sprint: the last one, or the one running', host, sel));
  }

  // ------------------------------------------------------------------ the PI planner of a ministry release train (16 November 2026)
  // From the train's PI in the registry (Migration program): its iterations, objectives (work packages of its teams),
  // confidence votes, the sprints of its teams and projects, predictability from earlier PIs and its risks in ROAM.
  function piNow(P) { var i = P.iters.map(function (x) { return md(x[1]) <= MTODAY && MTODAY <= md(x[2]); }).indexOf(true); return i; }
  function minPiTab(q, panel) {
    panel.innerHTML = '';
    var P = q.pi, now = piNow(P), teams = OPT.subprojects(q.id).filter(function (t) { return /team/i.test(t.kind); });
    var it = h('div', { style: 'display:grid;grid-template-columns:repeat(' + P.iters.length + ',minmax(0,1fr));gap:8px;padding:14px 20px' }, P.iters.map(function (x, i) {
      return h('div', { style: 'padding:10px;border-radius:8px;border:1px solid ' + (i === now ? 'var(--sc-primary,#3669a5)' : 'var(--sc-work-line,#e4e6ea)') + ';background:' + (i === now ? '#f4f8fc' : x[0] === 'IP' ? '#fafbfc' : '#ffffff') }, [h('strong', { text: x[0] }), h('div', { style: MUTED, text: mfmt(md(x[1])) + ' to ' + mfmt(md(x[2])) }), h('div', { style: 'font-size:12px;color:' + (i === now ? 'var(--sc-primary-deep,#234a78)' : 'var(--sc-work-muted,#5e6168)'), text: i === now ? 'Now' : i < now ? 'Done' : x[0] === 'IP' ? 'Innovation, planning, Christmas' : 'System demo at the end' })]);
    }));
    panel.appendChild(section(P.name + ', ' + P.theme.toLowerCase(), mfmt(md(P.start)) + ' to ' + mfmt(md(P.end)) + ' · ' + (P.iters.length - 1) + ' iterations of two weeks and an innovation and planning iteration · the teams plan their sprints inside it', it));
    // objectives: work packages of the train and its teams, with the business value planned at PI planning
    var ob = h('div', {});
    ob.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 190px 110px 80px 90px;gap:12px;padding:8px 20px;background:#fafbfc;font-size:13px;font-weight:700;color:var(--sc-work-muted,#5e6168)' }, ['Objective', 'Team', 'State', 'Planned BV', 'Actual BV'].map(function (t, i) { return h('span', { style: i > 2 ? 'text-align:right' : '', text: t }); })));
    P.objectives.forEach(function (o) {
      var w = OPT.item(o[0]) || {}, team = OPT.project(o[1]) || {};
      ob.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 190px 110px 80px 90px;gap:12px;align-items:center;padding:9px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [
        h('span', { style: 'display:flex;flex-direction:column;gap:2px;min-width:0' }, [h('span', { style: 'display:flex;gap:8px;align-items:baseline;min-width:0' }, [o[4] ? pill('stretch', 'var(--sc-work-soft,#eef0f3)', 'var(--sc-work-text,#3d4047)') : null, h('span', { style: 'flex:none;white-space:nowrap' }, [wiLink(o[0])]), h('span', { style: 'min-width:0', text: w.title || '' })]), h('span', { style: MUTED, text: w.due ? 'Due ' + (md(w.due) ? mfmt(md(w.due)) : w.due) : '' })]),
        h('span', { style: 'display:flex;align-items:center;gap:8px;color:var(--sc-work-text,#3d4047);min-width:0' }, [team.id && OPT.pmIcon ? h('span', { style: 'flex:none;display:inline-flex', html: OPT.pmIcon(team, 18) }) : null, h('span', { text: team.name || '' })]), h('span', { style: 'font-size:13px', text: w.column || '' }),
        h('span', { style: 'text-align:right', text: String(o[2]) }), h('span', { style: 'text-align:right;color:' + (o[3] === null ? 'var(--sc-work-muted,#5e6168)' : o[3] >= o[2] ? '#1e6b2a' : '#7a4f00'), text: o[3] === null ? (w.column === 'Done' ? '–' : 'at the demo') : String(o[3]) })]));
    });
    var votes = load('min-votes-' + q.id, P.votes), vote = h('div', { style: 'padding:14px 20px;display:flex;flex-direction:column;gap:10px' });
    teams.forEach(function (t) {
      var v = votes[t.id], row = h('div', { style: 'display:flex;align-items:center;gap:8px;font-size:14px' }, [h('strong', { style: 'width:140px', text: t.name })]);
      [1, 2, 3, 4, 5].forEach(function (n) { row.appendChild(h('button', { type: 'button', 'aria-pressed': String(v === n), 'aria-label': t.name + ' votes ' + n, style: 'width:32px;height:32px;border-radius:16px;border:1px solid ' + (v === n ? 'var(--sc-primary-deep,#234a78)' : '#d6d9de') + ';background:' + (v === n ? 'var(--sc-primary-deep,#234a78)' : '#ffffff') + ";color:" + (v === n ? '#ffffff' : 'var(--sc-work-ink,#1b1c1d)') + ";font:700 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer", text: String(n), onclick: function () { votes[t.id] = n; save('min-votes-' + q.id, votes); minPiTab(q, panel); } })); });
      vote.appendChild(row);
    });
    var vs = teams.map(function (t) { return votes[t.id]; }).filter(Boolean), avgV = vs.reduce(function (a, b) { return a + b; }, 0) / (vs.length || 1);
    vote.appendChild(h('span', { style: 'font-size:14px;color:' + (avgV < 3 ? 'var(--sc-accent-deep,#a30000)' : '#1e6b2a'), text: 'Average ' + avgV.toFixed(1) + (avgV < 3 ? ': below 3, plan again' : ': the train commits to the PI') }));
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,2.4fr) minmax(320px,1fr);gap:16px;align-items:start' }, [section('PI objectives', 'The work packages the train committed to, with the business value planned at PI planning; actual at the system demo', ob), section('Confidence vote', 'Fist of five per team, at the end of PI planning', vote)]));
  }
  /* Team cadence (20 November 2026, ADR 0039): the iterations of the PI across the top, a row per team and project with its
     icon, kind and rhythm, its sprints or stages as bars inside the iterations, the running one green, the red line
     today; drawn in HTML so its type keeps its size on any screen. */
  function minCadenceTab(q, panel) {
    panel.innerHTML = '';
    var P = q.pi, start = md(P.start), end = md(P.end), endX = new Date(end.getTime() + 864e5), span = endX - start;
    var X = function (d) { return Math.max(0, Math.min(100, (d - start) / span * 100)); };
    var rows = OPT.subprojects(q.id).filter(function (t) { return (t.sprints || []).length; });
    var LBL = 240, wrap = h('div', { style: 'padding:14px 20px 18px;display:flex;flex-direction:column;gap:6px', 'data-cadence': '' });
    var head = h('div', { style: 'display:flex;align-items:stretch;gap:12px' }, [h('div', { style: 'flex:none;width:' + LBL + 'px' })]);
    var htrack = h('div', { style: 'flex:1;min-width:0;position:relative;height:44px' });
    P.iters.forEach(function (x) { var a = md(x[1]), b = new Date(md(x[2]).getTime() + 3 * 864e5); var L = X(a), W = X(b > endX ? endX : b) - L;
      htrack.appendChild(h('div', { style: 'position:absolute;top:0;bottom:0;left:' + L + '%;width:calc(' + W + '% - 4px);box-sizing:border-box;padding:4px 8px;border-radius:6px;background:' + (x[0] === 'IP' ? '#eceef1' : '#e8eef7') + ';overflow:hidden;white-space:nowrap' }, [h('div', { style: 'font-size:13px;font-weight:700;color:var(--sc-primary-deep,#234a78)', text: x[0] }), h('div', { style: 'font-size:12px;color:var(--sc-work-muted,#5e6168)', text: mfmt(a) + ' – ' + mfmt(md(x[2])) })])); });
    head.appendChild(htrack); wrap.appendChild(head);
    var body = h('div', { style: 'position:relative;display:flex;flex-direction:column;gap:6px' });
    rows.forEach(function (t) {
      var list = t.sprints.slice(), run = list.filter(function (s) { return s[3] === 'Running' && s[1]; })[0];
      // earlier sprints of a Scrum team, back to the start of the PI, counted down from the one running
      if (run && !t.cadence) { var n = +run[0].replace(/\D/g, ''), a0 = md(run[1]); for (var k = 1; ; k++) { var b0 = new Date(a0); b0.setDate(b0.getDate() - 14 * k); if (b0 < start) break; var e0 = new Date(b0); e0.setDate(e0.getDate() + 11); if (!list.some(function (s) { return s[0] === 'Sprint ' + (n - k); })) list.push(['Sprint ' + (n - k), b0.getFullYear() + '-' + ('0' + (b0.getMonth() + 1)).slice(-2) + '-' + ('0' + b0.getDate()).slice(-2), e0.getFullYear() + '-' + ('0' + (e0.getMonth() + 1)).slice(-2) + '-' + ('0' + e0.getDate()).slice(-2), 'Closed']); } }
      var rhythm = t.cadence === 'stages' ? 'PRINCE2 · management stages' : t.cadence === 'kanban' ? 'Kanban · weekly replenishment' : (t.way || 'Scrum') + ' · sprints of 2 weeks';
      var who = h('div', { style: 'flex:none;width:' + LBL + 'px;display:flex;align-items:center;gap:10px;min-width:0' }, [OPT.pmIcon ? h('span', { style: 'flex:none;display:inline-flex', html: OPT.pmIcon(t, 24) }) : null,
        h('span', { style: 'display:flex;flex-direction:column;min-width:0;line-height:1.3' }, [h('strong', { style: 'font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', text: t.name }), h('span', { style: 'font-size:12px;color:var(--sc-work-muted,#5e6168)', text: rhythm })])]);
      var track = h('div', { style: 'flex:1;min-width:0;position:relative;height:40px;border-radius:6px;background:#fafbfc' });
      list.forEach(function (s2) { var a2 = md(s2[1]), e2 = md(s2[2]); if (!a2 || !e2 || e2 < start || a2 > end) return;
        var L = X(new Date(Math.max(a2, start))), R = X(new Date(Math.min(e2.getTime() + 864e5 * 3, endX))), runNow = s2[3] === 'Running';
        track.appendChild(h('div', { title: t.name + ': ' + s2[0] + ', ' + mfmt(a2) + ' to ' + mfmt(e2), 'data-cadence-sprint': s2[0], style: 'position:absolute;top:5px;bottom:5px;left:' + L + '%;width:calc(' + (R - L) + '% - 4px);box-sizing:border-box;display:flex;align-items:center;padding:0 8px;border-radius:5px;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;border:1px solid ' + (runNow ? '#538b28' : s2[3] === 'Closed' ? '#d6d9de' : '#9aa0a8') + ';background:' + (runNow ? '#e3f1e6' : s2[3] === 'Closed' ? 'var(--sc-work-chip,#f0f1f3)' : '#ffffff') + ';color:' + (s2[3] === 'Closed' ? 'var(--sc-work-muted,#5e6168)' : 'var(--sc-work-ink,#1b1c1d)') + ';font-weight:' + (runNow ? 600 : 400), text: s2[0].replace(/: .*/, '') })); });
      body.appendChild(h('div', { style: 'display:flex;align-items:center;gap:12px' }, [who, track]));
    });
    if (MTODAY >= start && MTODAY <= end) body.appendChild(h('div', { 'aria-hidden': 'true', style: 'position:absolute;top:0;bottom:0;left:calc(' + (LBL + 12) + 'px + (100% - ' + (LBL + 12) + 'px) * ' + (X(new Date(MTODAY.getTime() + 864e5 / 2)) / 100) + ');width:2px;margin-left:-1px;background:#cf222e;pointer-events:none' }));
    wrap.appendChild(body);
    wrap.appendChild(legend([['Running sprint', 'width:16px;height:10px;border-radius:3px;border:1px solid #538b28;background:#e3f1e6;display:inline-block'], ['Done', 'width:16px;height:10px;border-radius:3px;border:1px solid #d6d9de;background:var(--sc-work-chip,#f0f1f3);display:inline-block'], ['Planned', 'width:16px;height:10px;border-radius:3px;border:1px solid #9aa0a8;background:#ffffff;display:inline-block'], ['Today', 'width:2px;height:12px;background:#cf222e;display:inline-block']]));
    var notes = h('div', {}, rows.map(function (t) { var run = t.sprints.filter(function (s) { return s[3] === 'Running'; })[0];
      return h('div', { style: 'display:grid;grid-template-columns:180px minmax(0,1fr) 220px;gap:12px;padding:8px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [h('strong', { text: t.name }), h('span', { style: 'color:var(--sc-work-text,#3d4047)', text: t.cadence === 'stages' ? 'PRINCE2, management stages' : t.cadence === 'kanban' ? 'Kanban, weekly replenishment' : (t.way || 'Scrum') + ', sprints of 2 weeks from Monday' }), h('span', { style: MUTED, text: run ? 'now ' + run[0] + (run[1] ? ', to ' + mfmt(md(run[2])) : '') : '' })]); }));
    panel.appendChild(section('Team cadence', 'The sprints and stages of each team and project inside the PI\'s iterations, from Backlogs', h('div', {}, [wrap, notes])));
  }

  /* Future PIs (20 November 2026, ADR 0039): the program increments after the current one, each twelve weeks (five
     iterations of two weeks and an innovation and planning iteration), with their dates, the iterations, PI planning on
     their first two days, and the milestones, epics, features and deliverables of the train and its teams and projects
     whose due date falls in them, per team; what is due after the last one, and what has no date yet, follows. */
  function minFutureTab(q, panel) {
    panel.innerHTML = '';
    var P = q.pi, DAY = 864e5, MLONG = MMOF;
    var add = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
    var dm = function (d) { return d.getDate() + ' ' + MMO[d.getMonth()]; };
    var due = function (v) { v = String(v || ''); var d = mdue(v); if (d) return d; var m = /^([A-Z][a-z]{2}) (\d{4})$/.exec(v); return m && MMO.indexOf(m[1]) !== -1 ? new Date(+m[2], MMO.indexOf(m[1]) + 1, 0) : null; };
    var pis = [], s0 = add(md(P.end), 3), nm = /PI (\d\d)\.(\d)/.exec(P.name), yy = nm ? +nm[1] : 26, qq = nm ? +nm[2] : 4;
    for (var n = 0; n < 4; n++) { qq++; if (qq > 4) { qq = 1; yy++; } var it = [], a = s0; for (var k = 1; k <= 5; k++) { it.push(['I' + k, a, add(a, 11)]); a = add(a, 14); } it.push(['IP', a, add(a, 11)]); pis.push({ name: 'PI ' + yy + '.' + qq, start: s0, end: add(s0, 81), iters: it }); s0 = add(s0, 84); }
    var ids = [q.id].concat(OPT.subprojects(q.id).map(function (t) { return t.id; }));
    var work = []; ids.forEach(function (id) { OPT.itemsOf(id, false).forEach(function (it) { if (/^(Milestone|Epic|Feature|Deliverable|Capability)$/.test(it.type) && it.column !== 'Done') work.push(it); }); });
    var TYPEORDER = { Milestone: 0, Epic: 1, Capability: 1, Feature: 2, Deliverable: 3 };
    var row = function (it) {
      var d = due(it.due), q2 = OPT.project(it.project) || {};
      return h('div', { 'data-future-item': it.key, style: 'display:grid;grid-template-columns:96px minmax(0,1fr) 120px 120px;gap:12px;align-items:baseline;padding:7px 20px 7px 48px;border-top:1px solid #f3f4f6;font-size:14px' }, [
        h('span', { style: 'font-size:12px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:' + (TYPEC[it.type] || 'var(--sc-work-muted,#5e6168)'), text: it.type }),
        h('span', { style: 'display:flex;gap:8px;align-items:baseline;min-width:0' }, [wiLink(it.key), h('span', { style: 'min-width:0', text: it.title })]),
        h('span', { style: 'font-size:13px;color:var(--sc-work-text,#3d4047)', text: it.status || it.column }), h('span', { style: 'font-size:13px;color:var(--sc-work-muted,#5e6168);text-align:right', text: d ? 'Due ' + mfmt(d) : '' })]);
    };
    var byTeam = function (list) {
      var out = h('div', {}), groups = {}, order = [];
      list.sort(function (a, b) { return (TYPEORDER[a.type] - TYPEORDER[b.type]) || (due(a.due) - due(b.due)); }).forEach(function (it) { var k = String(it.project); if (!groups[k]) { groups[k] = []; order.push(k); } groups[k].push(it); });
      order.sort(function (a, b) { return (a === String(q.id) ? -1 : 0) - (b === String(q.id) ? -1 : 0) || Number(a) - Number(b); });
      order.forEach(function (k) { var t = OPT.project(k) || {};
        out.appendChild(h('div', { style: 'display:flex;align-items:center;gap:10px;padding:10px 20px 4px;border-top:1px solid var(--sc-work-soft,#eef0f3)' }, [OPT.pmIcon ? h('span', { style: 'flex:none;display:inline-flex', html: OPT.pmIcon(t, 20) }) : null, h('strong', { style: 'font-size:14px;font-weight:600', text: t.name }), h('span', { style: MUTED, text: t.kind || '' })]));
        groups[k].forEach(function (it) { out.appendChild(row(it)); }); });
      return out;
    };
    var placed = {};
    pis.forEach(function (pi) {
      var list = work.filter(function (it) { var d = due(it.due); return d && d >= pi.start && d <= pi.end; }); list.forEach(function (it) { placed[it.key] = 1; });
      var strip = h('div', { style: 'display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:8px;padding:12px 20px' }, pi.iters.map(function (x) { return h('div', { style: 'padding:8px 10px;border-radius:8px;border:1px solid var(--sc-work-line,#e4e6ea);background:' + (x[0] === 'IP' ? '#fafbfc' : '#ffffff') }, [h('strong', { style: 'font-size:13px', text: x[0] }), h('div', { style: MUTED, text: dm(x[1]) + ' – ' + dm(x[2]) })]); }));
      var ms = list.filter(function (it) { return it.type === 'Milestone'; });
      var note = dm(pi.start) + ' to ' + dm(pi.end) + ' ' + pi.end.getFullYear() + ' · PI planning ' + pi.start.getDate() + ' and ' + dm(add(pi.start, 1)) + ' · ' + (list.length ? plural(list.length, 'work package') + ' due' : 'nothing due yet') + (ms.length ? ' · ' + ms.map(function (m) { return m.key + ' ' + m.title; }).join('; ') : '');
      var body = h('div', {}, [strip, list.length ? byTeam(list) : h('p', { style: 'margin:0;padding:12px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);color:var(--sc-work-muted,#5e6168)', text: 'No work of the train is due in ' + pi.name + ' yet.' })]);
      var sec = section(pi.name, note, body); sec.setAttribute('data-future-pi', pi.name); panel.appendChild(sec);
    });
    var later = work.filter(function (it) { var d = due(it.due); return !placed[it.key] && d && d > pis[pis.length - 1].end; });
    var nodate = work.filter(function (it) { return !due(it.due); });
    if (later.length) { var sl = section('After ' + pis[pis.length - 1].name, plural(later.length, 'work package') + ' due later', byTeam(later)); sl.setAttribute('data-future-pi', 'later'); panel.appendChild(sl); }
    if (nodate.length) panel.appendChild(section('Not planned in a PI yet', plural(nodate.length, 'work package') + ' without a due date', byTeam(nodate)));
  }
  function minPredictTab(q, panel) {
    panel.innerHTML = '';
    var P = q.pi, teams = OPT.subprojects(q.id).filter(function (t) { return /team/i.test(t.kind); }), body = h('div', {});
    body.appendChild(h('div', { style: 'display:grid;grid-template-columns:180px repeat(' + (P.history.length + 1) + ',minmax(0,1fr));gap:12px;padding:8px 20px;background:#fafbfc;font-size:13px;font-weight:700;color:var(--sc-work-muted,#5e6168)' }, [h('span', { text: 'Team' })].concat(P.history.map(function (x) { return h('span', { text: x[0] + ', actual of planned BV' }); })).concat([h('span', { text: P.name + ', so far' })])));
    teams.forEach(function (t) {
      var cells = P.history.map(function (x) { var v = x[1][t.id]; if (!v) return h('span', { style: MUTED, text: 'not on the train yet' }); var pc = Math.round(v[1] / v[0] * 100); return h('span', { style: 'display:flex;align-items:center;gap:8px' }, [h('span', { style: 'flex:1 1 auto;height:8px;border-radius:4px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block;max-width:160px' }, [h('span', { style: 'display:block;height:100%;width:' + pc + '%;background:' + (pc >= 80 ? '#2f9e44' : '#c98a12') })]), h('span', { style: 'font-size:13px', text: pc + ' % (' + v[1] + ' of ' + v[0] + ')' })]); });
      var mine = P.objectives.filter(function (o) { return o[1] === t.id; }), plan = mine.reduce(function (a, o) { return a + (o[4] ? 0 : o[2]); }, 0), got = mine.reduce(function (a, o) { return a + (o[3] || 0); }, 0);
      cells.push(h('span', { style: 'font-size:13px', text: plan ? got + ' of ' + plan + ' BV delivered' : 'no objective of its own' }));
      body.appendChild(h('div', { style: 'display:grid;grid-template-columns:180px repeat(' + (P.history.length + 1) + ',minmax(0,1fr));gap:12px;align-items:center;padding:9px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [h('strong', { text: t.name })].concat(cells)));
    });
    panel.appendChild(section('Predictability', 'Actual against planned business value of the PI objectives, per team. 80 % and more is the SAFe target.', body));
    var epics = {}; artFeatures().forEach(function (f) { if (f.parent && /^E-/.test(f.parent)) { (epics[f.parent] = epics[f.parent] || []).push(f); } });
    var eb = h('div', {});
    Object.keys(epics).forEach(function (e) { var fs = epics[e], done = fs.filter(function (f) { return f.column === 'Done'; }).length, it = OPT.item(e);
      eb.appendChild(h('div', { style: 'display:grid;grid-template-columns:minmax(0,1fr) 240px 160px;gap:12px;align-items:center;padding:10px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3);font-size:14px' }, [wiLink(e, e + ' ' + (it ? it.title : '')), h('span', { style: 'height:10px;border-radius:5px;background:var(--sc-work-soft,#eef0f3);overflow:hidden;display:block' }, [h('span', { style: 'display:block;height:100%;width:' + Math.round(done / fs.length * 100) + '%;background:var(--sc-primary,#3669a5)' })]), h('span', { style: MUTED, text: done + ' of ' + fs.length + ' features done' })])); });
    panel.appendChild(section('Epic progress', 'The features of each epic in this train, by their state', eb));
  }
  function minRoamTab(q, panel) {
    panel.innerHTML = '';
    var P = q.pi, keys = Object.keys(P.roam), state = load('min-roam-' + q.id, {}), COLR = { Resolved: '#2f9e44', Owned: 'var(--sc-primary,#3669a5)', Accepted: '#c98a12', Mitigated: '#6b3fa0' };
    keys.forEach(function (k) { if (!state[k]) state[k] = P.roam[k][0]; });
    var board = h('div', { style: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:14px 20px' });
    Object.keys(COLR).forEach(function (c) {
      var col = h('div', { style: 'border-radius:8px;background:var(--sc-work-ground,#f5f6f8);padding:8px;min-height:120px;display:flex;flex-direction:column;gap:6px' }, [h('strong', { style: 'color:' + COLR[c], text: c })]);
      col.addEventListener('dragover', function (e) { e.preventDefault(); });
      col.addEventListener('drop', function (e) { e.preventDefault(); state[e.dataTransfer.getData('text/plain')] = c; save('min-roam-' + q.id, state); minRoamTab(q, panel); });
      keys.filter(function (k) { return state[k] === c; }).forEach(function (k) { var it = OPT.item(k) || {};
        var card = h('div', { draggable: 'true', style: 'cursor:grab;padding:7px 9px;border-radius:6px;background:#ffffff;border-left:3px solid ' + COLR[c] + ';font-size:13px' }, [wiLink(k), ' ' + (it.title || ''), h('div', { style: 'font-size:11px;color:var(--sc-work-muted,#5e6168)', text: (it.assignee || '') + ((OPT.project(it.project) || {}).name ? ' · ' + OPT.project(it.project).name : '') }), it.desc ? h('div', { style: 'font-size:11px;color:var(--sc-work-text,#3d4047);margin-top:2px', text: it.desc }) : null]);
        card.addEventListener('dragstart', function (e) { e.dataTransfer.setData('text/plain', k); });
        col.appendChild(card); });
      board.appendChild(col);
    });
    var grid = '<svg viewBox="0 0 340 300" width="100%" role="img" aria-label="Risks by likelihood and impact">';
    for (var l = 1; l <= 5; l++) for (var i = 1; i <= 5; i++) { var sc = l * i; grid += '<rect x="' + (40 + (i - 1) * 56) + '" y="' + (10 + (5 - l) * 52) + '" width="54" height="50" fill="' + (sc >= 15 ? '#fcedec' : sc >= 8 ? '#fff4de' : '#e7f3ea') + '"/>'; }
    var inCell = {}, seen = {}; keys.forEach(function (k) { var r = P.roam[k], c = r[1] + '-' + r[2]; inCell[c] = (inCell[c] || 0) + 1; });
    keys.forEach(function (k, n) { var r = P.roam[k], c = r[1] + '-' + r[2], nth = seen[c] = (seen[c] || 0) + 1, cx = 40 + (r[2] - 1) * 56 + 27 + (inCell[c] > 1 ? (nth - (inCell[c] + 1) / 2) * 24 : 0), cy = 10 + (5 - r[1]) * 52 + 25; grid += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (inCell[c] > 1 ? 11 : 15) + '" fill="' + COLR[state[k]] + '" stroke="#ffffff" stroke-width="1.5"><title>' + k + ', likelihood ' + r[1] + ', impact ' + r[2] + '</title></circle><text x="' + cx + '" y="' + (cy + 4) + '" font-size="9" font-family=var(--sc-font,"Fira Sans") text-anchor="middle" fill="#ffffff">' + k + '</text>'; });
    grid += '<text x="150" y="290" font-size="11" fill="var(--sc-work-muted,#5e6168)">impact</text><text x="4" y="140" font-size="11" fill="var(--sc-work-muted,#5e6168)">likely</text></svg>';
    panel.appendChild(h('div', { style: 'display:grid;grid-template-columns:2fr 1fr;gap:16px' }, [section('ROAM', 'The risks and issues of the train and its projects; drag one to Resolved, Owned, Accepted or Mitigated', board), section('Likelihood and impact', 'Each in the colour of its ROAM state', h('div', { style: 'padding:10px 16px', html: grid }))]));
  }

  function start() {
    if (!window.OPT || !OPT.reg) return setTimeout(start, 40);
    var main = document.querySelector('main'); if (!main || main.dataset.agile) return;
    if (main.id === 'op-pp-main' && !(document.getElementById('op-pp-name') || {}).textContent) return setTimeout(start, 60);
    main.dataset.agile = '1';
    var sw = document.querySelector('nav[aria-label="Project menu"] .op-proj-switch strong'), name = sw ? sw.textContent.trim() : '';
    if (/ProjectModule\./.test(location.pathname) && !document.querySelector('[data-agile-host]')) { delete main.dataset.agile; return setTimeout(start, 60); }
    var file = location.pathname.split('/').pop(), mq = new URLSearchParams(location.search).get('m');
    var q = currentProject(name);
    var T = TEAMS[name] || (q && /team/i.test(q.kind) ? fromRegistry(q) : null);
    if (q && /Release train/.test(q.kind)) ART = q.id;
    // The Commission's PI 26.4 runs from 5 October to 15 January.
    if (OPT.ec) PI.iters = [['I1', '5 to 16 Oct'], ['I2', '19 to 30 Oct'], ['I3', '2 to 13 Nov'], ['I4', '16 to 27 Nov'], ['I5', '30 Nov to 11 Dec'], ['IP', '14 Dec to 15 Jan']];
    var TEAMTABS = T ? [['sprint', 'Sprint board', function (p) { sprintTab(T, p); }], ['reports', 'Reports', function (p) { reportsTab(T, p); }]] : null;
    // a ministry team with its sprints in the registry (15 November 2026): Current sprint, Coming sprints and Reports
    if (T && q && OPT.min && q.sprintHistory && q.sprints) TEAMTABS = [['sprint', 'Current sprint', function (p) { minNow(q, T, p); }]].concat(q.reviews ? [['review', 'Sprint review', function (p) { minReviews(q, p); }]] : []);
    var TRAINTABS = [['cadence', 'Team cadence', cadenceTab], ['backlog', 'ART backlog', backlogTab], ['board', 'Board', boardTab], ['predict', 'Predictability', predictTab], ['roam', 'ROAM', roamTab], ['rules', 'Rules', rulesTab]];
    // a ministry train with its PI in the registry (16 November 2026): its own PI, cadence, predictability and ROAM
    var MINPI = OPT.min && q && /train/i.test(q.kind) && q.pi;
    if (MINPI) { PI = { name: q.pi.name, iters: q.pi.iters.map(function (x) { var a = md(x[1]), b = md(x[2]); return [x[0], (a.getMonth() === b.getMonth() ? a.getDate() : a.getDate() + ' ' + MMO[a.getMonth()]) + ' to ' + b.getDate() + ' ' + MMO[b.getMonth()]]; }) };
      TRAINTABS = [['cadence', 'Team cadence', function (p) { minCadenceTab(q, p); }], ['backlog', 'ART backlog', backlogTab], ['board', 'Board', boardTab], ['predict', 'Predictability', function (p) { minPredictTab(q, p); }], ['roam', 'ROAM', function (p) { minRoamTab(q, p); }], ['rules', 'Rules', rulesTab]]; }
    // the team's Sprints page, the train's PI planner, or a project's module page for them; never an Overview
    if (/^PfSprints(Core)?\./.test(file) && TEAMTABS) joinTabs(main, TEAMTABS, 'Sprints');
    else if (/^Op(Ec)?Pi(Planning|Planner)\./.test(file)) tabs(main, TRAINTABS, 'PI planning');
    else if (/ProjectModule\./.test(file) && mq === 'sprints' && TEAMTABS) tabs(document.querySelector('[data-agile-host]'), TEAMTABS, null);
    else if (/ProjectModule\./.test(file) && mq === 'pi' && q && /train/i.test(q.kind)) tabs(document.querySelector('[data-agile-host]'), [['pi', MINPI ? 'Current PI' : 'PI 26.4', MINPI ? function (p) { minPiTab(q, p); } : piTab]].concat(MINPI ? [['future', 'Future PIs', function (p) { minFutureTab(q, p); }]] : []).concat(TRAINTABS), null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
