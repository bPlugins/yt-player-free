import { __ } from '@wordpress/i18n';
import bannerSVG from '../../../assets/img/banner.svg';
import logoImg from '../images/icon-128x128.png';
import bannerImg from '../images/banner-772x250.png';

const slug = "yt-player";

// ─── Identity & shared props ──────────────────────────────────────────────────
export const dashboardInfo = (info) => {
  const { version, adminUrl = '' } = info;
  return {
    adminUrl,
    name: 'YT Player',
    displayName: 'YT Player - Embed and Customize Video Players',
    description:
      __("YT Player is a modern, lightweight, and fully customizable YouTube video player built for WordPress. Whether you’re adding a single video or creating a video-rich experience across posts, pages, or widget areas, this plugin makes it easy to embed YouTube videos with a sleek, accessible interface powered by HTML5 and the Plyr framework.", 'yt-player'),
    slug,
    version,
    displayOurPlugins: true,
    media: {
      logo: logoImg,
      banner: bannerImg,
      thumbnail: bannerSVG,
      video: "https://youtu.be/NGvVtSXcZK4",
      isYoutube: true,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      landing: `https://bplugins.com/products/${slug}/`,
      docs: `https://bplugins.com/products/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
			featureRequest: `https://bplugins.com/products/${slug}/roadmap-and-ideas/`
    },
    freemius: {
      product_id: 5836,
      plan_id: 9545,
      public_key: "pk_829fc74e7bb67d3d555c68048933d",
    },

    changelogs: [
      {
        version: "2.1.11 - 2 Jan, 2027",
        type: "fix",
        list: [
            __("<strong>Fix:</strong> The presets table is created on activation, and its version is saved only after the table is found.", 'yt-player'),
            __("<strong>Fix:</strong> [ytplayer] and the block use the saved autoplay setting and all saved control buttons.", 'yt-player'),
            __("<strong>Fix:</strong> A preset that cannot be saved or deleted shows an error.", 'yt-player'),
            __("<strong>Security:</strong> Text typed in a post cannot use the full-screen class to cover the page.", 'yt-player'),
            __("<strong>New:</strong> Autoplay switch on the player screen and in presets.", 'yt-player'),
            __("<strong>Tweak:</strong> The dashboard and block texts can be translated.", 'yt-player'),
            __("<strong>Fix:</strong> Videos also start when a speed plugin delays the scripts.", 'yt-player'),
            __("<strong>Fix:</strong> Players with a fixed width fit the phone screen.", 'yt-player'),
            __("<strong>Fix:</strong> The plugin no longer stops the site when an old copy is active in another folder.", 'yt-player'),
            __("<strong>Security:</strong> A box or player ID typed in a post cannot take over or change other players.", 'yt-player'),
            __("<strong>Privacy:</strong> The deactivation form shows only after you opted in to Freemius.", 'yt-player'),
            __("<strong>Note:</strong> Clear your page cache after the update.", 'yt-player')
        ],
      },
      {
        version: "2.1.10 - 26 Dec, 2026",
        type: "fix",
        list: [
            __("<strong>Security:</strong> Settings, presets and block styles are sanitized, and output is escaped.", 'yt-player'),
            __("<strong>Security:</strong> Players use only the settings the plugin prints.", 'yt-player'),
            __("<strong>Fix:</strong> autoplay=\"false\" works in the shortcode.", 'yt-player'),
            __("<strong>Fix:</strong> The Freemius opt-in shows once, and only on plugin screens.", 'yt-player'),
            __("<strong>Change:</strong> Autoplay and the mini player follow YouTube's rules.", 'yt-player'),
            __("<strong>New:</strong> [ytplayer_video] works like [ytp].", 'yt-player'),
            __("<strong>Update:</strong> SweetAlert2 11.26.33, Immer 11.2.26 and React Router 7.18.8.", 'yt-player'),
            __("<strong>Tweak:</strong> All texts can be translated, and class names use the \"ytplayer\" prefix.", 'yt-player'),
            __("<strong>Removed:</strong> Pro features, the Hide YouTube UI option, crown and lock icons and unused files.", 'yt-player')
        ],
      },
      {
        version: "2.1.9 - 14 Dec, 2026",
        type: "fix",
        list: [
            __("<strong>Security:</strong> The block and shortcodes accept only YouTube video links or ids. Colours, sizes and generated CSS are checked, and the preset AJAX endpoint checks permission and sanitizes every field.", 'yt-player'),
            __("<strong>Security:</strong> The [ytplayer] shortcode shows only published YT Player posts, the settings framework checks permissions, and SweetAlert2 is updated to 11.26.26.", 'yt-player'),
            __("<strong>Privacy:</strong> YouTube uses privacy-enhanced mode (youtube-nocookie.com). The dashboard loads nothing from bPlugins or Google Fonts, and player icons load from the plugin.", 'yt-player'),
            __("<strong>Fix:</strong> The player shows the controls saved in its settings. The free plugin has no premium checks or locked settings.", 'yt-player'),
            __("<strong>Fix:</strong> Shortcode players play inside the page on iPhone, new blocks start without a video, and block styles no longer affect other players or the editor layout.", 'yt-player'),
            __("<strong>Fix:</strong> Player scripts load only on pages with a player, the block editor shows no YouTube API error, other plugins' notices and meta boxes are left alone, and the Save button text can be translated.", 'yt-player'),
            __("<strong>Update:</strong> Plyr 3.8.5, Codestar Framework 2.3.1, React Router 7.18.7 and Immer 11.2.14. Old Plyr copies, hls.js and dash.js are removed.", 'yt-player'),
            __("<strong>Tweak:</strong> PHP namespaces, handles and the main option screens use the \"YTPlayer\" / \"yt-player\" prefix; stored settings and shortcodes are unchanged. Pro notes say \"Available in YT Player Pro\".", 'yt-player'),
            __("<strong>Removed:</strong> The Black Friday page, the promo notice, the Freemius Upgrade submenu, the Import link, the unused [youtube_player] shortcode and unused files.", 'yt-player'),
        ],
      },
      {
        version: "2.1.8 - 2 Dec, 2026",
        type: "fix",
        list: [
          __("<strong>Tweak:</strong> Black Friday sale page and promotion banner (removed in 2.1.9).", 'yt-player'),
        ],
      },
      {
        version: "2.1.7 - 25 Nov, 2026",
        type: "fix",
        list: [
          __("<strong>Fix:</strong> Fixed the [ytp] shortcode's YouTube URL/ID parser so video IDs containing a lowercase \"s\" are no longer rejected, which previously caused the player to render with an empty video ID.", 'yt-player'),
        ],
      },
      {
        version: "2.1.6 - 17 Nov, 2026",
        type: "fix",
        list: [
          __("<strong>Tweak:</strong> Black Friday promotional banner and campaign notices (removed in 2.1.9).", 'yt-player'),
        ],
      },
      {
        version: "2.1.5 - 12 Nov, 2026",
        type: "fix",
        list: [
          __("<strong>Fix:</strong> Resolved an issue where Hide YouTube UI (Pro) and player controls (e.g. the progress bar) could be silently overridden by the Default preset on videos that never had a preset selected, instead of honoring the player's own settings.", 'yt-player'),
          __("<strong>Update:</strong> Updated the Freemius SDK to the latest version (2.13.5).", 'yt-player'),
          __("<strong>Improvement:</strong> Replaced a third-party loading-spinner dependency with a lightweight built-in version and tidied up code annotations, resolving issues flagged by the WordPress Plugin Check tool.", 'yt-player'),
        ],
      },
      {
        version: "2.1.4 - 26 Oct, 2026",
        type: "fix",
        list: [
          __("<strong>Security:</strong> Moved the preset-read authorization check to the AJAX dispatcher so every action on the preset data model (including get/getPreset) requires administrator access, not just the previously-covered methods.", 'yt-player'),
        ],
      },
      {
        version: "2.1.3 - 26 Oct, 2026",
        type: "fix",
        list: [
          __("<strong>Security:</strong> Fixed broken access control in the legacy data import AJAX action — removed unauthenticated access and added nonce verification and an administrator capability check.", 'yt-player'),
        ],
      },
      {
        version: "2.1.2 - 22 Sep, 2026",
        type: "fix",
        list: [
          __("<strong>Security:</strong> Added a missing capability check to the preset read endpoint so only administrators can retrieve saved preset configurations, matching the create/delete actions.", 'yt-player'),
        ],
      },
      {
        version: "2.1.1 - 6 Sep, 2026",
        type: "fix",
        list: [
          __("<strong>Security:</strong> Hardened player data attributes, shortcode parameters, and AJAX endpoints against XSS with enhanced sanitization and escaping.", 'yt-player'),
          __("<strong>Fix:</strong> Aligned the Gutenberg Preset modal controls with the admin settings.", 'yt-player'),
          __("<strong>Fix:</strong> Cleaned up default player control schema to exclude Pro controls by default on Free player instances.", 'yt-player'),
          __("<strong>Fix:</strong> (Pro) Resolved hideYoutubeUI boolean evaluation (\"false\" / \"0\" string handling) to prevent accidental YouTube UI hiding and iframe cropping.", 'yt-player'),
          __("<strong>Fix:</strong> Enforced strict server-side and client-side Pro feature filtering across player preview, block editor, shortcode, and frontend rendering.", 'yt-player'),
          __("<strong>Fix:</strong> Separated preset overlay background color priority from global admin brand color for accurate custom background rendering.", 'yt-player'),
          __("<strong>Update:</strong> Pro controls appear when YT Player Pro is active, without a page reload.", 'yt-player'),
          __("<strong>UI/UX:</strong> Reorganized Block Editor inspector sidebar panel titles with intuitive naming (\"Basic Settings\", \"Player Controls\", \"Preset Controls\").", 'yt-player'),
          __("<strong>UI/UX:</strong> Standardized PRO badge styling and feature notice card layouts across settings panels and preset modals.", 'yt-player'),
          __("<strong>Maintenance:</strong> Cleaned up default preset schemas and removed deprecated source files.", 'yt-player'),
        ],
      }
    ],

    startButton: {
      label: __("Start Now", 'yt-player'),
      url: `${adminUrl}post-new.php?post_type=ytplayer`,
    },
  };
}

