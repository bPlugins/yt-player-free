// Marks createElement() calls as free of side effects, so bpl-tools icons this plugin never shows (for example the
// licence key) are left out of the build.
const pureElements = ({ types: t }) => ({
	visitor: {
		Program: {
			exit(program) {
				program.traverse({
					CallExpression({ node }) {
						if (t.isIdentifier(node.callee, { name: 'createElement' })) {
							t.addComment(node, 'leading', '#__PURE__');
						}
					},
				});
			},
		},
	},
});

// bpl-tools calls __() without a text domain. This build step gives those strings this plugin's domain,
// so they are translated with the plugin's own translations (bpl-tools/i18n/readme.md).
module.exports = {
	presets: ['@wordpress/babel-preset-default'],
	plugins: [
		['../bpl-tools/i18n/babel-plugin-text-domain', { domain: 'yt-player' }],
		pureElements,
	],
};
