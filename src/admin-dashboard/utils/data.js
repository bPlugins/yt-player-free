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
      "YT Player is a modern, lightweight, and fully customizable YouTube video player built for WordPress. Whether you’re adding a single video or creating a video-rich experience across posts, pages, or widget areas, this plugin makes it easy to embed YouTube videos with a sleek, accessible interface powered by HTML5 and the Plyr framework.",
    slug,
    version,
    displayOurPlugins: true,
    media: {
      logo: logoImg,
      banner: bannerImg,
      thumbnail: bannerSVG,
      // proThumbnail: `https://bplugins.com/wp-content/themes/b-technologies/assets/images/products/${slug}-pro.png`,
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
        version: "2.1.10 - 24 Dec, 2026",
        type: "fix",
        list: [
            "<strong>Fix:</strong> The free player no longer applies Pro-only settings saved by YT Player Pro (loop, click to play, right-click menu, reset on end, start time), and [ytplayer_video autoplay=\"false\"] no longer starts the video.",
            "<strong>Security:</strong> Each settings field keeps only the type of value it expects, and markup in a post can no longer use Plyr's full-screen class to cover the page.",
            "<strong>Fix:</strong> The dashboard's Our Plugins page works on WordPress 6.5.",
            "<strong>Tweak:</strong> All editor texts can be translated, the editor's tab, notice and preset class names use the \"ytplayer\" prefix, and unused styles and code are removed.",
            "<strong>Security:</strong> Players start only with the settings the plugin prints, and only known player options of known types reach the player, so markup or settings typed into a post cannot run script. Preset data is sanitized when it is read.",
            "<strong>Removed:</strong> The free plugin no longer shows Pro features (brand logo, custom thumbnail, extra control buttons, hide controls on pause). The Hide YouTube UI option is removed, as it cropped YouTube's player.",
            "<strong>Tweak:</strong> The plugin uses its own icons instead of YouTube's logo, and the editor's class names and spacing helpers use the \"ytplayer\" prefix.",
            "<strong>Security:</strong> Block styles accept only plain CSS values, the front end prints only the block settings the player needs, and the settings framework escapes its output and checks the nonce before it reads a request.",
            "<strong>Security:</strong> Preset requests use POST, a preset cannot be saved empty, and the players' REST route is limited to users who can edit them.",
            "<strong>Fix:</strong> The Freemius opt-in shows once, its notice appears only on the Plugins and YT Player screens, and opening a post no longer marks it as changed.",
            "<strong>Fix:</strong> Each player has its own id, the brand colour applies only to YT Player players, and Editors get the public pricing link.",
            "<strong>Change:</strong> As YouTube requires, shortcode autoplay starts once more than half of the player is visible, only one video per page starts by itself, and the floating mini player is at least 200 px high (it stays in place on screens under 396 px). Pro notes name only the settings Pro adds.",
            "<strong>New:</strong> [ytplayer_video] works like [ytp]; [ytp] keeps working.",
            "<strong>Update:</strong> SweetAlert2 11.26.33, Immer 11.2.26 and React Router 7.18.8. The settings framework no longer bundles Chosen, flatpickr and Font Awesome.",
            "<strong>Tweak:</strong> Class names, admin page names and scripts use the \"ytplayer\" prefix. Old page links redirect, and stored settings and shortcodes are unchanged.",
            "<strong>Removed:</strong> Lock and crown icons, the unused link field, Chosen and flatpickr styles, block attributes, old AJAX names and other unused files.",
        ],
      },
      {
        version: "2.1.9 - 14 Dec, 2026",
        type: "fix",
        list: [
            "<strong>Security:</strong> The block and shortcodes accept only YouTube video links or ids. Colours, sizes and generated CSS are checked, and the preset AJAX endpoint checks permission and sanitizes every field.",
            "<strong>Security:</strong> The [ytplayer] shortcode shows only published YT Player posts, the settings framework checks permissions, and SweetAlert2 is updated to 11.26.26.",
            "<strong>Privacy:</strong> YouTube uses privacy-enhanced mode (youtube-nocookie.com). The dashboard loads nothing from bPlugins or Google Fonts, and player icons load from the plugin.",
            "<strong>Fix:</strong> The player shows the controls saved in its settings. The free plugin has no premium checks or locked settings.",
            "<strong>Fix:</strong> Shortcode players play inside the page on iPhone, new blocks start without a video, and block styles no longer affect other players or the editor layout.",
            "<strong>Fix:</strong> Player files load only on pages with a player, the block editor shows no YouTube API error, other plugins' notices and meta boxes are left alone, and the Save button text can be translated.",
            "<strong>Update:</strong> Plyr 3.8.5, Codestar Framework 2.3.1, React Router 7.18.7 and Immer 11.2.14. Old Plyr copies, hls.js and dash.js are removed.",
            "<strong>Tweak:</strong> PHP namespaces, handles and the main option screens use the \"YTPlayer\" / \"yt-player\" prefix; stored settings and shortcodes are unchanged. Pro notes say \"Available in YT Player Pro\".",
            "<strong>Removed:</strong> The Black Friday page, the promo notice, the Freemius Upgrade submenu, the Import link, the unused [youtube_player] shortcode and unused files.",
        ],
      },
      {
        version: "2.1.8 - 2 Dec, 2026",
        type: "fix",
        list: [
          "<strong>Tweak:</strong> Black Friday sale page and promotion banner (removed in 2.1.9).",
        ],
      },
      {
        version: "2.1.7 - 25 Nov, 2026",
        type: "fix",
        list: [
          "<strong>Fix:</strong> Fixed the [ytp] shortcode's YouTube URL/ID parser so video IDs containing a lowercase \"s\" are no longer rejected, which previously caused the player to render with an empty video ID.",
        ],
      },
      {
        version: "2.1.6 - 17 Nov, 2026",
        type: "fix",
        list: [
          "<strong>Tweak:</strong> Black Friday promotional banner and campaign notices (removed in 2.1.9).",
        ],
      },
      {
        version: "2.1.5 - 12 Nov, 2026",
        type: "fix",
        list: [
          "<strong>Fix:</strong> Resolved an issue where Hide YouTube UI (Pro) and player controls (e.g. the progress bar) could be silently overridden by the Default preset on videos that never had a preset selected, instead of honoring the player's own settings.",
          "<strong>Update:</strong> Updated the Freemius SDK to the latest version (2.13.5).",
          "<strong>Improvement:</strong> Replaced a third-party loading-spinner dependency with a lightweight built-in version and tidied up code annotations, resolving issues flagged by the WordPress Plugin Check tool.",
        ],
      },
      {
        version: "2.1.4 - 26 Oct, 2026",
        type: "fix",
        list: [
          "<strong>Security:</strong> Moved the preset-read authorization check to the AJAX dispatcher so every action on the preset data model (including get/getPreset) requires administrator access, not just the previously-covered methods.",
        ],
      },
      {
        version: "2.1.3 - 26 Oct, 2026",
        type: "fix",
        list: [
          "<strong>Security:</strong> Fixed broken access control in the legacy data import AJAX action — removed unauthenticated access and added nonce verification and an administrator capability check.",
        ],
      },
      {
        version: "2.1.2 - 22 Sep, 2026",
        type: "fix",
        list: [
          "<strong>Security:</strong> Added a missing capability check to the preset read endpoint so only administrators can retrieve saved preset configurations, matching the create/delete actions.",
        ],
      },
      {
        version: "2.1.1 - 6 Sep, 2026",
        type: "fix",
        list: [
          "<strong>Security:</strong> Hardened player data attributes, shortcode parameters, and AJAX endpoints against XSS with enhanced sanitization and escaping.",
          "<strong>Fix:</strong> Aligned the Gutenberg Preset modal controls with the admin settings. Restart, Rewind and Fast Forward controls are part of YT Player Pro.",
          "<strong>Fix:</strong> Cleaned up default player control schema to exclude Pro controls by default on Free player instances.",
          "<strong>Fix:</strong> (Pro) Resolved hideYoutubeUI boolean evaluation (\"false\" / \"0\" string handling) to prevent accidental YouTube UI hiding and iframe cropping.",
          "<strong>Fix:</strong> Enforced strict server-side and client-side Pro feature filtering across player preview, block editor, shortcode, and frontend rendering.",
          "<strong>Fix:</strong> Separated preset overlay background color priority from global admin brand color for accurate custom background rendering.",
          "<strong>Update:</strong> Pro controls appear when YT Player Pro is active, without a page reload.",
          "<strong>UI/UX:</strong> Reorganized Block Editor inspector sidebar panel titles with intuitive naming (\"Basic Settings\", \"Player Controls\", \"Preset Controls\").",
          "<strong>UI/UX:</strong> Standardized PRO badge styling and feature notice card layouts across settings panels and preset modals.",
          "<strong>Maintenance:</strong> Cleaned up default preset schemas and removed deprecated source files.",
        ],
      }
    ],

    proFeatures: [
      "Display your custom logo as an overlay on the video with adjustable position, size, and transparency.",
      "Replace the default YouTube preview with your own thumbnail image to better match your content.",
      "Auto play and muted-start settings in the block and on the player screen.",
      "Add Restart, Rewind and Fast Forward controls and set your own seek time.",
      "Style the large play button: colour, icon size, padding and border radius.",
    ],
    startButton: {
      label: "Start Now",
      url: `${adminUrl}post-new.php?post_type=ytplayer`,
    },
  };
}