// ─── Welcome page content ─────────────────────────────────────────────────────
export const welcomeInfo = adminUrl => ({
  keywords: [__('Video Player', 'yt-player'), __('Custom Controls', 'yt-player'), __('Responsive', 'yt-player'), __('Lightweight', 'yt-player'), __('Accessible', 'yt-player')],
  keywordsLabel: __('Key Features', 'yt-player'),
  gettingStarted: {
    tabs: [
      {
        key: 'gutenberg',
        label: __('Gutenberg', 'yt-player'),
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        ),
        steps: [
          {
            num: 1,
            title: __('Insert the Block', 'yt-player'),
            body: __('Click <strong>+</strong> in the editor and search for <strong>YT Player</strong> block.', 'yt-player'),
            link: { url: `${adminUrl}post-new.php?post_type=page`, label: __('Add New Page', 'yt-player') },
          },
          {
            num: 2,
            title: __('Video URL', 'yt-player'),
            body: __('Paste your YouTube video URL or Video ID in the block settings.', 'yt-player'),
          },
          {
            num: 3,
            title: __('Configure Player', 'yt-player'),
            body: __('Pick the controls with a preset and set the width in the sidebar. Set the brand colour under <strong>YT Player &gt; Settings</strong>.', 'yt-player'),
          },
          {
            num: 4,
            title: __('Publish Page', 'yt-player'),
            body: __('Publish or update the page to see your customized video player live!', 'yt-player'),
          },
        ],
      },
      {
        key: 'shortcode',
        label: __('ShortCode', 'yt-player'),
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        ),
        steps: [
          {
            num: 1,
            title: __('Create Player Post', 'yt-player'),
            body: __('Go to <strong>YT Player › Add New ShortCode</strong> in your admin menu.', 'yt-player'),
            link: { url: `${adminUrl}post-new.php?post_type=ytplayer`, label: __('Create New', 'yt-player') },
          },
          {
            num: 2,
            title: __('Build & Configure', 'yt-player'),
            body: __('Provide the YouTube URL and customize the player options.', 'yt-player'),
          },
          {
            num: 3,
            title: __('Copy Shortcode', 'yt-player'),
            body: __('Publish the post and copy the generated shortcode (e.g. <code>[ytplayer id=123]</code>).', 'yt-player'),
            link: { url: `${adminUrl}edit.php?post_type=ytplayer`, label: __('All Players', 'yt-player') },
          },
          {
            num: 4,
            title: __('Paste Anywhere', 'yt-player'),
            body: __('Paste the shortcode into any post, page, widget, or page builder text element!', 'yt-player'),
          },
        ],
      },
      {
        key: 'elementor',
        label: __('Elementor', 'yt-player'),
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
            <path d="M13 8h4M13 12h4M13 16h4" />
          </svg>
        ),
        steps: [
          {
            num: 1,
            title: __('Create Player Post', 'yt-player'),
            body: __('First, go to <strong>YT Player › Add New ShortCode</strong> to build your player and copy its shortcode.', 'yt-player'),
            link: { url: `${adminUrl}post-new.php?post_type=ytplayer`, label: __('Create New', 'yt-player') },
          },
          {
            num: 2,
            title: __('Edit with Elementor', 'yt-player'),
            body: __('Open your desired page or post and click <strong>Edit with Elementor</strong>.', 'yt-player'),
            link: { url: `${adminUrl}edit.php?post_type=page`, label: __('All Pages', 'yt-player') },
          },
          {
            num: 3,
            title: __('Add Shortcode Widget', 'yt-player'),
            body: __('In the Elementor sidebar, search for the <strong>Shortcode</strong> widget and drag it to your layout.', 'yt-player'),
          },
          {
            num: 4,
            title: __('Paste Shortcode', 'yt-player'),
            body: __('Paste the YT Player shortcode (e.g. <code>[ytplayer id=123]</code>) into the widget and click Update!', 'yt-player'),
          },
        ],
      },
    ],
  },
});

