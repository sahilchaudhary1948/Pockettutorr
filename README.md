# PocketTutor (Phases 1–3) on GitHub + Netlify

One app: a React + TypeScript + Vite frontend and two Netlify Functions (`/api/ai`, `/api/health`). There is no separate server. Your Anthropic API key lives only in Netlify's environment variables.

## Deploy in 5 steps
**1. Put the project on GitHub**
- Unzip this project. Create a new empty repository on github.com (Add file > Upload files works: drag in the *contents* of the unzipped `pockettutor` folder, including the `netlify` and `src` folders, then Commit).
- Do not upload a `.env` file or `node_modules` (the included `.gitignore` already excludes them if you use git on your computer).

**2. Connect it to Netlify**
- app.netlify.com > Add new site > Import an existing project > GitHub > choose your repository.
- Netlify reads `netlify.toml` automatically: build command `npm run build`, publish directory `dist`, functions directory `netlify/functions`. Leave the fields as detected, but do not click Deploy yet if you can add the variable first (step 3).

**3. Add your API key (optional)**
- Without a key, the app still loads and AI features show an unconfigured notice instead of generating sample answers.
- Site configuration > Environment variables > Add a variable.
- Key: `ANTHROPIC_API_KEY`. Use a credential from the Anthropic Console, not a placeholder or site name. Mark it as a secret and select only the **Functions** scope if your Netlify plan supports custom scopes. The Vite build does not need this variable; do not add a `VITE_` copy or commit it to the repository.
- Environment variable changes only apply to new deploys, so if you added it after deploying, go to Deploys > Trigger deploy > Deploy site.

**4. Deploy** and wait for the build to finish.

**5. Test**
- Open `https://YOUR-SITE.netlify.app/api/health`. `configured:true` means the function sees an Anthropic-shaped key, not that Anthropic accepts it. `configured:false` means the key is missing or appears invalid.
- In the app: finish onboarding, add a subject, then try AI Study Assistant, Quiz Zone (try 5 questions first), Mock Tests, Smart Notes and Flashcards (Create tab > Generate). Then check Library, Revision Center and Progress Tracker.
- If an AI feature shows an error, the message says why (not configured, rate limit, quota, timeout...). Nothing fake is ever shown.

## Optional settings (Netlify environment variables)
`RATE_LIMIT_PER_MIN` (20), `DAILY_REQUEST_BUDGET` (300), `MAX_CONCURRENT_REQUESTS` (3), `MAX_OUTPUT_TOKENS` (4000), `REQUEST_TIMEOUT_MS` (24000), `AI_MODEL` (claude-sonnet-4-6). See `.env.example`.

## Important limits to know
- **Time limit:** Netlify functions have a maximum run time that depends on your plan. To stay within it, quizzes and flashcards are requested in small batches and notes/answers are kept moderate. If you still see "took too long" errors, try fewer questions or ask Netlify about your function time limit.
- **Limits are best-effort:** serverless functions keep no shared memory, so the per-IP rate limit and daily request budget apply per running function instance and can reset. Set a monthly spend limit in the Anthropic console as the real safety net.
- **Data stays on the device:** notes, flashcards, progress and chat history are in the browser's localStorage (per browser, not synced). Clearing browser data removes them.
- The interface language setting is saved but menus are still English; learning content (Assistant, Notes, Flashcards, Quiz) does follow the content language.

## Local development (optional)
`npm install`, copy `.env.example` to `.env` and add your key, then `npx netlify-cli dev` and open http://localhost:8888 (runs Vite and the functions together).

## Tests
`npm test` runs logic tests (`tests/unit.cjs`) and tests of the real function code against a fake AI service (`tests/functions.test.mjs`); no key or network needed. `npm run typecheck` runs TypeScript (not part of the Netlify build, so a type warning cannot block a deploy).
