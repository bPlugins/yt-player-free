const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const path = require('path');

const plugins = defaultConfig.plugins.filter(p => {
  if (Object.values(p).length === 2 && Object.values(p)?.[1]['filename'] && Object.values(p)?.[1]['filename'] === '[name]-rtl.css') {
    return false;
  }
  return true;
});

// Shared styles (bpl-tools) @import Google Fonts. WordPress.org does not allow loading fonts from Google without
// consent, so the import is removed from every CSS file this plugin ships; the dashboard falls back to system fonts.
class StripRemoteFontImports {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("StripRemoteFontImports", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "StripRemoteFontImports", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          const cleaned = css.replace(/@import\s+url\(\s*["']?https?:\/\/fonts\.(googleapis|gstatic)\.com[^)]*\)\s*;?/g, "");
          if (cleaned !== css) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

// The bpl-tools editor styles bundled into the blocks use generic names (spacing helpers such as .mt10 and .gap5)
// and a few rules for WordPress's own editor. In this plugin's copy they are limited to the block settings
// sidebar, popovers and dialogs, and the editor rules to YT Player blocks. bpl-tools itself is not changed.
const YT_PLAYER_BLOCK_TYPES = '[data-type^="yt-player/"]';
const EDITOR_PANELS = ".block-editor-block-inspector,.components-popover,.components-modal__frame,.bPlPanelBody,.bPlDropdownPopover";
const scopeSharedSelector = (selector) => {
  const s = selector.trim();
  if (/^\.(gap|m[tblr])\d+$/.test(s) || s === ".components-button.has-icon .dashicon") {
    return `:where(${EDITOR_PANELS}) ${s}`;
  }
  if (s === ".edit-post-visual-editor .editor-styles-wrapper") {
    return `${s}:has(${YT_PLAYER_BLOCK_TYPES})`;
  }
  if (s === ".block-editor-block-list__block[data-align=full]" || s === ".wp-block[data-align=full]") {
    return `${s}:is(${YT_PLAYER_BLOCK_TYPES})`;
  }
  return selector;
};
class ScopeSharedEditorCss {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ScopeSharedEditorCss", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "ScopeSharedEditorCss", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 2 }, (assets) => {
        Object.keys(assets).filter((name) => /^blocks[\\/].+\.css$/.test(name)).forEach((name) => {
          const css = assets[name].source().toString();
          const scoped = css.replace(/(^|[{};])([^{};@]+)\{/g, (match, before, selectors) => before + selectors.split(",").map(scopeSharedSelector).join(",") + "{");
          if (scoped !== css) {
            compilation.updateAsset(name, new sources.RawSource(scoped));
          }
        });
      });
    });
  }
}

// Plain texts instead of "unlock" wording in this plugin's copy of bpl-tools (see bin/free-text-loader.js).
const freeTextRule = {
  test: /\.js$/,
  include: path.resolve(__dirname, "../bpl-tools"),
  enforce: "pre",
  use: [require.resolve("./bin/free-text-loader.js")],
};

module.exports = {
  ...defaultConfig,
  module: {
    ...defaultConfig.module,
    rules: [freeTextRule, ...defaultConfig.module.rules],
  },
  entry: {
    ...defaultConfig.entry(),
    dashboard: './src/admin-dashboard/admin.js',
    post: './src/admin-dashboard/post.js',
    frontend: './src/frontend.js'
  },
  plugins: [
    ...plugins,
    new ESLintPlugin(),
    new StripRemoteFontImports(),
    new ScopeSharedEditorCss()
  ],
  optimization: {}
};