// ─── Welcome page content ─────────────────────────────────────────────────────
export const welcomeInfo = adminUrl => ({
  keywords: ['Video Player', 'Custom Controls', 'Responsive', 'Lightweight', 'Accessible'],
  keywordsLabel: 'Key Features',
  gettingStarted: {
    tabs: [
      {
        key: 'gutenberg',
        label: 'Gutenberg',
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
            title: 'Insert the Block',
            body: 'Click <strong>+</strong> in the editor and search for <strong>YT Player</strong> block.',
            link: { url: `${adminUrl}post-new.php?post_type=page`, label: 'Add New Page' },
          },
          {
            num: 2,
            title: 'Video URL',
            body: 'Paste your YouTube video URL or Video ID in the block settings.',
          },
          {
            num: 3,
            title: 'Configure Player',
            body: 'Pick the controls with a preset and set the width in the sidebar. Set the brand colour under <strong>YT Player &gt; Settings</strong>.',
          },
          {
            num: 4,
            title: 'Publish Page',
            body: 'Publish or update the page to see your customized video player live!',
          },
        ],
      },
      {
        key: 'shortcode',
        label: 'ShortCode',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
        ),
        steps: [
          {
            num: 1,
            title: 'Create Player Post',
            body: 'Go to <strong>YT Player › Add New</strong> in your admin menu.',
            link: { url: `${adminUrl}post-new.php?post_type=ytplayer`, label: 'Create New' },
          },
          {
            num: 2,
            title: 'Build & Configure',
            body: 'Provide the YouTube URL and customize the player options.',
          },
          {
            num: 3,
            title: 'Copy Shortcode',
            body: 'Publish the post and copy the generated shortcode (e.g. <code>[ytplayer id=123]</code>).',
            link: { url: `${adminUrl}edit.php?post_type=ytplayer`, label: 'All Players' },
          },
          {
            num: 4,
            title: 'Paste Anywhere',
            body: 'Paste the shortcode into any post, page, widget, or page builder text element!',
          },
        ],
      },
      {
        key: 'elementor',
        label: 'Elementor',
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
            title: 'Create Player Post',
            body: 'First, go to <strong>YT Player › Add New</strong> to build your player and copy its shortcode.',
            link: { url: `${adminUrl}post-new.php?post_type=ytplayer`, label: 'Create New' },
          },
          {
            num: 2,
            title: 'Edit with Elementor',
            body: 'Open your desired page or post and click <strong>Edit with Elementor</strong>.',
            link: { url: `${adminUrl}edit.php?post_type=page`, label: 'All Pages' },
          },
          {
            num: 3,
            title: 'Add Shortcode Widget',
            body: 'In the Elementor sidebar, search for the <strong>Shortcode</strong> widget and drag it to your layout.',
          },
          {
            num: 4,
            title: 'Paste Shortcode',
            body: 'Paste the YT Player shortcode (e.g. <code>[ytplayer id=123]</code>) into the widget and click Update!',
          },
        ],
      },
    ],
  },
});

