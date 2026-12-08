# website

The site at https://einesdebutxaca.cat, served by GitHub Pages. Plain HTML, no build step.

## Starter instructions for agents

[`agents.md`](agents.md) is what people point their coding agent at to make an eina de butxaca:
the tool format, the tool API, checking it, publishing its `.tool` file and handing over the QR code.
Agents that only see web pages through a summary can read it here in full.

What it builds on, all public:

- [einesdebutxaca/template-app](https://github.com/einesdebutxaca/template-app): lists, trackers
  and everyday tools.
- [einesdebutxaca/template-game](https://github.com/einesdebutxaca/template-game): something
  playful on a canvas.
- [einesdebutxaca/template-page](https://github.com/einesdebutxaca/template-page): a simple
  website.
- [einesdebutxaca/check](https://github.com/einesdebutxaca/check): checks a `.tool` file in the
  browser, the way the app does before installing it.
- The tools server (`crates/tools-server` in einesdebutxaca) at https://tools.einesdebutxaca.cat:
  checks a tool more thoroughly and hands one that passes to the mailbox, where phones fetch it.

## Install links

A published tool is `https://einesdebutxaca.cat/install?tool=<hash>`, the hash of its `.tool` file,
which the mailbox keeps (see `src-tauri/src/links.rs` in einesdebutxaca).

- On a phone with the app installed, the OS hands that link to the app. It checks this site's
  `.well-known/assetlinks.json` (Android) and `.well-known/apple-app-site-association` (iOS)
  to decide whether to.
- Everyone else (desktop, no app, in-app browsers) lands on `install/`, which shows an "open in
  the app" button pointing to `einesdebutxaca://install?tool=<hash>`.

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
