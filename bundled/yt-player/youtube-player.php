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
        wp_register_script('ytp-plyr', YTP_PLUGIN_DIR . 'public/js/plyr.js', [], YTP_PLUGIN_VERSION, true);
        wp_add_inline_script('ytp-plyr', \YTP\Helper\Utils::plyrDefaultsScript());
        wp_register_style('ytp-plyr-style', YTP_PLUGIN_DIR . 'public/css/plyr.css', [], YTP_PLUGIN_VERSION);
    }

    public function onInit()
    {
        register_block_type(__DIR__ . '/build/blocks/video');
        register_block_type(__DIR__ . '/build/blocks/parent');

        $player_data = [
            'plyrIcons' => YTP_PLUGIN_DIR . 'public/images/plyr.svg',
            'brandColor' => \YTP\Helper\Utils::safeColor(\YTP\Helper\Utils::getOptionDeep('ytp_option', 'brandColor', '#00AFFA')),
        ];

        // The editor also needs the preset AJAX details and the Pricing link.
        $editor_data = array_merge($player_data, [
            'ajaxURL' => admin_url('admin-ajax.php'),
            'nonce' => wp_create_nonce('ytp_ajax_nonce'),
            'pricingUrl' => admin_url('edit.php?post_type=ytplayer&page=dashboard#/pricing'),
        ]);

        wp_localize_script('yt-player-video-editor-script', 'ytpPlayer', $editor_data);
        wp_localize_script('yt-player-parent-editor-script', 'ytpPlayer', $editor_data);

        // The front-end view script reads only the icon sprite and the brand colour.
        wp_localize_script('yt-player-video-view-script', 'ytpPlayer', $player_data);
    }
}
new YTPlayer_Free_Blocks();
