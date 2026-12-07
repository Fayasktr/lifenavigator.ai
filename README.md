# LifeNavigator

A Next.js career planner with a guided interest assessment, four career paths, a 12-month roadmap, milestone tracking, and private mentor conversation notes.

## Run locally

Use Node.js 22 LTS for parity with Vercel.

```powershell
npm.cmd ci
npm.cmd run dev
```

Open [localhost:3000](http://localhost:3000). The landing page works without Firebase configuration. Set up the Firebase Web SDK variables below to use Google sign-in and the workspace locally.

The assessment asks which activities you would enjoy and recommends roadmaps from four career paths. It shows ties and close results and asks for your preferred study pace separately. See the [career assessment skill](.agents/skills/career-assessment/SKILL.md) for the design and scoring approach.

## Database choice

Use Firebase Auth and Cloud Firestore in `lifenav-d3cb9`. The app stores assessments, milestone checklists, and mentor notes together in a small owner-scoped document at `lifenavigatorV2Users/{uid}`. Firebase Auth supplies the UID that Firestore rules use to enforce ownership. Keeping both services avoids a data migration and an additional backend authorization layer. Atlas is a reasonable alternative if the product later needs broader cross-user aggregation or a dedicated MongoDB backend. Vercel can host the frontend with either database. [Firebase rules conditions](https://firebase.google.com/docs/firestore/security/rules-conditions) · [MongoDB Atlas on Vercel](https://www.mongodb.com/docs/atlas/reference/partner-integrations/vercel/)

## Firebase cloud sync

The production Vercel environment uses the existing `lifenav-d3cb9` project. Google sign-in is required for the assessment, roadmap, and mentor notes. Firebase Auth authorizes `lifenavigator-next.vercel.app`, and Firestore rules scope each workspace document to its signed-in owner.

To reproduce the production Firebase configuration for another environment:

1. Copy `.env.example` to `.env.local` and fill in the public Web SDK values from the existing Firebase web app. Use the same variables in the Vercel project settings for the desired environment.
2. In Firebase Authentication, enable the Google provider and authorize the stable Vercel deployment hostname. Authorize `localhost` separately if you test Google sign-in locally.
3. Add the `lifenavigatorV2Users` match from `firestore.rules` to the current Firestore rules. The existing `lifenav-d3cb9` app shares this database, so preserve its rules and verify that no broader wildcard rule also grants access to the new collection.
4. Redeploy after setting Vercel environment variables. Sign in with a test account and check that progress survives a new browser session. Verify that a second account gets its own empty workspace and cannot read the first account's document.

## GitHub checks and Vercel deployments

Production runs at [lifenavigator-next.vercel.app](https://lifenavigator-next.vercel.app/). GitHub Actions installs the locked dependencies, type-checks the app, and runs a production build on pull requests to `main` and pushes to `main`.

The Vercel Git integration builds the repository root and deploys `main` to production. Vercel creates preview deployments for other branches. The Firebase variables and authorized hostname are configured for production. [Source repository](https://github.com/Fayasktr/lifenavigator.ai) · [GitHub Actions runs](https://github.com/Fayasktr/lifenavigator.ai/actions) · [Vercel project](https://vercel.com/fayas-kps-projects/lifenavigator-next)

## Artwork

The built-in ImageGen tool created the [homepage compass](public/compass.png).

<details>
<summary>Image prompt</summary>

Create one square premium 3D product illustration for LifeNavigator, a modern and friendly career-planning web app. This is a raster hero background, no words, no UI, no typography, no logos, no people. Central object: a beautifully machined glossy translucent lavender and chrome navigation compass floating at a jaunty 30-degree diagonal, with distinct thick circular rings, a sharp dark-violet and pearl pointer, tiny etched ticks but absolutely no letters. A softly luminous dotted orbital path sweeps around it, with two tiny sparkling four-point highlights, no clutter. Background is a fully opaque, rich luminous vivid periwinkle violet studio gradient, slightly darker electric indigo at top left and lavender at lower right, with soft realistic contact glow. Modern polished tactile glass aesthetic, strong clean silhouette, crisp rendering with believable material, Apple-like product photography quality. Center the object and keep it within the central 75 percent of the square, with roughly 15 percent generous unoccupied margin so the edges can be cropped. Spacious, not busy, glossy highlights, absolutely no text or labels.

</details>
