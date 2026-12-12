<?php

namespace YTP\Base; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

use YTP\Helper\Utils;
use YTP\Helper\Import;

class Initialize
{

    public function register()
    {
        add_action('wp_footer', [$this, 'wpFooter']);
        add_action('admin_footer', [$this, 'wpFooter']);
        add_action('admin_init', [$this, 'pluginsLoaded']);
    }

    public function wpFooter()
    {
        // Print the brand colour only where a player can appear.
        if (is_admin()) {
            $screen = function_exists('get_current_screen') ? get_current_screen() : null;
            if (!$screen || 'ytplayer' !== $screen->post_type) {
                return;
            }
        } elseif (!wp_script_is('ytp-frontend', 'done') && !wp_script_is('plyrIoJS', 'done') && !wp_script_is('yt-player-video-view-script', 'done')) {
            return;
        }
?>
        <style>
            :root {
                --plyr-color-main: <?php echo esc_attr(Utils::safeColor(Utils::getOptionDeep('ytp_option', 'brandColor', '#00affa'))); ?>;
            }
        </style>
<?php
    }



    public function pluginsLoaded()
    {
        $imported_version = get_option('ytp_import_ver', 0);
        if ($imported_version < '1.0.0') {
            Import::meta();
            update_option('ytp_import_ver', '1.0.0');
        }
    }
}
