# website

The site at https://einesdebutxaca.cat, served by GitHub Pages. Plain HTML, no build step.

## Shared tool links

The app shares tools as `https://einesdebutxaca.cat/t/<hash>` (see `src-tauri/src/sharing.rs` in einesdebutxaca).

- On a phone with the app installed, the OS hands that link to the app. It checks this site's
  `.well-known/assetlinks.json` (Android) and `.well-known/apple-app-site-association` (iOS)
  to decide whether to.
- Everyone else (desktop, no app, in-app browsers) lands on the site. GitHub Pages has no
  rewrites, so `/t/<hash>` falls through to `404.html`, which shows an "open in the app" button
  pointing to `einesdebutxaca://tool/<hash>`.

`.nojekyll` must stay. Without it, Jekyll drops `.well-known/`.

## Before the links work on phones

Replace the placeholders:

- `.well-known/assetlinks.json`: the SHA-256 fingerprint(s) of the Android signing certificate.
  Get it from `keytool -list -v -keystore <keystore>`, or from Play Console → App integrity
  if Play signs the app. List both the upload and Play keys if they differ.
- `.well-known/apple-app-site-association`: replace `TEAMID` with the Apple Developer Team ID.
  The iOS app also needs the `applinks:einesdebutxaca.cat` Associated Domains entitlement.

## Running locally

```sh
nix run nixpkgs#static-web-server -- -p 8000 -d . --page404 ./404.html --ignore-hidden-files false
```
