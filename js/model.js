/* =============================================================================
 * model.js — Taxonomy for Army Leader Transitions
 * Positions, echelons (levels), the position-by-echelon matrix, transition
 * phases (Army Leader Transitions Handbook) cross-walked to "The First 90 Days"
 * (Watkins), and the dual-transition timeline windows.
 *
 * No build step. Loaded as a plain <script>; attaches to window.ALT.model.
 * ===========================================================================*/
(function (root) {
  'use strict';
  var ALT = root.ALT = root.ALT || {};

  /* ---- Echelons (levels) -------------------------------------------------- */
  var levels = [
    { id: 'PLT', name: 'Platoon',  abbr: 'PLT', hasStaff: false },
    { id: 'CO',  name: 'Company',  abbr: 'CO',  hasStaff: false, note: 'Company, Troop, or Battery — the only echelon without a staff.' },
    { id: 'BN',  name: 'Battalion', abbr: 'BN', hasStaff: true },
    { id: 'BDE', name: 'Brigade',  abbr: 'BDE', hasStaff: true }
  ];

  /* ---- Positions (categories) -------------------------------------------- */
  // cohort: 'officer' | 'enlisted'
  // counterpart: the partner you must build unconditional trust with from day one
  var positions = [
    { id: 'CDR',     name: 'Commander',                 abbr: 'CDR',     cohort: 'officer',  counterpart: 'senior enlisted leader (1SG/CSM)' },
    { id: 'CSM',     name: 'Command Sergeant Major',    abbr: 'CSM',     cohort: 'enlisted', counterpart: 'Commander' },
    { id: '1SG',     name: 'First Sergeant',            abbr: '1SG',     cohort: 'enlisted', counterpart: 'Company Commander' },
    { id: 'XO',      name: 'Executive Officer',         abbr: 'XO',      cohort: 'officer',  counterpart: 'S3 / Commander' },
    { id: 'S3',      name: 'Operations Officer (S3)',   abbr: 'S3',      cohort: 'officer',  counterpart: 'XO / OPS SGM' },
    { id: 'OPSSGM',  name: 'Operations Sergeant Major', abbr: 'OPS SGM', cohort: 'enlisted', counterpart: 'S3 / CSM' },
    { id: 'PL',      name: 'Platoon Leader',            abbr: 'PL',      cohort: 'officer',  counterpart: 'Platoon Sergeant' },
    { id: 'PSG',     name: 'Platoon Sergeant',          abbr: 'PSG',     cohort: 'enlisted', counterpart: 'Platoon Leader' }
  ];

  /* ---- Which positions exist at which echelons --------------------------- */
  // Key = positionId, value = array of levelIds where it exists.
  var matrix = {
    PL:     ['PLT'],
    PSG:    ['PLT'],
    CDR:    ['CO', 'BN', 'BDE'],
    XO:     ['CO', 'BN', 'BDE'],
    '1SG':  ['CO'],
    CSM:    ['BN', 'BDE'],
    S3:     ['BN', 'BDE'],
    OPSSGM: ['BN', 'BDE']
  };

  /* ---- Transition direction ---------------------------------------------- */
  var directions = [
    { id: 'in',   name: 'Inbound — taking the new job',  shortName: 'Inbound',  window: 'D-30 to D+100' },
    { id: 'out',  name: 'Outbound — leaving the old job', shortName: 'Outbound', window: 'D-90 to D+30 (relative to your departure)' },
    { id: 'dual', name: 'Both at once — the real situation', shortName: 'Dual transition', window: 'Outbound D-90→D+30 overlaps Inbound D-30→D+100' }
  ];

  /* ---- Phases: Army Leader Transitions Handbook x The First 90 Days ------- */
  // dStart/dEnd are days relative to D-Day (assumption of responsibility) for
  // the INBOUND track. The outbound track is modeled separately in the timeline.
  var phases = [
    {
      id: 'prep',
      num: 1,
      name: 'Preparation',
      window: 'Notification → D-1',
      dStart: -45, dEnd: -1,
      army: 'Understand the organization, build a transition plan, conduct a self-assessment, produce your initial documents (philosophy, vision/focus, CCIR, initial counseling), complete mandatory events and inventories, prepare for the ceremony, in-process.',
      watkins: 'Prepare yourself: make the mental break from the old role, promote yourself, and diagnose the situation before you arrive.',
      keyIdea: 'Time is your most abundant resource right now and your scarcest later. Spend it learning.'
    },
    {
      id: 'firstday',
      num: 2,
      name: 'First Day',
      window: 'D-Day',
      dStart: 0, dEnd: 0,
      army: 'Execute the change of command/responsibility ceremony. Set first-day priorities you control: who you meet, in what order, where. Showcase the relationship with your counterpart.',
      watkins: 'Early signals matter: who you spend the first day with tells the organization what you value.',
      keyIdea: 'Minimize disruption at the Soldier level. Do not dictate priorities on day one.'
    },
    {
      id: 'assess',
      num: 3,
      name: 'Initial Assessment',
      window: 'D+1 → D+30',
      dStart: 1, dEnd: 30,
      army: 'Expedite learning to assess the organization and your subordinates. Build credibility. Determine and then validate preliminary findings. Conduct initial counseling within 30 days.',
      watkins: 'Accelerate your learning and match your strategy to the situation (STARS). Negotiate success with your boss.',
      keyIdea: 'Study, observe, question, listen. Avoid jumping to conclusions; change only for safety, welfare, or values.'
    },
    {
      id: 'align',
      num: 4,
      name: 'Alignment & Team Building',
      window: 'D+31 → D+60',
      dStart: 31, dEnd: 60,
      army: 'Develop organizational alignment (vision/focus, mission, goals, objectives). Set key milestones. Secure quick wins. Consider redesign. Build the team. Establish a sense of urgency.',
      watkins: 'Secure early wins, achieve alignment (strategy/structure/systems/skills), and build your team.',
      keyIdea: 'Align people, processes, and systems to your vision. Make SMART milestones with named owners.'
    },
    {
      id: 'routines',
      num: 5,
      name: 'Establishing Routines',
      window: 'D+61 → D+90',
      dStart: 61, dEnd: 90,
      army: 'Establish routine meetings (battle rhythm). Initiate your STRATCOM plan. Build knowledge-management systems. Build coalitions internally and externally. Eliminate needless constraints.',
      watkins: 'Create coalitions and keep your balance — build your advice-and-counsel network.',
      keyIdea: 'Make the assessment durable: routines, communication, and a digital repository that survives the next transition.'
    },
    {
      id: 'sustain',
      num: 6,
      name: 'Sustaining',
      window: 'D+91 →',
      dStart: 91, dEnd: 100,
      army: 'Manage organizational systems and operations. Continue developing subordinate leaders. Facilitate the next transition (continuity book, one-page continuity brief, repository).',
      watkins: 'Accelerate everyone: help your whole team transition, and set up your successor.',
      keyIdea: 'It is never too early to prepare the organization for the next leader.'
    }
  ];

  /* ---- Timeline windows for the dual-transition view --------------------- */
  var timeline = {
    inbound:  { start: -30, end: 100, label: 'New position (D-30 → D+100)' },
    outbound: { start: -90, end: 30,  label: 'Old position (D-90 → D+30)' }
  };

  /* ---- Helpers ----------------------------------------------------------- */
  function positionsAtLevel(levelId) {
    return positions.filter(function (p) {
      return (matrix[p.id] || []).indexOf(levelId) !== -1;
    });
  }
  function levelsForPosition(positionId) {
    return (matrix[positionId] || []).map(function (lid) {
      return levels.filter(function (l) { return l.id === lid; })[0];
    });
  }
  function positionById(id) { return positions.filter(function (p) { return p.id === id; })[0]; }
  function levelById(id)    { return levels.filter(function (l) { return l.id === id; })[0]; }
  function directionById(id){ return directions.filter(function (d) { return d.id === id; })[0]; }
  function isValid(positionId, levelId) {
    return (matrix[positionId] || []).indexOf(levelId) !== -1;
  }
  // Senior-enlisted label that shifts by echelon (used when content references
  // "your senior enlisted leader").
  function seniorEnlistedFor(levelId) {
    return { PLT: 'PSG', CO: '1SG', BN: 'CSM', BDE: 'CSM' }[levelId] || 'senior enlisted leader';
  }

  ALT.model = {
    levels: levels,
    positions: positions,
    matrix: matrix,
    directions: directions,
    phases: phases,
    timeline: timeline,
    positionsAtLevel: positionsAtLevel,
    levelsForPosition: levelsForPosition,
    positionById: positionById,
    levelById: levelById,
    directionById: directionById,
    isValid: isValid,
    seniorEnlistedFor: seniorEnlistedFor
  };
})(window);
