# Deploy PyQuest for free, step by step

PyQuest is a static website. Firebase is the whole backend (login + database), so there is no server to run or pay for.
Free stack: GitHub (code) + Firebase Spark plan (users and data) + Netlify, Vercel or GitHub Pages (hosting).

## 1. Try it locally (2 minutes)
1. Install Python, open a terminal in this folder, run `python -m http.server 8000`.
2. Open http://localhost:8000. It works right away in offline mode, saving progress in your browser.

## 2. Put the code on GitHub
1. Create a free account at github.com, click New repository, name it `pyquest`, keep it Public (or Private, both work), create it.
2. In this folder:
   ```
   git init
   git add .
   git commit -m "PyQuest v2"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/pyquest.git
   git push -u origin main
   ```
   No Git installed? On the repo page click Add file > Upload files and drag the whole folder contents in.

## 3. Create the Firebase backend (free Spark plan, no card needed)
1. Go to console.firebase.google.com, sign in with Google, click Create a project, name it, turn Google Analytics off.
2. Project home > the web icon `</>` > register the app (skip Firebase Hosting). Copy the `firebaseConfig` values.
3. Open `js/firebase-config.js` and paste `apiKey`, `authDomain`, `projectId`, `appId`.
4. Build > Authentication > Get started > Sign-in method: enable Email/Password and Google (pick a support email).
5. Build > Firestore Database > Create database > Production mode > choose a region near you (for India, asia-south1 Mumbai). The region cannot be changed later.
6. Firestore > Rules tab: delete everything, paste the contents of `firestore.rules` from this folder, click Publish.
7. Commit and push the config change: `git add . && git commit -m "Add Firebase config" && git push`.

The Firebase web config is not a secret. What protects user data is the rules file: each person can only read and write their own documents, and the leaderboard only accepts a name, XP, level and avatar.

## 4. Host the site (pick one)
**Netlify (easiest):** app.netlify.com > Add new site > Import from GitHub > pick `pyquest`. Build command: leave empty. Publish directory: `.` (a single dot). Deploy. You get `https://something.netlify.app`.
**Vercel:** vercel.com > Add New > Project > import the repo. Framework Preset: Other. Leave build and output settings empty. Deploy.
**GitHub Pages:** repo Settings > Pages > Deploy from a branch > `main` / root > Save. Your URL is `https://YOUR-USERNAME.github.io/pyquest/`.
After any of these, every `git push` redeploys automatically.

## 5. Allow your site to sign users in (do not skip)
Firebase console > Authentication > Settings > Authorized domains > Add domain. Add your live domain (for example `something.netlify.app`). Without this, login fails with `auth/unauthorized-domain`.

## 6. Test checklist
1. Open the live URL on your phone and laptop, create an account, finish "First Contact".
2. Firebase console > Firestore Database > Data: you should see `users/<your id>/progress/python` and `.../_profile`, plus `leaderboard/<your id>`.
3. Open the Ranks tab: your row appears. Sign in with a second account to see both.

## 7. Managing user data (all free, all in the Firebase console)
- See users: Authentication > Users (disable, delete or reset a user's password here).
- See progress: Firestore > Data > `users` > a user > `progress`. Edit or delete documents to fix or reset progress.
- Reset one learner: delete their `progress` documents and their `leaderboard` document.
- Remove a user completely: delete them in Authentication, then delete `users/<id>` and `leaderboard/<id>` in Firestore.
- Remove a cheater or an inappropriate hero name: delete that `leaderboard` document.
- Backups: scheduled exports need a paid plan, so for free keep the data small and copy important documents by hand from the console.

## 8. Free limits and staying at zero cost
The Spark plan never bills you: when a daily limit is hit, requests simply fail until it resets. Roughly, Firestore allows 1 GiB stored, 50,000 reads and 20,000 writes per day; email and Google sign-in are free. Netlify, Vercel and GitHub Pages free tiers cover a class-sized audience easily. Limits change, so check the current Firebase pricing page. Never click Upgrade to Blaze unless you want to pay.
PyQuest is light: one save per mission, plus one leaderboard row per user. The leaderboard loads 20 rows each time Ranks is opened.

## 9. Honest limits to know about
- Mission tests run in the browser, so a determined learner could cheat their own progress and the leaderboard. Stopping that needs server-side code (Firebase Cloud Functions), which requires the paid Blaze plan. For a class or friends it is fine.
- Python runs from the jsDelivr CDN. If your college Wi-Fi blocks `cdn.jsdelivr.net`, missions will hang on "Running"; try mobile data or ask IT to allow it.

## 10. Troubleshooting
- Blank page or errors locally: you opened the file by double-click. Use `python -m http.server` instead.
- `auth/unauthorized-domain`: add the domain in step 5.
- `permission-denied` on the leaderboard: republish `firestore.rules` and make sure you are signed in (guests cannot join).
- Progress not syncing: you are in guest mode (guest progress stays on that device) or `firebase-config.js` is empty.

## Add more content later
Add mission objects to `js/paths/python.js` or `python-more.js`. For DSA or DBMS, create `js/paths/dsa.js` in the same shape and register it in `js/paths/index.js`. Progress is saved per path id, so existing Python data, XP history, badges and records are never touched.
