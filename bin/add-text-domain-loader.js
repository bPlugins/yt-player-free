/**
 * Webpack loader: gives the shared bPlugins components (bpl-tools) this plugin's text domain.
 *
 * The bpl-tools components are compiled into this plugin's build files, but many of their strings call
 * __(), _x(), _n() or _nx() from @wordpress/i18n without a text domain. WordPress.org only translates
 * strings that use the plugin's own text domain ("yt-player"), so the loader adds it to those calls while
 * the files are bundled. The bpl-tools source files themselves are never changed.
 */
const babel = require("@babel/core");

const DOMAIN = "yt-player";

// Number of arguments each function takes before the text domain.
const ARGS_BEFORE_DOMAIN = { __: 1, _x: 2, _n: 3, _nx: 4 };

// The name the function has in @wordpress/i18n, if this callee is one of them.
const i18nFunctionName = (callee, scope) => {
  if (callee.type === "Identifier") {
    const binding = scope.getBinding(callee.name);
    if (!binding || !binding.path.isImportSpecifier()) {
      return null;
    }
    const source = binding.path.parentPath.node.source.value;
    const imported = binding.path.node.imported.name;
    return source === "@wordpress/i18n" && ARGS_BEFORE_DOMAIN[imported] ? imported : null;
  }
  return null;
};

const addTextDomain = ({ types: t }) => ({
  visitor: {
    CallExpression(path, state) {
      const name = i18nFunctionName(path.node.callee, path.scope);
      if (!name) {
        return;
      }
      const args = path.node.arguments;
      if (args.length === ARGS_BEFORE_DOMAIN[name] && !args.some((arg) => t.isSpreadElement(arg))) {
        args.push(t.stringLiteral(DOMAIN));
        state.file.metadata.textDomainAdded = (state.file.metadata.textDomainAdded || 0) + 1;
      }
    },
  },
});

module.exports = function addTextDomainLoader(source) {
  if (!source.includes("@wordpress/i18n")) {
    return source;
  }
  const result = babel.transformSync(source, {
    filename: this.resourcePath,
    babelrc: false,
    configFile: false,
    compact: false,
    retainLines: true,
    sourceType: "module",
    parserOpts: { plugins: ["jsx"] },
    plugins: [addTextDomain],
  });
  // Files with nothing to change are passed on exactly as they are.
  return result.metadata.textDomainAdded ? result.code : source;
};
