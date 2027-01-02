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

// The bpl-tools editor styles bundled into the blocks use generic names (spacing helpers such as .mt10 and .gap5,
// the panel class bPlPanelBody, bPl* animations) and a few rules for WordPress's own editor. In this plugin's copy the helpers and the panel class get a
// "ytplayer-" prefix in the editor CSS and in the editor script that uses them, bPl* animations are renamed with
// "ytplayer-" (or removed when no rule uses them), the button rule applies only inside this plugin's panels and the
// editor rules only to YT Player blocks. Rules for boxes this plugin never shows (block icon colour, sale and Pro
// badges, "now editing" and info boxes, video modal) are dropped. bpl-tools itself is not changed.
const YT_PLAYER_BLOCK_TYPES = '[data-type^="yt-player/"]';
const DROP_SELECTOR = /bPlBlockIcon|\.onSale\b|bPlNowEditing|bPlInspectorInfo|bPlVideoModal|bPlAdvertiseCard\s*\.badge|\.bPlNotice\.(?:premium|info|success|warning|error)\b|\.bPlButton\.(?:variant-danger|size-)|\.bPlTabPanel\.(?:mini|small)\b|\.ytPlayer\.(left|center|right)\b/;
const PREFIX_CLASS = /^(?:(?:gap|m[tblr])\d+|bPlPanelBody)$/;
const PREFIX_CLASS_IN_CSS = /\.((?:gap|m[tblr])\d+|bPlPanelBody)(?![\w-])/g;
// Controls that no panel of this plugin with the bPlPanelBody class has.
const DROP_PANEL_CONTROL = /bPlPanelBody[^,]*\.components-(?:datetime|radio|range|select|number|form-token|notice|unit|input)/;
const isEditorBundle = (name) => /^blocks\/[\w-]+\/(index\.js|(style-)?index(-rtl)?\.css)$/.test(name.replace(/\\/g, "/"));
// "mt20 mb5" -> "ytplayer-mt20 ytplayer-mb5" in a string of class names; other strings are not changed.
const prefixClassString = (str) => str.split(" ").map((token) => (PREFIX_CLASS.test(token) ? `ytplayer-${token}` : token)).join(" ");
const scopeSharedSelector = (selector, editorBundle) => {
  const s = selector.trim();
  PREFIX_CLASS_IN_CSS.lastIndex = 0;
  if (editorBundle && PREFIX_CLASS_IN_CSS.test(s)) {
    PREFIX_CLASS_IN_CSS.lastIndex = 0;
    return s.replace(PREFIX_CLASS_IN_CSS, ".ytplayer-$1");
  }
  PREFIX_CLASS_IN_CSS.lastIndex = 0;
  if (s === ".components-button.has-icon .dashicon") {
    return `:where(.bPlTabPanel,.ytplayer-bPlPanelBody,.ytplayer-preset-modal) ${s}`;
  }
  if (s === ".edit-post-visual-editor .editor-styles-wrapper") {
    return `${s}:has(${YT_PLAYER_BLOCK_TYPES})`;
  }
  if (s === ".block-editor-block-list__block[data-align=full]" || s === ".wp-block[data-align=full]") {
    return `${s}:is(${YT_PLAYER_BLOCK_TYPES})`;
  }
  return selector;
};
const KEYFRAMES_BLOCK = (name) => new RegExp(`@keyframes\\s+${name}\\s*\\{(?:[^{}]*\\{[^{}]*\\})*[^{}]*\\}`, "g");
class ScopeSharedEditorCss {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("ScopeSharedEditorCss", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "ScopeSharedEditorCss", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 2 }, (assets) => {
        Object.keys(assets).filter((name) => name.endsWith(".js") && isEditorBundle(name)).forEach((name) => {
          const js = assets[name].source().toString();
          // The editor script uses the prefixed spacing class names that the editor CSS has.
          const cleaned = js.replace(/"([\w .-]*)"/g, (match, str) => {
            const out = prefixClassString(str);
            return out === str ? match : `"${out}"`;
          });
          if (cleaned !== js) {
            compilation.updateAsset(name, new sources.RawSource(cleaned));
          }
        });
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          // A rule whose selectors are all dropped goes away; otherwise only the dropped selectors go.
          // The lookbehind does not consume the "}" of the previous rule, so every rule is checked.
          let scoped = css.replace(/(?<=^|[{};])([^{};@]+)\{([^{}]*)\}/g, (match, selectors, body) => {
            const kept = selectors.split(",").filter((sel) => !DROP_SELECTOR.test(sel) && !DROP_PANEL_CONTROL.test(sel)).map((sel) => scopeSharedSelector(sel, isEditorBundle(name))).filter(Boolean);
            return kept.length ? kept.join(",") + "{" + body + "}" : "";
          });
          // bPl* animations: renamed with "ytplayer-"; an animation no rule uses any more is removed.
          const names = [...new Set([...scoped.matchAll(/@keyframes\s+(b[Pp]l[\w-]+)/g)].map((m) => m[1]))];
          names.forEach((kf) => {
            const uses = scoped.replace(KEYFRAMES_BLOCK(kf), "");
            if (!new RegExp(`(?<![\\w.#-])${kf}(?![\\w-])`).test(uses)) {
              scoped = scoped.replace(KEYFRAMES_BLOCK(kf), "");
              return;
            }
            scoped = scoped.replace(new RegExp(`(?<![\\w.#-])${kf}(?![\\w-])`, "g"), `ytplayer-${kf}`);
          });
          if (scoped !== css) {
            compilation.updateAsset(name, new sources.RawSource(scoped));
          }
        });
      });
    });
  }
}

