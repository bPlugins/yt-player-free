<?php
namespace YTP\Services; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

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
            wp_enqueue_style('ytp-admin', YTP_PLUGIN_DIR.'assets/css/admin.css', [], YTP_PLUGIN_VERSION);
        }
    }

    public function publicAssets(){
        // Registered only: the [ytp] / [ytplayer] shortcodes enqueue it when they render, so other pages load nothing.
        // Plyr itself (ytp-plyr, ytp-plyr-style) is registered on init in youtube-player.php.
        wp_register_script( 'ytp-frontend', YTP_PLUGIN_DIR  . 'build/frontend.js', ['ytp-plyr'], YTP_PLUGIN_VERSION, true );
    }

}
