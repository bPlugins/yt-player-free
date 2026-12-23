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
        if (!get_option($this->preset_key)) {
            $this->insertDefaultPresets();
        }
    }

    // Writes the default presets straight to the table (no user check: this is the plugin's own seed data).
    private function insertDefaultPresets(){
        global $wpdb;
        $table_name = $wpdb->prefix . 'yt_player_presets';
        // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-time check that the plugin's own table exists.
        if ($table_name !== $wpdb->get_var($wpdb->prepare('SHOW TABLES LIKE %s', $wpdb->esc_like($table_name)))) {
            return;
        }
        foreach ($this->getPresets() as $preset) {
            // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching -- one-time seed of the plugin's own table.
            $exists = $wpdb->get_var($wpdb->prepare('SELECT id FROM %i WHERE name = %s', $table_name, $preset['name']));
            if (!$exists) {
                $wpdb->insert($table_name, array('name' => $preset['name'], 'preset' => $preset['preset'])); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery
            }
        }
        update_option($this->preset_key, true);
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
            'thumbInPause' => 'false',
            'hideYoutubeUI' => 'false',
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
            ],
            'watermark' => [
                'enabled' => 'false',
                'text' => 'Enter your watermark text',
                'color' => '#fff',
                'backgroundColor' => '#303030',
                'opacity' => '70',
                'position' => 'top-right',
                'selector' => 'watermark'
            ],
            'hideControlsWhenPause' => 'false'
        ];

        return [
            [
                'name' => 'Default',
                'preset' => maybe_serialize($default_options)
            ]
        ];
    }



}