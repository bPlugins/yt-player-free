<?php
/**
 * Plugin Name: Video Player for YouTube – Embed Videos Your Visitors Will Love to Watch
 * Plugin URI:  https://bplugins.com/products/yt-player/
 * Description: A simple, accessible, fully customizable & user friendly YouTube Video Player for WordPress.
 * Version: 2.1.11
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
    if (!defined('YTPLAYER_PLUGIN_DIR')) {
        define('YTPLAYER_PLUGIN_DIR', plugin_dir_url(__FILE__));
    }
    if (!defined('YTPLAYER_DIR_PATH')) {
        define('YTPLAYER_DIR_PATH', plugin_dir_path(__FILE__));
    }
    if (!defined('YTPLAYER_PLUGIN_VERSION')) {
        define('YTPLAYER_PLUGIN_VERSION', '2.1.11');
    }
    if (!defined('YTPLAYER_IMPORT_VER')) {
        define('YTPLAYER_IMPORT_VER', '1.0.0');
    }

    // Names used up to version 2.1.8. An old copy in another folder, active at the same time, still reads them and
    // stops the whole site when they are missing.
    if (!defined('YTP_PLUGIN_DIR')) {
        define('YTP_PLUGIN_DIR', YTPLAYER_PLUGIN_DIR); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound
    }
    if (!defined('YTP_DIR_PATH')) {
        define('YTP_DIR_PATH', YTPLAYER_DIR_PATH); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound
    }
    if (!defined('YTP_PLUGIN_VERSION')) {
        define('YTP_PLUGIN_VERSION', YTPLAYER_PLUGIN_VERSION); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound
    }
    if (!defined('YTP_IMPORT_VER')) {
        define('YTP_IMPORT_VER', YTPLAYER_IMPORT_VER); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedConstantFound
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
                            'first-path'     => 'edit.php?post_type=ytplayer&page=ytplayer-dashboard',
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

            // Freemius's notices (the opt-in reminder and account messages) show only on this plugin's own screens
            // and on the Plugins screen, not on every admin page.
            ytp_fs()->add_filter('show_admin_notice', function ($show, $msg) {
                if (!$show || !function_exists('get_current_screen')) {
                    return $show;
                }
                $screen = get_current_screen();
                if (!$screen) {
                    return $show;
                }
                return in_array($screen->id, array('plugins', 'plugins-network'), true)
                    || 'ytplayer' === $screen->post_type
                    || false !== strpos($screen->id, 'ytplayer')
                    || false !== strpos($screen->id, 'yt-player');
            }, 10, 2);

            // Without an opt-in nothing may go to Freemius, so the deactivation form is shown only after an opt-in.
            ytp_fs()->add_filter('show_deactivation_feedback_form', function () {
                return ytp_fs()->is_registered() && !Freemius::is_deactivation_snoozed();
            });

            // Freemius forgets a "Skip" when the plugin is activated again and shows the opt-in once more. The
            // choice is read before Freemius's own activation code (priority 10) and given back after it.
            $ytplayer_activate_hook = 'activate_' . plugin_basename(__FILE__);
            add_action($ytplayer_activate_hook, function () {
                $GLOBALS['ytplayer_fs_skipped'] = ytp_fs()->is_anonymous();
            }, 5);
            add_action($ytplayer_activate_hook, function () {
                if (!empty($GLOBALS['ytplayer_fs_skipped']) && !ytp_fs()->is_registered() && !ytp_fs()->is_anonymous()) {
                    ytp_fs()->skip_connection();
                }
                // Activated with WP-CLI: no one is waiting in the browser, so the next admin page is not sent to the opt-in.
                if (defined('WP_CLI') && WP_CLI) {
                    delete_transient('fs_plugin_yt-player_activated');
                }
            }, 20);

            // Only the first activation on a site opens the opt-in page; later activations stay on the Plugins screen,
            // and so do sites that already answered the opt-in in an earlier version.
            ytp_fs()->add_filter('redirect_on_activation', function ($redirect) {
                if (get_option('ytplayer_fs_redirected')) {
                    return false;
                }
                update_option('ytplayer_fs_redirected', 1, false);
                return (ytp_fs()->is_registered() || ytp_fs()->is_anonymous()) ? false : $redirect;
            });

            do_action('ytplayer_fs_loaded');
            // Old name of the hook above, kept for code that still listens to it.
            do_action_deprecated('ytp_fs_loaded', array(), '2.1.9', 'ytplayer_fs_loaded'); // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedHooknameFound
        }
    }

    require_once plugin_dir_path(__FILE__) . '/youtube-player.php';

    // The database table is created on activation (and checked again on later loads, see YTPlayer\Database\Init).
    register_activation_hook(__FILE__, function () {
        if (class_exists('YTPlayer\\Database\\Init')) {
            YTPlayer\Database\Init::activate();
        }
    });

    // Runs only when this copy loads, so it never starts the services of another copy (such as Pro).
    add_action('plugins_loaded', function () {
        if (!class_exists('CSF')) {
            require_once(__DIR__ . '/vendor/codestar-framework/codestar-framework.php');
        }

        if (class_exists('YTPlayer\\Init')) {
            YTPlayer\Init::register_services();
        }
    });
}
