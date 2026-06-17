/* =============================================================================
 * prompts.js — Copy-paste AI prompt builders.
 * These produce a prompt you paste into YOUR OWN AI tool. The app never calls
 * an API. NEVER paste CUI, PII, names, or classified info into a public model.
 * Attaches to window.ALT.prompts.
 * ===========================================================================*/
(function (root) {
  'use strict';
  var ALT = root.ALT = root.ALT || {};

  function roleLine(ctx) {
    var p = ALT.model.positionById(ctx.position);
    var l = ALT.model.levelById(ctx.level);
    if (!p || !l) return 'an incoming Army leader';
    return 'an incoming ' + p.name + ' (' + p.abbr + ') at the ' + l.name + ' (' + l.abbr + ') level';
  }

  var builders = [
    {
      id: 'philosophy',
      name: 'Leadership Philosophy',
      blurb: 'A one-page, bullet-style leadership statement you can brief to the whole formation.',
      fields: [
        { id: 'values', label: '3–5 values / non-negotiables', type: 'textarea', ph: 'e.g., Discipline, candor, take care of people, standards always' },
        { id: 'style', label: 'How you lead (a few words)', type: 'text', ph: 'e.g., mission command, lead from the front, trust and verify' },
        { id: 'expect', label: 'What you expect of them', type: 'textarea', ph: 'e.g., initiative within intent, brutal honesty, ownership' },
        { id: 'provide', label: 'What they can expect from you', type: 'textarea', ph: 'e.g., clear priorities, time, top cover, development' }
      ],
      build: function (v, ctx) {
        return [
          'Act as a leadership writing coach for U.S. Army leaders. Help me write a ONE-PAGE leadership philosophy for ' + roleLine(ctx) + '.',
          '',
          'Constraints:',
          '- Bullets, not paragraphs. Briefable to an entire formation in a few minutes.',
          '- Plain, direct Army voice. No buzzwords. Under 250 words.',
          '- Clearly separate: what I expect of myself, what I expect of them, what they can expect from me, and my non-negotiables.',
          '',
          'My inputs:',
          '- Values / non-negotiables: ' + (v.values || '[fill in]'),
          '- My leadership style: ' + (v.style || '[fill in]'),
          '- What I expect of them: ' + (v.expect || '[fill in]'),
          '- What they can expect from me: ' + (v.provide || '[fill in]'),
          '',
          'Output the finished one-page philosophy, then list 3 questions that would sharpen it.'
        ].join('\n');
      }
    },
    {
      id: 'vision',
      name: ctxVisionName(),
      blurb: 'A short, concise vision (BDE) or focus (BN and below) — every word meaning something.',
      fields: [
        { id: 'future', label: 'Desired future state (1–2 sentences)', type: 'textarea', ph: 'e.g., the most lethal, disciplined battalion in the BDE, ready to deploy on no-notice' },
        { id: 'metl', label: 'Mission / METL anchor', type: 'text', ph: 'e.g., attack, defend, air assault, sustain' },
        { id: 'priorities', label: 'Top 3 priorities', type: 'textarea', ph: 'e.g., readiness, leader development, taking care of families' }
      ],
      build: function (v, ctx) {
        var term = (ctx.level === 'BDE') ? 'vision' : 'focus';
        return [
          'Act as a command-communications coach. Draft a short, concise ' + term + ' statement for ' + roleLine(ctx) + '.',
          '',
          'Rules:',
          '- One or two sentences. Every word must earn its place.',
          '- A conceptual image of the desired future the organization can rally to.',
          '- It must work as a compass for daily decisions and be easy to repeat from memory.',
          '',
          'Inputs:',
          '- Desired future state: ' + (v.future || '[fill in]'),
          '- Mission/METL anchor: ' + (v.metl || '[fill in]'),
          '- Top priorities: ' + (v.priorities || '[fill in]'),
          '',
          'Give me 3 distinct options (different tones), then a one-line rationale for each, and a short note on how to roll it out.'
        ].join('\n');
      }
    },
    {
      id: 'ccir',
      name: 'CCIR (Commander’s Critical Information Requirements)',
      blurb: 'Draft CCIR/SIR — the standing information so important you expect to be interrupted or woken up.',
      fields: [
        { id: 'mission', label: 'Current mission / phase', type: 'text', ph: 'e.g., garrison readiness; field training; deployment' },
        { id: 'decisions', label: 'Decisions you must personally make', type: 'textarea', ph: 'e.g., commit the reserve, change the plan, mass casualty response' },
        { id: 'concerns', label: 'Things you must never be surprised by', type: 'textarea', ph: 'e.g., serious incidents, loss of accountability, ammo/weapon issues, key system down' }
      ],
      build: function (v, ctx) {
        return [
          'Act as an Army operations planner. Help me draft CCIR for ' + roleLine(ctx) + ', nested under higher headquarters CCIR.',
          '',
          'Produce CCIR organized doctrinally:',
          '- PIR (Priority Intelligence Requirements) — about the enemy/environment.',
          '- FFIR (Friendly Force Information Requirements) — about my own force.',
          '- Plus a short SIR (Serious Incident Report) list — items requiring immediate notification, day or night.',
          '',
          'Make each a clear, answerable information requirement tied to a decision. Keep the whole thing to a CP placard / wallet card length.',
          '',
          'Inputs:',
          '- Current mission/phase: ' + (v.mission || '[fill in]'),
          '- Decisions I must personally make: ' + (v.decisions || '[fill in]'),
          '- Things I must never be surprised by: ' + (v.concerns || '[fill in]'),
          '',
          'After the draft, flag any CCIR that is vague or not tied to a decision, and suggest a fix.'
        ].join('\n');
      }
    },
    {
      id: 'counseling',
      name: 'Initial Counseling Statement',
      blurb: 'Outline for an initial counseling (DA 4856) for someone you rate — expectations, standards, development.',
      fields: [
        { id: 'rolecounseled', label: 'Role being counseled', type: 'text', ph: 'e.g., platoon sergeant, company XO, S-3 NCOIC' },
        { id: 'duties', label: 'Their major duties (bullets)', type: 'textarea', ph: 'e.g., training management, maintenance, accountability of X' },
        { id: 'expect', label: 'Your expectations & standards', type: 'textarea', ph: 'e.g., on-time, to standard, brutal honesty, no surprises' },
        { id: 'success', label: 'What success looks like at 90 days', type: 'textarea', ph: 'e.g., systems running, key metrics green, a developed team' }
      ],
      build: function (v, ctx) {
        return [
          'Act as an Army leader-development coach. Draft an INITIAL COUNSELING outline (DA Form 4856 style) that I, as ' + roleLine(ctx) + ', will deliver to a ' + (v.rolecounseled || '[role]') + ' I rate.',
          '',
          'Use the developmental counseling structure: purpose; key points of discussion (duties/responsibilities, my expectations and standards, performance objectives); plan of action; and leader/subordinate responsibilities. Two-way, future-focused.',
          '',
          'Inputs:',
          '- Their major duties: ' + (v.duties || '[fill in]'),
          '- My expectations & standards: ' + (v.expect || '[fill in]'),
          '- What success looks like at 90 days: ' + (v.success || '[fill in]'),
          '',
          'Keep it specific and measurable. Output a counseling I could read aloud, then 5 open questions to make it a real dialogue.',
          '',
          'NOTE: I will fill in the individual’s name and PII myself — generate it with placeholders only.'
        ].join('\n');
      }
    },
    {
      id: 'firstaddress',
      name: 'First Address to the Formation',
      blurb: 'Talking points for your first all-hands — set the tone without dictating priorities on day one.',
      fields: [
        { id: 'background', label: 'A short bit about your background', type: 'textarea', ph: 'e.g., where you served, why you’re honored to be here' },
        { id: 'tone', label: 'The tone you want to set', type: 'text', ph: 'e.g., calm confidence, high standards, listen first' },
        { id: 'nonneg', label: 'Non-negotiables', type: 'textarea', ph: 'e.g., safety, dignity/respect, honesty, standards' }
      ],
      build: function (v, ctx) {
        return [
          'Act as a speechwriting coach for military leaders. Draft talking points (not a script) for the first time I address my formation as ' + roleLine(ctx) + '.',
          '',
          'Guidance:',
          '- 3–4 minutes spoken. Confident but humble. I am here to LISTEN and assess first, not to dictate priorities on day one.',
          '- Cover: who I am, what I value, what I expect, what they can expect from me, and my non-negotiables.',
          '- Optionally include one short personal story that illustrates a value.',
          '',
          'Inputs:',
          '- Background: ' + (v.background || '[fill in]'),
          '- Tone: ' + (v.tone || '[fill in]'),
          '- Non-negotiables: ' + (v.nonneg || '[fill in]'),
          '',
          'Output bulleted talking points, a suggested opening line, and a strong closing line.'
        ].join('\n');
      }
    },
    {
      id: 'continuity',
      name: 'One-Page Continuity Brief (Outbound)',
      blurb: 'Turn your notes into the one-page brief your successor needs — "What am I inheriting?"',
      fields: [
        { id: 'tasks', label: 'Critical tasks + deadlines', type: 'textarea', ph: 'e.g., submit X by 15th; CTC rotation in 60 days' },
        { id: 'rhythm', label: 'Battle-rhythm events', type: 'textarea', ph: 'e.g., Mon training mtg, Wed maint mtg, monthly QTB' },
        { id: 'resources', label: 'Key digital resources / contacts', type: 'textarea', ph: 'e.g., repository link, key POCs and what they do' },
        { id: 'initiatives', label: 'Ongoing initiatives, issues, challenges', type: 'textarea', ph: 'e.g., open FLIPL, barracks project, pending investigation' }
      ],
      build: function (v, ctx) {
        return [
          'Act as a knowledge-management editor. Turn my notes into a CONCISE ONE-PAGE CONTINUITY BRIEF for the leader replacing me as ' + roleLine(ctx) + '.',
          '',
          'Format (one page, bullets, understandable with no explanation):',
          '1) Critical Tasks (with deadlines)',
          '2) Battle Rhythm Events',
          '3) Digital Resources & Key Contacts',
          '4) Ongoing Initiatives, Issues & Challenges',
          '',
          'My notes:',
          '- Critical tasks: ' + (v.tasks || '[fill in]'),
          '- Battle rhythm: ' + (v.rhythm || '[fill in]'),
          '- Resources/contacts: ' + (v.resources || '[fill in]'),
          '- Ongoing initiatives: ' + (v.initiatives || '[fill in]'),
          '',
          'Tighten ruthlessly. This is a starting point for discussion, not an exhaustive record. Flag anything that looks like a gap.'
        ].join('\n');
      }
    }
  ];

  function ctxVisionName() { return 'Vision / Focus Statement'; }

  ALT.prompts = { builders: builders };
})(window);
