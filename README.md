# </> Programmingo

Learn programming from zero: Python, JavaScript, HTML & CSS and Java. 32 levels with challenges and a mini project each. A level unlocks only when both are passed. Python and JavaScript projects run in the browser; HTML/CSS projects are checked on the page structure; Java projects are checked on code structure only (not executed).

Created and owned by **Khobizi Ibtessam**.

Plain HTML, CSS and JavaScript — no build step.

## 1. Run locally
```bash
python3 -m http.server 8000
```
Open http://localhost:8000 (opening `index.html` directly from disk will not work).

## 2. Turn on Google and GitHub sign-in (required, once)
Nobody can enter the site until this is done.

1. Go to https://console.firebase.google.com and create a project.
2. Project settings → Your apps → Web (`</>`). Copy `apiKey`, `authDomain`, `projectId`, `appId` into `js/firebase-config.js`.
3. Authentication → Sign-in method → enable **Google**.
4. On GitHub: Settings → Developer settings → OAuth Apps → New OAuth App.
   As callback URL, use the one Firebase shows when you enable the GitHub provider.
5. In Firebase, enable **GitHub** and paste the Client ID and Client secret there.
   **Never put the client secret in this repository.**
6. Authentication → Settings → Authorized domains: add your site domain (e.g. `ibtessamkh.github.io`). Add `localhost` too if it is not listed.

## 3. Publish with GitHub Pages
Repository Settings → Pages → Deploy from a branch → `main` / root.

## Good to know
- Progress (XP, streak, unlocked levels) is saved per account **in the browser**. It does not follow the learner to another device. Adding Firestore would fix that.
- Level locks are checked in the browser, which is fine for learning but not for certificates.
- Add lessons in `js/data.js` and `js/more.js`, projects in `js/projects.js`.
