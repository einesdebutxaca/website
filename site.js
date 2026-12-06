// Pages are written in Catalan; this swaps in English when the visitor prefers
// it, and on install/ hands the tool link to the app.

const english = {
	tagline: 'Little tools for your pocket.',
	lead: 'Small everyday tools that you make with your coding agent and share with anyone you want.',
	make_title: 'Make your tool',
	make_body:
		'Ask your coding agent (Claude, Cursor or whichever you use) for it, and tell it to follow these instructions:',
	install_title: 'Install it by scanning a code',
	install_body:
		'When the tool is ready, the agent gives you a QR code. Open Eines de Butxaca, tap + and scan it.',
	get_title: 'Get the app',
	get_body: 'Coming soon to Android, iOS and desktop.',
	tool_title: 'A tool for your pocket',
	tool_body: 'Open it with Eines de Butxaca to start using it.',
	tool_open: 'Open in the app',
	tool_get: "Don't have the app?",
	link_broken_title: 'This link does not lead to a tool',
	link_broken_body: 'It may have been copied wrong. Ask whoever gave it to you to send it again.',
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

// Mirrors zip_url_in in einesdebutxaca's src-tauri/src/links.rs: the tool's
// zip is at an https address, in the url parameter.
function zipUrlIn(search) {
	const url = new URLSearchParams(search).get('url');
	try {
		return new URL(url).protocol === 'https:' ? url : null;
	} catch {
		return null;
	}
}

const toolView = document.getElementById('tool');
if (toolView) {
	const zip = zipUrlIn(location.search);
	if (zip) {
		document.getElementById('open').href =
			`einesdebutxaca://install?url=${encodeURIComponent(zip)}`;
		toolView.hidden = false;
	} else {
		document.getElementById('missing').hidden = false;
	}
}
