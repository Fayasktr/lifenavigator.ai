---
name: career-assessment
description: Revise LifeNavigator's interest questionnaire, track scoring, and result copy using vocational-interest principles. Use for career exploration prompts and results in this app.
---

# LifeNavigator career assessment

1. Read the [O*NET Interest Profiler manual overview](https://www.onetcenter.org/reports/IP_Manual.html) before changing the questionnaire. Use its activity-preference approach to inform original prompts. Describe LifeNavigator as an exploratory exercise for four tech career paths. Claims about the official inventory's reliability, validity, or RIASEC scores apply to that inventory.
2. Give each scenario one plausible task per track. Match their specificity, time commitment, and appeal. Ask what someone would enjoy trying. Avoid relying on prior training, occupational jargon, prestige, or demographic and health information. Balance the display positions across the question bank and leave all options unselected initially.
3. Keep availability separate from interest scoring. Explain exact ties and close results using answer counts and let users explore more than one path. Use counts as a record of the choices made. Interpret results as suggestions for exploration and keep hiring, readiness, and clinical interpretations outside the flow.
4. Retain compatibility with the existing eight `TrackId` answers and pace in `lib/career.ts`. Review `firestore.rules` before schema changes. Scope in-progress drafts to the account and question revision. Wait for cloud acknowledgment before clearing the draft or marking the assessment saved.
5. Check each track can lead independently. Exercise exact ties, a one-answer gap, balanced option positions, back navigation, and a failed cloud save followed by retry.
