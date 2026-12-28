const fs = require('node:fs');
const { version } = require('../package.json');

// Keep release copy in CHANGES.md. Platform prefixes are omitted from the UI.
/** @param {boolean} desktop */
function releaseNotes(desktop) {
	const sections = fs.readFileSync('CHANGES.md', 'utf8').split(/^## /m);
	const section = sections.find((part) => part.startsWith(version + ' '));
	const notes = section?.split(/\r?\n/)
		.filter((line) => line.startsWith('- ') && !line.startsWith(desktop ? '- [Web] ' : '- [Desktop] '))
		.map((line) => line.replace(/^- \[(Web|Desktop)\] /, '- '))
		.join('\n');
	if (!notes) throw new Error(`Missing release notes for ${version} in CHANGES.md`);
	return notes;
}

module.exports = releaseNotes;

if (require.main === module && process.env.ENABLE_PWA === 'true') {
	// Older clients still check the unversioned URL.
	fs.copyFileSync(`build/sw-${version}.js`, 'build/sw.js');
	// Preserve the unique build ID SvelteKit uses for its own update check.
	const file = 'build/_app/version.json';
	const metadata = JSON.parse(fs.readFileSync(file, 'utf8'));
	fs.writeFileSync(file, JSON.stringify({ ...metadata, appVersion: version, notes: releaseNotes(false) }));
}