// ─── Demos page ───────────────────────────────────────────────────────────────
export const demoInfo = {
  allInOneLabel: __("See All Demos", 'yt-player'),
  allInOneLink: "https://bplugins.com/products/yt-player/#demos",
  demos: [
    {
      title: __("Default Preview", 'yt-player'),
      url: "https://bblockswp.com/demo/default-preview-2/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: __("Preview With Play Button", 'yt-player'),
      url: "https://bblockswp.com/demo/preview-play-button/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: __("Custom Logo and Thumbnail (Pro)", 'yt-player'),
      url: "https://bblockswp.com/demo/custom-logo-and-thumbnail/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: __("Play Button Hide Preview", 'yt-player'),
      url: "https://bblockswp.com/demo/play-button-hide-preview/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: __("Timeline Video Preview (Pro)", 'yt-player'),
      url: "https://bblockswp.com/demo/timeline-video-player-preview/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
  ],
};

// ─── Pricing page ─────────────────────────────────────────────────────────────
// Texts for the Feature Comparison tab; they name what Pro adds and lock nothing.
export const compareText = {
  hero: {
    eyebrow: __('Compare', 'yt-player'),
    title: __('Free vs Pro at a glance', 'yt-player'),
    description: __('Everything in the Free column works in this plugin. The Pro column lists what YT Player Pro adds.', 'yt-player'),
  },
  ctaBanner: {
    title: __('Want the Pro features?', 'yt-player'),
    description: __('YT Player Pro is a separate plugin with every feature in the Pro column, updates and priority support, with a 14-day money-back guarantee.', 'yt-player'),
    ctaLabel: __('See Pro plans', 'yt-player'),
  },
};

export const pricingInfo = {
  logo: logoImg, // Optional
  pluginId: 5836,
  planId: 9545,
  licenses: [
    1,
    3,
    null
  ],
  button: {
    label: __('Buy Now ➜', 'yt-player')
  },
  featured: {
    selected: 3, // choose from licenses item
  }
};


/**
 * Copy of https://api.bplugins.com/wp-json/bpl/v1/products/5836 with only what the Pricing and Feature Compare
 * pages read. It is bundled so the pages need no request to another server. Refresh it when plans or prices change.
 * The checkout always shows the real price.
 */
export const productInfo = {
    "id": "5836",
    "plans": [
        {
            "id": "9544",
            "name": "free",
            "title": __("Free", 'yt-player'),
            "description": null,
            "features": [
                {
                    "title": __("Easy YouTube Embed with Shortcode", 'yt-player')
                },
                {
                    "title": __("Works with YouTube Video ID or URL", 'yt-player')
                },
                {
                    "title": __("Fully Responsive Layout", 'yt-player')
                },
                {
                    "title": __("Fullscreen Support", 'yt-player')
                },
                {
                    "title": __("Fast &amp; Lightweight", 'yt-player')
                },
                {
                    "title": __("Shortcode Anywhere", 'yt-player')
                },
                {
                    "title": __("Toggle Player Controls", 'yt-player')
                },
                {
                    "title": __("Keyboard &amp; Accessibility Support", 'yt-player')
                },
                {
                    "title": __("Floating Mini Player While Scrolling", 'yt-player')
                },
                {
                    "title": __("Save Preset Design", 'yt-player')
                }
            ]
        },
        {
            "id": "9545",
            "name": "pro",
            "title": __("Pro", 'yt-player'),
            "description": null,
            "pricing": [
                {
                    "licenses": 1,
                    "monthly": 3.99,
                    "annual": 34.99,
                    "lifetime": 99
                },
                {
                    "licenses": 3,
                    "monthly": 6.99,
                    "annual": 71.88,
                    "lifetime": 219.99
                },
                {
                    "licenses": null,
                    "monthly": 26.99,
                    "annual": 263.88,
                    "lifetime": 499
                }
            ],
            "features": [
                {
                    "title": __("Easy YouTube Embed with Shortcode", 'yt-player')
                },
                {
                    "title": __("Works with YouTube Video ID or URL", 'yt-player')
                },
                {
                    "title": __("Fully Responsive Layout", 'yt-player')
                },
                {
                    "title": __("Fullscreen Support", 'yt-player')
                },
                {
                    "title": __("Fast &amp; Lightweight", 'yt-player')
                },
                {
                    "title": __("Shortcode Anywhere", 'yt-player')
                },
                {
                    "title": __("Toggle Player Controls", 'yt-player')
                },
                {
                    "title": __("Keyboard &amp; Accessibility Support", 'yt-player')
                },
                {
                    "title": __("Add a Brand Logo on Videos", 'yt-player')
                },
                {
                    "title": __("Upload Custom Thumbnails", 'yt-player')
                },
                {
                    "title": __("Auto-Repeat Setting", 'yt-player')
                },
                {
                    "title": __("Thumbnail When Paused Setting", 'yt-player')
                },
                {
                    "title": __("Hide Controls on Pause", 'yt-player')
                },
                {
                    "title": __("Floating Mini Player While Scrolling", 'yt-player')
                },
                {
                    "title": __("Save Preset Design", 'yt-player')
                },
                {
                    "title": __("Style the Large Play Button", 'yt-player')
                }
            ]
        }
    ]
};
