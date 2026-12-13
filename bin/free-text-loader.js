/**
 * Webpack loader for the shared bPlugins components (bpl-tools) that are bundled into this plugin.
 *
 * The bpl-tools source files are shared by several plugins and are never changed here. This loader only
 * changes the copy that goes into this plugin's build: default texts of the Feature Comparison page that
 * talk about "unlocking" are replaced with plain texts. The plugin passes its own texts as well (see
 * compareText in src/admin-dashboard/utils/data.js), so these defaults are never shown.
 */
const REPLACEMENTS = [
  ["'Ready to unlock everything?'", "'Want the Pro features?'"],
  ["'See exactly what unlocks when you upgrade.'", "'The Pro column lists what the Pro version adds.'"],
];

module.exports = function freeTextLoader(source) {
  let result = source;
  REPLACEMENTS.forEach(([search, replace]) => {
    result = result.split(search).join(replace);
  });
  return result;
};
