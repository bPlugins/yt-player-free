<?php
namespace YTP\Helper; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Utils{

    /**
     * Inline script that points Plyr to the icon sprite bundled with the plugin
     * instead of cdn.plyr.io. Add it after a Plyr script handle.
     */
    public static function plyrDefaultsScript(){
        return 'if(window.Plyr&&window.Plyr.defaults){window.Plyr.defaults.iconUrl=' . wp_json_encode( YTP_PLUGIN_DIR . 'public/images/plyr.svg' ) . ';window.Plyr.defaults.blankVideo="";}';
    }

    /**
     * Plain CSS colour: hex, rgb(a), hsl(a), a theme colour variable or a colour keyword.
     * Anything else returns the fallback.
     */
    public static function safeColor($value, $fallback = '#00affa'){
        $value = is_scalar($value) ? trim((string) $value) : '';
        if (preg_match('/^(#[0-9a-f]{3,8}|(?:rgb|hsl)a?\(\s*[0-9.%,\s\/-]+\)|var\(\s*--[a-z0-9_-]+\s*\)|[a-z]{3,20})$/i', $value)) {
            return $value;
        }
        return $fallback;
    }

    /**
     * The 11-character YouTube video id from a YouTube URL (youtube.com, youtu.be,
     * youtube-nocookie.com) or from a bare id. Anything else returns ''.
     */
    public static function youtubeId($value){
        $value = is_scalar($value) ? trim(wp_strip_all_tags((string) $value)) : '';
        if (preg_match('/^[A-Za-z0-9_-]{11}$/', $value)) {
            return $value;
        }
        if (preg_match('/(?:youtube(?:-nocookie)?\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts|live)\/|.*[?&]v=)|youtu\.be\/)([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])/i', $value, $matches)) {
            return $matches[1];
        }
        return '';
    }

    /**
     * Add CSS through wp_add_inline_style() instead of printing a <style> tag.
     * When it is added after the head, WordPress prints it with the late styles in the footer.
     */
    public static function addInlineStyle($css){
        static $count = 0;
        $css = trim(wp_strip_all_tags((string) $css));
        if ('' === $css) {
            return;
        }
        $handle = 'ytp-inline' . ($count ? '-' . $count : '');
        if (wp_style_is($handle, 'done')) {
            $count++;
            $handle = 'ytp-inline-' . $count;
        }
        if (!wp_style_is($handle, 'registered')) {
            wp_register_style($handle, false, [], YTP_PLUGIN_VERSION);
        }
        wp_add_inline_style($handle, $css);
        wp_enqueue_style($handle);
    }

    /**
     * Width value like "100%" or "480px" built from ['width' => 100, 'unit' => '%'].
     */
    public static function safeWidth($width, $fallback = '100%'){
        if (!is_array($width) || !isset($width['width'])) {
            return $fallback;
        }
        $unit = isset($width['unit']) ? $width['unit'] : '%';
        if (!is_numeric($width['width']) || !in_array($unit, ['%', 'px', 'em', 'rem', 'vw'], true)) {
            return $fallback;
        }
        return (0 + $width['width']) . $unit;
    }

    protected static $settings = null;

    /**
     * get single value from option table
     */
    public static function getOption($option_name, $default = false, $boolean = false){
        $option = get_option($option_name);
        $result = '';
            if($option != ''){
                $result = $option;
            } else {
                $result = $default;
            }
        if($boolean){
            return (boolean) $result;
        }
        return $result ;
    }

    public static function get_option($key){
        $option = get_option($key);
        return function($key, $default = null, $is_boolean = false, $key2 = null) use ($option) {
            if (isset($option[$key]) && $option[$key] != '') {
                $result =  $option[$key];
            } else {
                $result = $default;
            }

            if ($key2 && isset($option[$key2])) {
                $result = $option[$key2];
            }
            if ($is_boolean) {
                return  $result == '1';
            }
            return $result;
        };
    }

    /**
     * get array value from option table
     */
    public static function getOptionDeep($option_name, $key, $default = false, $boolean = false){
        $option = get_option($option_name);
        if (isset($option[$key]) && $option[$key] != '') {
            $result =  $option[$key] ;
        }else {
            $result = $default;
        }

        if($boolean){
            return (boolean) $result;
        }
        return $result;
    }

    /**
     * trim extra line and Tab
     */
    public static function trim($string){
        $string = preg_replace('/\s+/i', 'whiteSpace', $string);
        $string = preg_replace('/whiteSpace/i', ' ', $string);
        return $string;
    }

    public static function isset($array, $key, $default=false){
        if(isset($array[$key]) && $array[$key] != ''){
            return $array[$key];
        }
        return $default;
    }

}