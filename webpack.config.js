const defaultConfig = require('@wordpress/scripts/config/webpack.config');
const ESLintPlugin = require('eslint-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const webpack = require('webpack');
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
// and a few rules for WordPress's own editor. In this plugin's copy only the helpers this plugin's editor code uses
// are kept, limited to the block settings sidebar, popovers and dialogs; the editor rules apply to YT Player blocks
// only; rules for boxes this plugin does not use (block icon colour, sale badge, "now editing" and info boxes,
// video modal) are dropped. bpl-tools itself is not changed.
const YT_PLAYER_BLOCK_TYPES = '[data-type^="yt-player/"]';
const EDITOR_PANELS = ".block-editor-block-inspector,.components-popover,.components-modal__frame";
const DROP_SELECTOR = /bPlBlockIcon|\.onSale\b|bPlNowEditing|bPlInspectorInfo|bPlVideoModal|\.ytPlayer\.(left|center|right)\b/;
const UTILITY = /^\.((?:gap|m[tblr])\d+)$/;
const scopeSharedSelector = (selector, usedClasses) => {
  const s = selector.trim();
  const utility = s.match(UTILITY);
  if (utility) {
    return usedClasses.has(utility[1]) ? `:where(${EDITOR_PANELS}) ${s}` : null;
  }
  if (s === ".components-button.has-icon .dashicon") {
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
        // Spacing helper classes named anywhere in this plugin's own JavaScript.
        const usedClasses = new Set();
        Object.keys(assets).filter((name) => name.endsWith(".js")).forEach((name) => {
          (assets[name].source().toString().match(/\b(?:gap|m[tblr])\d+\b/g) || []).forEach((cls) => usedClasses.add(cls));
        });
        Object.keys(assets).filter((name) => /^blocks[\\/].+\.css$/.test(name)).forEach((name) => {
          const css = assets[name].source().toString();
          // A rule whose selectors are all dropped goes away; otherwise only the dropped selectors go.
          // The lookbehind does not consume the "}" of the previous rule, so every rule is checked.
          const scoped = css.replace(/(?<=^|[{};])([^{};@]+)\{([^{}]*)\}/g, (match, selectors, body) => {
            const kept = selectors.split(",").filter((sel) => !DROP_SELECTOR.test(sel)).map((sel) => scopeSharedSelector(sel, usedClasses)).filter(Boolean);
            return kept.length ? kept.join(",") + "{" + body + "}" : "";
          });
          if (scoped !== css) {
            compilation.updateAsset(name, new sources.RawSource(scoped));
          }
        });
      });
    });
  }
}

// Immer's minified error message points to a bit.ly short link. The built files point to the same page on GitHub
// instead, so no URL shortener is shipped.
class ReplaceShortLinks {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ReplaceShortLinks", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "ReplaceShortLinks", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 1 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".js")).forEach((name) => {
          const js = assets[name].source().toString();
          const cleaned = js.replace(/https:\/\/bit\.ly\/3cXEKWf/g, "https://github.com/immerjs/immer/blob/main/src/utils/errors.ts");
          if (cleaned !== js) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
      });
    });
  }
}

// The dashboard header and the Welcome overview of bpl-tools show a padlock and a crown on their "Upgrade Pro"
// buttons. In this plugin's build they import src/admin-dashboard/utils/adminIcons.js instead, which shows an arrow.
const DASHBOARD_ICON_IMPORTERS = /bpl-tools[\\/]Admin[\\/](Header|Welcome[\\/]Overview)$/;
const freeDashboardIcons = new webpack.NormalModuleReplacementPlugin(/^(\.\.\/)+utils\/icons(\.js)?$/, (resource) => {
  if (DASHBOARD_ICON_IMPORTERS.test(resource.context)) {
    resource.request = path.resolve(__dirname, "src/admin-dashboard/utils/adminIcons.js");
  }
});

// Plain texts instead of "unlock" wording in this plugin's copy of bpl-tools (see bin/free-text-loader.js).
const freeTextRule = {
  test: /\.js$/,
  include: path.resolve(__dirname, "../bpl-tools"),
  enforce: "pre",
  use: [require.resolve("./bin/free-text-loader.js")],
};

module.exports = {
  ...defaultConfig,
  resolve: {
    ...defaultConfig.resolve,
    // bpl-tools sits next to this plugin and has no node_modules of its own in a clean checkout;
    // its imports (for example immer) resolve from this plugin's packages.
    modules: [path.resolve(__dirname, 'node_modules'), 'node_modules'],
  },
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
    new ScopeSharedEditorCss(),
    new ReplaceShortLinks(),
    freeDashboardIcons
  ],
  optimization: {
    // Webpack's default minifier, but keep library licence banners and the "translators:" comments.
    minimizer: [new TerserPlugin({ terserOptions: { format: { comments: /translators:|@license|@preserve|^!/i } } })],
  },
};
