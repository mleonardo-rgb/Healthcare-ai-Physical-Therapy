# Rehab Coach AI Prototype

This is a browser-based prototype inspired by `AI Healthcare Project.pdf`. It focuses on the physical therapy scenario described in the paper, especially the ACL rehab persona named Sarah.

## What matches the paper

- Progress bar for exercise adherence
- Encouragement and achievement messages
- Question bar for asking a rehab coach
- Human-expert escalation when pain or risk symptoms are reported
- Guided exercise instructions for a home program
- Camera-assisted form check workflow

## What is still a prototype

- The "AI" is rule-based JavaScript, not a clinical-grade machine learning model
- The camera view does not run pose estimation yet; it provides a structured feedback workflow around form issues
- Exercise plans are demo content and should be clinician-approved before real use

## Files

- `index.html`: app structure
- `styles.css`: responsive visual design
- `app.js`: coaching, safety, progress, and camera logic

## Run it

Open `index.html` in a browser.

If you want, the next step can be connecting this prototype to:

1. A real LLM-backed chat assistant
2. Pose estimation for live movement analysis
3. A backend for patient accounts and clinician review
