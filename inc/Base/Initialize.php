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

        // Only this plugin's own players get the brand colour; other Plyr players on the page keep theirs.
        Utils::addInlineStyle('.ytplayer-player .plyr,.wp-block-yt-player-video .plyr{--plyr-color-main:' . Utils::safeColor(Utils::getOptionDeep('ytp_option', 'brandColor', '#00affa')) . ';}');
    }



    public function pluginsLoaded()
    {
        // One-time update of players saved by old versions. It runs only for an administrator on an
        // admin screen (never on admin-ajax.php), 200 players per request until all are done.
        if (wp_doing_ajax() || !current_user_can('manage_options')) {
            return;
        }
        // "ytp_import_ver" is a stored option name from earlier versions; it keeps its name.
        $imported_version = get_option('ytp_import_ver', 0);
        if ($imported_version < '1.0.0') {
            $imported = Import::meta();

            // Mark every player as made with the block editor, as earlier versions did on init.
            // "isGutenberg" is a stored meta key that YT Player Pro reads, so its name stays as it is.
            $player_ids = get_posts(array(
                'post_type' => 'ytplayer',
                'post_status' => 'any',
                'posts_per_page' => 200,
                'fields' => 'ids',
                'no_found_rows' => true,
                'meta_query' => array( // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                    array(
                        'key' => 'isGutenberg',
                        'compare' => 'NOT EXISTS',
                    ),
                ),
            ));
            foreach ($player_ids as $player_id) {
                update_post_meta($player_id, 'isGutenberg', true);
            }

            if ($imported < 200 && count($player_ids) < 200) {
                update_option('ytp_import_ver', '1.0.0');
            }
        }
    }
}