// ─── Demos page ───────────────────────────────────────────────────────────────
export const demoInfo = {
  allInOneLabel: "See All Demos",
  allInOneLink: "https://bplugins.com/products/yt-player/#demos",
  demos: [
    {
      title: "Default Preview",
      url: "https://bblockswp.com/demo/default-preview-2/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: "Preview With Play Button",
      url: "https://bblockswp.com/demo/preview-play-button/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: "Custom Logo and Thumbnail (Pro)",
      url: "https://bblockswp.com/demo/custom-logo-and-thumbnail/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: "Play Button Hide Preview",
      url: "https://bblockswp.com/demo/play-button-hide-preview/",
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512">
          <path d="M64 0C28.7 0 0 28.7 0 64V352c0 35.3 28.7 64 64 64H240l-10.7 32H160c-17.7 0-32 14.3-32 32s14.3 32 32 32H416c17.7 0 32-14.3 32-32s-14.3-32-32-32H346.7L336 416H512c35.3 0 64-28.7 64-64V64c0-35.3-28.7-64-64-64H64zM512 64V288H64V64H512z"></path>
        </svg>
      ),
    },
    {
      title: "Timeline Video Preview (Pro)",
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
    label: 'Buy Now ➜'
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
            "title": "Free",
            "description": null,
            "features": [
                {
                    "title": "Easy YouTube Embed with Shortcode"
                },
                {
                    "title": "Works with YouTube Video ID or URL"
                },
                {
                    "title": "Fully Responsive Layout"
                },
                {
                    "title": "Fullscreen Support"
                },
                {
                    "title": "Fast &amp; Lightweight"
                },
                {
                    "title": "Shortcode Anywhere"
                },
                {
                    "title": "Toggle Player Controls"
                },
                {
                    "title": "Keyboard &amp; Accessibility Support"
                },
                {
                    "title": "Floating Mini Player While Scrolling"
                },
                {
                    "title": "Save Preset Design"
                }
            ]
        },
        {
            "id": "9545",
            "name": "pro",
            "title": "Pro",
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
                    "title": "Easy YouTube Embed with Shortcode"
                },
                {
                    "title": "Works with YouTube Video ID or URL"
                },
                {
                    "title": "Fully Responsive Layout"
                },
                {
                    "title": "Fullscreen Support"
                },
                {
                    "title": "Fast &amp; Lightweight"
                },
                {
                    "title": "Shortcode Anywhere"
                },
                {
                    "title": "Toggle Player Controls"
                },
                {
                    "title": "Keyboard &amp; Accessibility Support"
                },
                {
                    "title": "Add a Brand Logo on Videos"
                },
                {
                    "title": "Upload Custom Thumbnails"
                },
                {
                    "title": "Auto-Repeat Setting"
                },
                {
                    "title": "Thumbnail When Paused Setting"
                },
                {
                    "title": "Hide Controls on Pause"
                },
                {
                    "title": "Floating Mini Player While Scrolling"
                },
                {
                    "title": "Save Preset Design"
                },
                {
                    "title": "Style the Large Play Button"
                }
            ]
        }
    ]
};
