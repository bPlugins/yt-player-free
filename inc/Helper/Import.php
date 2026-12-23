<?php
// phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound
namespace YTPlayer\Helper;

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

use YTPlayer\Helper\Utils;

class Import{

    public static function meta(){
        // Only players that still have the old (before 2.0) settings and no new settings.
        $players = new \WP_Query([
            'post_type' => 'ytplayer',
            'posts_per_page' => 200,
            'no_found_rows' => true,
            'meta_query' => [ // phpcs:ignore WordPress.DB.SlowDBQuery.slow_db_query_meta_query
                ['key' => '_ytp', 'compare' => 'NOT EXISTS'],
                ['key' => '_ytp_video_id', 'compare' => 'EXISTS'],
            ],
        ]);
        
        foreach($players->posts as $player){
            // A player that already has the new settings is skipped; the others are still updated.
            if(get_post_meta($player->ID, '_ytp', true)){
                continue;
            }
            $oldMeta = self::getOldMeta($player->ID);
            $data = [
                'source' => $oldMeta['source'],
                'width' => in_array($oldMeta['width'], ['', '0', ' ', 0]) ? ['width' => 100, 'unit' => '%'] : ['width' => $oldMeta['width'], 'unit' => 'px'],
                'controls' => self::getControls($oldMeta),
                'autoplay' => $oldMeta['autoplay'],
                'muted' => '0',
                'seekTime' => $oldMeta['seekTime'],
                'startTime' => $oldMeta['startTime'],
                'disableContextMenu' => $oldMeta['disableContextMenu'],
                'hideControls' => $oldMeta['hideControls'],
                'clickToPlay' => $oldMeta['clickToPlay'],
                'hideYoutubeUI' => '0'
            ];

            update_post_meta($player->ID, '_ytp', $data);
        }

        // How many players this batch looked at; fewer than 200 means none are left.
        return count($players->posts);
    }


    public static function getOldMeta($id){
        $data = [
            'source' => self::getMeta($id, '_ytp_video_id', '0'),
            'width' => self::getMeta($id, '_ytp_video_width', '0'),
            'controls' => [
                'play-large' => self::getMeta($id, '_ytp_large_play', '0'),
                'play' => self::getMeta($id, '_ytp_play', 'off'),
                'progress' => self::getMeta($id, '_ytp_progress_bar', 'off'),
                'duration' => self::getMeta($id, '_ytp_duration', 'off'),
                'mute' => self::getMeta($id, '_ytp_mute_button', 'off'),
                'volume' => self::getMeta($id, '_ytp_volume_control', 'off'),
                'settings' => self::getMeta($id, '_ytp_setting', 'off'),
                'fullscreen' => self::getMeta($id, '_ytp_video_fs', 'off'),
            ],
            'autoplay' => self::getMeta($id, '_ytp_autoplay', 'off'),
            'clickToPlay' => self::getMeta($id, '_ytp_click2play', 'off'),
            'disableContextMenu' => self::getMeta($id, '_ytp_disableContextMenu', 'off'),
            'seekTime' => self::getMeta($id, '_ytp_seektime', 'off'),
            'startTime' => self::getMeta($id, '_ytp_start_time', 'off'),
            'hideControls' => self::getMeta($id, '_ytp_hide_control', 'off'),
        ];


        return $data;

    }

    public static function getControls($meta){
        $controls = [];
        foreach($meta['controls'] as $key => $control){
            if($control !== 'on'){
                $controls[] = $key;
            }
        }
        return $controls;
    }

    public static function getMeta($id, $meta, $default = false){
        $meta = get_post_meta($id, $meta, true);
        return $meta;
    }
}