// Shared bpl-tools styles come with rules for components this plugin never renders (date and gradient pickers,
// pricing switchers, spinners, demo galleries, unused spacing helpers). A rule is dropped when one of its bpl-tools
// class names (bPl*, CalendarDay*, DayPicker*, flex1-6, pricing*, fc*, the prefixed spacing helpers and the generic
// names of its tab, list and notice parts) appears in none of the
// plugin's built scripts. WordPress and Plyr class names are never touched.
const SHARED_CLASS = /^(?:bPl[A-Z][\w-]*|bpl[A-Z][\w-]*|CalendarDay[\w-]*|DayPicker[\w-]*|flex[1-6]|ytplayer-(?:gap|m[tblr])\d+|pricing[A-Z][\w-]*|fc[A-Z][\w-]*|activeTab|addItem|duplicateItem|removeItem|itemAction|rateUs|help(?:Item|Tooltip)?|danger|small|css-[\w-]+)$/;
class DropUnusedSharedCss {
  apply(compiler) {
    compiler.hooks.thisCompilation.tap("DropUnusedSharedCss", (compilation) => {
      const { Compilation, sources } = compiler.webpack;
      compilation.hooks.processAssets.tap({ name: "DropUnusedSharedCss", stage: Compilation.PROCESS_ASSETS_STAGE_OPTIMIZE_SIZE + 3 }, (assets) => {
        const scripts = Object.keys(assets).filter((name) => name.endsWith(".js")).map((name) => assets[name].source().toString()).join("\n");
        const used = new Map();
        const isUsed = (cls) => {
          if (!used.has(cls)) {
            used.set(cls, new RegExp(`(?<![\\w-])${cls}(?![\\w-])`).test(scripts));
          }
          return used.get(cls);
        };
        const keep = (selector) => [...selector.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)].every(([, cls]) => !SHARED_CLASS.test(cls) || isUsed(cls));
        Object.keys(assets).filter((name) => name.endsWith(".css")).forEach((name) => {
          const css = assets[name].source().toString();
          let out = css;
          // Rules inside @media blocks are handled the same way; an @media block left empty goes away.
          for (let i = 0; i < 2; i++) {
            out = out.replace(/(?<=^|[{};])([^{};@]+)\{([^{}]*)\}/g, (match, selectors, body) => {
              const kept = selectors.split(",").filter(keep);
              return kept.length ? kept.join(",") + "{" + body + "}" : "";
            });
            out = out.replace(/@media[^{}]*\{\s*\}/g, "");
          }
          if (out !== css) {
            compilation.updateAsset(name, new sources.RawSource(out));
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

// The bpl-tools dashboard components show a padlock or a crown on their "Upgrade Pro" buttons. In this plugin's build
// every import of bpl-tools/Admin/utils/icons goes to src/admin-dashboard/utils/adminIcons.js instead, which shows an
// arrow, so the padlock and crown are not bundled at all.
const BPL_ADMIN_ICONS = path.resolve(__dirname, "../bpl-tools/Admin/utils/icons");
const freeDashboardIcons = new webpack.NormalModuleReplacementPlugin(/^(\.\.\/)+utils\/icons(\.js)?$/, (resource) => {
  if (path.resolve(resource.context, resource.request).replace(/\.js$/, "") === BPL_ADMIN_ICONS) {
    resource.request = path.resolve(__dirname, "src/admin-dashboard/utils/adminIcons.js");
  }
});

// Many strings of the shared bpl-tools components have no text domain. This rule adds "yt-player" to them while
// bundling, so WordPress.org can translate them (see bin/add-text-domain-loader.js).
const textDomainRule = {
  test: /\.js$/,
  include: path.resolve(__dirname, "../bpl-tools"),
  exclude: /node_modules/,
  enforce: "pre",
  use: [require.resolve("./bin/add-text-domain-loader.js")],
};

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
    rules: [freeTextRule, textDomainRule, ...defaultConfig.module.rules],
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
    new DropUnusedSharedCss(),
    new ReplaceShortLinks(),
    freeDashboardIcons
  ],
  optimization: {
    // Webpack's default minifier, but keep library licence banners and the "translators:" comments.
    minimizer: [new TerserPlugin({ terserOptions: { format: { comments: /translators:|@license|@preserve|^!/i } } })],
  },
};
