/* The hours calendar of the ministry (17 November 2026, ADR 0039), shared by My hours on the global Capacity and by
   Hours of each project. OpHoursCal({ root, row, pid, pids, height }) draws it in root (an element or its id): with
   pids only the hours of those projects show and the Log time pane starts on project pid. The hours are kept in one
   place in this browser, so a block made on a project shows on Capacity and the other way round.

   My hours as a calendar (8 November 2026): one large box with Day, Week, Month and 3 months. Logged hours are solid,
   planned hours dashed; a block can be dragged to another day in every view, and the day totals follow. Arrows and
   Today step through time inside the box. The data is the twin's: logged up to Monday 12 November, planned after. */
window.OpHoursCal = function (cfg) {
  cfg = cfg || {};
  /* The European Commission's pages (OpEc..., 20 November 2026, ADR 0039) have their own hours: those of Henrik Lund,
     portfolio office of DG DIGIT, on work packages of the EC registry in Digital Commission (11), the Corporate services
     ART (201) and the Health data ART (203). The ministry's pages keep theirs. */
  var ECW = /\/OpEc[A-Z]/.test(location.pathname);
  var P = ECW ? { DC: ['Digital Commission', 'DC', '#6b3fa0'], CS: ['Corporate services ART', 'CS', 'var(--sc-primary,#3669a5)'], HD: ['Health data ART', 'HD', '#2f9e44'] }
    : { NRL: ['Change and training', 'CT', 'var(--sc-primary,#3669a5)'], WART: ['Migration program', 'MP', '#a48ad0'], PLT: ['Open Source Program Office', 'OS', '#d9a12b'] };
  var TODAY = ECW ? '2026-11-12' : '2026-10-12';
  var OFF = ECW ? { '2026-11-02': 'Commission holiday', '2026-11-26': 'Training, Agile coaching for the DGs', '2026-12-24': 'Christmas closure', '2026-12-25': 'Christmas closure', '2026-12-28': 'Christmas closure', '2026-12-29': 'Christmas closure', '2026-12-30': 'Christmas closure', '2026-12-31': 'Christmas closure' }
    : { '2026-10-22': 'Training, The Hague', '2026-11-02': 'Holiday', '2026-11-03': 'Holiday', '2026-11-04': 'Holiday', '2026-11-05': 'Holiday', '2026-11-06': 'Holiday', '2026-12-25': 'Christmas', '2026-12-28': 'Holiday', '2026-12-29': 'Holiday', '2026-12-30': 'Holiday', '2026-12-31': 'Holiday' };
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function date(v) { return new Date(v + 'T12:00:00'); }
  function add(v, n) { var d = date(v); d.setDate(d.getDate() + n); return iso(d); }
  function weekday(v) { var g = date(v).getDay(); return g > 0 && g < 6; }
  function monday(v) { var d = date(v), g = (d.getDay() + 6) % 7; d.setDate(d.getDate() - g); return iso(d); }
  // Sophia Kovač's own hours in October (17 November 2026, ADR 0039): on work packages of the registry in her three
  // projects, Change and training (DL-13, M-9, T-41), the Migration program (M-8, I-2) and the Open Source Program
  // Office (T-20, T-21), with what she did on them.
  var LOGGED = { '2026-10-05': [['NRL', 'DL-13', 'Training plan, first draft', 2], ['WART', 'M-8', 'Pilot scope, open questions', 3], ['PLT', 'T-20', 'Contribution policy, review of the draft', 1.5], ['NRL', 'T-41', 'Campaign kick-off agenda', 1]],
    '2026-10-06': [['NRL', 'DL-13', 'Planning call with Hanna Virtanen', 1.5], ['WART', 'I-2', 'Records system plug-in, the options', 3], ['NRL', 'M-9', 'Training schedule for the pilot staff', 2]],
    '2026-10-07': [['WART', 'M-8', 'Pilot go-live plan, review', 4], ['PLT', 'T-21', 'Job profile for the platform engineers', 2]],
    '2026-10-08': [['NRL', 'DL-13', 'Training plan with HR and communication', 3], ['WART', 'I-2', 'Plug-in workaround with Daniel Novak', 2], ['PLT', 'T-20', 'Contribution policy, final text', 2]],
    '2026-10-09': [['WART', 'M-8', 'Pilot readiness with Daniel Novak', 2], ['NRL', 'M-9', 'Trainer availability', 1.5]],
    '2026-10-12': [['NRL', 'DL-13', 'Training plan, final review with Hanna Virtanen', 1.5], ['NRL', 'T-41', 'Campaign: Our own digital house, texts', 1]] };
  // Henrik Lund's own hours in November: the WIP limit (I-4), EU Login (G-1, KR-1.1, KR-1.2), the DG EMPL team that asks
  // to join the train (REQ-34), the train's risks and dependencies (R-11, R-12, D-9, DL-6) and the blocked patient
  // summary exchange of the Health data ART (E-36, D-11, D-15).
  if (ECW) LOGGED = { '2026-11-03': [['DC', 'I-4', 'WIP limit of DG DIGIT: the seven epics in Implementing', 2], ['CS', 'REQ-34', 'DG EMPL team joining the train, first talk with Katarzyna Nowak', 2.5], ['HD', 'E-36', 'Patient summary exchange: what blocks it, with Birgit Hofer', 1.5]],
    '2026-11-04': [['DC', 'KR-1.1', 'Services on EU Login, 412 of 520: the October count', 2], ['CS', 'R-12', 'EU Login test realm for HR self-service', 3], ['DC', 'G-1', 'Goal review with Jan Vermeulen', 1]],
    '2026-11-05': [['CS', 'R-11', 'Payment status API late: the options with Sofie Claes', 3], ['HD', 'D-15', 'Hosting in hall B for the Records team', 2]],
    '2026-11-06': [['DC', 'I-4', 'WIP limit: which epic waits', 2.5], ['CS', 'DL-6', 'PI 26.4 objectives report, outline', 2]],
    '2026-11-09': [['CS', 'REQ-34', 'DG EMPL team: capacity and the PI 27.1 planning', 2], ['DC', 'KR-1.2', 'Two-factor sign-in, the staff figures', 1.5], ['HD', 'E-36', 'Records team capacity with Pavel Horák', 1.5]],
    '2026-11-10': [['CS', 'R-12', 'Test realm agreed with Jan Vermeulen', 2], ['DC', 'G-1', 'EU Login goal for the IT board', 2], ['CS', 'D-9', 'Payment status API dependency, the new date', 1.5]],
    '2026-11-11': [['DC', 'I-4', 'WIP limit back to six epics, the proposal', 3], ['HD', 'D-11', 'Health data export for the Records team', 2]],
    '2026-11-12': [['CS', 'REQ-34', 'A team of DG EMPL joins the Corporate services ART: the decision', 1.5], ['DC', 'KR-1.1', 'Services on EU Login, the November count', 1]] };
  var items = [], seq = 0;
  // Planned hours on work packages too (17 November 2026, ADR 0039): each day's allocation of a project goes to its open
  // work package that is due first on or after that day, from the registry.
  var PLAN = { NRL: [['T-41', '2026-11-27'], ['T-70', '2026-11-27'], ['M-9', '2026-11-30'], ['T-69', '2026-12-04'], ['DL-14', '2026-12-04'], ['T-40', '2026-12-18']],
    WART: [['CR-3', '2026-11-17'], ['I-2', '2026-11-26'], ['M-8', '2026-11-30'], ['R-2', '2026-12-04'], ['M-4', '2027-03-31']],
    PLT: [['T-24', '2026-11-27'], ['T-25', '2026-12-10'], ['T-22', '2026-12-18'], ['T-21', '2027-01-31']] };
  if (ECW) PLAN = { DC: [['I-4', '2026-11-20'], ['KR-1.1', '2026-12-11'], ['G-1', '2026-12-18'], ['E-57', '2027-01-29']],
    CS: [['REQ-34', '2026-11-19'], ['R-12', '2026-11-27'], ['R-11', '2026-12-14'], ['DL-6', '2026-12-18'], ['M-22', '2027-01-12']],
    HD: [['E-36', '2026-11-27'], ['D-11', '2026-12-04'], ['D-15', '2026-12-15'], ['E-52', '2027-03-31']] };
  // before the days written out above, the same rhythm every day; from today the allocation is planned
  var FILLTO = ECW ? '2026-11-02' : '2026-10-05';
  function fill(g) { return ECW ? [['DC', 'KR-1.1', 'Services on EU Login', g === 5 ? 2 : 3], ['CS', 'R-12', 'EU Login test realm', 2.5]].concat(g === 2 || g === 4 ? [['HD', 'E-36', 'Patient summary exchange', 1.5]] : [])
    : [['NRL', 'DL-13', 'Training plan', g === 5 ? 2 : 3], ['WART', 'M-8', 'Pilot of 420 staff', 2.5]].concat(g === 2 || g === 4 ? [['PLT', 'T-20', 'Contribution policy', 1.5]] : []); }
  function dayPlan(v, gd) {
    var o = [[ECW ? 'DC' : 'NRL', v === TODAY ? 0.5 : (gd === 5 ? 2 : 3)], [ECW ? 'CS' : 'WART', 2]];
    if ((gd === 1 || gd === 2) && v < '2026-12-19') o.push([ECW ? 'HD' : 'PLT', 1]);
    return o;
  }
  function planKey(p, v) { var l = PLAN[p]; for (var i = 0; i < l.length; i++) if (l[i][1] >= v) return l[i][0]; return l[l.length - 1][0]; }
  // October and early November logged in the same rhythm; from 12 November the allocation is planned.
  for (var v = '2026-09-01'; v <= '2026-12-31'; v = add(v, 1)) {
    if (!weekday(v) || OFF[v]) continue;
    if (LOGGED[v]) { LOGGED[v].forEach(function (e) { items.push({ id: ++seq, day: v, p: e[0], key: e[1], what: e[2], h: e[3], kind: 'logged' }); }); }
    else if (v < FILLTO) {
      fill(date(v).getDay()).forEach(function (e) { items.push({ id: ++seq, day: v, p: e[0], key: e[1], what: e[2], h: e[3], kind: 'logged' }); });
    }
    if (v >= TODAY) {
      dayPlan(v, date(v).getDay()).forEach(function (e) { items.push({ id: ++seq, day: v, p: e[0], key: planKey(e[0], v), what: 'Allocated', h: e[1], kind: 'planned' }); });
    }
  }
  // Log time (14 November 2026, ADR 0039): time logged with Log time or by dragging down a day is kept in this
  // browser and comes back with the rest. A work package of another project gets that project's own code and colour.
  var LKEY = ECW ? 'op-ec-hours-mine' : 'op-min-hours-mine', PID = ECW ? { 11: 'DC', 201: 'CS', 203: 'HD' } : { 607: 'NRL', 606: 'WART', 605: 'PLT' };
  function codeOf(pid) { for (var c in PID) if (+c === +pid) return PID[c]; return 'p' + pid; }
  function codeFor(pid) {
    if (PID[pid]) return PID[pid];
    var q = window.OPT && OPT.project(pid), c = 'p' + pid;
    // the project's own colour, the one of its icon (17 November 2026)
    var own = q && OPT.pmIcon ? /;color:(#[0-9a-fA-F]{6})/.exec(OPT.pmIcon(q, 20)) : null;
    if (!P[c]) P[c] = [q ? q.name : 'Project ' + pid, q ? q.name.split(/\s+/).slice(0, 2).map(function (w) { return w.charAt(0).toUpperCase(); }).join('') : 'PR', own ? own[1] : ['#2e7d5b', 'var(--sc-buildiq,#c64e0b)', '#005b77', '#6b3fa0', 'var(--sc-work-text,#3d4047)'][pid % 5]];
    return c;
  }
  function kept() { try { var l = JSON.parse(localStorage.getItem(LKEY) || '[]'); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function keepAll() { try { localStorage.setItem(LKEY, JSON.stringify(items.filter(function (i) { return i.mine; }).map(function (i) { return { day: i.day, pid: i.pid, key: i.key, what: i.what, h: i.h, act: i.act, from: i.from, kind: i.kind, series: i.series }; }))); } catch (e) {} }
  // Hours you changed or removed of the twin's own (17 November 2026, ADR 0039): kept by the day, project and line they
  // came with, so they come back changed.
  var EKEY = ECW ? 'op-ec-hours-edits' : 'op-min-hours-edits';
  function sig(i) { return i.sig0 || [i.day, i.p, i.key || i.wp || '', i.what, i.kind].join('|'); }
  function freeze(i) { if (!i.mine && !i.sig0) i.sig0 = sig(i); }
  function edits() { try { return JSON.parse(localStorage.getItem(EKEY) || '{}') || {}; } catch (e) { return {}; } }
  function keepEdit(i, gone) { freeze(i); var m = edits(); m[sig(i)] = gone ? { gone: true } : { h: i.h, from: i.from, act: i.act, day: i.day, key: i.key, pid: i.pid, p: i.p, what: i.what, series: i.series }; try { localStorage.setItem(EKEY, JSON.stringify(m)); } catch (e) {} }
  function restore() {
    var m = edits();
    items = items.filter(function (i) { var g = sig(i), x = m[g]; if (!x) return true; if (x.gone) return false; i.sig0 = g; ['h', 'from', 'act', 'day', 'key', 'pid', 'p', 'what', 'series'].forEach(function (k) { if (x[k] != null) i[k] = x[k]; }); return true; });
    kept().forEach(function (e) { items.push({ id: ++seq, day: e.day, p: codeFor(e.pid), pid: e.pid, key: e.key, what: e.what, h: e.h, act: e.act, from: e.from, kind: e.kind || 'logged', series: e.series, mine: true }); });
  }
  var view = 'week', anchor = TODAY, root = null;
  function fmt(v, o) { return date(v).toLocaleDateString('en-GB', o); }
  function hours(n) { return (Math.round(n * 100) / 100) + ' h'; }
  function pidOf(i) { return +(i.pid || PIDOF[i.p] || 0); }
  function inScope(i) { return !cfg.pids || cfg.pids.indexOf(pidOf(i)) !== -1; }
  function onDay(v) { return items.filter(function (i) { return i.day === v && inScope(i); }); }
  function sum(list, kind) { return list.filter(function (i) { return !kind || i.kind === kind; }).reduce(function (s, i) { return s + i.h; }, 0); }
  function clock(h) { var m = Math.round(h * 60); return String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); }
  // the start of each block of a day: its own start when it has one, else one after the other from 8:00 (17 November
  // 2026, ADR 0039)
  function starts(list) {
    var at = WORK, out = {}, busy = [];
    list.filter(function (i) { return i.from != null; }).forEach(function (i) { out[i.id] = i.from; busy.push([i.from, i.from + i.h]); });
    // the others go one after the other from 8:00, around the blocks that have a start of their own
    list.forEach(function (i) { if (i.from != null) return; var hit; do { hit = busy.filter(function (b) { return at < b[1] && at + i.h > b[0]; })[0]; if (hit) at = hit[1]; } while (hit); out[i.id] = at; busy.push([at, at + i.h]); at += i.h; });
    return out;
  }
  function block(i, small, pos) {
    var c = P[i.p][2], planned = i.kind === 'planned';
    var style = planned ? 'border:1px dashed ' + c + ';background:#ffffff;color:var(--sc-work-text,#3d4047)' : 'border:1px solid transparent;border-left:3px solid ' + c + ';background:var(--sc-work-ground,#f5f6f8);color:var(--sc-work-ink,#1b1c1d)';
    if (small) return '<span class="op-cal-item" draggable="true" data-id="' + i.id + '" title="' + (i.key ? i.key + ' ' + ((((window.OPT && OPT.item(i.key)) || {}).title) || '') + ', ' : '') + P[i.p][0] + ', ' + (planned ? 'planned' : 'logged') + ', ' + hours(i.h) + '" style="display:flex;justify-content:space-between;gap:4px;padding:1px 6px;border-radius:4px;font-size:12px;cursor:grab;' + style + '"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b style="color:' + c + '">' + P[i.p][1] + '</b>' + (i.key ? ' ' + i.key : '') + '</span><span style="flex:none">' + hours(i.h) + '</span></span>';
    if (pos) return '<span class="op-cal-item" draggable="true" data-id="' + i.id + '" title="' + (i.key ? i.key + ' ' : '') + (planned ? (((window.OPT && OPT.item(i.key)) || {}).title || P[i.p][0]) + ', planned' : i.what) + ', ' + clock(pos[0]) + '–' + clock(pos[0] + i.h) + ', ' + hours(i.h) + '. Click to change or remove." style="position:absolute;left:4px;right:4px;top:' + ((pos[0] - H0) * HH + 1) + 'px;height:' + Math.max(18, i.h * HH - 3) + 'px;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;gap:2px;padding:' + (i.h * HH < 34 ? '1px 8px' : '5px 8px') + ';border-radius:4px;font-size:13px;line-height:1.3;cursor:pointer;' + style + '"><span style="display:flex;justify-content:space-between;gap:6px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><b style="color:' + c + '">' + P[i.p][1] + '</b>' + (i.key ? ' ' + i.key + (planned ? ' <span style="color:var(--sc-work-muted,#5e6168)">planned</span>' : '') : i.wp ? ' #' + i.wp : ' planned') + '</span><b style="flex:none">' + (i.series ? '<span title="Repeats" aria-label="Repeats" style="font-weight:400;color:var(--sc-work-muted,#5e6168);margin-right:4px">\u21BB</span>' : '') + hours(i.h) + '</b></span>' + (i.h * HH < 44 ? '' : '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap' + (planned ? ';color:var(--sc-work-text,#3d4047)' : '') + '">' + (planned ? (i.key && ((window.OPT && OPT.item(i.key)) || {}).title) || (i.what !== 'Allocated' ? i.what : '') : i.what) + '</span>') + (i.h * HH >= 64 ? '<span style="font-size:12px;color:var(--sc-work-muted,#5e6168)">' + clock(pos[0]) + '–' + clock(pos[0] + i.h) + '</span>' : '') + '</span>';
    return '<span class="op-cal-item" draggable="true" data-id="' + i.id + '" style="display:flex;flex-direction:column;gap:2px;padding:6px 8px;border-radius:4px;font-size:13px;line-height:1.3;cursor:grab;' + style + '"><span style="display:flex;justify-content:space-between;gap:6px"><span><b style="color:' + c + '">' + P[i.p][1] + '</b>' + (i.key ? ' ' + i.key + (planned ? ' <span style="color:var(--sc-work-muted,#5e6168)">planned</span>' : '') : i.wp ? ' #' + i.wp : ' planned') + '</span><b>' + hours(i.h) + '</b></span>' + (planned ? '' : '<span>' + i.what + '</span>') + '</span>';
  }
  function cell(v, small, minH) {
    var list = onDay(v), off = OFF[v], isToday = v === TODAY, other = view !== 'week' && view !== 'day' && date(v).getMonth() !== date(anchor).getMonth() && view === 'month';
    var head = small ? '<span style="display:flex;justify-content:space-between;font-size:12px;color:' + (other ? '#a0a5ad' : 'var(--sc-work-text,#3d4047)') + '"><span' + (isToday ? ' style="display:inline-flex;align-items:center;justify-content:center;min-width:20px;height:20px;border-radius:10px;background:var(--sc-primary,#3669a5);color:#fff;font-weight:700"' : ' style="font-weight:600"') + '>' + date(v).getDate() + '</span><span>' + (sum(list) ? hours(sum(list)) : '') + '</span></span>' : '';
    var st = small ? null : starts(list);
    var body = off ? '<span style="padding:2px 6px;border-radius:4px;background:#fff4de;color:#7a4f00;font-size:12px;font-weight:600">' + off + '</span>' : list.map(function (i) { return block(i, small, st ? [st[i.id]] : null); }).join('');
    return '<div class="op-cal-day" data-day="' + v + '" style="position:relative;display:flex;flex-direction:column;gap:4px;min-width:0;' + (small ? '' : 'box-sizing:border-box;') + 'min-height:' + minH + 'px;padding:' + (small ? '4px' : (WORK * HH + 4) + 'px 8px 8px') + ';background:' + (isToday ? '#fffdf0' : off ? '#fafbfc' : '#ffffff') + (small ? '' : ';background-image:' + lines()) + ';border-top:1px solid var(--sc-work-soft,#eef0f3);border-left:1px solid var(--sc-work-soft,#eef0f3)">' + head + body + '</div>';
  }
  // Hours down the left of Day and Week, and very fine lines in the days (14 November 2026, ADR 0039): a line
  // each hour and a fainter one each half hour. 8am to 8pm fills the calendar, which stays as high as My
  // availability beside it: an hour is that height divided by twelve, and dragging down a day uses the same measure.
  // The rest of the day is there by scrolling up or down, while the day names and the totals stay in place. Time is
  // listed from 8am on.
  var H0 = 0, WORK = 8, SHOW = 12, HH = 40, topH = WORK;
  function lines() { var h = HH / 2; return 'repeating-linear-gradient(to bottom,rgba(27,28,29,.07) 0 1px,transparent 1px ' + h + 'px,rgba(27,28,29,.03) ' + h + 'px ' + (h + 1) + 'px,transparent ' + (h + 1) + 'px ' + HH + 'px)'; }
  function hourLabel(h) { return (h % 12 || 12) + (h < 12 ? 'am' : 'pm'); }
  function gutter() {
    var l = ''; for (var h = H0; h < 24; h++) l += '<span style="position:absolute;right:8px;top:' + ((h - H0) * HH + 3) + 'px;font-size:12px;line-height:1;color:var(--sc-work-muted,#5e6168);white-space:nowrap">' + hourLabel(h) + '</span>';
    return '<div class="op-cal-hours" aria-hidden="true" style="position:relative;min-width:0;border-top:1px solid var(--sc-work-soft,#eef0f3)">' + l + '</div>';
  }
  // the hours scroll and take the room that is left; the rows above and below line up with the scrollbar
  function scroller(cols, inner) { return '<div class="op-cal-scroll" style="flex:1 1 0;height:0;min-height:' + (SHOW * 30) + 'px;overflow-y:auto;overscroll-behavior:contain"><div style="display:grid;grid-template-columns:' + cols + '">' + inner + '</div></div>'; }
  function dayH() { return (24 - H0) * HH; }
  function weekdays(from, n) { var out = [], v = from; while (out.length < n) { if (weekday(v)) out.push(v); v = add(v, 1); } return out; }
  function render() {
    if (!root) return;
    var html = '', title = '';
    if (view === 'day') {
      var d = weekday(anchor) ? anchor : weekdays(anchor, 1)[0]; anchor = d;
      title = fmt(d, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      html = '<div style="display:flex;flex-direction:column;min-height:0">' + scroller('56px 1fr', gutter() + cell(d, false, dayH())) + '</div>';
    } else if (view === 'week') {
      var days = weekdays(monday(anchor), 5);
      title = fmt(days[0], { day: 'numeric', month: 'short' }) + ' to ' + fmt(days[4], { day: 'numeric', month: 'short', year: 'numeric' });
      var COLS = '56px repeat(5,minmax(0,1fr))';
      html = '<div style="display:flex;flex-direction:column;min-height:0"><div class="op-cal-fix" style="display:grid;grid-template-columns:' + COLS + '"><div style="background:#fafbfc"></div>' + days.map(function (v) {
        return '<div style="height:40px;display:flex;align-items:center;justify-content:center;gap:6px;background:#fafbfc;border-left:1px solid var(--sc-work-soft,#eef0f3);font-size:14px;font-weight:600;color:var(--sc-work-text,#3d4047)">' + fmt(v, { weekday: 'short' }) + ' <span' + (v === TODAY ? ' style="display:inline-flex;align-items:center;justify-content:center;min-width:24px;height:24px;border-radius:12px;background:var(--sc-primary,#3669a5);color:#fff"' : '') + '>' + date(v).getDate() + '</span></div>';
      }).join('') + '</div>' + scroller(COLS, gutter() + days.map(function (v) { return cell(v, false, dayH()); }).join('')) +
        '<div class="op-cal-fix" style="display:grid;grid-template-columns:' + COLS + '"><div style="border-top:1px solid var(--sc-work-soft,#eef0f3)"></div>' + days.map(function (v) {
        var l = onDay(v);
        return '<div style="padding:8px;border-top:1px solid var(--sc-work-soft,#eef0f3);border-left:1px solid var(--sc-work-soft,#eef0f3);font-size:13px;text-align:center;color:var(--sc-work-text,#3d4047)">' + hours(sum(l, 'logged')) + ' logged, ' + hours(sum(l, 'planned')) + ' planned</div>';
      }).join('') + '</div></div>';
    } else {
      var months = view === 'month' ? 1 : 3, first = date(anchor); first.setDate(1);
      title = months === 1 ? fmt(iso(first), { month: 'long', year: 'numeric' }) : '';
      var blocks = [];
      for (var m = 0; m < months; m++) {
        var mf = new Date(first.getFullYear(), first.getMonth() + m, 1, 12), mfi = iso(mf);
        var ml = iso(new Date(mf.getFullYear(), mf.getMonth() + 1, 0, 12));
        if (m === 0 && months === 3) title = fmt(mfi, { month: 'long' });
        if (m === months - 1 && months === 3) title += ' to ' + fmt(mfi, { month: 'long', year: 'numeric' });
        var start = monday(mfi), cells = [], v2 = start, total = 0;
        while (v2 <= ml || date(v2).getDay() !== 1) { if (weekday(v2)) cells.push(v2); if (v2 > ml && date(v2).getDay() === 5) break; v2 = add(v2, 1); }
        items.forEach(function (i) { if (i.day >= mfi && i.day <= ml && inScope(i)) total += i.h; });
        var small = months === 3;
        blocks.push('<div style="min-width:0">' + (small ? '<div style="padding:8px 10px;font-size:14px;font-weight:700;color:var(--sc-work-ink,#1b1c1d);display:flex;justify-content:space-between">' + fmt(mfi, { month: 'long' }) + '<span style="font-weight:400;color:var(--sc-work-muted,#5e6168)">' + hours(total) + '</span></div>' : '') +
          '<div style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr))">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(function (n) { return '<span style="padding:6px;text-align:center;font-size:12px;font-weight:600;color:var(--sc-work-muted,#5e6168);background:#fafbfc;border-left:1px solid var(--sc-work-soft,#eef0f3)">' + n + '</span>'; }).join('') +
          cells.map(function (c) { return date(c).getMonth() === mf.getMonth() || months === 1 ? cell(c, true, small ? 64 : 104) : '<div style="border-top:1px solid var(--sc-work-soft,#eef0f3);border-left:1px solid var(--sc-work-soft,#eef0f3);background:#fafbfc"></div>'; }).join('') + '</div></div>');
      }
      html = '<div style="display:grid;grid-template-columns:repeat(' + months + ',minmax(0,1fr));gap:' + (months === 3 ? '12px' : '0') + '">' + blocks.join('') + '</div>';
    }
    root.querySelector('.op-cal-title').textContent = title;
    root.querySelector('.op-cal-body').innerHTML = html;
    var sc = root.querySelector('.op-cal-scroll');
    if (sc) {
      // a hidden tab has no height yet: the hour size, the place and the room for the scrollbar follow once it shows
      var fit = function () {
        if (!sc.isConnected || !sc.clientHeight) return;
        var want = Math.max(30, Math.floor(sc.clientHeight / SHOW));
        if (want !== HH) { HH = want; render(); return; }
        sc.scrollTop = topH * HH; var bar = sc.offsetWidth - sc.clientWidth;
        Array.prototype.forEach.call(root.querySelectorAll('.op-cal-fix'), function (f) { f.style.paddingRight = bar + 'px'; });
      };
      // only your own scrolling moves the hour the calendar opens on; a redraw or a resize that clamps it does not
      ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) { sc.addEventListener(ev, function () { sc.__mine = true; }, { passive: true }); });
      sc.addEventListener('scroll', function () { if (sc.__mine && sc.clientHeight) topH = sc.scrollTop / HH; });
      fit();
      if (window.ResizeObserver) { if (root.__ro) root.__ro.disconnect(); root.__ro = new ResizeObserver(function () { var s2 = root.querySelector('.op-cal-scroll'); if (s2 === sc) fit(); }); root.__ro.observe(sc); }
    }
    Array.prototype.forEach.call(root.querySelectorAll('.op-cal-view'), function (b) { b.setAttribute('aria-pressed', b.dataset.view === view ? 'true' : 'false'); });
    var shown = Array.prototype.map.call(root.querySelectorAll('.op-cal-day'), function (c) { return c.dataset.day; });
    var l2 = items.filter(function (i) { return shown.indexOf(i.day) !== -1; });
    var tot = root.querySelector('.op-cal-total'); if (tot) tot.innerHTML = 'Shown: <strong style="color:var(--sc-work-ink,#1b1c1d)">' + hours(sum(l2, 'logged')) + ' logged, ' + hours(sum(l2, 'planned')) + ' planned</strong>';
  }
  function step(dir) {
    var d = date(anchor);
    if (view === 'day') { anchor = dir > 0 ? weekdays(add(anchor, 1), 1)[0] : (function () { var x = add(anchor, -1); while (!weekday(x)) x = add(x, -1); return x; })(); }
    else if (view === 'week') anchor = add(anchor, 7 * dir);
    else { d.setMonth(d.getMonth() + dir * (view === 'month' ? 1 : 3)); anchor = iso(d); }
    render();
  }
  var ACTS = ['Management', 'Specification', 'Development', 'Testing', 'Support', 'Meeting', 'Other'];
  function hval(t) { var m = /^\s*(\d+(?:[.,]\d+)?)\s*h?\s*$/i.exec(t || ''), mm = /^\s*(\d+):(\d\d)\s*$/.exec(t || ''); if (mm) return +mm[1] + mm[2] / 60; return m ? parseFloat(m[1].replace(',', '.')) : NaN; }
  /* The Log time pane also changes hours that are there (17 November 2026, ADR 0039): a click on a block opens it filled
     in with the block's date, hours, start, work package, activity and comment; Save keeps the change and Remove takes the
     block away. Planned hours need no work package. A Start field says from when the hours run. */
  /* Block time (17 November 2026, ADR 0039): the same pane also blocks time in a project ahead, as planned hours: choose
     the project, and if you like a work package of it. Log time or Block time stands at the top of the pane; it opens on
     Block time for a day after today and when you click Block time. Blocked time is kept in this browser and can be
     changed or removed like the rest. */
  var PIDOF = ECW ? { DC: 11, CS: 201, HD: 203 } : { NRL: 607, WART: 606, PLT: 605 };
  function logDialog(day, h, until, from, edit, mode0) {
    /* One way in (17 November 2026, ADR 0039): Log time, on a work package. Logged as a repeat, the times after today are
       planned hours, the times up to today logged ones; there is no separate Block time. */
    var mode = edit && edit.kind === 'planned' ? 'plan' : 'log';
    var old = document.getElementById('op-log-time'); if (old) old.remove();
    var pane = document.createElement('aside'); pane.id = 'op-log-time'; pane.setAttribute('role', 'dialog'); pane.setAttribute('aria-modal', 'true'); pane.setAttribute('aria-labelledby', 'op-lt-h');
    var hd = document.querySelector('header'), top = hd ? Math.max(0, Math.round(hd.getBoundingClientRect().bottom / (parseFloat(getComputedStyle(document.documentElement).zoom) || 1))) : 52;
    pane.style.cssText = "position:fixed;top:" + top + "px;right:0;bottom:0;z-index:150;width:min(440px,94vw);box-sizing:border-box;background:#ffffff;border-left:1px solid #d6d9de;box-shadow:-12px 0 32px rgba(27,28,29,.14);display:flex;flex-direction:column;font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d)";
    var IN = "width:100%;box-sizing:border-box;height:38px;padding:0 10px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);font:400 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);background:#ffffff";
    pane.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:16px 20px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)"><span aria-hidden="true" style="flex:none;width:32px;height:32px;border-radius:8px;background:#e7f3ea;color:#1e6b2a;display:inline-flex;align-items:center;justify-content:center"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg></span><h2 id="op-lt-h" style="margin:0;flex:1;font-size:20px;font-weight:700">' + (edit ? (edit.kind === 'planned' ? 'Planned time' : 'Edit logged time') : 'Log time') + '</h2><button type="button" data-x aria-label="Close" title="Close" style="width:34px;height:34px;border:0;border-radius:8px;background:transparent;cursor:pointer;color:var(--sc-work-text,#3d4047)"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"></path></svg></button></div>'
      + '<form novalidate style="flex:1;overflow:auto;padding:18px 20px;display:flex;flex-direction:column;gap:16px">'
      + '<label data-proj style="display:none;flex-direction:column;gap:6px;font-weight:700"><span>Project <span style="color:var(--sc-accent-deep,#a30000)">*</span></span><select name="pid" style="' + IN + '"><option value="">Choose a project</option>' + (window.OPT ? Object.keys(OPT.reg.projects).map(function (k) { return OPT.project(k); }).filter(function (q) { return q && q.id !== 616; }).sort(function (a, b) { return (PIDOF[codeOf(b.id)] ? 1 : 0) - (PIDOF[codeOf(a.id)] ? 1 : 0) || a.id - b.id; }).map(function (q) { return '<option value="' + q.id + '">' + q.name + '</option>'; }).join('') : '') + '</select></label>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label style="display:flex;flex-direction:column;gap:6px;font-weight:700;min-width:0"><span>Date <span style="color:var(--sc-accent-deep,#a30000)">*</span></span><input name="day" type="date" required style="' + IN + '"></label>'
      + '<label data-rep style="display:flex;flex-direction:column;gap:6px;font-weight:700;min-width:0">Repeat<select name="repeat" style="' + IN + '"><option value="0">Does not repeat</option><option value="1">Every working day</option><option value="7">Every week</option><option value="14">Every 2 weeks</option><option value="28">Every 4 weeks</option><option value="c">Custom…</option></select></label></div>'
      + '<div data-custom style="display:none;flex-direction:column;gap:10px;padding:12px;border:1px solid var(--sc-work-line,#e4e6ea);border-radius:8px;background:#f8f9fa">'
      + '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-weight:700">Every<input name="cn" type="number" min="1" max="52" value="1" aria-label="How many" style="' + IN + ';width:72px"><select name="cu" aria-label="Days, weeks or months" style="' + IN + ';width:auto"><option value="d">days</option><option value="w" selected>weeks</option><option value="m">months</option></select></div>'
      + '<div data-cwd role="group" aria-label="On" style="display:flex;flex-wrap:wrap;align-items:center;gap:6px"><span style="font-weight:700;margin-right:4px">On</span>' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map(function (n, i) { return '<button type="button" data-wd="' + (i + 1) + '" aria-pressed="false" style="height:32px;min-width:46px;padding:0 10px;border:1px solid #d6d9de;border-radius:16px;background:#ffffff;font:600 13px var(--sc-font,\'Fira Sans\'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer">' + n + '</button>'; }).join('') + '</div></div>'
      + '<label data-until style="display:none;flex-direction:column;gap:6px;font-weight:700;min-width:0">Until <input name="until" type="date" style="' + IN + '"></label>'
      + '<p data-days style="margin:-8px 0 0;font-size:13px;color:var(--sc-work-muted,#5e6168)"></p>'
      + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label style="display:flex;flex-direction:column;gap:6px;font-weight:700;min-width:0"><span><span data-hlab>Hours</span> <span style="color:var(--sc-accent-deep,#a30000)">*</span></span><input name="h" required placeholder="For example 1.5h or 1:30" style="' + IN + '"></label>'
      + '<label style="display:flex;flex-direction:column;gap:6px;font-weight:700;min-width:0">Start<select name="from" style="' + IN + '"><option value="">After the others</option>' + (function () { var o = ''; for (var t = 0; t < 24; t += 0.5) o += '<option value="' + t + '">' + clock(t) + '</option>'; return o; })() + '</select></label></div>'
      + '<div style="display:flex;flex-direction:column;gap:6px;position:relative"><label for="op-lt-wi" style="font-weight:700">Work package<span data-wi-star> <span style="color:var(--sc-accent-deep,#a30000)">*</span></span></label><input id="op-lt-wi" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="op-lt-list" placeholder="Type to search" style="' + IN + '"><div id="op-lt-list" role="listbox" style="display:none;position:absolute;top:64px;left:0;right:0;z-index:2;max-height:260px;overflow:auto;padding:4px;background:#ffffff;border:1px solid #d6d9de;border-radius:8px;box-shadow:0 12px 28px rgba(27,28,29,.16)"></div></div>'
      + '<label style="display:flex;flex-direction:column;gap:6px;font-weight:700">Activity<select name="act" disabled style="' + IN + '"><option value="">Choose a work package first</option></select></label>'
      + '<label style="display:flex;flex-direction:column;gap:6px;font-weight:700">Comment<textarea name="what" rows="3" style="' + IN + ';height:auto;padding:8px 10px;resize:vertical"></textarea></label>'
      + '<p data-err role="alert" style="margin:0;color:var(--sc-accent-deep,#a30000);font-weight:600;display:none"></p>'
      + '</form><div style="display:flex;justify-content:flex-end;gap:10px;padding:14px 20px;border-top:1px solid var(--sc-work-soft,#eef0f3)">' + (edit ? '<button type="button" data-remove style="margin-right:auto;display:inline-flex;align-items:center;gap:6px;height:38px;padding:0 14px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font:700 14px var(--sc-font,\'Fira Sans\'),sans-serif;color:#a1251b;cursor:pointer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"></path></svg>Remove</button>' : '') + '<button type="button" data-x style="height:38px;padding:0 16px;border:1px solid var(--sc-work-field,#828a95);border-radius:var(--sc-radius, 8px);background:#ffffff;font:600 14px var(--sc-font,\'Fira Sans\'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer">Cancel</button><button type="button" data-log style="display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 18px;border:1px solid #1e6b2a;border-radius:var(--sc-radius, 8px);background:#1f883d;font:700 14px var(--sc-font,\'Fira Sans\'),sans-serif;color:#ffffff;cursor:pointer"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L20 7"></path></svg>' + (edit ? 'Save' : 'Log') + '</button></div>';
    document.body.appendChild(pane);
    var f = pane.querySelector('form'), wi = pane.querySelector('#op-lt-wi'), list = pane.querySelector('#op-lt-list'), act = f.querySelector('[name=act]'), err = f.querySelector('[data-err]'), chosen = null;
    f.querySelector('[name=day]').value = day || TODAY; f.querySelector('[name=h]').value = h ? (Math.round(h * 100) / 100) + 'h' : '';
    if (from != null) f.querySelector('[name=from]').value = String(Math.round(from * 2) / 2);
    var pidSel = f.querySelector('[name=pid]');
    function setMode(m) {
      mode = m;
      Array.prototype.forEach.call(pane.querySelectorAll('[data-mode]'), function (b) { var on = b.getAttribute('data-mode') === m; b.setAttribute('aria-checked', String(on)); b.style.background = on ? '#ffffff' : 'transparent'; b.style.color = on ? 'var(--sc-work-ink,#1b1c1d)' : 'var(--sc-work-muted,#5e6168)'; b.style.boxShadow = on ? '0 1px 2px rgba(27,28,29,.15)' : 'none'; });
      var note = pane.querySelector('[data-mode-note]'); if (note) note.textContent = m === 'plan' ? 'Reserve hours in a project ahead; add a work package if you know it.' : 'Write down hours you spent on a work package.';
      if (!edit) pane.querySelector('#op-lt-h').textContent = m === 'plan' ? 'Block time' : 'Log time';
      pane.querySelector('[data-proj]').style.display = m === 'plan' ? 'flex' : 'none';
      pane.querySelector('[data-wi-star]').style.display = m === 'plan' ? 'none' : '';
      var lb2 = pane.querySelector('[data-log]'); lb2.lastChild.nodeValue = edit ? 'Save' : m === 'plan' ? 'Block' : 'Log';
    }
    Array.prototype.forEach.call(pane.querySelectorAll('[data-mode]'), function (b) { b.addEventListener('click', function () { setMode(b.getAttribute('data-mode')); }); });
    if (edit && edit.kind === 'planned') pidSel.value = String(edit.pid || PIDOF[edit.p] || '');
    if (!edit && cfg.pid) pidSel.value = String(cfg.pid);
    var repSel = f.querySelector('[name=repeat]');
    function repOn() { return repSel.value !== '0'; }
    /* A repeat of your own (17 November 2026, ADR 0039): every n days, every n weeks on the weekdays you tick, or every
       n months on the same date; days off and weekends are left out. */
    var cwd = {}; function cwdShow() { Array.prototype.forEach.call(pane.querySelectorAll('[data-wd]'), function (b) { var on = !!cwd[b.dataset.wd]; b.setAttribute('aria-pressed', String(on)); b.style.background = on ? '#ffffff' : '#ffffff'; b.style.borderColor = on ? '#1138a0' : '#d6d9de'; b.style.boxShadow = on ? 'inset 0 0 0 1px #1138a0' : 'none'; b.style.color = on ? '#1138a0' : 'var(--sc-work-ink,#1b1c1d)'; }); }
    function cwdDefault() { var g = date(f.querySelector('[name=day]').value || TODAY).getDay(); cwd = {}; if (g > 0 && g < 6) cwd[g] = true; cwdShow(); }
    Array.prototype.forEach.call(pane.querySelectorAll('[data-wd]'), function (b) { b.addEventListener('click', function () { cwd[b.dataset.wd] = !cwd[b.dataset.wd]; cwdShow(); sayDays(); }); });
    ['cn', 'cu'].forEach(function (n) { f.querySelector('[name=' + n + ']').addEventListener('input', function () { pane.querySelector('[data-cwd]').style.display = f.querySelector('[name=cu]').value === 'w' ? 'flex' : 'none'; sayDays(); }); });
    cwdDefault();
    /* Hours that repeat (17 November 2026, ADR 0039): every working day, every week, every 2 or 4 weeks, up to Until,
       days off left out. Each time is a block of its own in one series: it can be changed alone, and Remove takes away
       this one or the whole series. */
    function daysOf() {
      var a = f.querySelector('[name=day]').value, r = repSel.value === 'c' ? 'c' : +repSel.value, b = repOn() ? (f.querySelector('[name=until]').value || a) : a, out = [];
      if (!/^\d{4}-\d\d-\d\d$/.test(a) || !/^\d{4}-\d\d-\d\d$/.test(b) || b < a) return out;
      if (r === 'c') {
        var n = Math.max(1, Math.min(52, parseInt(f.querySelector('[name=cn]').value, 10) || 1)), u2 = f.querySelector('[name=cu]').value, ok = function (x) { return weekday(x) && !OFF[x]; };
        if (u2 === 'd') { for (var x = a; x <= b && out.length < 260; x = add(x, n)) if (ok(x)) out.push(x); }
        else if (u2 === 'm') { var d0 = date(a); for (var k = 0; out.length < 260; k += n) { var dm = new Date(d0.getFullYear(), d0.getMonth() + k, d0.getDate(), 12); if (dm.getDate() !== d0.getDate()) continue; var xm = iso(dm); if (xm > b) break; if (ok(xm)) out.push(xm); } }
        else { var m0 = monday(a); for (var y = a; y <= b && out.length < 260; y = add(y, 1)) { var wk = Math.round((date(monday(y)) - date(m0)) / 6048e5); if (wk % n === 0 && cwd[date(y).getDay()] && ok(y)) out.push(y); } }
        return out;
      }
      for (var v = a; v <= b && out.length < 260; v = add(v, r > 1 ? r : 1)) if (weekday(v) && !OFF[v]) out.push(v);
      return out;
    }
    function sayDays() {
      var r = repOn(), u = f.querySelector('[name=until]').value, a = f.querySelector('[name=day]').value, n = daysOf().length, hh = hval(f.querySelector('[name=h]').value);
      pane.querySelector('[data-until]').style.display = r ? 'flex' : 'none';
      pane.querySelector('[data-custom]').style.display = repSel.value === 'c' ? 'flex' : 'none';
      pane.querySelector('[data-hlab]').textContent = r ? 'Hours each time' : 'Hours';
      var dn = pane.querySelector('[data-days]'); dn.style.display = r ? '' : 'none';
      dn.textContent = !r ? '' : !u ? 'Choose until when it repeats.' : u < a ? 'Until comes before the date.' : n + (n === 1 ? ' time' : ' times') + (hh > 0 ? ', ' + hours(hh * n) + ' in all' : '') + '; days off are left out.';
    }
    if (until && until > (day || TODAY)) { repSel.value = '1'; f.querySelector('[name=until]').value = until; }
    repSel.addEventListener('change', function () { var u = f.querySelector('[name=until]'), a = f.querySelector('[name=day]').value; if (repOn() && (!u.value || u.value <= a)) u.value = add(a, repSel.value === 'c' ? 56 : +repSel.value === 1 ? 4 : +repSel.value * 4); if (repSel.value === 'c') cwdDefault(); sayDays(); });
    ['day', 'until', 'h'].forEach(function (n) { f.querySelector('[name=' + n + ']').addEventListener('input', sayDays); });
    sayDays();
    if (edit && edit.series) {
      var sib = items.filter(function (i) { return i.series === edit.series; });
      var sn = document.createElement('p'); sn.style.cssText = 'margin:-6px 0 0;font-size:13px;color:var(--sc-work-muted,#5e6168)'; sn.textContent = 'One of ' + sib.length + ' times in a series; Save changes this one.'; f.querySelector('[name=day]').closest('div').after(sn);
    }
    // open work packages, your own first
    var all = window.OPT ? Object.keys(OPT.reg.items).map(OPT.item).filter(function (x) { return x && x.column !== 'Done'; }) : [];
    var ME = (window.OPT && OPT.me) || 'Sophia Kovač';
    all.sort(function (a, b) { return (cfg.pids ? (cfg.pids.indexOf(+b.project) !== -1) - (cfg.pids.indexOf(+a.project) !== -1) : 0) || (b.assignee === ME) - (a.assignee === ME); });
    /* All and Recent (17 November 2026, ADR 0039), as in classic OpenProject: Recent lists the work packages you logged
       time on, the last one first. */
    var listTab = 'all';
    function recent() {
      var seen = {}, out = [];
      items.filter(function (i) { return i.key && i.kind === 'logged'; }).sort(function (a, b) { return a.day < b.day ? 1 : a.day > b.day ? -1 : b.id - a.id; })
        .forEach(function (i) { if (seen[i.key]) return; var x = OPT.item(i.key); if (!x) return; seen[i.key] = 1; out.push(x); });
      return out;
    }
    function show() {
      var t = wi.value.trim().toLowerCase(), src = listTab === 'recent' ? recent() : all, l = src.filter(function (x) { var q = OPT.project(x.project) || {}; return !t || (x.key + ' ' + x.title + ' ' + (q.name || '')).toLowerCase().indexOf(t) !== -1; }).slice(0, 40);
      list.innerHTML = '';
      var bar = document.createElement('div'); bar.setAttribute('role', 'tablist'); bar.style.cssText = 'position:sticky;top:-4px;z-index:1;display:flex;gap:4px;margin:-4px -4px 4px;padding:4px 8px 0;background:#ffffff;border-bottom:1px solid var(--sc-work-line,#e4e6ea)';
      [['all', 'All'], ['recent', 'Recent']].forEach(function (tb) {
        var on = listTab === tb[0], b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(on)); b.setAttribute('data-wi-tab', tb[0]); b.textContent = tb[1];
        b.style.cssText = "height:36px;padding:0 12px;border:0;border-bottom:2px solid " + (on ? '#fd8c73' : 'transparent') + ";background:transparent;font:" + (on ? 700 : 400) + " 14px var(--sc-font,'Fira Sans'),sans-serif;color:var(--sc-work-ink,#1b1c1d);cursor:pointer";
        b.addEventListener('mousedown', function (e) { e.preventDefault(); listTab = tb[0]; show(); });
        bar.appendChild(b);
      });
      list.appendChild(bar);
      if (!l.length) { var em = document.createElement('div'); em.style.cssText = 'padding:8px 10px;color:var(--sc-work-muted,#5e6168)'; em.textContent = listTab === 'recent' ? (t ? 'No recent work package matches.' : 'You have not logged time on a work package yet.') : 'No open work package matches.'; list.appendChild(em); }
      l.forEach(function (x) {
        var q = OPT.project(x.project) || {}, o = document.createElement('div'); o.setAttribute('role', 'option'); o.tabIndex = -1;
        o.style.cssText = 'display:flex;flex-direction:column;gap:1px;padding:7px 10px;border-radius:6px;cursor:pointer';
        o.innerHTML = '<span><b style="color:var(--sc-primary,#3669a5)"></b> <span></span></span><span style="font-size:12px;color:var(--sc-work-muted,#5e6168)"></span>';
        o.querySelector('b').textContent = x.key; o.querySelector('span > span').textContent = x.title; o.lastChild.textContent = (q.name || '') + (x.assignee ? ' \u00b7 ' + x.assignee : '');
        o.addEventListener('mouseenter', function () { o.style.background = '#eef3f9'; }); o.addEventListener('mouseleave', function () { o.style.background = ''; });
        o.addEventListener('mousedown', function (e) { e.preventDefault(); pick(x); });
        list.appendChild(o);
      });
      list.style.display = 'block'; wi.setAttribute('aria-expanded', 'true');
    }
    function pick(x) {
      chosen = x; wi.value = x.key + ' ' + x.title; list.style.display = 'none'; wi.setAttribute('aria-expanded', 'false'); if (x.project) pidSel.value = String(x.project);
      act.disabled = false; act.innerHTML = ACTS.map(function (a) { return '<option>' + a + '</option>'; }).join(''); act.value = /Task|Bug|Feature|User story/.test(x.type) ? 'Development' : /Milestone|Decision|Goal|Key result|Epic/.test(x.type) ? 'Management' : 'Other';
    }
    if (edit) {
      var nk = !edit.key && edit.wp && OPT.reg && OPT.reg.nums ? OPT.reg.nums[String(edit.wp)] : null, ex = (edit.key && OPT.item(edit.key)) || (nk && OPT.item(nk));
      if (ex) pick(ex);
      else if (edit.wp || edit.key) { chosen = { key: edit.key || nk || '#' + edit.wp, title: edit.what, project: edit.pid || null, type: '' }; wi.value = chosen.key + ' ' + edit.what; act.disabled = false; act.innerHTML = ACTS.map(function (a) { return '<option>' + a + '</option>'; }).join(''); }
      if (edit.act && !act.disabled) act.value = edit.act;
      if (edit.kind !== 'planned' && edit.what && (!ex || edit.what !== ex.title)) f.querySelector('[name=what]').value = edit.what;
      if (edit.series) {
        var rs = document.createElement('button'); rs.type = 'button'; rs.setAttribute('data-remove-series', ''); rs.textContent = 'Remove the series';
        rs.style.cssText = "height:38px;padding:0 14px;border:1px solid #d6d9de;border-radius:var(--sc-radius, 8px);background:#ffffff;font:700 14px var(--sc-font,'Fira Sans'),sans-serif;color:#a1251b;cursor:pointer";
        var rm1 = pane.querySelector('[data-remove]'); rm1.lastChild.nodeValue = 'Remove this one'; rm1.after(rs); rm1.style.marginRight = '0'; rs.style.marginRight = 'auto';
        rs.addEventListener('click', function () {
          var gone = items.filter(function (i) { return i.series === edit.series; });
          items = items.filter(function (i) { return i.series !== edit.series; }); gone.forEach(function (i) { if (!i.mine) keepEdit(i, true); }); keepAll();
          pane.remove(); render(); root.querySelector('.op-cal-status').textContent = 'Removed the series: ' + gone.length + ' times, ' + hours(gone.reduce(function (t, i) { return t + i.h; }, 0)) + '.';
        });
      }
      pane.querySelector('[data-remove]').addEventListener('click', function () {
        items = items.filter(function (i) { return i !== edit; }); if (edit.mine) keepAll(); else keepEdit(edit, true);
        pane.remove(); render(); root.querySelector('.op-cal-status').textContent = 'Removed ' + hours(edit.h) + ' on ' + (edit.key || P[edit.p][1]) + ', ' + fmt(edit.day, { weekday: 'short', day: 'numeric', month: 'short' }) + '.';
      });
    }
    setMode(mode);
    wi.addEventListener('focus', show); wi.addEventListener('input', function () { chosen = null; act.disabled = true; act.innerHTML = '<option value="">Choose a work package first</option>'; show(); });
    wi.addEventListener('blur', function () { setTimeout(function () { list.style.display = 'none'; wi.setAttribute('aria-expanded', 'false'); }, 120); });
    function close() { pane.remove(); var b = root.querySelector('[data-log-time]'); if (b) b.focus(); }
    Array.prototype.forEach.call(pane.querySelectorAll('[data-x]'), function (b) { b.addEventListener('click', close); });
    pane.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    pane.querySelector('[data-log]').addEventListener('click', function () {
      var d = f.querySelector('[name=day]').value, hh = hval(f.querySelector('[name=h]').value), msg = '', u = f.querySelector('[name=until]').value, ds = daysOf();
      if (!/^\d{4}-\d\d-\d\d$/.test(d)) msg = 'Choose a date.'; else if (repOn() && !u) msg = 'Choose until when it repeats.'; else if (repSel.value === 'c' && f.querySelector('[name=cu]').value === 'w' && !Object.keys(cwd).some(function (k) { return cwd[k]; })) msg = 'Tick at least one weekday.'; else if (u && u < d) msg = 'Until comes before the date.'; else if (!ds.length) msg = 'There is no working day in that time: choose other dates.'; else if (!(hh > 0 && hh <= 24) || Math.abs(hh * 2 - Math.round(hh * 2)) > 1e-9) msg = 'Hours: whole or half hours, from 0.5 to 24, for example 1.5h or 2h.'; else if (!chosen && mode !== 'plan') msg = 'Choose a work package.'; else if (mode === 'plan' && !chosen && !pidSel.value) msg = 'Choose a project.';
      if (msg) { err.textContent = msg; err.style.display = 'block'; return; }
      var fv = f.querySelector('[name=from]').value, f0 = fv === '' ? null : Math.min(24 - hh, +fv);
      if (edit) {
        freeze(edit); var was = edit.h;
        edit.day = d; edit.h = Math.round(hh * 2) / 2; edit.from = f0 == null ? undefined : f0;
        if (chosen) { if (chosen.project) { edit.pid = +chosen.project; edit.p = codeFor(+chosen.project); } if (chosen.key && chosen.key.charAt(0) !== '#') edit.key = chosen.key; }
        else if (mode === 'plan' && pidSel.value) { edit.pid = +pidSel.value; edit.p = codeFor(+pidSel.value); if (wi.value.trim() === '') edit.key = undefined; }
        if (!act.disabled) edit.act = act.value;
        if (edit.kind !== 'planned') edit.what = f.querySelector('[name=what]').value.trim() || (chosen && chosen.title) || edit.what;
        /* Repeat when you change hours that are there (20 November 2026, ADR 0039): this block stays and the same hours
           come on the other days of the repeat, in one series with it; logged ones after today are planned. */
        var more = ds.filter(function (v) { return v !== d; });
        if (more.length) {
          var sr = edit.series || 's' + Date.now().toString(36); edit.series = sr;
          more.forEach(function (v) { items.push({ id: ++seq, day: v, p: edit.p, pid: edit.pid || PIDOF[edit.p], key: edit.key, what: edit.what, h: edit.h, act: edit.act, from: edit.from, kind: edit.kind === 'planned' || v > TODAY ? 'planned' : 'logged', series: sr, mine: true }); });
        }
        if (edit.mine) keepAll(); else { keepEdit(edit); if (more.length) keepAll(); }
        pane.remove(); if (view === 'day' || view === 'week') anchor = d; render();
        root.querySelector('.op-cal-status').textContent = (was !== edit.h ? 'Changed ' + hours(was) + ' to ' + hours(edit.h) : 'Saved') + ' on ' + (edit.key || P[edit.p][1]) + ', ' + fmt(d, { weekday: 'short', day: 'numeric', month: 'short' }) + (more.length ? '; and ' + more.length + ' more times in a series' : '') + '.';
        return;
      }
      from = f0 == null ? null : f0;
      var series = ds.length > 1 ? 's' + Date.now().toString(36) : undefined;
      if (mode === 'plan') {
        var pp = chosen ? +chosen.project : +pidSel.value, pq = OPT.project(pp) || {}, hr2 = Math.round(hh * 2) / 2, note2 = f.querySelector('[name=what]').value.trim();
        ds.forEach(function (v) { items.push({ id: ++seq, day: v, p: codeFor(pp), pid: pp, key: chosen ? chosen.key : undefined, what: note2 || (chosen ? chosen.title : 'Blocked for ' + pq.name), h: hr2, act: act.disabled ? undefined : act.value, from: from != null ? from : undefined, kind: 'planned', series: series, mine: true }); });
        keepAll(); pane.remove(); if (view === 'day' || view === 'week') anchor = ds[0]; render();
        root.querySelector('.op-cal-status').textContent = 'Blocked ' + hours(hr2) + (ds.length > 1 ? (+repSel.value === 1 ? ' a day' : ' each time') : '') + ' in ' + pq.name + (chosen ? ' for ' + chosen.key : '') + ', ' + fmt(ds[0], { weekday: 'short', day: 'numeric', month: 'short' }) + (ds.length > 1 ? ' to ' + fmt(ds[ds.length - 1], { weekday: 'short', day: 'numeric', month: 'short' }) : '') + '.';
        return;
      }
      var what = f.querySelector('[name=what]').value.trim() || chosen.title;
      var hr = Math.round(hh * 2) / 2;
      ds.forEach(function (v) { items.push({ id: ++seq, day: v, p: codeFor(+chosen.project), pid: +chosen.project, key: chosen.key, what: what, h: hr, act: act.value, from: from != null ? from : undefined, kind: series && v > TODAY ? 'planned' : 'logged', series: series, mine: true }); });
      keepAll(); pane.remove();
      if (view === 'day' || view === 'week') anchor = ds[0]; render();
      var w = function (v) { return fmt(v, { weekday: 'short', day: 'numeric', month: 'short' }); };
      var ahead = series ? ds.filter(function (v) { return v > TODAY; }).length : 0;
      root.querySelector('.op-cal-status').textContent = ds.length === 1 ? 'Logged ' + hours(hr) + ' on ' + chosen.key + ', ' + w(ds[0]) + '.' : 'Logged ' + hours(hr) + (+repSel.value === 1 ? ' a day' : ' each time') + ' on ' + chosen.key + ', ' + w(ds[0]) + ' to ' + w(ds[ds.length - 1]) + ': ' + ds.length + ' times, ' + hours(hr * ds.length) + (ahead ? '; the ' + ahead + ' after today are planned' : '') + '.';
    });
    setTimeout(function () { (edit ? f.querySelector('[name=h]') : h ? wi : f.querySelector('[name=h]')).focus(); }, 0);
  }
  function editHours(id) {
    var it = items.filter(function (i) { return i.id === id; })[0]; if (!it) return;
    var st = starts(onDay(it.day));
    logDialog(it.day, it.h, null, it.from != null ? it.from : st[it.id], it);
  }
  // Drag down an empty part of a day (Day and Week) to log that much time, by the hour lines. Only whole and half
  // hours (14 November 2026, ADR 0039): the band starts on the hour or the half hour, such as 12:00 or 12:30, and
  // grows by half hours; the band says from when to when. In Week the band also goes sideways (15 November 2026): drag
  // over the days and the same hours are logged on each of them, days off left out.
  function dragLog() {
    var band = null, c0 = null, y0 = 0, PXH = 40, HALF = 20, moved = false, bands = [], range = [];
    function z() { return parseFloat(getComputedStyle(document.documentElement).zoom) || 1; }
    function at(y) { var m = Math.round((H0 + y / PXH) * 60), h = Math.floor(m / 60) % 24; return (h < 10 ? '0' : '') + h + ':' + (m % 60 < 10 ? '0' : '') + (m % 60); }
    function span(y) { var lo = Math.max(0, Math.floor(Math.min(y, y0) / HALF) * HALF), hi = Math.min((24 - H0) * PXH, Math.max(lo + HALF, Math.ceil(Math.max(y, y0) / HALF) * HALF)); if (hi === lo) hi = lo + HALF; return [lo, hi]; }
    function cols() { return Array.prototype.slice.call(root.querySelectorAll('.op-cal-day')); }
    // the days between where the drag began and the day under the pointer
    function across(x) {
      var cs = cols(), i0 = cs.indexOf(c0), i1 = i0;
      cs.forEach(function (c, i) { var r = c.getBoundingClientRect(); if (x >= r.left && x < r.right) i1 = i; });
      if (x < cs[0].getBoundingClientRect().left) i1 = 0; if (x >= cs[cs.length - 1].getBoundingClientRect().right) i1 = cs.length - 1;
      return cs.slice(Math.min(i0, i1), Math.max(i0, i1) + 1);
    }
    function show(y, x) {
      var r = span(y), cs = x == null ? (range.length ? range : [c0]) : across(x);
      range = cs; bands.forEach(function (b) { b.remove(); }); bands = [];
      var on = cs.filter(function (c) { return !OFF[c.dataset.day]; }), n = on.length, h = (r[1] - r[0]) / PXH;
      cs.forEach(function (c) {
        var b = band.cloneNode(false), off = OFF[c.dataset.day];
        b.style.top = r[0] + 'px'; b.style.height = (r[1] - r[0]) + 'px';
        if (off) { b.style.background = 'repeating-linear-gradient(135deg,rgba(94,97,104,.08) 0 6px,transparent 6px 12px)'; b.style.borderStyle = 'dashed'; b.style.borderColor = '#a0a5ad'; }
        b.textContent = off ? off + ', left out' : c === on[n - 1] ? at(r[0]) + '–' + at(r[1]) + ' · ' + h + ' h' + (n > 1 ? ' × ' + n + ' days' : '') : '';
        c.appendChild(b); bands.push(b);
      });
      return r;
    }
    function yOf(e) { return (e.clientY - c0.getBoundingClientRect().top) / z(); }
    root.addEventListener('mousedown', function (e) {
      if (e.button !== 0 || (view !== 'day' && view !== 'week')) return;
      var c = e.target.closest('.op-cal-day'); if (!c || e.target.closest('.op-cal-item') || OFF[c.dataset.day]) return;
      e.preventDefault(); c0 = c; moved = false; PXH = HH; HALF = HH / 2; y0 = yOf(e);
      band = document.createElement('span'); band.setAttribute('data-log-band', '');
      band.style.cssText = "position:absolute;left:4px;right:4px;border-radius:6px;background:rgba(31,136,61,.14);border:1px solid #1f883d;display:flex;align-items:flex-start;justify-content:flex-end;padding:2px 6px;box-sizing:border-box;overflow:hidden;white-space:nowrap;font:700 12px var(--sc-font,'Fira Sans'),sans-serif;color:#1e6b2a;pointer-events:none;z-index:3";
      range = [c]; show(y0, e.clientX);
    });
    document.addEventListener('mousemove', function (e) { if (!band) return; var y = yOf(e); if (Math.abs(y - y0) > 4) moved = true; show(y, view === 'week' ? e.clientX : null); });
    document.addEventListener('mouseup', function (e) {
      if (!band) return; var r = span(yOf(e)), on = range.filter(function (c) { return !OFF[c.dataset.day]; });
      bands.forEach(function (b) { b.remove(); }); bands = []; band = null; c0 = null;
      var many = range.length > 1; range = [];
      if (!on.length) return;
      logDialog(on[0].dataset.day, moved || many ? (r[1] - r[0]) / PXH : 1, many ? on[on.length - 1].dataset.day : null, H0 + r[0] / PXH);
    });
  }
  // the calendar and My availability end at the bottom of the window; what does not fit scrolls inside them
  function fitRow() {
    var row = cfg.row && document.getElementById(cfg.row); if (!row || !row.offsetParent) return;
    var Z = parseFloat(getComputedStyle(document.documentElement).zoom) || 1, top = row.getBoundingClientRect().top / Z + (window.scrollY || 0) / Z;
    var h = Math.max(360, Math.floor(window.innerHeight / Z - top - 24));
    if (Math.abs((parseFloat(row.style.height) || 0) - h) > 1) row.style.height = h + 'px';
    // the page itself does not scroll on My hours: whatever still sticks out under the row comes off its height
    var over = document.documentElement.scrollHeight - window.innerHeight;
    if (over > 0 && h > 360) row.style.height = Math.max(360, h - Math.ceil(over / Z) - 1) + 'px';
  }
  function start() {
    root = typeof cfg.root === 'string' ? document.getElementById(cfg.root) : cfg.root;
    if (!root) { setTimeout(start, 50); return; }
    if (!root.querySelector('.op-cal-body')) skeleton(root);
    if (cfg.row) {
      window.addEventListener('resize', fitRow);
      if (window.ResizeObserver) new ResizeObserver(fitRow).observe(document.getElementById(cfg.row));
      fitRow();
    } else if (cfg.height) root.style.height = cfg.height + 'px';
    restore();
    render();
    var lb = Array.prototype.filter.call(root.querySelectorAll('button'), function (b) { return /Log time/.test(b.textContent); })[0];
    if (lb) { lb.setAttribute('data-log-time', ''); lb.addEventListener('click', function () { logDialog(view === 'day' ? anchor : TODAY, 0, null, null, null, 'log'); });
      }
    dragLog();
    root.addEventListener('click', function (e) {
      var ci = e.target.closest('.op-cal-item'); if (ci) { editHours(+ci.dataset.id); return; }
      var b = e.target.closest('.op-cal-view'); if (b) { view = b.dataset.view; render(); return; }
      if (e.target.closest('.op-cal-prev')) step(-1);
      if (e.target.closest('.op-cal-next')) step(1);
      if (e.target.closest('.op-cal-today')) { anchor = TODAY; render(); }
    });
    var dragged = null;
    root.addEventListener('dragstart', function (e) { var it = e.target.closest('.op-cal-item'); if (!it) return; dragged = +it.dataset.id; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', it.dataset.id); it.style.opacity = '0.5'; });
    root.addEventListener('dragend', function (e) { var it = e.target.closest('.op-cal-item'); if (it) it.style.opacity = ''; });
    root.addEventListener('dragover', function (e) { var c = e.target.closest('.op-cal-day'); if (c && dragged && !OFF[c.dataset.day]) { e.preventDefault(); c.style.boxShadow = 'inset 0 0 0 2px var(--sc-primary,#3669a5)'; } });
    root.addEventListener('dragleave', function (e) { var c = e.target.closest('.op-cal-day'); if (c) c.style.boxShadow = ''; });
    root.addEventListener('drop', function (e) {
      var c = e.target.closest('.op-cal-day'); if (!c || !dragged) return;
      e.preventDefault();
      var it = items.filter(function (i) { return i.id === dragged; })[0]; dragged = null;
      if (!it) { render(); return; }
      var from = it.day, z2 = parseFloat(getComputedStyle(document.documentElement).zoom) || 1;
      // in Day and Week the block starts where it was dropped, on the half hour (17 November 2026)
      freeze(it);
      if (view === 'day' || view === 'week') { var y = (e.clientY - c.getBoundingClientRect().top) / z2; it.from = Math.max(0, Math.min(24 - it.h, H0 + Math.round(y / HH * 2) / 2)); }
      if (it.day === from && !(view === 'day' || view === 'week')) { render(); return; }
      freeze(it); it.day = c.dataset.day; if (it.mine) keepAll(); else keepEdit(it);
      render();
      root.querySelector('.op-cal-status').textContent = 'Moved ' + hours(it.h) + ' ' + P[it.p][1] + ' ' + it.kind + ' from ' + fmt(from, { weekday: 'short', day: 'numeric', month: 'short' }) + ' to ' + fmt(it.day, { weekday: 'short', day: 'numeric', month: 'short' });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  // a calendar of its own where the page has no markup for it: the same bar as on Capacity
  function skeleton(el) {
    var chip = "height:32px;padding:0 12px;border:1px solid #d6d9de;border-radius:16px;background:#ffffff;color:var(--sc-work-text,#3d4047);font:600 13px var(--sc-font,'Fira Sans'),sans-serif;cursor:pointer";
    var ib = 'display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:var(--sc-radius, 8px);border:1px solid var(--sc-work-field,#828a95);background:#ffffff;color:var(--sc-work-ink,#1b1c1d);cursor:pointer';
    el.style.display = 'flex'; el.style.flexDirection = 'column'; el.classList.add('op-cal-own');
    if (!document.getElementById('op-cal-own-css')) { var st = document.createElement('style'); st.id = 'op-cal-own-css'; st.textContent = '.op-cal-own .op-cal-body>div{flex:1 1 auto;min-height:0}'; document.head.appendChild(st); }
    el.innerHTML = '<div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--sc-work-soft,#eef0f3)">'
      + '<span style="display:inline-flex;gap:4px"><button type="button" class="op-cal-prev" aria-label="Earlier" style="' + ib + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></button><button type="button" class="op-cal-next" aria-label="Later" style="' + ib + '"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></span>'
      + '<button type="button" class="op-cal-today" style="' + chip + '">Today</button><strong class="op-cal-title" style="font-size:16px;color:var(--sc-work-ink,#1b1c1d)"></strong><span style="flex:1"></span>'
      + '<span role="group" aria-label="Show" style="display:inline-flex;gap:6px">' + [['day', 'Day'], ['week', 'Week'], ['month', 'Month'], ['months', '3 months']].map(function (v) { return '<button type="button" class="op-cal-view" data-view="' + v[0] + '" aria-pressed="' + (v[0] === 'week') + '" style="' + chip + '">' + v[1] + '</button>'; }).join('') + '</span>'
      + '<button type="button" style="display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px;border-radius:var(--sc-radius, 8px);font:600 14px var(--sc-font,\'Fira Sans\'),sans-serif;white-space:nowrap;cursor:pointer;border:1px solid #1e6b2a;background:#1f883d;color:#ffffff"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z"></path></svg>Log time</button></div>'
      + '<div class="op-cal-body" style="flex:1 1 auto;min-height:0;display:flex;flex-direction:column"></div>'
      + '<span class="op-cal-status" aria-live="polite" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap"></span>';
  }
};
