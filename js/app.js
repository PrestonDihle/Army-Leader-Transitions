/* =============================================================================
 * app.js — Rendering engine + interactivity.
 * Depends on: model.js, storage.js, content.js, prompts.js (window.ALT.*)
 * ===========================================================================*/
(function (root) {
  'use strict';
  var ALT = root.ALT;
  var M = ALT.model, S = ALT.storage, C = ALT.content, P = ALT.prompts;

  /* ---- tiny helpers ------------------------------------------------------ */
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
    return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function hash(s) { var h = 0, i; for (i = 0; i < s.length; i++) { h = ((h << 5) - h + s.charCodeAt(i)) | 0; } return (h >>> 0).toString(36); }
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, 1800);
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast('Copied to clipboard'); },
        function () { fallbackCopy(text); });
    } else { fallbackCopy(text); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta);
    ta.select(); try { document.execCommand('copy'); toast('Copied to clipboard'); } catch (e) { toast('Press Ctrl+C to copy'); }
    document.body.removeChild(ta);
  }

  /* ---- context ----------------------------------------------------------- */
  var ctx = S.getContext();
  if (!ctx.level) ctx.level = 'CO';
  if (!ctx.position || !M.isValid(ctx.position, ctx.level)) {
    var first = M.positionsAtLevel(ctx.level)[0];
    ctx.position = first ? first.id : 'CDR';
  }
  if (!ctx.direction) ctx.direction = 'in';

  function saveCtx() { S.setContext(ctx); }
  function dirMatch(itemDir) {
    var d = itemDir || 'in';
    if (d === 'both') return true;
    if (ctx.direction === 'dual') return true; // dual shows both in & out
    return d === ctx.direction;
  }
  function ctxFilter(items) {
    return items.filter(function (it) {
      if (it.pos && it.pos.indexOf(ctx.position) === -1) return false;
      if (it.lvl && it.lvl.indexOf(ctx.level) === -1) return false;
      return dirMatch(it.dir);
    });
  }

  /* ---- context selector UI ---------------------------------------------- */
  function buildContextBar() {
    var lvlSel = $('#ctxLevel'), posSel = $('#ctxPosition'), dirSel = $('#ctxDirection');
    lvlSel.innerHTML = M.levels.map(function (l) {
      return '<option value="' + l.id + '">' + esc(l.name) + ' (' + l.abbr + ')</option>'; }).join('');
    dirSel.innerHTML = M.directions.map(function (d) {
      return '<option value="' + d.id + '">' + esc(d.shortName) + '</option>'; }).join('');
    lvlSel.value = ctx.level; dirSel.value = ctx.direction;
    refreshPositions();

    lvlSel.addEventListener('change', function () {
      ctx.level = lvlSel.value;
      refreshPositions(true);
      saveCtx(); render(); updateSummary();
    });
    posSel.addEventListener('change', function () { ctx.position = posSel.value; saveCtx(); render(); updateSummary(); });
    dirSel.addEventListener('change', function () { ctx.direction = dirSel.value; saveCtx(); render(); updateSummary(); });
  }
  function refreshPositions(autopick) {
    var posSel = $('#ctxPosition');
    var list = M.positionsAtLevel(ctx.level);
    posSel.innerHTML = list.map(function (p) {
      return '<option value="' + p.id + '">' + esc(p.name) + (p.abbr !== p.name ? ' (' + p.abbr + ')' : '') + '</option>'; }).join('');
    if (autopick && !M.isValid(ctx.position, ctx.level)) ctx.position = list[0] ? list[0].id : null;
    if (ctx.position) posSel.value = ctx.position;
  }
  function updateSummary() {
    var p = M.positionById(ctx.position), l = M.levelById(ctx.level), d = M.directionById(ctx.direction);
    $('#ctxSummary').innerHTML = 'You are: <b>' + esc(p ? p.name : '?') + '</b> at <b>' + esc(l ? l.name : '?') +
      '</b><br>' + esc(d ? d.name : '') + ' · <span class="badge sage">' + esc(d ? d.window : '') + '</span>';
  }

  /* ---- navigation -------------------------------------------------------- */
  function buildNav() {
    var nav = $('#nav'), groups = {}, order = [];
    C.sections.forEach(function (s) { if (!groups[s.group]) { groups[s.group] = []; order.push(s.group); } groups[s.group].push(s); });
    nav.innerHTML = order.map(function (g) {
      return '<h4>' + esc(g) + '</h4>' + groups[g].map(function (s) {
        return '<a href="#' + s.id + '" data-sec="' + s.id + '"><span class="ic">' + s.ic + '</span>' + esc(s.title) + '</a>';
      }).join('');
    }).join('');
  }
  function setActiveNav(id) {
    $all('#nav a').forEach(function (a) { a.classList.toggle('active', a.getAttribute('data-sec') === id); });
  }

  /* ---- router ------------------------------------------------------------ */
  function currentSection() {
    var id = (location.hash || '#overview').slice(1);
    return C.sections.some(function (s) { return s.id === id; }) ? id : 'overview';
  }
  function render() {
    var id = currentSection();
    setActiveNav(id);
    var fn = renderers[id] || renderers.overview;
    $('#view').innerHTML = fn();
    if (wiring[id]) wiring[id]();
    $('#view').scrollIntoView({ block: 'start' });
    // close mobile nav after navigation
    $('#nav').classList.remove('open');
  }

  /* ---- shared bits ------------------------------------------------------- */
  function sectionHead(eyebrow, title, lead) {
    return '<div class="section-head"><div class="eyebrow">' + esc(eyebrow) + '</div><h2>' + esc(title) + '</h2>' +
      (lead ? '<p class="lead">' + lead + '</p>' : '') + '</div>';
  }
  function watkins(text) { return '<div class="watkins"><span class="tag">The First 90 Days</span><div>' + text + '</div></div>'; }

  /* =======================================================================
   * SECTION RENDERERS
   * =====================================================================*/
  var renderers = {};

  renderers.overview = function () {
    var p = M.positionById(ctx.position), l = M.levelById(ctx.level), d = M.directionById(ctx.direction);
    return '<div class="card">' +
      sectionHead('Start Here', 'Your transition workspace', 'Tailored for <b>' + esc(p.name) + '</b> at the <b>' + esc(l.name) + '</b> level — ' + esc(d.name).toLowerCase() + '.') +
      '<p>This is a personal planning aid that runs Army transition doctrine in parallel with Michael Watkins’ <em>The First 90 Days</em>. Pick your <b>echelon</b>, <b>position</b>, and <b>transition direction</b> in the bar above and every section retailors. Your checklists, timeline, notes, and assessments <b>auto-save in this browser</b>; use <b>Export</b> to back them up.</p>' +
      '<div class="callout"><span class="k">You are probably in two transitions at once.</span> You are leaving an old job (D-90 → D+30) while starting a new one (D-30 → D+100). Set the <b>Transition</b> selector to <b>Both at once</b> to see merged checklists and the overlapping timeline.</div>' +
      '</div>' +
      '<div class="grid cols-2">' +
        '<div class="card"><h3>The Army transition model</h3><p>Six phases from notification to sustainment:</p><ul class="clean">' +
          M.phases.map(function (ph) { return '<li><b>' + ph.num + '. ' + esc(ph.name) + '</b> <span class="badge line">' + esc(ph.window) + '</span></li>'; }).join('') +
        '</ul></div>' +
        '<div class="card"><h3>The parallel playbook</h3>' + watkins(
          'Watkins’ arc maps cleanly onto the Army model: <b>prepare yourself</b> → Preparation; <b>accelerate learning</b> &amp; <b>match strategy to situation</b> → Initial Assessment; <b>secure early wins</b> &amp; <b>achieve alignment</b> → Alignment; <b>build your team / create coalitions</b> → Routines; <b>accelerate everyone</b> → Sustaining.') +
          '<p style="margin-top:10px"><a href="#diagnose">Start by diagnosing your situation (STARS) →</a></p></div>' +
      '</div>' +
      '<div class="card"><h3>Where to go next</h3><div class="pill-row">' +
        ['diagnose|Diagnose the situation', 'checklists|Work your checklists', 'timeline|See your dual timeline', 'continuity|What am I inheriting?', 'prompts|Draft philosophy / CCIR / vision'].map(function (x) {
          var a = x.split('|'); return '<a class="btn btn-sm" href="#' + a[0] + '">' + esc(a[1]) + '</a>'; }).join('') +
      '</div></div>';
  };

  renderers.diagnose = function () {
    var sel = S.scopedGet(ctx, 'stars', null);
    var cards = C.stars.map(function (s) {
      var on = sel === s.id;
      return '<div class="card' + (on ? '' : '') + '" style="border-color:' + (on ? 'var(--accent1-dk)' : 'var(--line)') + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:start;gap:10px">' +
          '<h3 style="margin:0">' + esc(s.name) + '</h3>' +
          '<button class="btn btn-sm ' + (on ? 'btn-primary' : '') + '" data-stars="' + s.id + '">' + (on ? '✓ Selected' : 'This is me') + '</button></div>' +
        '<p style="color:var(--ink-soft)">' + esc(s.army) + '</p>' +
        '<div class="grid cols-2"><div><b>Signs</b><ul class="clean">' + s.signs.map(function (x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul></div>' +
        '<div><b>Where to focus</b><ul class="clean">' + s.focus.map(function (x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul></div></div></div>';
    }).join('');
    return '<div class="card">' + sectionHead('Diagnose', 'What kind of situation am I inheriting?',
      'Watkins’ <b>STARS</b> model. Your strategy must match your situation — a turnaround and a sustaining-success unit demand opposite first moves. Pick the one that fits; the app remembers it.') +
      watkins('Most leaders fail because they run the playbook that made them successful last time, regardless of the situation. Diagnose first, then choose your strategy.') + '</div>' +
      cards;
  };

  renderers.role = function () {
    var p = M.positionById(ctx.position), l = M.levelById(ctx.level);
    var rp = C.roleProfiles[ctx.position];
    if (!rp) return '<div class="card">' + sectionHead('Your role', 'Role playbook', 'No profile for this position yet.') + '</div>';
    function list(title, arr) { return '<div class="card"><h3>' + esc(title) + '</h3><ul class="clean">' + arr.map(function (x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul></div>'; }
    var lvlNote = rp.levelNotes && rp.levelNotes[ctx.level] ? '<div class="callout"><span class="k">At ' + esc(l.name) + ':</span> ' + esc(rp.levelNotes[ctx.level]) + '</div>' : '';
    return '<div class="card">' + sectionHead('Your role', esc(p.name) + ' — your playbook',
      'A deep dive for <b>' + esc(p.name) + '</b> at the <b>' + esc(l.name) + '</b> level, drawn from the role-specific CALL handbooks.') +
      '<p>' + esc(rp.summary) + '</p>' + lvlNote +
      '<div class="callout warn"><span class="k">Your counterpart:</span> ' + esc(rp.counterpart) + '</div>' +
      (rp.quote ? '<p style="font-style:italic;color:var(--ink-soft);border-left:3px solid var(--accent1);padding-left:12px;margin-top:10px">' + esc(rp.quote) + '</p>' : '') + '</div>' +
      '<div class="grid cols-2">' + list('What good looks like', rp.mandate) + list('Your first-100-days key tasks', rp.keyTasks) + '</div>' +
      '<div class="grid cols-2">' +
        '<div class="card"><h3>Relationships to cultivate</h3><div class="pill-row">' + rp.relationships.map(function (r){return '<span class="badge line">'+esc(r)+'</span>';}).join('') + '</div>' +
        '<p style="margin-top:10px"><a href="#relationships">Open the relationships map →</a></p></div>' +
        list('Common pitfalls', rp.pitfalls) +
      '</div>' +
      '<div class="card"><div class="pill-row"><a class="btn btn-sm" href="#checklists">Your tailored checklist →</a><a class="btn btn-sm" href="#questions">Questions to ask →</a><a class="btn btn-sm" href="#prompts">Draft your documents →</a></div></div>';
  };

  renderers.phases = function () {
    var p = M.positionById(ctx.position);
    return '<div class="card">' + sectionHead('Framework', 'Phases, tips & the 90-day parallel',
      'Each Army phase, what it demands, the matching move from <em>The First 90 Days</em>, and tips tailored to <b>' + esc(p.name) + '</b>.') + '</div>' +
      M.phases.map(function (ph) {
        var phaseTips = ctxFilter(C.tips).filter(function (t) { return t.phase === ph.id; });
        var tipsHtml = phaseTips.length ? '<b style="font-size:.85rem;color:var(--accent2-dk)">Tips &amp; advice</b><ul class="clean">' +
          phaseTips.map(function (t) { return '<li>' + esc(t.t) + '</li>'; }).join('') + '</ul>' : '';
        return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px">' +
          '<h3 style="margin:0">' + ph.num + '. ' + esc(ph.name) + '</h3><span class="badge">' + esc(ph.window) + '</span></div>' +
          '<p>' + esc(ph.army) + '</p>' + watkins(esc(ph.watkins)) +
          '<div class="callout"><span class="k">Key idea:</span> ' + esc(ph.keyIdea) + '</div>' + tipsHtml + '</div>';
      }).join('');
  };

  /* ---- TIMELINE ---------------------------------------------------------- */
  var TL_MIN = -90, TL_MAX = 100, TL_SPAN = TL_MAX - TL_MIN;
  function tlx(d) { return ((Math.max(TL_MIN, Math.min(TL_MAX, d)) - TL_MIN) / TL_SPAN * 100); }
  var phaseColors = ['#9aa98f', '#c0392b', '#879e82', '#7d6b57', '#6e8569', '#8a7a63'];

  renderers.timeline = function () {
    var ticks = [-90, -60, -30, 0, 30, 60, 90, 100];
    var dday = S.get('dday', '');
    var milestones = S.scopedGet(ctx, 'milestones', []);

    var axis = ticks.map(function (d) {
      var lbl = (d > 0 ? 'D+' + d : (d < 0 ? 'D' + d : 'D-Day'));
      return '<div class="tl-tick" style="left:' + tlx(d) + '%">' + lbl + '</div>';
    }).join('');

    // inbound phase segments
    var segs = M.phases.map(function (ph, i) {
      var a = Math.max(ph.dStart, -30), b = ph.dEnd; if (b < -30) return '';
      var left = tlx(a), w = tlx(b) - left;
      if (ph.id === 'firstday') { w = 1.2; }
      return '<div class="tl-bar in" title="' + esc(ph.name + ' (' + ph.window + ')') + '" style="left:' + left + '%;width:' + Math.max(w, 1.2) + '%;background:' + phaseColors[i] + '">' + (w > 6 ? esc('P' + ph.num) : '') + '</div>';
    }).join('');

    var msFlags = milestones.map(function (m, i) {
      return '<div class="tl-tick" style="left:' + tlx(m.d) + '%;top:auto;bottom:-2px;color:var(--accent2-dk);font-weight:700" title="' + esc(m.label) + '">⚑ ' + esc(m.label.slice(0, 16)) + '</div>';
    }).join('');

    return '<div class="card">' + sectionHead('Dual transition', 'Your overlapping timeline',
      'Leaving the old job and starting the new one rarely happen sequentially. This view overlays both windows on one axis so you can spot collisions — the week your change-of-command inventory lands on top of your successor’s left-seat/right-seat.') +
      '<div class="timeline-wrap"><div class="tl">' +
        '<div class="tl-dday" style="left:' + tlx(0) + '%"><span>D-Day</span></div>' +
        '<div class="tl-axis">' + axis + '</div>' +
        '<div class="tl-track"><span class="lbl">NEW (in)</span>' + segs + '</div>' +
        '<div class="tl-track"><span class="lbl">OLD (out)</span>' +
          '<div class="tl-bar out" style="left:' + tlx(-90) + '%;width:' + (tlx(30) - tlx(-90)) + '%">Outbound D-90 → D+30</div></div>' +
        '<div class="tl-axis" style="margin-top:4px;height:18px">' + msFlags + '</div>' +
      '</div></div>' +
      '<p style="color:var(--ink-soft);font-size:.88rem">Green segments = the six inbound phases (P1–P6). Brown bar = the window you owe your old unit. Where they overlap, you owe both.</p>' +
      '</div>' +

      '<div class="grid cols-2">' +
        '<div class="card"><h3>Anchor it to real dates</h3><p>Set your D-Day (assumption of responsibility). Stored on this device only.</p>' +
          '<div class="field"><label for="ddayInput">D-Day date</label><input type="date" id="ddayInput" value="' + esc(dday) + '"></div>' +
          (dday ? '<p id="phaseNow" style="margin-top:10px"></p>' : '<p style="color:var(--ink-faint);margin-top:10px">Set a date to see which phase you’re in today.</p>') +
        '</div>' +
        '<div class="card"><h3>Add your milestones</h3><p>Plot your own events (CTC rotation, gunnery, deployment, your successor’s ceremony).</p>' +
          '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:end">' +
            '<div class="field" style="width:90px"><label>D +/- day</label><input type="text" id="msDay" placeholder="e.g. 45 or -20"></div>' +
            '<div class="field" style="flex:1;min-width:140px"><label>Label</label><input type="text" id="msLabel" placeholder="e.g. CTC rotation"></div>' +
            '<button class="btn btn-primary" id="msAdd">Add</button></div>' +
          '<div id="msList" style="margin-top:10px"></div>' +
        '</div>' +
      '</div>';
  };

  /* ---- CHECKLISTS -------------------------------------------------------- */
  function checklistItems() {
    var base = C.checklists.map(function (it, i) {
      return { _id: it.phase + '-' + hash(it.text), phase: it.phase, text: it.text, note: it.note, src: it.src, pos: it.pos, lvl: it.lvl, dir: it.dir, custom: false };
    });
    var visible = ctxFilter(base);
    var custom = S.scopedGet(ctx, 'customChecks', []);
    return visible.concat(custom);
  }
  renderers.checklists = function () {
    var items = checklistItems();
    var checks = S.scopedGet(ctx, 'checks', {});
    var doneCt = items.filter(function (it) { return checks[it._id]; }).length;
    var pct = items.length ? Math.round(doneCt / items.length * 100) : 0;

    var byPhase = {};
    items.forEach(function (it) { (byPhase[it.phase] = byPhase[it.phase] || []).push(it); });

    var groups = M.phases.filter(function (ph) { return byPhase[ph.id]; }).map(function (ph) {
      var rows = byPhase[ph.id].map(function (it) {
        return '<li class="' + (checks[it._id] ? 'done' : '') + '">' +
          '<input type="checkbox" data-check="' + it._id + '"' + (checks[it._id] ? ' checked' : '') + '>' +
          '<span class="txt"><span>' + esc(it.text) + '</span>' + (it.note ? '<small>' + esc(it.note) + '</small>' : '') + '</span>' +
          (it.src ? '<span class="src">' + esc(it.src) + '</span>' : (it.custom ? '<button class="btn btn-ghost btn-sm" data-delcheck="' + it._id + '" title="Remove">×</button>' : '')) +
          '</li>';
      }).join('');
      return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="margin:0">' + ph.num + '. ' + esc(ph.name) + '</h3>' +
        '<span class="badge line">' + esc(ph.window) + '</span></div><ul class="checklist">' + rows + '</ul>' +
        '<div style="display:flex;gap:8px;margin-top:8px"><input type="text" placeholder="Add your own item…" data-addinput="' + ph.id + '" style="flex:1">' +
        '<button class="btn btn-sm" data-addbtn="' + ph.id + '">+ Add</button></div></div>';
    }).join('');

    return '<div class="card">' + sectionHead('Plan & Act', 'Customizable checklists',
      'Filtered to your position, echelon, and transition direction. Tick items off (saved on this device), add your own, and <b>Print</b> for a hard copy.') +
      '<div style="display:flex;justify-content:space-between;align-items:center"><b>' + doneCt + ' / ' + items.length + ' complete</b><span class="badge sage">' + pct + '%</span></div>' +
      '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
      '<p style="color:var(--ink-faint);font-size:.84rem;margin:0">Source tags: ALT Hbk = Army Leader Transitions Handbook. CALL = Center for Army Lessons Learned. Verify against current regulations.</p></div>' +
      groups;
  };

  /* ---- CALENDAR / BATTLE RHYTHM ----------------------------------------- */
  renderers.calendar = function () {
    var sample = [
      ['Daily', 'Stand-up / huddle, PT', 'Accountability, today’s priorities, CCIR check'],
      ['Weekly', 'Training meeting (FM 7-0)', 'Drives resourcing for training 6+ weeks out'],
      ['Weekly', 'Maintenance meeting', 'Services, deadlines, Class IX, 5988-E flow'],
      ['Weekly', 'Staff sync / Big 5 huddle', 'Synchronize WfFs, surface friction'],
      ['Monthly', 'Command & staff / QTB prep', 'Metrics, readiness, upcoming events'],
      ['Quarterly', 'QTB / training brief', 'Lock the calendar, brief higher, assess METL']
    ];
    return '<div class="card">' + sectionHead('Plan & Act', 'Calendar & battle rhythm',
      'Time is your scarcest resource once you assume. Manage your own calendar from day one — if you delegate it, you signal you’re content to be reactive.') +
      watkins('Build a personal operating cadence and an advice-and-counsel network early. Protect time for reflection — the urgent will always crowd out the important if you let it.') +
      '<ul class="clean"><li><b>Nest in higher’s rhythm.</b> Sync your first-90-days events with the existing daily/weekly/monthly battle rhythm before adding anything.</li>' +
      '<li><b>Protect training time.</b> Lock the long-range calendar; defend it from taskings.</li>' +
      '<li><b>Give predictability.</b> Publish the rhythm; predictability is itself a form of caring for Soldiers and families.</li>' +
      '<li><b>Eliminate needless meetings.</b> If a meeting isn’t tied to vision/mission/goals, kill it.</li></ul></div>' +
      '<div class="card"><h3>A starter battle rhythm</h3><table class="tbl"><thead><tr><th>Cadence</th><th>Event</th><th>Purpose / output</th></tr></thead><tbody>' +
        sample.map(function (r) { return '<tr><td><b>' + esc(r[0]) + '</b></td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') +
      '</tbody></table><p style="color:var(--ink-faint);font-size:.84rem;margin-top:8px">Adapt to your echelon. Companies have no staff — the commander/XO/1SG run these directly.</p></div>';
  };

  /* ---- MEETINGS ---------------------------------------------------------- */
  renderers.meetings = function () {
    var list = ctxFilter(C.meetings);
    return '<div class="card">' + sectionHead('Plan & Act', 'Key meetings & office calls',
      'Who to see, when, and why. Who you meet first — and in what order — sends an unspoken message about what you value.') +
      watkins('Have the five conversations with your new boss early: the <b>situational</b>, <b>expectations</b>, <b>style</b>, <b>resources</b>, and <b>personal-development</b> conversations.') + '</div>' +
      list.map(function (m) {
        return '<div class="card tight"><div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">' +
          '<h3 style="margin:0;font-size:1.05rem">' + esc(m.who) + '</h3><span class="badge sage">' + esc(m.when) + '</span></div>' +
          '<p style="margin:.3em 0 0;color:var(--ink-soft)">' + esc(m.why) + '</p></div>';
      }).join('');
  };

  /* ---- TONE -------------------------------------------------------------- */
  renderers.tone = function () {
    return '<div class="card">' + sectionHead('Plan & Act', 'Set the tone & communicate priorities',
      'Your example sets the ethical and moral climate. What you say will be critiqued by someone — so say what you mean, briefly.') +
      '<ul class="clean">' +
      '<li><b>Publish a one-page philosophy</b> soon after you assume. Bullets, non-negotiables, briefable to the whole formation.</li>' +
      '<li><b>Pick 3–4 priorities</b> — not more — and repeat them relentlessly. Adjust over time.</li>' +
      '<li><b>Use stories.</b> A story from your background that explains <em>why</em> you hold an expectation lands harder than a list.</li>' +
      '<li><b>Don’t dictate on day one.</b> Set tone and listen; set the course after you’ve assessed.</li>' +
      '<li><b>Run a STRATCOM plan</b> (D+61–90) that reinforces vision, mission, goals, and milestones; review semi-annually.</li></ul>' +
      '<div class="pill-row"><a class="btn btn-sm" href="#prompts">Draft your philosophy / first address / vision →</a></div></div>' +
      '<div class="card"><h3>First-address outline</h3><ol class="clean">' +
        ['Who I am (brief background — build credibility, not a résumé)',
         'What I value and why (one short story)',
         'What I expect of you',
         'What you can expect from me (and my family, if applicable)',
         'My non-negotiables (safety, dignity & respect, honesty, standards)',
         'I’m here to listen first — how and when I’ll gather your input'].map(function (x){return '<li>'+esc(x)+'</li>';}).join('') +
      '</ol></div>';
  };

  /* ---- RELATIONSHIPS ----------------------------------------------------- */
  renderers.relationships = function () {
    var R = C.relationships, p = M.positionById(ctx.position);
    var showBig5 = (ctx.level === 'BN' || ctx.level === 'BDE');
    var html = '<div class="card">' + sectionHead('Plan & Act', 'Key relationships to cultivate', R.intro) +
      '<div class="callout"><span class="k">Your counterpart first.</span> Your ' + esc(p.counterpart) + ' deserves your unconditional trust from day one. Tell them you expect complete candor in both directions.</div></div>';

    if (showBig5) {
      html += '<div class="card"><h3>The Big 5</h3><p style="color:var(--ink-soft)">At BN/BDE, five leaders shape the unit’s effectiveness. The CSM works <b>outside</b> the CP (walks the seam line); the Ops SGM works <b>inside</b> (drives the engine room).</p>' +
        R.big5.map(function (b) { return '<div class="qa"><div class="q">' + esc(b.role) + '</div><div>' + esc(b.note) + '</div></div>'; }).join('') + '</div>';
    }
    html += '<div class="grid cols-2"><div class="card"><h3>Internal stakeholders</h3>' +
      R.internal.map(function (x){return '<div class="qa"><div class="q">'+esc(x.who)+'</div><div style="color:var(--ink-soft)">'+esc(x.val)+'</div></div>';}).join('') + '</div>' +
      '<div class="card"><h3>External stakeholders</h3>' +
      R.external.map(function (x){return '<div class="qa"><div class="q">'+esc(x.who)+'</div><div style="color:var(--ink-soft)">'+esc(x.val)+'</div></div>';}).join('') +
      '<div class="callout warn" style="margin-top:10px"><span class="k">Map them.</span> For each: their interest, their influence, your cadence (once / weekly / monthly), venue, and the purpose of every engagement.</div></div></div>';
    return html;
  };

  /* ---- QUESTIONS --------------------------------------------------------- */
  renderers.questions = function () {
    var Q = C.questions;
    function block(title, arr, note) {
      return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="margin:0">' + esc(title) + '</h3>' +
        '<button class="btn btn-sm" data-copyq="' + esc(title) + '">Copy list</button></div>' +
        (note ? '<p style="color:var(--ink-soft);margin:.2em 0 .6em">' + esc(note) + '</p>' : '') +
        '<ul class="clean" data-qlist="' + esc(title) + '">' + arr.map(function (q){return '<li>'+esc(q)+'</li>';}).join('') + '</ul></div>';
    }
    return '<div class="card">' + sectionHead('Plan & Act', 'Questions to ask',
      'Asking and then truly listening gives people a stake in helping you understand. Tailor and reuse these in your in-briefs and counseling.') +
      watkins('Structured learning beats wandering around. Decide what you need to know, from whom, before you start asking.') + '</div>' +
      block('Superiors', Q.superiors, 'Your boss is your most important stakeholder. Pin down what success looks like.') +
      block('Peers', Q.peers, 'Adopt their good ideas; deconflict the seams between your units.') +
      block('Subordinates', Q.subordinates, 'The "bring me on board" questions — ask groups and individuals.') +
      block('Yourself', Q.self, 'The self-assessment most leaders skip.');
  };

  /* ---- ASSESS AREAS ------------------------------------------------------ */
  renderers.assessareas = function () {
    return '<div class="card">' + sectionHead('Assess', 'Assess the command',
      'Company leaders run a <b>system of systems</b> — personnel, training, maintenance, supply. Walk each one and verify execution to standard. Don’t let property accountability eclipse your people.') +
      watkins('Build your learning agenda as a set of questions. The fastest learners decide what they need to know, then go get it from the best sources.') + '</div>' +
      C.assessAreas.map(function (a) {
        return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h3 style="margin:0">' + esc(a.name) + '</h3>' +
          '<span class="badge line">' + esc(a.refs) + '</span></div>' +
          '<p><b>What good looks like:</b> ' + esc(a.good) + '</p>' +
          '<b>Diagnostic questions</b><ul class="clean">' + a.ask.map(function (q){return '<li>'+esc(q)+'</li>';}).join('') + '</ul></div>';
      }).join('');
  };

  /* ---- CONTINUITY / WHAT AM I INHERITING -------------------------------- */
  renderers.continuity = function () {
    var v = S.scopedGet(ctx, 'continuity', {});
    function f(id, label, ph) {
      return '<div class="field" style="width:100%"><label>' + esc(label) + '</label><textarea data-cont="' + id + '" placeholder="' + esc(ph) + '">' + esc(v[id] || '') + '</textarea></div>';
    }
    return '<div class="card">' + sectionHead('Assess', 'What am I inheriting?',
      'CALL’s research found the real gap in handovers isn’t tasks — it’s <b>ongoing initiatives</b>. The fix is a concise <b>one-page continuity brief</b> plus a centralized digital repository.') +
      '<div class="grid cols-2"><div><b>Four incoming-leader priorities</b><ul class="clean"><li>Understand the <b>personnel</b> you’re inheriting</li><li>Secure <b>systems access</b></li><li>Grasp the <b>operational rhythm</b></li><li>Understand <b>ongoing initiatives</b> — "what am I inheriting?"</li></ul></div>' +
      '<div>' + watkins('Negotiate success: nail down the <b>situational</b> conversation with your boss — is this a turnaround, realignment, or sustaining-success situation? It changes everything you do next.') + '</div></div></div>' +

      '<div class="card"><h3>One-page continuity brief builder</h3><p style="color:var(--ink-soft)">Fill these in (saved on this device). Use it inbound to capture what you’re inheriting, or outbound to hand off. Then <b>Print</b>, or send it to the AI builder to tighten.</p>' +
        f('tasks', 'Critical tasks + deadlines', 'e.g., submit USR by the 15th; CTC rotation D+60') +
        f('rhythm', 'Battle-rhythm events', 'e.g., Mon training mtg, Wed maint mtg, monthly QTB') +
        f('resources', 'Digital resources & key contacts', 'e.g., repository link; key POCs and what they do') +
        f('initiatives', 'Ongoing initiatives, issues & challenges', 'e.g., open FLIPL; barracks project; pending 15-6') +
        '<div class="pill-row" style="margin-top:10px"><button class="btn btn-primary btn-sm" id="contPreview">Preview brief</button><a class="btn btn-sm" href="#prompts">Polish with AI →</a></div>' +
        '<div id="contOut"></div>' +
      '</div>';
  };

  /* ---- SELF-ASSESSMENTS -------------------------------------------------- */
  renderers.selfassess = function () {
    var html = '<div class="card">' + sectionHead('Assess', 'Self-assessments',
      'Two instruments: a quick personal-readiness check (all leaders), and the CALL Command Team Effectiveness tool (BN/BDE command teams).') + '</div>';

    // self-readiness
    var sr = ctxFilter(C.selfReadiness);
    var srState = S.scopedGet(ctx, 'selfReady', {});
    html += '<div class="card"><h3>Personal readiness</h3><ul class="checklist">' +
      sr.map(function (it, i) { var id = 'sr' + i; return '<li class="' + (srState[id] ? 'done' : '') + '"><input type="checkbox" data-sr="' + id + '"' + (srState[id] ? ' checked' : '') + '><span class="txt"><span>' + esc(it.text) + '</span></span></li>'; }).join('') +
      '</ul></div>';

    // command team effectiveness (BN/BDE command positions)
    var cmdPositions = ['CDR', 'CSM', 'XO', 'S3', 'OPSSGM'];
    if ((ctx.level === 'BN' || ctx.level === 'BDE') && cmdPositions.indexOf(ctx.position) !== -1) {
      var A = C.cmdTeamAssess, ans = S.scopedGet(ctx, 'cmdTeam', {});
      var n = 0, total = 0, answered = 0, maxN = 0;
      var secHtml = A.sections.map(function (sec) {
        var items = sec.items.map(function (it) {
          var qid = 'q' + (n++); maxN += 5;
          if (ans[qid]) { total += ans[qid]; answered++; }
          var scale = [1, 2, 3, 4, 5].map(function (val) {
            return '<label><input type="radio" name="' + qid + '" value="' + val + '" data-cmd="' + qid + '"' + (ans[qid] === val ? ' checked' : '') + '><span>' + val + '</span></label>'; }).join('');
          return '<div class="assess-q"><div>' + esc(it) + '</div><div class="scale">' + scale + '</div></div>';
        }).join('');
        return '<div class="card"><h3>' + esc(sec.name) + '</h3>' + items + '</div>';
      }).join('');
      var band = A.bands.filter(function (b) { return total >= b.min; })[0];
      html += '<div class="card"><h3>' + esc(A.title) + '</h3><p style="color:var(--ink-soft)">' + esc(A.intro) + '</p>' +
        '<div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap"><div><span class="score-out" id="cmdScore">' + total + '</span> <span style="color:var(--ink-faint)">/ ' + maxN + '</span></div>' +
        '<div id="cmdBand" style="flex:1;min-width:200px"><b>' + esc(band ? band.label : '') + '</b><br><span style="color:var(--ink-faint);font-size:.85rem">' + answered + ' of ' + n + ' answered</span></div></div></div>' + secHtml;
    } else {
      html += '<div class="callout warn">The <b>Command Team Effectiveness</b> tool (CALL 26-1127) is built for BN/BDE command teams. Switch your position/echelon to a CDR, CSM, XO, S-3, or Ops SGM at battalion or brigade to use it.</div>';
    }
    return html;
  };

  /* ---- PROMPTS ----------------------------------------------------------- */
  renderers.prompts = function () {
    var saved = S.scopedGet(ctx, 'promptValues', {});
    var active = S.scopedGet(ctx, 'promptActive', P.builders[0].id);
    var b = P.builders.filter(function (x) { return x.id === active; })[0] || P.builders[0];
    var vals = saved[b.id] || {};

    var tabs = P.builders.map(function (x) {
      return '<button class="btn btn-sm ' + (x.id === b.id ? 'btn-primary' : '') + '" data-pbtn="' + x.id + '">' + esc(x.name) + '</button>'; }).join(' ');
    var fields = b.fields.map(function (f) {
      var val = vals[f.id] || '';
      if (f.type === 'textarea') return '<div class="field" style="width:100%"><label>' + esc(f.label) + '</label><textarea data-pf="' + f.id + '" placeholder="' + esc(f.ph || '') + '">' + esc(val) + '</textarea></div>';
      return '<div class="field" style="width:100%"><label>' + esc(f.label) + '</label><input type="text" data-pf="' + f.id + '" placeholder="' + esc(f.ph || '') + '" value="' + esc(val) + '"></div>';
    }).join('');

    return '<div class="card">' + sectionHead('Build', 'AI prompt builder',
      'Fill the fields, copy the prompt, and paste it into <b>your own</b> AI tool (ChatGPT, Copilot, Gemini, etc.). The prompts are tailored to your position and echelon.') +
      '<div class="callout warn"><span class="k">OPSEC:</span> Never paste names, CUI, PII, unit-identifying details, or classified information into a public AI model. Generate with placeholders, then fill specifics yourself offline.</div>' +
      '<div class="pill-row">' + tabs + '</div></div>' +
      '<div class="grid cols-2"><div class="card"><h3>' + esc(b.name) + '</h3><p style="color:var(--ink-soft)">' + esc(b.blurb) + '</p>' + fields +
        '<div class="pill-row" style="margin-top:8px"><button class="btn btn-primary" id="pCopy">Copy prompt</button><button class="btn" id="pClear">Clear</button></div></div>' +
      '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline"><h3 style="margin:0">Generated prompt</h3></div>' +
        '<div class="promptbox" id="pOut"></div></div></div>';
  };

  /* ---- TOOLS ------------------------------------------------------------- */
  renderers.tools = function () {
    var list = ctxFilter(C.tools);
    return '<div class="card">' + sectionHead('Build', 'Tools you can build',
      'High-leverage, low-cost artifacts. The two that pay for themselves immediately: a one-page continuity brief and a centralized digital repository.') + '</div>' +
      list.map(function (t) {
        return '<div class="card"><div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><h3 style="margin:0">' + esc(t.name) + '</h3><span class="badge line">' + esc(t.src) + '</span></div>' +
          '<p>' + esc(t.what) + '</p><div class="callout"><span class="k">Build it:</span> ' + esc(t.build) + '</div></div>';
      }).join('') +
      '<div class="card"><h3>Link your own tools</h3><p style="color:var(--ink-soft)">If you maintain a CCIR matrix, profile tool, or note/calendar app, drop their links here later — this section is the natural home for them.</p></div>';
  };

  /* ---- GARRISON ---------------------------------------------------------- */
  renderers.garrison = function () {
    var G = C.garrison;
    function block(title, arr) { return '<div class="card"><h3>' + esc(title) + '</h3><ul class="clean">' + arr.map(function (x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul></div>'; }
    return '<div class="card">' + sectionHead('Build', 'Garrison, family & community',
      'In-process yourself first — you’ll see exactly how your Soldiers are treated. Getting your own family settled is part of being ready to lead.') +
      watkins('Keep your balance. Preserve your personal disciplines and your support network through the move — the transition taxes families as much as leaders.') + '</div>' +
      block('Installation in-processing', G.inproc) +
      block('Family & FRG/SFRG', G.family) +
      block('Garrison & community', G.community);
  };

  /* ---- OUTBOUND ---------------------------------------------------------- */
  renderers.outbound = function () {
    var O = C.outbound;
    var outItems = C.checklists.filter(function (it) { return it.dir === 'out' && (!it.pos || it.pos.indexOf(ctx.position) !== -1) && (!it.lvl || it.lvl.indexOf(ctx.level) !== -1); });
    return '<div class="card">' + sectionHead('Build', 'Handing off the old job', O.intro) +
      '<div class="grid cols-2"><div><b>What your successor needs (the four priorities)</b><ul class="clean">' + O.priorities.map(function (x){return '<li>'+esc(x)+'</li>';}).join('') + '</ul></div>' +
      '<div>' + watkins('Accelerate everyone: your last act in a job is to set up the next person to succeed. A clean handoff is part of your reputation.') + '</div></div>' +
      '<div class="pill-row"><a class="btn btn-sm" href="#continuity">Build your one-page continuity brief →</a></div></div>' +
      '<div class="card"><h3>Outbound checklist</h3><ul class="clean">' + outItems.map(function (it){return '<li>'+esc(it.text)+' <span class="src" style="color:var(--ink-faint)">('+esc(it.src)+')</span></li>';}).join('') +
      '</ul><p style="color:var(--ink-faint);font-size:.84rem">Set the Transition selector to <b>Outbound</b> or <b>Both at once</b> to fold these into your main checklists and timeline.</p></div>';
  };

  /* ---- RESOURCES --------------------------------------------------------- */
  renderers.resources = function () {
    var docs = [
      ['Army Leader Transitions Handbook', 'Resources/Army Handbook for Leadership Transitions.md', 'The 6-phase model and the master checklist.'],
      ['CALL 22-619 — Company Leadership: First 100 Days', 'Resources/companh leadership 100 days 22-04.md', 'System-of-systems, inventories, climate, training, maintenance.'],
      ['CALL — XO/S-3: First 100 Days', 'Resources/XO-S3_First_100_Days.md', 'Big 5, staff training, MDMP, commander’s guidance.'],
      ['CALL 25-11 — Platoon Leadership: First 100 Days', 'Resources/25-11-1006-platoon-leadership-the-first-100-days-may-25.md', 'PL/PSG partnership and platoon-level lessons.'],
      ['CALL 26-1127 — Leveraging CSMs & Ops SGMs', 'Resources/no-26-1127-leveraging-command-sergeants-major-and-operations-sergeants-major-apr-26.md', 'Big 5, inside/outside game, command-team self-assessment.'],
      ['CALL 26-1082 — Optimizing Army Leader Changeover', 'Resources/Optimizing_Army_Leader_Changover.md', 'One-page continuity brief & digital repository.']
    ];
    var regs = ['AR 600-20 Army Command Policy / Command Climate', 'AR 710-2 & AR 735-5 Supply / Property Accountability', 'AR 750-1 Maintenance', 'FM 7-0 / ADP 7-0 Training', 'FM 6-22 Developing Leaders', 'ATP 6-22.1 Counseling', 'FM 6-0 Commander & Staff Organization', 'FM 5-0 Planning and Orders Production'];
    return '<div class="card">' + sectionHead('Build', 'Resources',
      'The doctrine and lessons-learned behind this app, plus the key regulations referenced. The source documents live in this repo’s <code>Resources/</code> folder.') + '</div>' +
      '<div class="card"><h3>Source documents</h3>' + docs.map(function (d) {
        return '<div class="qa"><div class="q"><a href="' + esc(d[1]) + '">' + esc(d[0]) + '</a></div><div style="color:var(--ink-soft)">' + esc(d[2]) + '</div></div>'; }).join('') +
      '<div class="qa"><div class="q">Michael D. Watkins, <em>The First 90 Days</em> (HBR Press)</div><div style="color:var(--ink-soft)">Frameworks (STARS, early wins, the five conversations) cited and adapted throughout — not reproduced. Buy the book for the full treatment.</div></div></div>' +
      '<div class="card"><h3>Key regulations &amp; publications</h3><ul class="clean">' + regs.map(function (r){return '<li>'+esc(r)+'</li>';}).join('') + '</ul>' +
      '<p style="color:var(--ink-faint);font-size:.84rem">Always verify against the current version of any regulation and your chain of command’s guidance.</p></div>';
  };

  /* =======================================================================
   * WIRING (interactivity per section)
   * =====================================================================*/
  var wiring = {};

  wiring.diagnose = function () {
    $all('[data-stars]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cur = S.scopedGet(ctx, 'stars', null), id = btn.getAttribute('data-stars');
        S.scopedSet(ctx, 'stars', cur === id ? null : id); render(); toast('Situation saved');
      });
    });
  };

  wiring.timeline = function () {
    var ddayInput = $('#ddayInput');
    if (ddayInput) ddayInput.addEventListener('change', function () { S.set('dday', ddayInput.value); render(); });
    var dday = S.get('dday', '');
    var pn = $('#phaseNow');
    if (dday && pn) {
      var diff = Math.round((Date.now() - new Date(dday + 'T00:00:00').getTime()) / 86400000);
      var ph = M.phases.filter(function (p) { return diff >= p.dStart && diff <= p.dEnd; })[0];
      if (diff < M.phases[0].dStart) ph = M.phases[0];
      if (diff > 100) ph = M.phases[M.phases.length - 1];
      pn.innerHTML = 'Today is <b>D' + (diff >= 0 ? '+' : '') + diff + '</b> — you’re in <b>' + (ph ? esc(ph.name) : 'transition') + '</b>.';
    }
    renderMilestones();
    var add = $('#msAdd');
    if (add) add.addEventListener('click', function () {
      var d = parseInt($('#msDay').value, 10), label = $('#msLabel').value.trim();
      if (isNaN(d) || !label) { toast('Enter a day number and a label'); return; }
      var ms = S.scopedGet(ctx, 'milestones', []); ms.push({ d: d, label: label });
      S.scopedSet(ctx, 'milestones', ms); render();
    });
    function renderMilestones() {
      var box = $('#msList'); if (!box) return;
      var ms = S.scopedGet(ctx, 'milestones', []);
      box.innerHTML = ms.length ? ms.map(function (m, i) {
        return '<div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px dashed var(--line);padding:5px 0"><span><b>D' + (m.d >= 0 ? '+' : '') + m.d + '</b> · ' + esc(m.label) + '</span><button class="btn btn-ghost btn-sm" data-delms="' + i + '">×</button></div>';
      }).join('') : '<span style="color:var(--ink-faint)">No milestones yet.</span>';
      $all('[data-delms]').forEach(function (b) { b.addEventListener('click', function () {
        var ms = S.scopedGet(ctx, 'milestones', []); ms.splice(+b.getAttribute('data-delms'), 1); S.scopedSet(ctx, 'milestones', ms); render(); }); });
    }
  };

  wiring.checklists = function () {
    $all('[data-check]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var checks = S.scopedGet(ctx, 'checks', {}); var id = cb.getAttribute('data-check');
        if (cb.checked) checks[id] = true; else delete checks[id];
        S.scopedSet(ctx, 'checks', checks); render();
      });
    });
    $all('[data-addbtn]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var ph = btn.getAttribute('data-addbtn'); var input = $('[data-addinput="' + ph + '"]');
        var text = input.value.trim(); if (!text) return;
        var custom = S.scopedGet(ctx, 'customChecks', []);
        custom.push({ _id: 'cust-' + hash(text + Date.now()), phase: ph, text: text, custom: true });
        S.scopedSet(ctx, 'customChecks', custom); render();
      });
    });
    $all('[data-delcheck]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var id = btn.getAttribute('data-delcheck');
        var custom = S.scopedGet(ctx, 'customChecks', []).filter(function (c) { return c._id !== id; });
        S.scopedSet(ctx, 'customChecks', custom);
        var checks = S.scopedGet(ctx, 'checks', {}); delete checks[id]; S.scopedSet(ctx, 'checks', checks);
        render();
      });
    });
  };

  wiring.questions = function () {
    $all('[data-copyq]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var title = btn.getAttribute('data-copyq');
        var list = $('[data-qlist="' + title + '"]');
        var text = title + '\n' + $all('li', list).map(function (li, i) { return (i + 1) + '. ' + li.textContent; }).join('\n');
        copyText(text);
      });
    });
  };

  wiring.continuity = function () {
    $all('[data-cont]').forEach(function (ta) {
      ta.addEventListener('input', function () {
        var v = S.scopedGet(ctx, 'continuity', {}); v[ta.getAttribute('data-cont')] = ta.value; S.scopedSet(ctx, 'continuity', v);
      });
    });
    var prev = $('#contPreview');
    if (prev) prev.addEventListener('click', function () {
      var v = S.scopedGet(ctx, 'continuity', {});
      var p = M.positionById(ctx.position), l = M.levelById(ctx.level);
      var out = $('#contOut');
      out.innerHTML = '<div class="card" style="margin-top:14px"><h3>Continuity Brief — ' + esc(p.abbr) + ' / ' + esc(l.abbr) + '</h3>' +
        sec('Critical tasks + deadlines', v.tasks) + sec('Battle-rhythm events', v.rhythm) +
        sec('Digital resources & key contacts', v.resources) + sec('Ongoing initiatives, issues & challenges', v.initiatives) +
        '<p style="color:var(--ink-faint);font-size:.8rem">A starting point for discussion, not an exhaustive record. Use <b>Print</b> to save as PDF.</p></div>';
      function sec(t, body) { return '<p><b>' + esc(t) + '</b><br>' + (body ? esc(body).replace(/\n/g, '<br>') : '<span style="color:var(--ink-faint)">—</span>') + '</p>'; }
    });
  };

  wiring.selfassess = function () {
    $all('[data-sr]').forEach(function (cb) {
      cb.addEventListener('change', function () {
        var st = S.scopedGet(ctx, 'selfReady', {}); var id = cb.getAttribute('data-sr');
        if (cb.checked) st[id] = true; else delete st[id]; S.scopedSet(ctx, 'selfReady', st); render();
      });
    });
    $all('[data-cmd]').forEach(function (r) {
      r.addEventListener('change', function () {
        var ans = S.scopedGet(ctx, 'cmdTeam', {}); ans[r.getAttribute('data-cmd')] = +r.value; S.scopedSet(ctx, 'cmdTeam', ans); render();
      });
    });
  };

  wiring.prompts = function () {
    function activeBuilder() { var id = S.scopedGet(ctx, 'promptActive', P.builders[0].id); return P.builders.filter(function (x){return x.id===id;})[0] || P.builders[0]; }
    function getVals(b) { var all = S.scopedGet(ctx, 'promptValues', {}); return all[b.id] || {}; }
    function setVals(b, vals) { var all = S.scopedGet(ctx, 'promptValues', {}); all[b.id] = vals; S.scopedSet(ctx, 'promptValues', all); }
    function refreshOut() {
      var b = activeBuilder(); var out = $('#pOut'); var vals = getVals(b);
      var hasAny = Object.keys(vals).some(function (k) { return (vals[k] || '').trim(); });
      out.textContent = b.build(vals, ctx);
      out.classList.toggle('empty', false);
      if (!hasAny) { /* still show with placeholders */ }
    }
    $all('[data-pbtn]').forEach(function (btn) {
      btn.addEventListener('click', function () { S.scopedSet(ctx, 'promptActive', btn.getAttribute('data-pbtn')); render(); });
    });
    $all('[data-pf]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        var b = activeBuilder(); var vals = getVals(b); vals[inp.getAttribute('data-pf')] = inp.value; setVals(b, vals); refreshOut();
      });
    });
    var copy = $('#pCopy'); if (copy) copy.addEventListener('click', function () { copyText($('#pOut').textContent); });
    var clr = $('#pClear'); if (clr) clr.addEventListener('click', function () { var b = activeBuilder(); setVals(b, {}); render(); });
    refreshOut();
  };

  /* =======================================================================
   * TOP-BAR ACTIONS + BOOT
   * =====================================================================*/
  function wireGlobal() {
    $('#btnPrint').addEventListener('click', function () { window.print(); });
    $('#btnExport').addEventListener('click', function () { S.download(); toast('Backup downloaded'); });
    $('#btnImport').addEventListener('click', function () { $('#importFile').click(); });
    $('#importFile').addEventListener('change', function (e) {
      var file = e.target.files[0]; if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try { S.importObject(JSON.parse(reader.result)); ctx = S.getContext();
          $('#ctxLevel').value = ctx.level; refreshPositions(); $('#ctxDirection').value = ctx.direction;
          updateSummary(); render(); toast('Backup imported');
        } catch (err) { toast('Could not read that file'); }
      };
      reader.readAsText(file); e.target.value = '';
    });
    $('#navToggle').addEventListener('click', function () { $('#nav').classList.toggle('open'); });
    if (!S.available) {
      $('#saveDot').textContent = 'Saving disabled (private mode)';
      $('#saveDot').style.opacity = '.6';
    }
  }

  function boot() {
    buildContextBar();
    buildNav();
    updateSummary();
    wireGlobal();
    window.addEventListener('hashchange', render);
    if (!location.hash) location.hash = '#overview';
    render();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window);
