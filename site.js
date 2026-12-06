// Pages are written in Catalan; this swaps in English when the visitor prefers
// it, and on 404.html recognises tool links, which GitHub Pages can only serve
// through its not-found page.

const english = {
	tagline: 'Little tools for your pocket.',
	lead: 'Make small tools, use them, and share them with anyone through a link.',
	share_title: 'Share with a link',
	share_body:
		'When someone sends you a tool link, open it on a phone with the app installed and the tool opens straight away.',
	get_title: 'Get the app',
	get_body: 'Coming soon to Android, iOS and desktop.',
	tool_title: 'Someone has shared a tool with you',
	tool_body: 'Open it with Eines de Butxaca to start using it.',
	tool_open: 'Open in the app',
	tool_get: "Don't have the app?",
	tool_hint:
		'Shared links last a week. If the tool does not open, ask whoever shared it to share it again.',
	missing_title: 'This page does not exist',
	missing_body: 'The address may be mistyped, or the page may have moved.',
	missing_home: 'Go to the home page',
	footer: 'Eines de Butxaca',
};

const LANGUAGE_KEY = 'language';

function storedLanguage() {
	try {
		return localStorage.getItem(LANGUAGE_KEY);
	} catch {
		return null;
	}
}

function storeLanguage(language) {
	try {
		localStorage.setItem(LANGUAGE_KEY, language);
	} catch {
		// Without storage the choice just lasts until the page is left.
	}
}

function preferredLanguage() {
	const stored = storedLanguage();
	if (stored === 'ca' || stored === 'en') return stored;
	for (const language of navigator.languages ?? [navigator.language]) {
		if (language.startsWith('ca')) return 'ca';
		if (language.startsWith('en')) return 'en';
	}
	return 'ca';
}

const catalan = {};

function applyLanguage(language) {
	document.documentElement.lang = language;
	for (const element of document.querySelectorAll('[data-i18n]')) {
		const key = element.dataset.i18n;
		catalan[key] ??= element.textContent;
		element.textContent = language === 'en' ? english[key] : catalan[key];
	}
	const toggle = document.querySelector('.lang');
	if (toggle) toggle.textContent = language === 'en' ? 'Català' : 'English';
}

let language = preferredLanguage();
applyLanguage(language);

document.querySelector('.lang')?.addEventListener('click', () => {
	language = language === 'en' ? 'ca' : 'en';
	storeLanguage(language);
	applyLanguage(language);
});

// Mirrors bundle_hash_in in einesdebutxaca's src-tauri/src/sharing.rs: a
// BLAKE3 hash, as hex (what the app writes) or base32.
function bundleHashIn(pathname) {
	const match = pathname.match(/^\/t\/([^/]+)\/*$/);
	if (!match) return null;
	const hash = match[1];
	return /^[0-9a-f]{64}$/i.test(hash) || /^[a-z2-7]{52}$/i.test(hash) ? hash : null;
}

const toolView = document.getElementById('tool');
if (toolView) {
	const hash = bundleHashIn(location.pathname);
	if (hash) {
		document.getElementById('open').href = `einesdebutxaca://tool/${hash}`;
		toolView.hidden = false;
	} else {
		document.getElementById('missing').hidden = false;
	}
}
