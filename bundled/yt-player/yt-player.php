<?php
/**
 * Plugin Name: Video Player for YouTube – Embed Videos Your Visitors Will Love to Watch
 * Plugin URI:  http://bplugins.com
 * Description: A simple, accessible, fully customizable & user friendly YouTube Video Player for Wordpress.
 * Version: 2.1.10
 * Author: bPlugins
 * Author URI: https://bplugins.com
 * License: GPLv3 or later
 * License URI: https://www.gnu.org/licenses/gpl-3.0.html
 * Requires at least: 6.5
 * Requires PHP: 7.1
 * Text Domain: yt-player
 * Domain Path:  /languages
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

if (function_exists('ytp_fs')) {
    ytp_fs()->set_basename(false, __FILE__);
} else {
    /*Some Set-up*/
    if (!defined('YTP_PLUGIN_DIR')) {
        define('YTP_PLUGIN_DIR', plugin_dir_url(__FILE__));
    }
    if (!defined('YTP_DIR_PATH')) {
        define('YTP_DIR_PATH', plugin_dir_path(__FILE__));
    }
    if (!defined('YTP_PLUGIN_VERSION')) {
        define('YTP_PLUGIN_VERSION', '2.1.10');
    }
    if (!defined('YTP_IMPORT_VER')) {
        define('YTP_IMPORT_VER', '1.0.0');
    }

    if (file_exists(dirname(__FILE__) . '/vendor/autoload.php')) {
        require_once(dirname(__FILE__) . '/vendor/autoload.php');
    }

    if (!function_exists('ytp_fs')) {
        // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedFunctionFound
        function ytp_fs() {
            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
            global $ytp_fs;

            if (!isset($ytp_fs)) {
                if (file_exists(dirname(__FILE__) . '/vendor/freemius/wordpress-sdk/start.php')) {
                    require_once dirname(__FILE__) . '/vendor/freemius/wordpress-sdk/start.php';
                } else if (file_exists(dirname(__FILE__) . '/vendor/freemius/start.php')) {
                    require_once dirname(__FILE__) . '/vendor/freemius/start.php';
                }

                if (function_exists('fs_dynamic_init')) {
                    // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
                    $ytp_fs = fs_dynamic_init(array(
                        'id'                  => '5836',
                        'slug'                => 'yt-player',
                        'type'                => 'plugin',
                        'public_key'          => 'pk_829fc74e7bb67d3d555c68048933d',
                        'is_premium'          => false,
                        'premium_slug'        => 'yt-player-pro',
                        'premium_suffix'      => 'Pro',
                        'has_premium_version' => true,
                        'has_addons'          => false,
                        'has_paid_plans'      => true,
                        'menu'                => array(
                            'slug'           => 'edit.php?post_type=ytplayer',
                            'first-path'     => 'edit.php?post_type=ytplayer&page=dashboard',
                            'support'        => false,
                            'contact'        => false,
                            'affiliation'    => false,
                            // Freemius's own pricing page loads remote scripts; the dashboard has the pricing table.
                            'pricing'        => false,
                        ),
                    ));
                } else {
                    return null;
                }
            }

            return $ytp_fs;
        }

        if (file_exists(dirname(__FILE__) . '/vendor/freemius/wordpress-sdk/start.php') || file_exists(dirname(__FILE__) . '/vendor/freemius/start.php')) {
            ytp_fs();
            // The opt-in screen uses this local icon, so Freemius does not download one from WordPress.org.
            ytp_fs()->add_filter('plugin_icon', function () {
                return dirname(__FILE__) . '/assets/img/freemius-icon.png';
            });
            // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
            do_action('ytp_fs_loaded');
        }
    }

    require_once plugin_dir_path(__FILE__) . '/youtube-player.php';
}


add_action('plugins_loaded', function () {
    // load_plugin_textdomain('yt-player', false, dirname(plugin_basename(__FILE__)) . '/languages'); // Removed because WP automatically loads translations since 4.6

    if (!class_exists('CSF')) {
        require_once(__DIR__ . '/vendor/codestar-framework/codestar-framework.php');
    }

    if (class_exists('YTP\\Init')) {
        YTP\Init::register_services();
    }
});
