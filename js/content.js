/* =============================================================================
 * content.js — Tailored content drawn from Army doctrine + CALL + The First 90 Days.
 *
 * Every item may carry filters:
 *   pos: [positionIds]   -> only these positions (omit = all)
 *   lvl: [levelIds]      -> only these echelons (omit = all)
 *   dir: 'in'|'out'|'both' (omit = 'in')
 * The app filters items against the active context. For 'dual' direction, both
 * 'in' and 'out' items are shown.
 * Attaches to window.ALT.content.
 * ===========================================================================*/
(function (root) {
  'use strict';
  var ALT = root.ALT = root.ALT || {};

  /* ---- Navigation sections ---------------------------------------------- */
  var sections = [
    { group: 'Orient',     id: 'overview',   title: 'Start Here',            ic: '◎' },
    { group: 'Orient',     id: 'diagnose',   title: 'Diagnose the Situation', ic: '◳' },
    { group: 'Orient',     id: 'role',       title: 'Your Role Playbook',     ic: '★' },
    { group: 'Orient',     id: 'phases',     title: 'Phases & 90-Day Parallel', ic: '❖' },
    { group: 'Orient',     id: 'timeline',   title: 'Dual-Transition Timeline', ic: '⇄' },

    { group: 'Plan & Act', id: 'checklists', title: 'Checklists',            ic: '☑' },
    { group: 'Plan & Act', id: 'calendar',   title: 'Calendar & Battle Rhythm', ic: '◷' },
    { group: 'Plan & Act', id: 'meetings',   title: 'Meetings & Office Calls', ic: '⛋' },
    { group: 'Plan & Act', id: 'tone',       title: 'Set the Tone',          ic: '◈' },
    { group: 'Plan & Act', id: 'relationships', title: 'Key Relationships',  ic: '⚇' },
    { group: 'Plan & Act', id: 'questions',  title: 'Questions to Ask',      ic: '?' },

    { group: 'Assess',     id: 'assessareas', title: 'Assess the Command',   ic: '◰' },
    { group: 'Assess',     id: 'continuity', title: 'What Am I Inheriting?', ic: '▤' },
    { group: 'Assess',     id: 'selfassess', title: 'Self-Assessments',      ic: '◐' },

    { group: 'Build',      id: 'prompts',    title: 'AI Prompt Builder',     ic: '✦' },
    { group: 'Build',      id: 'tools',      title: 'Tools You Can Build',    ic: '⚒' },
    { group: 'Build',      id: 'garrison',   title: 'Garrison, Family & Community', ic: '⌂' },
    { group: 'Build',      id: 'outbound',   title: 'Handing Off the Old Job', ic: '⤓' },
    { group: 'Build',      id: 'resources',  title: 'Resources',             ic: '▦' }
  ];

  /* ---- Diagnose: Watkins STARS situations -------------------------------- */
  var stars = [
    { id: 'startup',   name: 'Start-up',           army: 'Standing up a new unit, cell, or capability (activation, new MTOE, new mission set).',
      signs: ['No existing systems or battle rhythm', 'No history to inherit', 'You build from a blank slate'],
      focus: ['Define structure, processes, and SOPs early', 'Resource and man the formation', 'Set culture from the first formation'] },
    { id: 'turnaround',name: 'Turnaround',         army: 'Inheriting a unit in trouble — failed inspections, discipline/safety trends, readiness in the red.',
      signs: ['Widely recognized problems', 'Low morale or broken trust', 'Pressure for fast, visible change'],
      focus: ['Triage: fix safety/welfare/legal first', 'Make hard personnel calls deliberately', 'Communicate decisively, secure early wins'] },
    { id: 'accelgrowth',name: 'Accelerated Growth', army: 'A good unit scaling up — new equipment fielding, growth in mission, ramping toward a CTC rotation or deployment.',
      signs: ['Healthy core, expanding demands', 'Strain on systems and people', 'Need to scale without breaking'],
      focus: ['Build scalable systems and depth', 'Develop and certify leaders fast', 'Protect the things that already work'] },
    { id: 'realign',   name: 'Realignment',        army: 'A unit that looks fine but is drifting — complacent, living on reputation, slow to adapt to the new fight.',
      signs: ['Denial that change is needed', 'Past success masking present risk', 'Comfortable, inward-facing culture'],
      focus: ['Create a sense of urgency with evidence', 'Reframe the threat / new operating environment', 'Re-energize without insulting the team'] },
    { id: 'sustain',   name: 'Sustaining Success', army: 'Taking over a high-performing unit from a strong predecessor.',
      signs: ['Strong systems and culture', 'High expectations to maintain', 'Risk of breaking what works'],
      focus: ['Do no harm in the first 30-60 days', 'Understand WHY it works before changing', 'Find the next mountain to climb'] }
  ];

  /* ---- Checklists (by phase) -------------------------------------------- */
  // phase ids: prep, firstday, assess, align, routines, sustain
  var checklists = [
    /* PREPARATION ---------------------------------------------------------*/
    { phase: 'prep', text: 'Make initial contact with the outgoing leader — respectfully; they are still in charge.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Request organizational documents: MTOE/TDA, long-range training plan, tactical/maintenance/garrison SOPs, current policy letters.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Get the outgoing leader’s "hot issues" list and the questions-I-wish-I-had-asked binder (thin, not a bookshelf).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Read higher HQ and unit policy letters, command philosophy, and the CCIR/SIR — these are the non-negotiables.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Conduct a legal review of disciplinary trends (Art 15s, AR 15-6 investigations).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Identify and begin building the relationship with your immediate boss (most important stakeholder).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Conduct a self-assessment (MSAF/360, physical, technical/tactical, administrative readiness).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Draft your leadership philosophy/statement (one page, bullets, non-negotiables).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Draft your vision (BDE) or focus (BN and below).', src: 'ALT Hbk', dir: 'in', lvl: ['BN','BDE'] },
    { phase: 'prep', text: 'Draft initial CCIR/SIR, nested under higher HQ.', src: 'ALT Hbk', dir: 'in', pos: ['CDR','CSM','XO','S3','OPSSGM'] },
    { phase: 'prep', text: 'Prepare initial counseling forms / support form for everyone you will rate.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Draft assumption-of-command memo per AR 600-20.', src: 'AR 600-20', dir: 'in', pos: ['CDR'] },
    { phase: 'prep', text: 'Draft initial policy letters; route to IG and SJA for enforceability/legality before publishing.', src: 'ALT Hbk', dir: 'in', pos: ['CDR'] },
    { phase: 'prep', text: 'Schedule mandatory courses: PCC / CSM Course (BN/BDE) or CDR/1SG course (CO).', src: 'ALT Hbk', dir: 'in', pos: ['CDR','CSM','1SG'] },
    { phase: 'prep', text: 'Plan change-of-command property inventory IAW AR 710-2 / AR 735-5 / CSDP — do not let property eclipse people.', src: 'AR 710-2', dir: 'in', pos: ['CDR','1SG','XO'], lvl: ['CO','BN','BDE'] },
    { phase: 'prep', text: 'Coordinate the change-of-command/responsibility ceremony with the staff (remember: the day belongs to the outgoing leader).', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Complete installation in-processing and get your family settled.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'prep', text: 'Sync your first-90-days plan with the unit’s existing battle rhythm and calendar.', src: 'ALT Hbk', dir: 'in' },

    /* FIRST DAY -----------------------------------------------------------*/
    { phase: 'firstday', text: 'Execute the change of command/responsibility ceremony; keep remarks brief, recognize VIPs.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Decide who you meet first and in what order — it sends an unspoken message.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Meet your counterpart and extend unconditional trust; agree on candor and respective roles.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Brief your leadership statement / what you expect and what they can expect of you.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Be seen: walk the lines, motor pool, billets, work areas — first impressions last.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Confirm your tools: keys, NIPR/SIPR email, phone, recall roster, KM access, vehicle.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'firstday', text: 'Plan to see all personnel within the first 48–96 hours for an intro.', src: 'ALT Hbk', dir: 'in' },

    /* INITIAL ASSESSMENT --------------------------------------------------*/
    { phase: 'assess', text: 'Conduct subordinate-leader and (if applicable) staff in-briefs: personnel, maintenance, supply, training, budget, safety.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Hold organizational in-briefs and ask the three questions: What do we do well? Poorly? What would you change?', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Tour facilities with the test: Would I eat here? Work out here? Train/maintain here?', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Validate the battle rhythm; review upcoming events, commitments, and taskings.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Meet external stakeholders: Chaplain, SJA, IG, EO, Safety, budget (DRM), AG, DOL, DPTMS.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Review formal records on key people: ORB/ERB, support forms, AARs.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Conduct initial counseling of all you rate within 30 days; set follow-on quarterly sessions.', src: 'ATP 6-22.1', dir: 'in' },
    { phase: 'assess', text: 'Identify quick wins: feasible, attainable, important to you and your boss.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Pick 3–4 priorities (not more) and be ready to adjust them over time.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'assess', text: 'Conduct the command climate survey (AR 600-20) within required window.', src: 'AR 600-20', dir: 'in', pos: ['CDR'] },
    { phase: 'assess', text: 'Walk the company systems: personnel, training, maintenance, supply — verify execution to standard.', src: 'CALL 22-619', dir: 'in', lvl: ['CO'], pos: ['CDR','1SG','XO'] },
    { phase: 'assess', text: 'Certify and assess the staff: run a collective staff assessment against the staff METL.', src: 'CALL XO/S3', dir: 'in', pos: ['XO','S3','OPSSGM'], lvl: ['BN','BDE'] },

    /* ALIGNMENT & TEAM BUILDING ------------------------------------------*/
    { phase: 'align', text: 'Publish/refine vision (or focus), mission, goals, objectives; gain feedback before publishing.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'align', text: 'Set SMART milestones with named owners and shared metrics.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'align', text: 'Resource and secure your quick wins; build momentum.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'align', text: 'Assess people-to-position fit: keep / keep+develop / reassign / replace.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'align', text: 'Consider organizational redesign only if structure does not match purpose.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'align', text: 'Establish your NCO development program (CSM/1SG lead, commander resources it).', src: 'CALL 26-1127', dir: 'in', pos: ['CDR','CSM','1SG'] },
    { phase: 'align', text: 'Stand up Big 5 huddles (CDR/XO/S3/CSM/OPS SGM) to synchronize and surface friction.', src: 'CALL 26-1127', dir: 'in', pos: ['CDR','CSM','XO','S3','OPSSGM'], lvl: ['BN','BDE'] },

    /* ESTABLISHING ROUTINES ----------------------------------------------*/
    { phase: 'routines', text: 'Lock in routine meetings: training meeting, maintenance meeting, staff sync, QTB.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'routines', text: 'Launch your STRATCOM/communication plan reinforcing vision, mission, priorities.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'routines', text: 'Stand up a centralized digital repository (Teams/shared drive) nested with higher HQ.', src: 'CALL 26-1082', dir: 'in' },
    { phase: 'routines', text: 'Build coalitions internally and externally to reduce redundancy and gain efficiency.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'routines', text: 'Eliminate needless meetings/constraints not tied to vision, mission, goals.', src: 'ALT Hbk', dir: 'in' },

    /* SUSTAINING ----------------------------------------------------------*/
    { phase: 'sustain', text: 'Manage the systems you chose to sustain; refine strategy as conditions change.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'sustain', text: 'Keep developing subordinate leaders; monitor culture through your routines.', src: 'ALT Hbk', dir: 'in' },
    { phase: 'sustain', text: 'Build the continuity book and one-page continuity brief for your successor.', src: 'CALL 26-1082', dir: 'both' },
    { phase: 'sustain', text: 'Incorporate the incoming leader into your battle rhythm before they assume.', src: 'ALT Hbk', dir: 'both' },

    /* OUTBOUND (leaving the old job) — shown for 'out'/'dual' --------------*/
    { phase: 'prep', text: 'Build your one-page continuity brief: critical tasks + deadlines, battle-rhythm events, digital resources, ongoing initiatives.', src: 'CALL 26-1082', dir: 'out' },
    { phase: 'prep', text: 'Answer "What am I leaving them?": status, challenges, and direction of every ongoing initiative.', src: 'CALL 26-1082', dir: 'out' },
    { phase: 'prep', text: 'Reduce excess property and clean up hand-receipts before your successor inventories.', src: 'ALT Hbk', dir: 'out', pos: ['CDR','1SG','XO'] },
    { phase: 'prep', text: 'Hand over other duties/additional appointments so they do not require your follow-up.', src: 'ALT Hbk', dir: 'out' },
    { phase: 'assess', text: 'Conduct a thorough left-seat/right-seat with your successor (target 2 weeks; 30 days for command).', src: 'CALL 26-1082', dir: 'out' },
    { phase: 'assess', text: 'Update the digital repository: SOPs, policies, schedules, reports, AARs, contacts — dated and labeled.', src: 'CALL 26-1082', dir: 'out' },
    { phase: 'sustain', text: 'Write final counselings/evaluations for those you rate before you depart.', src: 'ATP 6-22.1', dir: 'out' },

    /* POSITION-SPECIFIC (inbound) ----------------------------------------*/
    // Company commander — change-of-command inventory deep dive
    { phase: 'prep', text: 'Request an office call with the S-4 and S-4 NCOIC; ask about outstanding property issues and pending directives.', src: 'CALL 22-619', dir: 'in', pos: ['CDR'], lvl: ['CO'] },
    { phase: 'prep', text: 'Meet the Property Book Officer (PBO) for the change-of-command briefing on layout/sub-hand-receipt standards.', src: 'CALL 22-619', dir: 'in', pos: ['CDR'], lvl: ['CO'] },
    { phase: 'prep', text: 'Understand the five types of responsibility (command, supervisory, direct, custodial, personal) per AR 735-5.', src: 'AR 735-5', dir: 'in', pos: ['CDR'], lvl: ['CO'] },
    { phase: 'prep', text: 'Complete GCSS-Army training as specified by your PBO; set up your inventory database/laptop.', src: 'CALL 22-619', dir: 'in', pos: ['CDR','XO'], lvl: ['CO'] },
    { phase: 'prep', text: 'Build the 3-phase inventory plan (plan/prep → execution/layouts → assessment); XO builds the schedule, 1SG reviews, S-3 protects the calendar, BN CDR approves.', src: 'CALL 22-619', dir: 'in', pos: ['CDR','XO','1SG'], lvl: ['CO'] },
    { phase: 'assess', text: 'Sub-hand-receipt all property; validate every property-book post with the supply sergeant; document shortage annexes; initiate FLIPLs for unresolved losses.', src: 'AR 710-2', dir: 'in', pos: ['CDR','1SG','XO'], lvl: ['CO'] },
    // 1SG
    { phase: 'firstday', text: 'Stand up / expand the sponsorship & welcome program; plan to sit with each incoming Soldier.', src: 'CALL 22-619', dir: 'in', pos: ['1SG','PSG'] },
    { phase: 'assess', text: 'Assess your squad/section leaders and platoon sergeants; drive Sergeant’s Time Training.', src: 'CALL 22-619', dir: 'in', pos: ['1SG'] },
    // XO / S-3 / OPS SGM — staff
    { phase: 'assess', text: 'Determine the commander’s preferred way to receive information (verbal/visual/detailed/conceptual) and share it with the staff.', src: 'CALL XO/S3', dir: 'in', pos: ['XO','S3','OPSSGM'], lvl: ['BN','BDE'] },
    { phase: 'assess', text: 'Delineate XO/S-3 lanes with each other and the commander before friction occurs.', src: 'CALL XO/S3', dir: 'in', pos: ['XO','S3'], lvl: ['BN','BDE'] },
    { phase: 'align', text: 'Translate the commander’s guidance into prioritized staff tasks; confirm intent and acceptable risk.', src: 'CALL XO/S3', dir: 'in', pos: ['XO','S3'], lvl: ['BN','BDE'] },
    { phase: 'routines', text: 'Build a feedback loop that empowers your junior staff (30+ in the S-3 section) — train, don’t just task.', src: 'CALL XO/S3', dir: 'in', pos: ['XO','S3'], lvl: ['BN','BDE'] },
    { phase: 'assess', text: 'Build a commander’s-guidance worksheet for receipt of mission and lock the long-range calendar.', src: 'CALL XO/S3', dir: 'in', pos: ['S3'], lvl: ['BN','BDE'] },
    // CSM
    { phase: 'firstday', text: 'Set the right tone with your first acts — the team is reading how you’ll fit; don’t be the CSM who "didn’t know these guys."', src: 'CALL 26-1127', dir: 'in', pos: ['CSM'] },
    { phase: 'assess', text: 'Build a battlefield-circulation plan; earn your seat in mission analysis and COA development.', src: 'CALL 26-1127', dir: 'in', pos: ['CSM'] },
    // OPS SGM
    { phase: 'assess', text: 'Take ownership of battle-rhythm execution; certify running estimates and the common operational picture.', src: 'CALL 26-1127', dir: 'in', pos: ['OPSSGM'] },
    { phase: 'align', text: 'Scrutinize orders and SOPs; set conditions for smooth MDMP and own rehearsal preparation.', src: 'CALL 26-1127', dir: 'in', pos: ['OPSSGM'] },
    // PL / PSG
    { phase: 'firstday', text: 'With your partner (PL↔PSG), reconcile and write down higher’s expectations for the platoon — standards, training, execution.', src: 'CALL 25-11', dir: 'in', pos: ['PL','PSG'] },
    { phase: 'assess', text: 'Conduct a Soldier-by-Soldier review (PSG manages manning) to find strengths and gaps.', src: 'CALL 25-11', dir: 'in', pos: ['PL','PSG'] },
    { phase: 'assess', text: 'Assess your squad leaders — who needs more/less guidance — and match tasks to people.', src: 'CALL 25-11', dir: 'in', pos: ['PL','PSG'] },
    { phase: 'align', text: 'Build the team through shared hardship (combat-focused PT, tough field training, MWR events).', src: 'CALL 25-11', dir: 'in', pos: ['PL','PSG'] },
    { phase: 'align', text: 'Be wary of changing the platoon’s identity (symbol/call sign/motto) on arrival — unless there is a real cohesion problem.', src: 'CALL 25-11', dir: 'in', pos: ['PL','PSG'] }
  ];

  /* ---- Tips & advice (by phase, themed) --------------------------------- */
  var tips = [
    { phase: 'prep', t: 'Balance continuity with the necessity of change. You inherit good people who want to succeed.', dir: 'in' },
    { phase: 'prep', t: 'Beware unwittingly adopting the outgoing leader’s preconceptions about your subordinates.', dir: 'in' },
    { phase: 'firstday', t: 'There is nothing more disruptive than a new leader who dictates personal priorities on day one. Assess first.', dir: 'in' },
    { phase: 'firstday', t: 'How you spend your first day — and with whom — previews the changes ahead. Control your own calendar.', dir: 'in' },
    { phase: 'assess', t: 'Listen = access. Study, observe, question. Change only for safety, welfare, or values in the first weeks.', dir: 'in' },
    { phase: 'assess', t: 'Demonstrate competence and lead from out front; subordinates are sizing you up.', dir: 'in' },
    { phase: 'align', t: 'Don’t change things for the sake of change. Don’t make big changes in the first 30–60 days unless necessary.', dir: 'in' },
    { phase: 'align', t: 'Be tough with subordinate leaders — challenge them to peak performance — while empowering them.', dir: 'in' },
    { phase: 'routines', t: 'Predictability is leadership. Good time management builds credibility and trust.', dir: 'in' },
    { phase: 'sustain', t: 'It is never too early to set up your successor. A thin, useful continuity product beats a shelf of binders.', dir: 'both' },
    // Position-specific
    { phase: 'assess', t: 'As the XO/S-3, ruthlessly cull organizational energy spent on tasks not nested in the commander’s intent.', dir: 'in', pos: ['XO','S3'] },
    { phase: 'assess', t: 'Your senior NCO is a combat multiplier, not a "beans and bullets" clerk. Put them in planning from the start.', dir: 'in', pos: ['CDR','XO','S3'], lvl: ['BN','BDE'] },
    { phase: 'assess', t: 'As CSM/Ops SGM: presence does not equal relevance. Earn your seat in mission analysis and COA development.', dir: 'in', pos: ['CSM','OPSSGM'] },
    { phase: 'firstday', t: 'PL: your platoon sergeant is the relationship you will remember for life. Listen first; lead through them, not around them.', dir: 'in', pos: ['PL'] },
    { phase: 'firstday', t: 'PSG: protect the PL’s authority publicly; coach and correct privately. You set the platoon’s NCO standard.', dir: 'in', pos: ['PSG'] },
    { phase: 'assess', t: 'Company leaders run four systems — personnel, training, maintenance, supply. Do the routine things routinely.', dir: 'in', lvl: ['CO'] },
    { phase: 'prep', t: 'Don’t rush the change-of-command inventory. Deliberate planning beats a hasty inventory — sign for property with confidence.', dir: 'in', pos: ['CDR','XO','1SG'], lvl: ['CO'] },
    { phase: 'assess', t: 'Bring the staff at least one solution, not just problems. Don’t surface an unstaffed issue for the first time in command & staff.', dir: 'in', lvl: ['CO'] },
    { phase: 'align', t: 'OPS SGM: track tasks to completion and force the staff to anticipate, not react. You are the guardian of the operational rhythm.', dir: 'in', pos: ['OPSSGM'] },
    { phase: 'firstday', t: 'Build leadership equity early by communicating and enforcing standards. A poor first impression is hard to ever overcome.', dir: 'in', pos: ['PL','PSG'] }
  ];

  /* ---- Meetings & office calls ------------------------------------------ */
  var meetings = [
    { who: 'Your immediate boss (rater)', when: 'Before D-Day, then weekly/biweekly', why: 'Set expectations up front, get initial guidance, agree on how you’ll report. The five conversations: situational, expectations, style, resources, personal development.', dir: 'in' },
    { who: 'Intermediate & senior rater', when: 'Within first weeks', why: 'Understand their intent, priorities, and what "good" looks like to them.', dir: 'in' },
    { who: 'Your counterpart (CDR↔CSM/1SG, PL↔PSG, XO↔S3)', when: 'Day one', why: 'Extend unconditional trust; agree on roles, candor, and lanes.', dir: 'in' },
    { who: 'Subordinate leaders (everyone you rate)', when: 'Intro day 1; initial counseling within 30 days', why: 'Introduce yourself first; formal counseling later. Have them explain their job and standards.', dir: 'in' },
    { who: 'The whole formation', when: 'First 48–96 hours', why: 'Newcomer-style in-brief: background, philosophy, expectations, non-negotiables, commitment to people and safety.', dir: 'in' },
    { who: 'Staff sections (BN/BDE)', when: 'First two weeks', why: 'How we do business: systems, processes, SOPs, running estimates, battle rhythm.', dir: 'in', lvl: ['BN','BDE'] },
    { who: 'External enablers', when: 'First 30 days', why: 'Chaplain, SJA, IG, EO, Safety, DRM (budget), ASAP, AG, DOL, DPTMS — gauge climate and trends.', dir: 'in' },
    { who: 'Supported / supporting units', when: 'First 30–45 days', why: 'Show you care how well you support others; get their read on your unit.', dir: 'in', lvl: ['CO','BN','BDE'] },
    { who: 'FRG / family readiness', when: 'Early', why: 'Letter of introduction to families nested with the Army Family Covenant.', dir: 'in' },
    { who: 'Big 5 huddle', when: 'Weekly once established', why: 'CDR/XO/S3/CSM/OPS SGM synchronize actions, share priorities, surface friction.', dir: 'in', lvl: ['BN','BDE'], pos: ['CDR','CSM','XO','S3','OPSSGM'] },
    // Outbound
    { who: 'Your successor', when: 'During left-seat/right-seat', why: 'Walk the hot issues, ongoing initiatives, key contacts, and the continuity brief. Incorporate them into your battle rhythm.', dir: 'out' },
    { who: 'Your boss (out-brief)', when: 'Before departure', why: 'Confirm what you’re leaving complete vs. in-progress; transfer relationships and commitments.', dir: 'out' }
  ];

  /* ---- Relationships (Big 5 + stakeholders) ----------------------------- */
  var relationships = {
    intro: 'A stakeholder is anyone who affects, or is affected by, your organization. Map them, decide cadence (once / weekly / monthly), venue, and purpose. Aside from your boss, decide who your priority stakeholders are.',
    big5: [
      { role: 'Commander', note: 'Provides vision and intent; owns the decision. Leads people, not just icons.' },
      { role: 'Executive Officer (XO)', note: 'Manages the staff; integrates the warfighting functions; runs the main CP. "The XO manages the staff."' },
      { role: 'Operations Officer (S-3)', note: 'Drives planning and current operations; aligns the unit to brigade priorities.' },
      { role: 'Command Sergeant Major (CSM)', note: 'Outside the CP — walks the seam line: discipline, morale, readiness, ground truth.' },
      { role: 'Operations Sergeant Major (OPS SGM)', note: 'Inside the CP — drives the engine room: staff rhythm, synchronization, running estimates. "The Ops SGM manages the fight."' }
    ],
    internal: [
      { who: 'Superiors (boss/rater/SR)', val: 'Most important relationship. Access to resources, clear expectations, regular reporting.' },
      { who: 'Peers', val: 'Trade ideas and programs; adopt good ones. Build networks of trust across tribes and branches.' },
      { who: 'Staff', val: 'Systems and processes; how the unit really runs.' },
      { who: 'Subordinates', val: 'Where credibility is earned; their initiative dictates long-term success.' }
    ],
    external: [
      { who: 'Installation / Garrison', val: 'Facilities, services, support to Soldiers and families.' },
      { who: 'Branch / technical POCs', val: 'LARs, schools/centers of excellence — technical reachback.' },
      { who: 'Supported units', val: 'Your output customers; visit frequently.' }
    ]
  };

  /* ---- Questions bank ---------------------------------------------------- */
  var questions = {
    superiors: [
      'What does success look like to you at 30, 60, and 90 days?',
      'What are the two or three things you most want me to fix or protect?',
      'Where are we taking risk that you’re uncomfortable with?',
      'How and how often do you want me to communicate with you?',
      'What are the landmines / political realities I should know about?',
      'Whom do you consider my most important stakeholders?'
    ],
    peers: [
      'What do I need to know about how we work together that no one will tell me?',
      'Which of your programs or ideas should I steal?',
      'Where do our units rub against each other, and how do we deconflict?',
      'Who are the informal influencers I should meet early?'
    ],
    subordinates: [
      'What does this organization do well? Poorly?',
      'What would you change if you could?',
      'What predictable surprises should we anticipate, near and far?',
      'What are the top three things you’d want a new leader to know?',
      'What’s one thing that would make your job easier this week?',
      'Where are we strong, weak, and where must we accept risk?'
    ],
    self: [
      'What are my strengths, weaknesses, and tendencies under stress (MSAF/360)?',
      'Where am I technically/tactically weakest, and what’s my plan to close it?',
      'What is my one-page leadership philosophy and what are my non-negotiables?',
      'Am I making the mental break from my old job so I can be present in the new one?'
    ]
  };

  /* ---- Assess the command (areas) --------------------------------------- */
  var assessAreas = [
    { id: 'property', name: 'Property Accountability & Supply',
      good: 'Accurate hand receipts, command supply discipline (CSDP), shortages documented and on order, sub-hand-receipts down to the user.',
      ask: ['When was the last 100% inventory? Any negligence findings (FLIPLs)?', 'What is the status of shortage annexes and open requisitions?', 'Is the CSDP being executed, or is it a binder on a shelf?'],
      refs: 'AR 710-2 · AR 735-5 · DA Pam 710-2-1 · CSDP' },
    { id: 'maint', name: 'Maintenance & Equipment',
      good: 'Services on time, 5988-E flow disciplined, parts (Class IX) tracked, deadlines worked, command maintenance is a real event.',
      ask: ['What is our OR rate and the trend? What are the top non-mission-capable drivers?', 'Is the 5988-E/field-level maintenance flow actually followed?', 'How old is the oldest open service / deadline?'],
      refs: 'AR 750-1 · DA Pam 750-8 · GCSS-Army' },
    { id: 'training', name: 'Training Management',
      good: 'Locked-in long-range calendar, protected training, 8-step training model, training meetings IAW doctrine, METL-aligned, assessed honestly.',
      ask: ['Is the calendar locked at the right horizons (long/mid/short)? Who protects it?', 'Are training meetings happening, and do they drive resourcing?', 'How current and honest is the METL assessment?'],
      refs: 'FM 7-0 · ADP 7-0 · TC 25-30' },
    { id: 'leaderdev', name: 'Leader Development',
      good: 'A deliberate program: counseling on time, NCOPD/OPD running, certifications tracked, broadening and self-development encouraged.',
      ask: ['Is everyone receiving on-time, quality counseling (initial + quarterly)?', 'Is there a real NCODP/OPD plan, or ad hoc?', 'How do we certify leaders before we trust them with risk?'],
      refs: 'FM 6-22 · ATP 6-22.1 · DA Pam 600-25' },
    { id: 'climate', name: 'Command Climate & Discipline',
      good: 'Healthy climate survey, low/handled SHARP-EO-discipline trends, trusted command teams, Soldiers know the standard.',
      ask: ['What do the last climate survey and legal trends show?', 'Where is trust strong or broken between leaders and led?', 'What discipline issues are open right now?'],
      refs: 'AR 600-20 · Command Climate Survey' },
    { id: 'personnel', name: 'Personnel & Readiness',
      good: 'Strength managed, MEDPROS/medical readiness green, key billets filled, slating deliberate, talent matched to jobs.',
      ask: ['Where are the manning gaps in key billets and how are we filling them?', 'What is medical/dental/admin readiness (SRP) status?', 'Are the right people in the right jobs (keep/develop/reassign/replace)?'],
      refs: 'AR 600-8-101 · MEDPROS · DTMS' },
    { id: 'sustainment', name: 'Sustainment & Resources',
      good: 'Budget executed and tracked, LOGPAC/CASEVAC realistic, contracts and GPC clean, no end-of-year surprises.',
      ask: ['What is our budget status and burn rate? Any audit findings?', 'Are sustainment plans (LOGPAC, CASEVAC, recovery) realistic and rehearsed?', 'What contracts/agreements am I now responsible for?'],
      refs: 'ADP 4-0 · FM 4-0 · GPC/contracting SOPs' }
  ];

  /* ---- Tools you can build ---------------------------------------------- */
  var tools = [
    { name: 'One-Page Continuity Brief', what: 'The single most valuable handover artifact: critical tasks + deadlines, battle-rhythm events, digital resources/contacts, and ongoing initiatives. Understandable with no explanation.', build: 'Use the "What Am I Inheriting?" builder in this app, or a one-page Word/PowerPoint template in your repository.', src: 'CALL 26-1082' },
    { name: 'Centralized Digital Repository', what: 'A shared Teams page or drive, nested with higher HQ, with a dedicated, intuitively-foldered space per position holding SOPs, policies, schedules, reports, AARs, contacts — dated and labeled.', build: 'Mirror higher HQ’s platform and folder taxonomy so it’s familiar. Don’t create new work — organize products you already make.', src: 'CALL 26-1082' },
    { name: 'Leadership Philosophy (1 page)', what: 'Bullets, not paragraphs. What you expect, what they can expect, your non-negotiables. Briefable to the whole formation.', build: 'Draft in this app’s prompt builder, then publish soon after assuming.', src: 'ALT Hbk' },
    { name: 'CCIR / SIR Card', what: 'Standing requests for information so important you expect to be woken up. Nested under higher HQ CCIR.', build: 'Use the CCIR prompt builder; keep it to a wallet card / CP placard.', src: 'ALT Hbk' },
    { name: 'Stakeholder Map', what: 'Who matters, their interest, your cadence and venue, and the purpose of each engagement.', build: 'A simple 2x2 (interest x influence) or a table; revisit quarterly.', src: 'ALT Hbk' },
    { name: 'Battle Rhythm Tracker', what: 'Weekly/monthly/quarterly meeting map nested in higher HQ’s rhythm, with inputs/outputs and decision points.', build: 'A one-slide calendar; eliminate anything not tied to vision/mission/goals.', src: 'CALL 22-619' },
    { name: 'Property/Inventory Tracker', what: 'Inventory progress by sub-hand-receipt, shortages, and FLIPL status during change of command.', build: 'A spreadsheet by hand-receipt holder; protect time but don’t let it eclipse people.', src: 'AR 710-2', pos: ['CDR','1SG','XO'] },
    { name: 'Staff Running Estimates', what: 'Each warfighting function maintains a current estimate so the staff anticipates rather than reacts.', build: 'Certify the staff to keep estimates current; the Ops SGM enforces it.', src: 'FM 6-0', pos: ['XO','S3','OPSSGM'], lvl: ['BN','BDE'] }
  ];

  /* ---- Self-assessments ------------------------------------------------- */
  // Command Team Effectiveness (CALL 26-1127, App B) — BN/BDE command teams.
  var cmdTeamAssess = {
    title: 'Command Team Effectiveness',
    intro: 'From CALL 26-1127, Appendix B. A confidential catalyst for dialogue — not a scorecard. Rate recent, established behavior (1 = Never … 5 = Always). For BN/BDE command teams (CDR/CSM/XO/S3/OPS SGM).',
    bands: [
      { min: 90, label: 'Highly Effective Command Team — refine your system and mentor the next generation.' },
      { min: 70, label: 'Generally Effective — pick your lowest section and change two or three specific behaviors.' },
      { min: 0,  label: 'Significant Gaps — a command-team reset is warranted; start with relationships and trust (Section 4).' }
    ],
    sections: [
      { name: 'Planning & Preparation', items: [
        'I include my CSM and Ops SGM in initial guidance sessions before MDMP begins.',
        'During MDMP, I solicit my CSM’s assessment of Soldier load, morale, and sustainability.',
        'I ask my Ops SGM to "red team" courses of action for enemy avenues and logistic weak points.',
        'My CSM and Ops SGM feel empowered to challenge assumptions during planning.',
        'I use my CSM/Ops SGM to "reality check" the final plan against the ground a Soldier will face.',
        'Before publishing an OPORD, I have them review it for clarity and executability at the lowest level.',
        'My Ops SGM helps manage the operational calendar and long-range plan, deconflicted and synced.'
      ]},
      { name: 'Training', items: [
        'My CSM leads the NCO development program and I resource it.',
        'My Ops SGM mentors staff NCOs and 1SGs in operations and training management.',
        'I leverage their experience to add realism and friction to training.',
        'In AARs, the CSM and Ops SGM provide candid feedback on performance and plan effectiveness.',
        'I task my CSM with ensuring fundamental Soldier skills before collective training.'
      ]},
      { name: 'Execution', items: [
        'I give my CSM and Ops SGM clear roles, not just "shadow me."',
        'I dispatch my CSM to the point of friction and trust the ground truth as much as a company report.',
        'My Ops SGM has a defined CP role beyond monitoring radios.',
        'I rely on my CSM to monitor fatigue, morale, and leadership in real time.',
        'When the plan changes, I tell my CSM and Ops SGM first to disseminate through the NCO channel.'
      ]},
      { name: 'Climate & Relationship', items: [
        'We hold a recurring, informal command-team sync allowing candid discussion.',
        'My CSM and Ops SGM can privately disagree with me without fear of reprisal.',
        'I publicly support their decisions, reinforcing their authority.',
        'I pair my senior NCOs with junior officers/command teams for development.'
      ]}
    ]
  };

  // Self-readiness (ALT Handbook self-assessment factors)
  var selfReadiness = [
    { text: 'Physical: I am fit and training; my PT will set a good first impression.', dir: 'in' },
    { text: 'Technical/Tactical: I have refreshed my individual skills; I won’t ask what I can’t do.', dir: 'in' },
    { text: 'Administrative: I know UCMJ, promotions, evaluations, ASAP, family-advocacy procedures.', dir: 'in' },
    { text: 'Self-awareness: I’ve done a 360/MSAF and know my tendencies under stress.', dir: 'in' },
    { text: 'Personal: My family, health, and personal affairs are in order before I assume.', dir: 'in' },
    { text: 'Mental break: I have let go of my old job and am ready to be present in the new one.', dir: 'both' }
  ];

  /* ---- Garrison, family & community -------------------------------------- */
  var garrison = {
    inproc: ['Complete your own in-processing first — you’ll see how your Soldiers are treated.',
      'Learn the installation: training areas, ranges, facilities, services.',
      'Settle your family before you assume; take care of health/personal issues up front.'],
    family: ['Write a letter of introduction to families, nested with the Army Family Covenant.',
      'Encourage your spouse to attend the Leavenworth PCC (BN/BDE) to align on roles.',
      'Connect with the FRG/SFRG early; know the family-readiness picture.',
      'Learn names of subordinates and spouses; be aware of births, weddings, hospitalizations.'],
    community: ['Meet community enablers: Chaplain, ACS, ASAP, MWR, school liaison, housing.',
      'Understand the garrison commander relationship and installation support agreements.',
      'Identify local community/civic relationships your predecessor maintained.']
  };

  /* ---- Outbound (handing off) ------------------------------------------- */
  var outbound = {
    intro: 'You are almost certainly in two transitions at once. Don’t shortchange the unit you’re leaving — a clean handoff is part of your legacy and sets your successor up to win.',
    priorities: ['Personnel — who they’re inheriting (strengths, gaps, pending actions).',
      'Systems access — accounts, drives, distribution lists, keys.',
      'Operational rhythm — battle rhythm, recurring suspenses, key events.',
      'Ongoing initiatives — status, challenges, and direction. ("What am I inheriting?")']
  };

  /* ---- Role Playbooks (per position, deep dive) ------------------------- */
  // levelNotes: optional per-echelon nuance. quote: a source voice.
  var roleProfiles = {
    CDR: {
      summary: 'You are the final authority for everything that happens in the formation — and the only person in it with legal command authority. Your job is to lead people, not manage icons on a screen.',
      mandate: ['Drive the operations process and set the standard you will enforce.', 'Own readiness: at company you personally run the four systems (personnel, training, maintenance, supply); at BN/BDE you do it through a staff you certify.', 'Build a climate of mutual trust — the principle that makes mission command work (ADP 6-0).', 'Strive for commitment over compliance.'],
      counterpart: 'Your senior enlisted leader (1SG at company, CSM at BN/BDE). Extend unconditional trust from day one. "Find a successful commander and there will be a good first sergeant."',
      keyTasks: ['Conduct the change-of-command property inventory within 30 days (company); draft the assumption-of-command memo (AR 600-20).', 'Publish a one-page philosophy and your CCIR; pick 3–4 priorities and repeat them.', 'Conduct the command climate survey (AR 600-20) and initial counseling within 30 days.', 'Engage the PBO and S-4 early; understand the five types of responsibility (AR 735-5).'],
      relationships: ['Boss/rater (most important)', 'Senior enlisted counterpart', 'XO & S-3', 'PBO and S-4 (property)', 'Sister commanders', 'FRG/SFRG'],
      pitfalls: ['Dictating personal priorities on day one before you have assessed.', 'Letting property accountability eclipse your focus on people.', 'Changing things for the sake of change (change only for safety, welfare, or values early).', 'An open shouting match with your 1SG/CSM in front of Soldiers.'],
      levelNotes: { CO: 'You command the only echelon with no staff — you, the XO, and 1SG run the systems directly.', BN: 'Lead through the Big 5 and a certified staff; provide precise guidance — your captains may have 5–8 years to your 17–20.', BDE: 'Lead through subordinate commanders separated from you by only 1–3 years of experience; less detailed guidance, more vision and alignment.' },
      quote: '"Brigade commanders are good at taking snapshots of you and your unit and assessing your readiness." — Former Brigade Commander'
    },
    '1SG': {
      summary: 'You are the senior NCO trainer and the expert in all things company — with the direct-leadership experience a junior commander may still be building. Your partnership with the commander is one of the most crucial relationships in the company.',
      mandate: ['Run the company’s NCO business: discipline, standards, training execution, accountability, and Soldier care.', 'Provide informed counsel from years in company formations; garner buy-in and own the execution.', 'Reduce the gaps and friction between the commander’s duties and yours.', 'Set and enforce the NCO standard across the platoon sergeants.'],
      counterpart: 'The Company Commander. Build and nurture trust deliberately; when you disagree, agree to disagree, decide, and present a unified front — never argue in front of Soldiers.',
      keyTasks: ['Lead the change-of-command inventory layouts and help build the inventory schedule (the XO often runs the actual layouts).', 'Run/expand the sponsorship & welcome program; sit with each incoming Soldier.', 'Assess squad and section leaders; drive Sergeant’s Time Training.', 'Set barracks and Soldier-care standards.'],
      relationships: ['Company Commander', 'CSM & senior staff NCOs', 'Platoon sergeants', 'Supply sergeant', 'Sister 1SGs'],
      pitfalls: ['Open disagreement with the commander in front of Soldiers.', 'Letting gaps open between your lane and the commander’s.', 'Failing to empower NCOs to take ownership.'],
      quote: '"Find a successful company commander, and there will be a good first sergeant." — Former Command Sergeant Major'
    },
    XO: {
      summary: 'You manage the staff and run the main command post — the integrator who makes the routine things happen well so the commander can command. "The XO manages the staff."',
      mandate: ['Enforce disciplined execution of established processes for routine actions.', 'Build and sustain running estimates and the battle rhythm.', 'Ruthlessly cull organizational energy spent on tasks not nested in the commander’s intent — time is finite.', 'Translate the commander’s guidance into clear, prioritized staff tasks; confirm intent and acceptable risk.'],
      counterpart: 'The S-3 (your shared lane) and the Commander. Delineate roles with the S-3 early — you own staff coordination and consistent communication; the S-3 owns planning and execution.',
      keyTasks: ['Certify the staff (collective staff assessment vs. the staff METL) and build an individual staff training plan.', 'Determine the commander’s preferred way of receiving information (verbal/visual/detailed/conceptual); share it with the staff.', 'Establish the battle rhythm and KM systems; lead the change-of-command inventory execution (company XO).', 'Invest in your junior staff — empower, don’t just task.'],
      relationships: ['S-3', 'Commander', 'CSM', 'OPS SGM', 'Staff sections', 'Higher & adjacent staff', 'S-4 / PBO (company)'],
      pitfalls: ['Ambiguous guidance that strands the staff between conceptual and detailed planning (a top CTC trend).', 'Doing tasks yourself instead of building systems and developing the staff.'],
      levelNotes: { CO: 'At company you have no staff — you are the commander’s primary assistant and usually run the change-of-command layouts and inventory schedule.', BN: 'You run a main CP and a staff that is young and high-demand — empowerment requires training and a feedback loop.', BDE: 'You integrate across more warfighting functions and keep the battalion(s) aligned with brigade priorities.' },
      quote: '"The only thing harder than being a battalion field grade is working for one." — MG (R) reflections, XO/S-3 Handbook'
    },
    S3: {
      summary: 'You drive planning and current operations and keep the unit aligned with brigade priorities — the "Iron Major" who runs the staff while the colonel commands. "The XO manages the staff. The Ops SGM manages the fight" — and you own the plan.',
      mandate: ['Own MDMP and the operations process; generate executable plans that survive contact with the staff.', 'Protect subordinate training plans that are locked in; consider second- and third-order impacts of guidance.', 'Align organizational energy to the commander’s intent and keep the unit nested with brigade.', 'Develop and empower a large staff section (often 30+ Soldiers).'],
      counterpart: 'The XO (your shared lane) and the OPS SGM (your cell’s senior NCO). Use the CSM as a sounding board on training strategy and battle rhythm.',
      keyTasks: ['Lock the long-range calendar at the right horizons and defend it.', 'Build a commander’s-guidance worksheet; certify the staff on MDMP and avoid groupthink.', 'Integrate the OPS SGM into planning from the start (orders, rehearsals, task tracking).', 'Establish how the staff communicates with external and subordinate units.'],
      relationships: ['XO', 'Commander', 'CSM', 'OPS SGM', 'Subordinate commanders', 'Higher & adjacent S-3s'],
      pitfalls: ['Groupthink in MDMP.', 'Breaking locked-in subordinate training plans with late guidance.', 'Letting the staff spend energy on tasks not nested in intent.'],
      quote: '"They keep the battalion aligned with brigade priorities." — High-performing XO/S-3 trait'
    },
    CSM: {
      summary: 'You are the senior enlisted leader and the commander’s senior sensor — you work OUTSIDE the command post, walking the seam line: discipline, morale, readiness, and ground truth the map can’t show.',
      mandate: ['Enforce standards across the entire formation through battlefield circulation.', 'Lead NCO development; mentor 1SGs and platoon sergeants.', 'Be the commander’s most rigorous critic in MDMP — ask "can we sustain this?", not just "can we do this?"', 'Provide unvarnished, real-time assessments at the point of friction.'],
      counterpart: 'The Commander (you advise and extend intent), synchronized with the OPS SGM in the inside/outside game: "The Ops SGM sees the seams before they split. The CSM walks the seam line."',
      keyTasks: ['Build a battlefield-circulation plan and a recurring, candid command-team sync.', 'Stand up/own the NCO development program; certify fundamental Soldier skills before collective training.', 'Earn your seat in mission analysis and COA development — presence is not relevance.', 'Set the right tone early — your first acts signal how you’ll fit the team.'],
      relationships: ['Commander', 'OPS SGM', 'First sergeants', 'XO & S-3', 'Higher CSM'],
      pitfalls: ['Being relegated to "beans and bullets" or admin errands during the fight.', 'Absence during mission analysis — the missed opportunity.', 'Setting the wrong tone early (the new CSM who "didn’t know these guys" and skipped serving the Thanksgiving meal — and never recovered).'],
      quote: '"Mission command without trust is just delegation. SGMs don’t need permission — they need purpose."'
    },
    OPSSGM: {
      summary: 'You are the seasoned NCO in the S-3 cell who works INSIDE the command post — the master of the staff process who drives the engine room: rhythm, synchronization, running estimates, and battle tracking. "The Ops SGM manages the fight."',
      mandate: ['Control the staff’s rhythm and enforce disciplined information management.', 'Keep running estimates current and maintain the common operational picture across headquarters.', 'Force the staff to anticipate rather than react; track tasks to completion.', 'Mentor staff NCOs and 1SGs in operations and training management.'],
      counterpart: 'The S-3 (your cell) and the CSM (synchronize inside/outside). In field environments you often work directly with the XO directing the main CP.',
      keyTasks: ['Own battle-rhythm execution and the operational calendar’s deconfliction.', 'Scrutinize orders and SOPs; set conditions for smooth MDMP and prepare rehearsals.', 'Help select the right enlisted talent for the S-3 section.', 'Deliver impactful briefings and assessments; coach staff to do the same.'],
      relationships: ['S-3', 'XO', 'CSM', 'Company leadership', 'Staff NCOs'],
      pitfalls: ['Being reduced to "monitoring radios."', 'Letting the SITEMP/running estimates go stale.', 'Not earning the seat at the planning table.'],
      quote: '"The Ops SGM is the synchronization anchor — he sees the seams before they split." — JRTC observer'
    },
    PL: {
      summary: 'You are one of the two cornerstones of the platoon. You receive guidance from company and battalion and translate it to your platoon. You are junior and learning — and your platoon sergeant is a relationship you will remember for the rest of your life.',
      mandate: ['Take charge, communicate, and continuously assess your platoon’s readiness.', 'Clarify expectations from higher, provide backbriefs, and translate the big picture to your Soldiers.', 'Lead through your PSG, not around — model and enforce the Army Values and standards early.', 'Build leadership equity in the first 100 days; a poor first impression is hard to overcome.'],
      counterpart: 'Your Platoon Sergeant. Reconcile and record higher’s expectations together; present unity of command. Soldiers who detect a rift will exploit it.',
      keyTasks: ['Sit down with your PSG and record the platoon’s expectations for standards, training, and execution.', 'Conduct a Soldier-by-Soldier review (the PSG typically manages manning) to find strengths and gaps.', 'Assess squad leaders — who needs less guidance, who needs more — and match tasks to people.', 'Build the team through shared hardship; be wary of changing platoon identity/symbols too early.'],
      relationships: ['Platoon Sergeant', 'Squad leaders', 'Company Commander & 1SG', 'Peer PLs'],
      pitfalls: ['A PL–PSG rift Soldiers can see.', 'Pretending to know rather than listening and learning.', 'Changing the platoon’s symbol/call sign/motto on arrival (signals disinterest in its identity).', 'Failing to enforce standards early.'],
      quote: '"There are a few relationships you will remember for the rest of your life: your first sergeant, your command sergeant major, and most importantly, your platoon sergeant." — Former division commander'
    },
    PSG: {
      summary: 'You are the senior NCO and mentor in the platoon and you set its NCO standard. Your expectations come from the commander, the PL, the CSM, and the 1SG — usually with one voice, but when they differ, you and the PL must reconcile them.',
      mandate: ['Determine manning and develop your squad leaders.', 'Enforce standards and model the Army Values; build the platoon’s discipline and readiness.', 'Coach and correct the PL privately; protect their authority publicly — unity of command.', 'Run the welcome/sponsorship program at platoon level.'],
      counterpart: 'Your Platoon Leader. As the senior NCO and mentor, take the time to align on expectations and present a united front; a lack of trust between you will degrade the platoon.',
      keyTasks: ['With the PL, determine and record the platoon’s expectations and standards.', 'Lead the Soldier-by-Soldier manning review; assess squad-leader strengths and weaknesses.', 'Empower squad and team leaders during training (Sergeant’s/Leader’s Training Time).', 'Sit with each incoming Soldier; build the team through shared hardship and high standards.'],
      relationships: ['Platoon Leader', 'Squad leaders', '1SG & CSM', 'Supply sergeant', 'Sister PSGs'],
      pitfalls: ['Undermining the PL (openly or subtly).', 'Not coordinating with the PL on higher’s expectations.', 'Failing to develop and empower squad leaders.'],
      quote: '"As the senior NCO and mentor, take time with your PL and, as a team, determine and record the expectations of your platoon." — Platoon Leadership, 2nd Ed.'
    }
  };

  ALT.content = {
    sections: sections,
    roleProfiles: roleProfiles,
    stars: stars,
    checklists: checklists,
    tips: tips,
    meetings: meetings,
    relationships: relationships,
    questions: questions,
    assessAreas: assessAreas,
    tools: tools,
    cmdTeamAssess: cmdTeamAssess,
    selfReadiness: selfReadiness,
    garrison: garrison,
    outbound: outbound
  };
})(window);
