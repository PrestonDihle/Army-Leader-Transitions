# Army Leader Transitions — First 100 Days

**Live site:** https://prestondihle.github.io/Army-Leader-Transitions/

A static, single-page web app that helps Army leaders plan a leadership transition,
tailored by **echelon** (Platoon → Company → Battalion → Brigade) and **position**
(CDR, CSM, 1SG, XO, S3, OPS SGM, PL, PSG), for both the job you're **taking** and the
job you're **leaving** — usually at the same time.

It runs Army transition doctrine in parallel with Michael D. Watkins' *The First 90 Days*.

## What's inside
- **Diagnose the situation** (Watkins' STARS model)
- **Phases & the 90-day parallel** (the 6-phase Army Leader Transitions model)
- **Dual-transition timeline** (outbound D-90→D+30 overlaid on inbound D-30→D+100, with your own milestones)
- **Customizable checklists** (filtered by position/echelon/direction; add your own; print)
- **Calendar & battle rhythm**, **key meetings & office calls**, **setting the tone**
- **Key relationships** (the Big 5; stakeholder mapping) and a **questions bank**
- **Assess the command** (property, maintenance, training mgmt, leader dev, climate, personnel, sustainment)
- **"What am I inheriting?"** continuity-brief builder (CALL one-page brief)
- **Self-assessments** (personal readiness + the CALL Command Team Effectiveness tool)
- **AI prompt builder** for leadership philosophy, vision/focus, CCIR, counseling, first address, and the continuity brief
- **Tools you can build**, **garrison/family/community**, **handing off the old job**, **resources**

## Privacy / OPSEC
- 100% client-side. There is **no backend**. Everything you type is stored in your
  browser's `localStorage` and **never leaves your device**.
- Use **Export** to download a JSON backup and **Import** to restore it (e.g., on another machine).
- This is built only on **publicly releasable** doctrine. **Do not enter CUI, PII, or
  classified information.** The AI prompt builder generates text for you to paste into
  your *own* AI tool — never paste sensitive details into a public model.

## Run locally
Just open `index.html` in a browser — no build step, no server required.

## Deploy to GitHub Pages
1. Commit this folder to a GitHub repository.
2. **Settings → Pages → Build and deployment → Deploy from a branch.**
3. Pick your branch and `/ (root)` as the folder. Save.
4. Your site publishes at `https://<user>.github.io/<repo>/`.

The `.nojekyll` file ensures GitHub serves the `Resources/` folder and all files as-is.

## Project layout
```
index.html          App shell (OPSEC banner, context bar, nav, view)
css/styles.css      Light theme (Primary #d9d0b4 · Secondary #666b5e · Accent #879e82 / #7d6b57)
js/model.js         Taxonomy: positions, echelons, phases, timeline windows
js/storage.js       localStorage persistence + export/import
js/content.js       All tailored content drawn from the source docs
js/prompts.js       Copy-paste AI prompt builders
js/app.js           Rendering engine + interactivity
Resources/          Source doctrine & CALL lessons-learned (markdown)
```

## Sources
Army Leader Transitions Handbook · CALL 22-619 *Company Leadership: The First 100 Days* ·
CALL *XO/S-3 First 100 Days* · CALL 25-11 *Platoon Leadership: The First 100 Days* ·
CALL 26-1127 *Leveraging CSMs & Ops SGMs* · CALL 26-1082 *Optimizing Army Leader Changeover* ·
and frameworks from Michael D. Watkins, *The First 90 Days* (Harvard Business Review Press),
cited and adapted, not reproduced.

> A personal, unofficial planning aid. Not an official Army product. Verify everything
> against current regulations and your chain of command.
