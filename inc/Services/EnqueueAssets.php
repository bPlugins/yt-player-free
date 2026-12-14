<?php
namespace YTPlayer\Services; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class EnqueueAssets {
    
    public function register(){
        add_action('admin_enqueue_scripts', [$this, 'adminAssets']);
        add_action('wp_enqueue_scripts', [$this, 'publicAssets']);
    }

    public function adminAssets(){
        $page = get_current_screen();

        if($page && (isset($page->post_type) && $page->post_type === 'ytplayer')){
            wp_enqueue_style('yt-player-admin', YTPLAYER_PLUGIN_DIR.'assets/css/admin.css', [], YTPLAYER_PLUGIN_VERSION);
        }
    }

    public function publicAssets(){
        // Registered only: the [ytp] / [ytplayer] shortcodes enqueue it when they render, so other pages load nothing.
        // Plyr itself (yt-player-plyr, yt-player-plyr-style) is registered on init in youtube-player.php.
        wp_register_script( 'yt-player-frontend', YTPLAYER_PLUGIN_DIR  . 'build/frontend.js', ['yt-player-plyr'], YTPLAYER_PLUGIN_VERSION, true );
    }

}
