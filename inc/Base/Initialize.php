<?php

namespace YTPlayer\Base; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

use YTPlayer\Helper\Utils;
use YTPlayer\Helper\Import;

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
            foreach (array('yt-player-frontend', 'yt-player-plyr', 'yt-player-video-view-script') as $handle) {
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
        // One-time update of players saved by old versions; runs on an admin request only.
        $imported_version = get_option('ytp_import_ver', 0);
        if ($imported_version < '1.0.0') {
            Import::meta();

            // Mark every player as made with the block editor, as earlier versions did on init.
            // "isGutenberg" is a stored meta key that YT Player Pro reads, so its name stays as it is.
            $player_ids = get_posts(array(
                'post_type' => 'ytplayer',
                'post_status' => 'any',
                'posts_per_page' => -1,
                'fields' => 'ids',
                'no_found_rows' => true,
            ));
            foreach ($player_ids as $player_id) {
                if (!get_post_meta($player_id, 'isGutenberg', true)) {
                    update_post_meta($player_id, 'isGutenberg', true);
                }
            }

            update_option('ytp_import_ver', '1.0.0');
        }
    }
}
