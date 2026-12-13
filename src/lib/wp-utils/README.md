# wp-utils (copy)

These files are a copy of the parts of the bPlugins `wp-utils` library (version 1) that YT Player uses.
They are kept in this repository so the plugin builds from this repository and bpl-tools alone.

Licence: bPlugins' own code, distributed with YT Player under the plugin's licence (GPLv3 or later).

Changes from the original:
- `styleGenerator.js`: a selector or a value that contains `{`, `}`, `<`, `>` or `\` is skipped, so a setting cannot add CSS rules outside the player.
- `hooks/useWPAjaxMutation.js`, `hooks/useWPAjaxQuery.js`: import `useState` and `useEffect` from `@wordpress/element` instead of reading the global `React`.
- `components/BColor/BColor.js`: a `key` on the colour buttons.
- `buildFormData.js` is named `appendFormData.js` here (Plugin Check confuses the original file name with a WordPress core file).
