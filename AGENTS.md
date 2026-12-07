# LifeNavigator agent guide

## Product

- LifeNavigator helps students and career switchers identify a direction and turn it into manageable work. The product flow is assessment, result, roadmap, and mentor conversation prep.
- Keep navigation shallow and prefer one primary action per screen. Use short, concrete labels. Keep reading surfaces light and reserve gloss for primary actions, artwork, and navigation accents.
- Assessment results are interest-based recommendations within the chosen area. Technology has four paths. The other questionnaire compares medicine, law, and the Indian Police Service in India. Keep job outcomes, credentials, and mentor availability factual. Mentor prep currently stores questions and notes. A real scheduling feature needs a verified mentor roster and a booking provider.
- Use `.agents/skills/career-assessment/SKILL.md` for questionnaire, scoring, and result-copy changes.
- Keep aptitude practice separate from interest scoring. Use original scenarios with one defensible answer and an explanation. Report raw practice counts and avoid predictions about hiring, aptitude outside the tested set, or career fit.

## Where to work

- `app/` contains the Next.js App Router pages and shared visual styles. Page metadata lives beside each route.
- `components/` contains interactive screens and the workspace provider. Keep third-party service calls out of presentational components.
- `lib/career.ts` is the source of truth for track IDs, assessment answers, and roadmap tasks. Keep stable progress keys or write a migration for a change in their meaning.
- `lib/career-evaluation.ts` defines the AI career map prompt and schema. Compare the eligible paths and ground observations in selected activities. Keep one leading path as the suggested starting point and preserve deterministic counts and ties. Keep private profile details and mentor notes out of the model request.
- `lib/aptitude.ts` defines the server-side aptitude bank and answer key. `lib/aptitude-report.ts` defines the shared response contract, and `lib/aptitude-coaching.ts` owns the Responses API prompt and schema. Verify every answer and explanation when updating the bank. Change the test ID when answer ordering or meaning changes.
- `lib/firebase.ts` initializes the browser SDK. The recovered Firebase Hosting bundle is a reference in the parent folder.
- For framework APIs, use the official Next.js documentation for the installed version.

## Data and hosting

- Vercel serves the Next.js build. The recommended production backend is Firebase Auth and Cloud Firestore in the existing `lifenav-d3cb9` project.
- The app stores each signed-in user's workspace at `lifenavigatorV2Users/{uid}`. Keep reads and writes owner-only. Update Firestore rules alongside any document shape change and verify applicable wildcard rules on the shared project.
- Google sign-in is required for the assessment, roadmap, and mentor notes. Workspace progress is saved to Firestore. Keep temporary questionnaire drafts scoped to the current Firebase UID, and clear the draft after Firestore acknowledges the result.
- The free aptitude test is public. The server returns deterministic scores and review from submitted answers. Keep coaching separate from scoring and send only structured exercise evidence to OpenAI. The latest aptitude report is stored in the current browser.
- The career evaluation endpoint reads the saved assessment using the current user's Firebase ID token and the workspace owner rule. Store generated evaluation text in tab-scoped session storage. The underlying assessment stays in Firestore.
- Only standard Firebase Web SDK config belongs in `NEXT_PUBLIC_*`. Keep OpenAI credentials, deployment tokens, service-account files, and user data out of the repository and browser build.
- In the shared Firebase project, merge rule changes into the existing rule set and retain its other matches. Production deployments should use a stable Vercel domain on the Firebase Auth authorized-domain list.
- Push changes through GitHub. Vercel deploys the `main` branch to production. Authenticated preview work requires Firebase configuration for an approved preview domain.

## Verify changes

- Run `npm.cmd run typecheck` and `npm.cmd run build` on Windows. The equivalent `npm` commands work on other hosts.
- Check mobile navigation and the assessment-to-roadmap flow. Verify milestone and mentor-note persistence after reload. If cloud settings changed, check owner read/write, cross-user denial, and behavior when signed out.
- Keep prompts, controls, and status messages accessible by keyboard. Preserve focus order, sufficient contrast, and reduced-motion behavior.
