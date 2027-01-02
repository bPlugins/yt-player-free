<?php
namespace YTPlayer\Base; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Presets {

    private $preset_key = 'ytp_preset_inserted';

    function register(){
        // The Default preset is saved once, on the first load after the table exists, whoever makes the request
        // (also WP-CLI and REST installs). Blocks then always find a stored preset on the front end.
        $done = get_option($this->preset_key);
        if ('3' === (string) $done || !\YTPlayer\Database\Presets::isReady()) {
            return;
        }
        // Earlier versions could set this option although the Default preset was never saved. Checked once: a table
        // with presets is left as it is.
        if ($done && $this->hasPresets()) {
            update_option($this->preset_key, '3');
            return;
        }
        $this->insertDefaultPresets();
    }

    private function hasPresets(){
        global $wpdb;
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- asked once after an update.
        return (bool) $wpdb->get_var($wpdb->prepare('SELECT id FROM %i LIMIT 1', $wpdb->prefix . \YTPlayer\Database\Presets::NAME));
    }

    // Writes the default presets straight to the table (no user check: this is the plugin's own seed data).
    private function insertDefaultPresets(){
        global $wpdb;
        $table_name = $wpdb->prefix . \YTPlayer\Database\Presets::NAME;
        foreach ($this->getPresets() as $preset) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-time seed of the plugin's own table.
            $exists = $wpdb->get_var($wpdb->prepare('SELECT id FROM %i WHERE name = %s', $table_name, $preset['name']));
            // Marked as done only when the row is there; otherwise the next request tries again.
            if (!$exists && !$wpdb->insert($table_name, array('name' => $preset['name'], 'preset' => $preset['preset']))) { // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
                return;
            }
        }
        update_option($this->preset_key, '3');
    }

    // Default presets (new installs). Only the keys the block and the preset editor read are stored.
    function getPresets(){
        $default_options = [
            'options' => [
                'controls' => ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'fullscreen'],
                'repeat' => 'false',
                'autoplay' => 'false',
                'muted' => 'false',
                'resetOnEnd' => 'false',
                'autoHideControl' => 'true',
                'seekTime' => '10',
                'speed' => [
                    'selected' => '1',
                    'options' => ['0.5', '0.75', '1', '1.25', '1.5', '1.75', '2', '4']
                ]
            ],
            'plyrStyle' => [
                'borderRadius' => '3px',
                'plyr__control--overlaid' => [
                    'padding' => [
                        'top' => '15px',
                        'right' => '15px',
                        'bottom' => '15px',
                        'left' => '15px'
                    ],
                    'borderRadius' => '50%',
                    'background' => '#00b2ff'
                ],
                'plyr__control--overlaid svg' => [
                    'height' => '25px',
                    'width' => '25px'
                ]
            ]
        ];

        return [
            [
                'name' => 'Default',
                'preset' => maybe_serialize($default_options)
            ]
        ];
    }



}