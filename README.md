# LifeNavigator

A Next.js career planner with a guided interest assessment, short aptitude practice, career roadmaps, milestone tracking, and private mentor conversation notes.

## Run locally

Use Node.js 22 LTS for parity with Vercel.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). The landing page works without Firebase configuration. Set up the Firebase Web SDK variables below to use Google sign-in and the workspace locally.

Choose the technology assessment to compare four tech roles, or compare medicine, law, and the Indian Police Service in India. The assessment counts the activities you choose, shows ties and close results, and uses your study pace separately. The results suggest paths to explore. See the [career assessment skill](.agents/skills/career-assessment/SKILL.md) for the design and scoring approach.

## Install LifeNavigator

Open the site over HTTPS and use your browser’s Install or Add to Home Screen action. The app opens in its own window. Account features and aptitude grading still need a connection; offline navigation only shows a reconnect message and never saves account pages to the service-worker cache.

## AI career map

On the saved assessment result, choose **Generate career map**. The server reads the signed-in user's saved assessment with their Firebase ID token. OpenAI receives the selected activities, track counts, study pace, and the careers and work areas available in that questionnaire.

The prompt asks for three to five unique paths in a structured JSON response. The current questionnaires offer three or four paths. The model highlights one starting point from the leading interests, explains the alternatives, attaches answer evidence to the corresponding path, and suggests work areas and a short activity. The server checks the path count, ranking, evidence, and work areas before the UI renders the branching map. Ties remain visible in the saved interest result. The AI map stays in the current browser tab, and the assessment remains saved to Firebase. [OpenAI Structured Outputs](https://developers.openai.com/api/docs/guides/structured-outputs)

## Aptitude practice

The free [aptitude section](https://lifenavigator-next.vercel.app/aptitude) is open without an account. Quick reasoning is a three-question starter test also available on the homepage. Core reasoning uses nine longer questions across numbers, logic, and evidence. The server grades each attempt and returns its score and answer review. The latest result is available in the same browser through **View latest results**.

The OpenAI Responses API powers optional aptitude coaching. It receives topic counts and the exercise questions, chosen answers, and answer explanations for this attempt. The server validates the structured response before displaying it. A missing key, timeout, or provider error leaves the score and answer review available. Identical attempts share a model call within an instance for up to 30 minutes, and new calls are capped per warm instance.

## Environment variables

Set these in the [Vercel project settings](https://vercel.com/fayas-kps-projects/lifenavigator-next/settings/environment-variables). Vercel applies them on the next deployment. For local testing, copy `.env.example` to the ignored `.env.local` file.

| Variable | Value and purpose |
| --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Firebase web app API key from Project settings |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Firebase Auth domain, `lifenav-d3cb9.firebaseapp.com` in production |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Firebase project ID, `lifenav-d3cb9` in production |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Firebase web app ID from Project settings |
| `OPENAI_API_KEY` | Server-only OpenAI API project key. Use a Vercel Production secret to enable career evaluation and aptitude coaching. |
| `OPENAI_FEEDBACK_MODEL` | Optional server-side model override. Defaults to `gpt-6-luna`. |

## Database choice

Use Firebase Auth and Cloud Firestore in `lifenav-d3cb9`. The app stores assessments, milestone checklists, and mentor notes together in a small owner-scoped document at `lifenavigatorV2Users/{uid}`. Firebase Auth supplies the UID that Firestore rules use to enforce ownership. Keeping both services avoids a data migration and an additional backend authorization layer. Atlas is a reasonable alternative if the product later needs broader cross-user aggregation or a dedicated MongoDB backend. Vercel can host the frontend with either database. [Firebase rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions) · [MongoDB Atlas on Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)

## Firebase cloud sync

The production Vercel environment uses the existing `lifenav-d3cb9` project. Google sign-in is required for the interest assessment, roadmap, and mentor notes. Firebase Auth authorizes `lifenavigator-next.vercel.app`, and Firestore rules scope each workspace document to its signed-in owner.

To reproduce the production Firebase configuration for another environment:

1. Copy `.env.example` to `.env.local` and fill in the public Web SDK values from the existing Firebase web app. Use the same variables in the Vercel project settings for the desired environment.
2. In Firebase Authentication, enable the Google provider and authorize the stable Vercel deployment hostname. Authorize `localhost` separately if you test Google sign-in locally.
3. Add the `lifenavigatorV2Users` match from `firestore.rules` to the current Firestore rules. The existing `lifenav-d3cb9` app shares this database, so preserve its rules and verify that no broader wildcard rule also grants access to the new collection.
4. Redeploy after setting Vercel environment variables. Sign in with a test account and check that progress survives a new browser session. Verify that a second account gets its own empty workspace and cannot read the first account's document.

## GitHub checks and Vercel deployments

Production runs at [lifenavigator-next.vercel.app](https://lifenavigator-next.vercel.app/). GitHub Actions installs the locked dependencies, runs the assessment tests with `npm test`, type-checks the app, and runs a production build on pull requests to `main` and pushes to `main`.

The Vercel Git integration builds the repository root and deploys `main` to production. Vercel creates preview deployments for other branches. The Firebase variables and authorized hostname are configured for production. [Source repository](https://github.com/Fayasktr/lifenavigator.ai) · [GitHub Actions runs](https://github.com/Fayasktr/lifenavigator.ai/actions) · [Vercel project](https://vercel.com/fayas-kps-projects/lifenavigator-next)
