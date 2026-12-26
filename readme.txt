=== Video Player for YouTube – Embed Videos Your Visitors Will Love to Watch ===
Contributors: bplugins, abuhayat, shamim10
Tags: plyr, Youtube video player, youtube embed, video player, YouTube
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 2.1.10
Requires PHP: 7.1
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

A modern, accessible, fully customizable & user-friendly YouTube Video Player for WordPress.

== Description ==

[YT Player](https://bplugins.com/products/yt-player/) | [Documentation](https://bplugins.com/products/yt-player/) | [Pricing](https://bplugins.com/products/yt-player/pricing/) | [Support](https://bplugins.com/support/) | [Demo](https://bplugins.com/products/yt-player/#demos)

[YT Player](https://bplugins.com/products/yt-player/) is a modern, lightweight, and fully customizable YouTube video player built for WordPress. Whether you're adding a single video or creating a video-rich experience across posts, pages, or widget areas, this plugin makes it easy to embed YouTube videos with a sleek, accessible interface powered by HTML5 and the Plyr framework.

Use a simple shortcode to embed YouTube videos without needing iframe codes. Ideal for bloggers, marketers, educators, and anyone looking to add YouTube video to WordPress effortlessly.

=== Key Features – Free Version ===

- **Gutenberg Block Support** - Includes a dedicated 'Video Player for YouTube' Gutenberg block for seamless block editor page building.
- **Easy YouTube Embed with Shortcode** - Paste your YouTube URL inside [ytplayer_video]...[/ytplayer_video] (the older [ytp]...[/ytp] works too) or use [ytplayer id="..."] anywhere — posts, pages, sidebars, or custom templates.
- **Works with YouTube Video ID or URL** - Add either the full YouTube video link or just the 11-character video ID.
- **Fully Responsive Layout** - Player adjusts automatically to fit desktop, tablet, and mobile screens seamlessly.
- **Fullscreen & Keyboard Navigation** - Viewers can switch to full-screen mode and navigate easily using keyboard shortcuts.
- **Fast & Lightweight** - Built with modern HTML5 standard and Plyr framework for optimal page loading performance.
- **Control Customization** - Choose which controls to show or hide for basic playback.
- **Presets** - Create, edit and save player presets in the block and reuse them on other videos.
- **Floating Mini Player** - A video in the YouTube Player block keeps playing in a small corner window while visitors scroll down the page (on screens at least 396 px wide, so the player stays within YouTube's minimum size).
- **Auto Play in the Shortcode** - `[ytplayer_video autoplay="1"]https://youtu.be/VIDEO_ID[/ytplayer_video]` starts the video once more than half of the player is visible. Only one video per page starts by itself, as YouTube requires (browsers may block sound until the visitor interacts).
- **Brand Colour** - Set the colour of the player controls for your site.

=== YT Player Pro ===

The [Pro version](https://bplugins.com/products/yt-player/pricing/) offers advanced control over video playback, branding, and layout:

- **Auto Play & Muted Start Settings** - Turn on auto play and a muted start in the block and on the player screen.
- **Loop, Click to Play & Auto-Hide Switches** - Turn on loop, turn off click to play or the right-click menu, and keep the control bar visible.
- **Thumbnail When Paused** - Show the video thumbnail while the video is paused.
- **Add a Brand Logo on Videos** - Display your custom logo as an overlay on videos with adjustable position, size, and transparency.
- **Upload Custom Banner Thumbnails** - Replace default YouTube video previews with your own custom branded cover image.
- **Custom Seek Time Interval** - Set custom seek time jump intervals (in seconds) for forward and rewind buttons.
- **Hide Controls on Pause** - Keep the player ultra-clean by hiding control bars when the video is paused.
- **Restart, Rewind & Fast Forward** - More buttons for the control bar.
- **Large Play Button Styling** - Colour, icon size, padding and border radius of the large play button.

See the [Pro version](https://bplugins.com/products/yt-player/pricing/) for details and pricing.


=== How to Use YT Player – Quick Start Guide ===

Getting started is easy!

https://youtu.be/NGvVtSXcZK4

[Live Demo](https://bplugins.com/products/yt-player/#demos) | [Try the Pro](https://bplugins.com/products/yt-player/pricing/)

=== This plugin is ideal for ===

- Video bloggers and vloggers
- Online courses and educators
- Marketing landing pages
- Portfolio sites
- News & magazine layouts
- Anyone who wants a custom YouTube embed player

=== Check out our other WordPress Plugins ===
- [HTML5 Audio Player](https://bplugins.com/products/html5-audio-player/) – Best audio player plugin for WordPress.

- [PDF Poster](https://bplugins.com/products/pdf-poster/) – A fully-featured PDF Viewer Plugin for WordPress.

- [StreamCast](https://bplugins.com/products/streamcast-radio-player/) – A fully-featured Radio Player Plugin for WordPress.

- [3D Viewer](https://bplugins.com/products/3d-viewer/) – Display interactive 3D models on the webs.


== Source Code ==

The full, human-readable source code of this plugin (including the React/JavaScript that is compiled into the `build/` folder) is on GitHub: https://github.com/bPlugins/yt-player-free (release tag `v2.1.10`: https://github.com/bPlugins/yt-player-free/tree/v2.1.10).

How to build it:

1. The plugin uses the shared library bpl-tools 2.3.0 (GPL-2.0-or-later, https://github.com/bPlugins/bpl-tools/tree/v2.3.0). Place it in `wp-content/plugins/bpl-tools`, next to this plugin (`wp-content/plugins/yt-player`). The small parts of the bPlugins `wp-utils` library the block uses are included in this repository (`src/lib/wp-utils`, under the plugin's licence), so nothing else is needed.
2. In the plugin folder run `npm ci`, then `npm run build`. This compiles `src/` into `build/` (the translation step needs WP-CLI and is skipped without it).
3. `public/css/plyr.css` is the unmodified Plyr release file and `public/js/plyr.js` is the release file without its source-map comment (see "Third-Party Libraries").

== External Services ==

= YouTube, YouTube thumbnails and noembed.com =
The player shows the YouTube video you choose. When a visitor opens a page with a player, the video loads from YouTube in a frame (youtube-nocookie.com, the privacy-enhanced mode, and the YouTube player API from youtube.com). The video thumbnail is loaded from img.youtube.com / i.ytimg.com, and the Plyr player asks noembed.com for the video title. These services receive the visitor's IP address and browser details, and the video ID. Even in privacy-enhanced mode, YouTube can set its own cookies or local storage (for example YSC and VISITOR_INFO1_LIVE) and the player can start loading video data from googlevideo.com when the page opens, before the visitor presses play. The plugin has no consent banner of its own; if your site needs consent for YouTube, use a consent plugin. The block editor also loads YouTube when you edit a player. The embed address includes the page address (as "origin"), which YouTube uses to connect the player API. The dashboard page only links to a tutorial video on YouTube; nothing is loaded until you click it.
YouTube: Terms https://www.youtube.com/t/terms – Privacy Policy https://policies.google.com/privacy
noembed.com (https://noembed.com/) is an open oEmbed service. The Plyr player sends it the YouTube video URL to read the video title, and it receives the visitor's IP address. noembed.com publishes no terms of service or privacy policy.

= Live demos on the dashboard page =
The Demos page of the admin-only dashboard links to live player demos on bblockswp.com. Nothing is loaded from the demo site inside WordPress; a demo opens in a new tab only when you click its link, and the demo site then receives your IP address and browser details. bblockswp.com is run by bPlugins.
Terms: https://bplugins.com/terms-of-service/ – Privacy Policy: https://bplugins.com/privacy-policy/

= Freemius =
Freemius handles the optional usage-data opt-in, licenses and the checkout for the Pro version. The "Buy Now" buttons on the dashboard Pricing and Feature Comparison tabs open the Freemius checkout (checkout.freemius.com) in a new tab. Data is sent only if you opt in, or when you open the checkout or activate a license.
Terms: https://freemius.com/terms/ – Privacy Policy: https://freemius.com/privacy/

The pricing, feature-compare and "Our Plugins" screens in the dashboard are bundled with the plugin; they make no request to bPlugins. Dashboard images (logo and banner) are local files.

== Third-Party Libraries ==

This plugin bundles the following third-party JavaScript/PHP libraries.

= Plyr 3.8.5 =

* **GitHub:** [https://github.com/sampotts/plyr](https://github.com/sampotts/plyr)
* **License:** MIT
* **Purpose:** The video player (the upstream file; only its source-map comment is removed, as the map is not shipped).

= SweetAlert2 11.26.33 =

* **GitHub:** [https://github.com/sweetalert2/sweetalert2](https://github.com/sweetalert2/sweetalert2)
* **License:** MIT
* **Purpose:** Confirmation dialogs in the block editor.

= Codestar Framework Premium 2.3.1 =

* **Source:** [http://codestarframework.com/](http://codestarframework.com/)
* **License:** GPLv2 or later (the Premium edition has the same licence as the free edition on GitHub: [https://github.com/Codestar/codestar-framework](https://github.com/Codestar/codestar-framework))
* **Purpose:** The options framework for the plugin's settings and player screens (bundled in `vendor/codestar-framework`; unused views, samples, the link field and language files were removed; Chosen, flatpickr and Font Awesome were removed (section icons use WordPress Dashicons); permission checks, input sanitizing and output escaping were added; changes are marked "bPlugins").
* **Includes:** jQuery Interdependencies 1.0 (MIT, field conditions) and serializeObject (MIT, form saving), inside `assets/js/plugins.js`.

= Freemius SDK 2.13.5 =

* **Source:** [https://freemius.com/](https://freemius.com/)
* **GitHub:** [https://github.com/Freemius/wordpress-sdk](https://github.com/Freemius/wordpress-sdk)
* **License:** GPLv3 – [https://github.com/Freemius/wordpress-sdk/blob/master/LICENSE.txt](https://github.com/Freemius/wordpress-sdk/blob/master/LICENSE.txt)
* **Purpose:** Optional usage-data opt-in, licences and the Pro checkout.

= Other JavaScript libraries (compiled into build/) =

* **Immer 11.2.26** (MIT) – https://github.com/immerjs/immer
* **React Router 7.18.8** (MIT) – https://github.com/remix-run/react-router

= bpl-tools 2.3.0 =
* **Source / GitHub**: https://github.com/bPlugins/bpl-tools (tag v2.3.0)
* **License**: GPL-2.0-or-later – https://www.gnu.org/licenses/gpl-2.0.html
* **Purpose**: Shared library with the admin dashboard components and common block editor controls. In this plugin it makes no request: pricing and feature data are bundled. Freemius is described under External Services.

= wp-utils (bPlugins) =
* **Source**: included in this plugin's repository, `src/lib/wp-utils` (see Source Code)
* **License**: bPlugins' own code, distributed with this plugin under the plugin's licence (GPLv3 or later)
* **Purpose**: Small helpers for the block's preset requests.


== Frequently Asked Questions ==

= How do I install this plugin? =

You can install as others regular wordpress plugin. No different way. Please see on installation tab.

= What Video type can i play? =

You can play any YouTube video. 

= How many player i can publish in my site? =

You can publish unlimited video with YT player Plugin

= What is left when I delete the plugin? =

Your players, presets and settings stay in the database, so nothing is lost if you install the plugin again.

= Where do I report security bugs found in this plugin? =

Please report security bugs found in the source code of the Video Player for YouTube plugin through the [Patchstack Vulnerability Disclosure Program](https://patchstack.com/database/vdp/9e5fb62e-ed95-4c9a-b8cf-ecfa91845532). The Patchstack team will assist you with verification, CVE assignment, and notify the developers of this plugin.



== Screenshots ==

1. Default player
2. Player without the large play button
3. Only the large play button
4. Minimal controls
5. Custom brand color
6. Shortcode list
7. Shortcode settings: video and width
8. Shortcode settings: controls
9. Global settings for the [ytplayer_video] shortcode
10. Block settings
11. YouTube Player block in the editor


== Changelog ==

= 2.1.10 - 24 Dec, 2026 =
- **Fix**: The free player no longer applies Pro-only settings saved by YT Player Pro (loop, click to play, right-click menu, reset on end, start time), and [ytplayer_video autoplay="false"] no longer starts the video.
- **Security**: Each settings field keeps only the type of value it expects, and markup in a post can no longer use Plyr's full-screen class to cover the page.
- **Fix**: The dashboard's Our Plugins page works on WordPress 6.5.
- **Tweak**: All editor texts can be translated, the editor's tab, notice and preset class names use the "ytplayer" prefix, and unused styles and code are removed.
- **Security**: Players start only with the settings the plugin prints, and only known player options of known types reach the player, so markup or settings typed into a post cannot run script. Preset data is sanitized when it is read.
- **Removed**: The free plugin no longer shows Pro features (brand logo, custom thumbnail, extra control buttons, hide controls on pause). The Hide YouTube UI option is removed, as it cropped YouTube's player.
- **Tweak**: The plugin uses its own icons instead of YouTube's logo, and the editor's class names and spacing helpers use the "ytplayer" prefix.
- **Security**: Block styles accept only plain CSS values, the front end prints only the block settings the player needs, and the settings framework escapes its output and checks the nonce before it reads a request.
- **Security**: Preset requests use POST, a preset cannot be saved empty, and the players' REST route is limited to users who can edit them.
- **Fix**: The Freemius opt-in shows once, its notice appears only on the Plugins and YT Player screens, and opening a post no longer marks it as changed.
- **Fix**: Each player has its own id, the brand colour applies only to YT Player players, and Editors get the public pricing link.
- **Change**: As YouTube requires, shortcode autoplay starts once more than half of the player is visible, only one video per page starts by itself, and the floating mini player is at least 200 px high (it stays in place on screens under 396 px). Pro notes name only the settings Pro adds.
- **New**: [ytplayer_video] works like [ytp]; [ytp] keeps working.
- **Update**: SweetAlert2 11.26.33, Immer 11.2.26 and React Router 7.18.8. The settings framework no longer bundles Chosen, flatpickr and Font Awesome.
- **Tweak**: Class names, admin page names and scripts use the "ytplayer" prefix. Old page links redirect, and stored settings and shortcodes are unchanged.
- **Removed**: Lock and crown icons, the unused link field, Chosen and flatpickr styles, block attributes, old AJAX names and other unused files.

= 2.1.9 - 14 Dec, 2026 =
- **Security**: The block and shortcodes accept only YouTube video links or ids. Colours, sizes and generated CSS are checked, and the preset AJAX endpoint checks permission and sanitizes every field.
- **Security**: The [ytplayer] shortcode shows only published YT Player posts, the settings framework checks permissions, and SweetAlert2 is updated to 11.26.26.
- **Privacy**: YouTube uses privacy-enhanced mode (youtube-nocookie.com). The dashboard loads nothing from bPlugins or Google Fonts, and player icons load from the plugin.
- **Fix**: The player shows the controls saved in its settings. The free plugin has no premium checks or locked settings.
- **Fix**: Shortcode players play inside the page on iPhone, new blocks start without a video, and block styles no longer affect other players or the editor layout.
- **Fix**: Player files load only on pages with a player, the block editor shows no YouTube API error, other plugins' notices and meta boxes are left alone, and the Save button text can be translated.
- **Update**: Plyr 3.8.5, Codestar Framework 2.3.1, React Router 7.18.7 and Immer 11.2.14. Old Plyr copies, hls.js and dash.js are removed.
- **Tweak**: PHP namespaces, handles and the main option screens use the "YTPlayer" / "yt-player" prefix; stored settings and shortcodes are unchanged. Pro notes say "Available in YT Player Pro".
- **Removed**: The Black Friday page, the promo notice, the Freemius Upgrade submenu, the Import link, the unused [youtube_player] shortcode and unused files.

= 2.1.8 - 2 Dec, 2026 =
- **Tweak**: Black Friday sale page and promotion banner (removed in 2.1.9).

= 2.1.7 - 25 Nov, 2026 =
- **Fix**: Fixed the `[ytp]` shortcode's YouTube URL/ID parser so video IDs containing a lowercase "s" are no longer rejected (e.g. `DiRznsCByrA`), which previously caused the player to render with an empty video ID.

= 2.1.6 - 17 Nov, 2026 =
- **Tweak**: Black Friday promotional banner and campaign notices (removed in 2.1.9).

= 2.1.5 - 12 Nov, 2026 =
- **Fix**: Resolved an issue where "Hide YouTube UI" (Pro) and player controls (e.g. the progress bar) could be silently overridden by the Default preset on videos that never had a preset selected, instead of honoring the player's own settings.
- **Update**: Updated the Freemius SDK to the latest version (2.13.5).
- **Improvement**: Replaced a third-party loading-spinner dependency with a lightweight built-in version and tidied up code annotations, resolving issues flagged by the WordPress Plugin Check tool.

= 2.1.4 - 26 Oct, 2026 =
- **Security**: Moved the preset-read authorization check to the AJAX dispatcher so every action on the preset data model (including `get`/`getPreset`) requires administrator access, not just the previously-covered methods.

= 2.1.3 - 26 Oct, 2026 =
- **Security**: Fixed broken access control in the legacy data import AJAX action — removed unauthenticated access and added nonce verification and an administrator capability check.

= 2.1.2 - 22 Sep, 2026 =
- **Security**: Added a missing capability check to the preset read endpoint so only administrators can retrieve saved preset configurations, matching the create/delete actions.

= 2.1.1 - 6 Sep, 2026 =
- **Security**: Hardened player data attributes, shortcode parameters, and AJAX endpoints against XSS with enhanced sanitization and escaping.
- **Fix**: Aligned the Gutenberg Preset modal controls with the admin settings. Restart, Rewind and Fast Forward controls are part of YT Player Pro.
- **Fix**: Cleaned up default player control schema to exclude Pro controls by default on Free player instances.
- **Fix**: (Pro) Resolved `hideYoutubeUI` boolean evaluation (`"false"` / `"0"` string handling) to prevent accidental YouTube UI hiding and iframe cropping.
- **Fix**: Enforced strict server-side and client-side Pro feature filtering across player preview, block editor, shortcode, and frontend rendering.
- **Fix**: Separated preset overlay background color priority from global admin brand color for accurate custom background rendering.
- **Update**: Pro controls appear when YT Player Pro is active, without a page reload.
- **UI/UX**: Reorganized Block Editor inspector sidebar panel titles with intuitive naming ("Basic Settings", "Player Controls", "Preset Controls").
- **UI/UX**: Standardized PRO badge styling and feature notice card layouts across settings panels and preset modals.
- **Maintenance**: Cleaned up default preset schemas and removed deprecated source files.

= 2.1.0 - 29 Aug, 2026 =
- **Security**: Hardened preset data handling and AJAX endpoint security.
- **Security**: Improved data sanitization and permission verification.
- **Fix**: Resolved quick shortcode [ytp] URL parsing and player style enqueuing.
- **Fix**: Improved clipboard copy compatibility across HTTP and HTTPS environments.
- **Fix**: Resolved block editor player controls rendering and SVG icon display.
- **Update**: Enhanced UI option consistency and Pro field controls.

= 2.0.9 - 16 July, 2026 =
- **Update**: Freemius SDK update.
- **Fixed**: Plugin dashboard activation issue.
- **Added**: WP Utils added.
- **Fixed**: Editor block selected issue.


= 2.0.8 - 2 April, 2026 =
- **Fixed**: Dashboard license activation issue fixed.
- **Update**: freemius sdk version updated.

= 2.0.7 - 16 March, 2026 =
- **Fixed**: dataset issue fixed.
- **Update**: Alert pro modal added.
- **Update**: Competible stablist version with wordpress.
- **Update**: Latest dashboard added.

= 2.0.6 - 21 Jan, 2026 =
* Vulnerability patch problem fixed

= 2.0.5 - 11 Dec, 2025 =
* freemius sdk version updated

= 2.0.4 - 6 Nov, 2025 =
* Video input field working both, ID or URL.

= 2.0.3 - 28 Oct, 2025 =
* Update: Update Freemius WordPress SDK
* Added a New Features 

= 2.0.2 - 27 Aug, 2025 =
* Update: Yt Player Admin Bug Fixed

= 2.0.1 - 18 Aug, 2025 =
* Update: Dashboard preview tabbed description
* Update: Added upgrade button on dashboard

= 2.0.0 - 25 july, 2025 =
* More New Featured Added
* Update: Freemius Wordpress SDK

= 1.6.2 - 28 Jan, 2025 =
* Feature: Set Ratio
* Update: Freemius WordPress SDK

= 1.6.1 - 2 July 2024 =
* Updated: Player library

= 1.6.0 - 2 Jan 2024 =
* Added: 'Video Player for youtube' Block in free version

= v1.5.6 (Aug 28, 2023) =
* Added 2 Gutenberg Block in Premium version (video, Timeline)

= 1.5.1 =
* Improved Code Quality

= 1.3 =
* Bug Fix - iOs:Full screen video cut
* Improved Performance.

= 1.2 =
* Added Quick ShortCode [ytp]YouTube Video URL[/ytp] for Post/page/widget/Guten Block. 
* Fix Minor Bug

= 1.1 =
* Review request as Admin notice removed.
* Imporved performance 

= 1.0 =
* Initial Release
