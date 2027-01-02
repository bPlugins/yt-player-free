<?php
if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

/**
 * Registers the blocks and the Plyr library they use.
 */
class YTPlayer_Free_Blocks
{
    public function __construct()
    {
        // Plyr is registered before the blocks, so the handles in block.json exist.
        add_action('init', [$this, 'registerPlyr'], 5);
        add_action('init', [$this, 'onInit']);
    }

    public function registerPlyr()
    {
        wp_register_script('yt-player-plyr', YTPLAYER_PLUGIN_DIR . 'public/js/plyr.js', [], YTPLAYER_PLUGIN_VERSION, true);
        wp_add_inline_script('yt-player-plyr', \YTPlayer\Helper\Utils::plyrDefaultsScript());
        wp_register_style('yt-player-plyr-style', YTPLAYER_PLUGIN_DIR . 'public/css/plyr.css', [], YTPLAYER_PLUGIN_VERSION);
        // Plyr's fallback full-screen class is not scoped to its own player, so any element typed with that class in a
        // post would cover the page. Plyr hides the page's scrollbar (overflow on the body) for as long as a player is
        // in this mode, so at any other time the class has no effect. Players of other plugins work the same way.
        wp_add_inline_style('yt-player-plyr-style', 'body:not([style*="overflow: hidden"]) .plyr--fullscreen-fallback{position:static!important;inset:auto!important;z-index:auto!important;width:auto!important;height:auto!important}');
    }

    public function onInit()
    {
        register_block_type(__DIR__ . '/build/blocks/video');
        register_block_type(__DIR__ . '/build/blocks/parent');

        // Plyr is a dependency of the view script, so it always comes first, also when a script optimizer delays both.
        $view_script = wp_scripts()->query('yt-player-video-view-script');
        if ($view_script && !in_array('yt-player-plyr', $view_script->deps, true)) {
            $view_script->deps[] = 'yt-player-plyr';
        }

        $player_data = [
            'plyrIcons' => YTPLAYER_PLUGIN_DIR . 'public/images/plyr.svg',
            'brandColor' => \YTPlayer\Helper\Utils::safeColor(\YTPlayer\Helper\Utils::getOptionDeep('ytp_option', 'brandColor', '#00AFFA')),
        ];

        // The editor also needs the preset AJAX details and the Pricing link.
        $editor_data = array_merge($player_data, [
            'ajaxURL' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('ytplayer_ajax_nonce'),
            'pricingUrl' => \YTPlayer\Helper\Utils::pricingUrl(),
        ]);

        wp_localize_script('yt-player-video-editor-script', 'ytplayerData', $editor_data);
        wp_localize_script('yt-player-parent-editor-script', 'ytplayerData', $editor_data);

        // The front-end view script reads only the icon sprite and the brand colour.
        wp_localize_script('yt-player-video-view-script', 'ytplayerData', $player_data);
    }
}
new YTPlayer_Free_Blocks();
