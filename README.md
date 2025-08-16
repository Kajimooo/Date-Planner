# Date Planner (GitHub Pages + Firebase Firestore)

A cute multi-page date planner you can host on **GitHub Pages** while using **Firebase** for saving choices so you can see them from any device.

## What you get
- Static HTML/CSS/JS pages (GitHub Pages-ready)
- Firebase v10 modular SDK (via CDN)
- Anonymous Auth + Firestore
- Secure-ish rules: public read, create-only writes (via auth), no updates/deletes
- LocalStorage to track an in-progress flow
- Results page to view the latest picks (including "No" choices)

## Folder structure
```
/
├── index.html          # first link (Yes/No)
├── cryingcat.html      # shows crying cat + back to start
├── movie-anime.html    # pick Movie or Anime
├── movie.html          # movie list
├── anime.html          # anime list
├── food.html           # pizza / sushi and Submit
├── result.html         # shows latest 10 submissions (or a specific one by id)
├── style.css
├── app.js              # Firebase init + helpers
└── assets/
    └── crying-cat.jpg  # <-- put your own image here (placeholder not included)
```

## 1) Firebase setup (one-time)
1. Go to **console.firebase.google.com** → *Add project*.
2. In **Build → Firestore Database**, click **Create database** → start in Production mode.
3. In **Build → Authentication → Sign-in method**, enable **Anonymous**.
4. In **Project settings → General → Your apps**, add a **Web app** and copy your config.
5. Paste that config into `app.js` where marked (search for `FILL_ME_IN`).
6. In **Firestore → Rules**, paste the rules from below and publish.

### Firestore rules (reads for everyone, write only by authenticated users, create-only)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /plans/{planId} {
      allow read: if true;
      allow create: if request.auth != null
        && request.resource.data.firstChoice in ['yes', 'no']
        && request.resource.data.ts != null;
      allow update, delete: if false;
    }
  }
}
```

> These rules let anyone read results (handy for sharing) but only allow your site (after anonymous sign-in) to create records. No updates or deletes.

## 2) GitHub Pages setup
1. Create a GitHub repo and push these files.
2. In **Settings → Pages**, set **Branch: main** and **/ (root)**. Save.
3. Wait a minute for the site to go live. Your URL will be `https://<username>.github.io/<repo>/`.

## 3) Customizing
- Replace the placeholder lists in `movie.html` and `anime.html` with your own options.
- Drop your own image at `assets/crying-cat.jpg`.
- Tweak colors/wording in `style.css` and the HTML.

## 4) How to view results
- Visit `result.html` to see the latest 10 plans (including “No” choices).
- When a flow completes, the app redirects to `result.html?id=<docId>` to show that exact one.

Have fun! 💖
