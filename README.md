# website

The site at https://einesdebutxaca.cat, served by GitHub Pages. Plain HTML, no build step.

## Starter instructions for agents

`agents.md` is what people point their coding agent at to make an eina de butxaca: the tool
format, the tool API, the preview in the template repos, publishing a zip and handing over the
QR code.

## Install links

A published tool is `https://einesdebutxaca.cat/install?url=<zip>` (see `src-tauri/src/links.rs`
in einesdebutxaca).

- On a phone with the app installed, the OS hands that link to the app. It checks this site's
  `.well-known/assetlinks.json` (Android) and `.well-known/apple-app-site-association` (iOS)
  to decide whether to.
- Everyone else (desktop, no app, in-app browsers) lands on `install/`, which shows an "open in
  the app" button pointing to `einesdebutxaca://install?url=<zip>`.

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
