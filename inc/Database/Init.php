<?php
namespace YTPlayer\Database; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Init{

    public function register(){
        self::install();
        add_action('admin_notices', [$this, 'notice']);
    }

    /** Creates or updates the table when its saved version is not the current one. */
    public static function install(){
        return (new Presets(new Table()))->install();
    }

    /** Plugin activation: create the table and the Default preset now, also when an earlier attempt failed. */
    public static function activate(){
        delete_transient(Table::RETRY_TRANSIENT);
        self::install();
        (new \YTPlayer\Base\Presets())->register();
    }

    /** On the plugin's own screens, tells an administrator why presets can't be saved. */
    public function notice(){
        $screen = get_current_screen();
        if (Presets::isReady() || !$screen || 'ytplayer' !== $screen->post_type || !current_user_can('manage_options')) {
            return;
        }
        global $wpdb;
        printf(
            '<div class="notice notice-warning"><p>%s</p></div>',
            esc_html(sprintf(
                /* translators: %s: database table name */
                __('YT Player could not create its database table %s, so presets cannot be saved. Your players keep working with their own settings. Please ask your host to give the WordPress database user the CREATE permission. The plugin tries again every hour, and when you activate it again.', 'yt-player'),
                $wpdb->prefix . Presets::NAME
            ))
        );
    }
}
