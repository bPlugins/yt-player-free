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
        // Add the brand colour only where a player can appear. It is added through
        // wp_add_inline_style(), and WordPress prints it with the footer styles.
        if (is_admin()) {
            $screen = function_exists('get_current_screen') ? get_current_screen() : null;
            if (!$screen || 'ytplayer' !== $screen->post_type) {
                return;
            }
        } else {
            $has_player = false;
            foreach (array('ytp-frontend', 'plyrIoJS', 'yt-player-video-view-script') as $handle) {
                if (wp_script_is($handle, 'enqueued') || wp_script_is($handle, 'done')) {
                    $has_player = true;
                    break;
                }
            }
            if (!$has_player) {
                return;
            }
        }

        // Also set on the shortcode players, so a site-wide .plyr rule from another plugin cannot override the brand colour.
        Utils::addInlineStyle(':root,.ytp-player .plyr{--plyr-color-main:' . Utils::safeColor(Utils::getOptionDeep('ytp_option', 'brandColor', '#00affa')) . ';}');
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
