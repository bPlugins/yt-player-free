<?php

namespace YTPlayer\Database; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

/**
 * Creates and updates the plugin's own database tables.
 */
class Table
{
    /** Set for an hour after a failed attempt, so a table that can't be created is not tried again on every request. */
    const RETRY_TRANSIENT = 'ytplayer_db_retry';

    /**
     * Create or update a table with dbDelta(). The schema version is saved only after the table and its columns
     * are found in the database, so a failed attempt (for example when the database user has no CREATE permission)
     * is repeated later.
     *
     * @param string $name     Table name without the WordPress prefix.
     * @param string $columns  Column and key lines in the format dbDelta() needs.
     * @param string[] $required Column names that must exist afterwards.
     * @param integer $version Schema version.
     * @return bool Whether the table is ready.
     */
    public function create($name, $columns, $required, $version = 1)
    {
        $version_option = "{$name}_database_version";

        if ((int) get_option($version_option, 0) === (int) $version) {
            return true;
        }
        if (get_transient(self::RETRY_TRANSIENT)) {
            return false;
        }

        global $wpdb;
        $table           = $wpdb->prefix . sanitize_key($name);
        $charset_collate = $wpdb->get_charset_collate();

        require_once ABSPATH . 'wp-admin/includes/upgrade.php';

        // A database error is reported by the notice in Init::notice(), never printed into the page.
        $suppress = $wpdb->suppress_errors(true);
        dbDelta("CREATE TABLE $table (\n$columns\n) $charset_collate;"); // phpcs:ignore PluginCheck.Security.DirectDB.UnescapedDBParameter
        $ready = $this->hasColumns($table, $required);
        $wpdb->suppress_errors($suppress);

        if (!$ready) {
            delete_option($version_option);
            set_transient(self::RETRY_TRANSIENT, 1, HOUR_IN_SECONDS);
            return false;
        }

        update_option($version_option, (int) $version);
        delete_transient(self::RETRY_TRANSIENT);
        return true;
    }

    private function hasColumns($table, $required)
    {
        global $wpdb;
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- checks the plugin's own table right after dbDelta().
        $columns = $wpdb->get_col($wpdb->prepare('SHOW COLUMNS FROM %i', $table));
        return !array_diff($required, (array) $columns);
    }
}
