# Account access — real Google OAuth page

## CSC-GRB ASSIGNMENT

A small, static sign-in page that uses Google Identity Services (GIS) and Google's
official consent screen. It never asks for a password, never claims access before
Google grants it, and keeps the access token in memory only.

### Process log

1. Built `account-access-demo` as a Gmail-themed UI mock-up (email input,
   "Have Full Access" button, simulated badge) to settle the layout and styling
   first. It stays clearly labeled "DEMO ONLY – NOT GMAIL" and sends no data.
2. Kept the same simple card layout, banner, email row, status badge, and footer
   for the real version, replacing the simulated action with Google Identity
   Services and Google's official consent screen.
3. Removed Gmail branding from the real version; permissions are shown exactly as
   Google grants them, and the access token lives in memory only.
4. Installed Google Cloud SDK (`gcloud` 596.0.2) in `~/google-cloud-sdk`, signed in
   as `comradeonboard@gmail.com`, set the default project to `my-vs-code-509720`,
   and enabled `gmail.googleapis.com` (Gmail API) via CLI.
5. Added `gmail.readonly` to the requested scopes and a live Gmail API call
   (`users/me/labels/UNREAD`) that appears only after Google grants that scope.
6. Created the Web application OAuth client `gmailfork` in Google Auth Platform
   (`my-vs-code-509720`) with Authorized JavaScript origins
   `https://comradeonboard.github.io` and `http://localhost:8000`, and stored
   its **Client ID** (public value) in `config.js`. The **Client secret** is
   intentionally not stored in this repo — this browser-only flow doesn't need it.

## Setup (about 5 minutes)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create (or pick) a project.
2. **APIs & Services → OAuth consent screen**: choose External, fill in the app name,
   and add your own Google account under **Test users** while the app is in testing.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID → Web application**.
4. Under **Authorized JavaScript origins**, add:
   - `http://localhost:8000` (for local testing)
   - `https://comradeonboard.github.io` (for GitHub Pages)
5. Copy the **Client ID** into `config.js` (`clientId`).
6. Scopes are configured in `config.js`: `openid`, `email`, `profile`, plus
   `gmail.readonly` for the live Gmail API call. Gmail scopes are sensitive and
   require Google OAuth app verification before use with accounts outside your
   **Test users** list.
7. Run locally (GIS does not work from `file://`):

   ```bash
   cd google-auth-page
   python3 -m http.server 8000
   ```

   Open `http://localhost:8000`.

## GitHub Pages

Repo: `https://github.com/comradeonboard/gmailfork-auth`
Live URL: `https://comradeonboard.github.io/gmailfork-auth/`

Pages is already enabled from `main / (root)`. After editing `config.js`, push with:

```bash
git add . && git commit -m "update config" && git push
```

Remember to add `https://comradeonboard.github.io` to **Authorized JavaScript
origins** on the OAuth client, otherwise sign-in fails with `invalid_client` /
`unauthorized_client`.

## Notes

- The token is kept in memory and revoked when you click **Revoke access**.
- For a production app that calls Google APIs on a server, use the authorization
  code flow with PKCE and a backend instead of a browser-only token client.
- Google branding guidelines apply if you publish this publicly: keep the
  consent screen and sign-in button clearly attributed to Google, and don't
  present the page as Gmail itself.
