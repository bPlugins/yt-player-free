<?php
namespace YTPlayer\Helper; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Utils{

    /**
     * Inline script that points Plyr to the icon sprite bundled with the plugin
     * instead of cdn.plyr.io. Add it after a Plyr script handle.
     */
    public static function plyrDefaultsScript(){
        return 'if(window.Plyr&&window.Plyr.defaults){window.Plyr.defaults.iconUrl=' . wp_json_encode( YTPLAYER_PLUGIN_DIR . 'public/images/plyr.svg' ) . ';window.Plyr.defaults.blankVideo="";}';
    }


    /** The control bar buttons Plyr knows. */
    const CONTROLS = array('play-large', 'restart', 'rewind', 'play', 'fast-forward', 'progress', 'current-time', 'duration', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen');

    /** The saved control bar buttons, in their saved order, without unknown values. */
    public static function knownControls($controls){
        if (!is_array($controls)) {
            return array();
        }
        return array_values(array_intersect(array_filter($controls, 'is_string'), self::CONTROLS));
    }

    /** Settings-screen sanitizers (Codestar 'sanitize' callbacks): each field keeps only the type it expects. */
    public static function sanitizeText($value){
        return is_scalar($value) ? sanitize_text_field((string) $value) : '';
    }

    public static function sanitizeControls($value){
        return self::knownControls($value);
    }

    public static function sanitizeDimension($value){
        $value = is_array($value) ? $value : array();
        $width = isset($value['width']) && is_scalar($value['width']) && is_numeric($value['width']) ? 0 + $value['width'] : '';
        $unit  = isset($value['unit']) && in_array($value['unit'], array('%', 'px', 'em', 'rem', 'vw'), true) ? $value['unit'] : '%';
        return array('width' => '' === $width ? '' : abs($width), 'unit' => $unit);
    }

    public static function sanitizeColor($value){
        return self::safeColor($value, '#00AFFA');
    }

    public static function sanitizeSwitch($value){
        return self::toBool($value) ? '1' : '0';
    }

    /** true for true, 1, "1", "true" and "on" (players made with version 1.x stored "on" and "off"). */
    public static function toBool($value){
        return in_array($value, array(true, 1, '1', 'true', 'on'), true);
    }

    /** The player options of a block or a preset: the control bar buttons and autoplay. */
    public static function blockPlayerOptions($options){
        $options = is_array($options) ? $options : array();
        return array(
            'controls' => self::knownControls(isset($options['controls']) ? $options['controls'] : array()),
            'autoplay' => self::toBool(isset($options['autoplay']) ? $options['autoplay'] : false),
        );
    }

    /** The id, or the id with a number added when another player on the page already uses it. */
    public static function uniquePlayerId($id){
        static $used = array();
        if (isset($used[$id])) {
            $id = wp_unique_id($id . '-');
        }
        $used[$id] = true;
        return $id;
    }

    /**
     * A random key for this page view, printed on every player box and in its settings. The script starts a box only
     * when both are the same, so a box typed into a post with the id of a real player cannot take that player over.
     */
    public static function playerKey(){
        static $key = '';
        if ('' === $key) {
            $key = wp_generate_password(16, false);
        }
        return $key;
    }

    /**
     * Prints the settings of one player for the front-end script, keyed by the element id.
     * The script starts only players listed here, never one found in the page markup.
     * The data is added to the script handle; when that script has already been printed, an inline script is printed here.
     * An element with the id "ytplayerPlayers" typed into a post also answers to that global name, so only a plain object is kept.
     */
    public static function printPlayerData($id, $data, $handle){
        $data['key'] = self::playerKey();
        $script = 'window.ytplayerPlayers=(window.ytplayerPlayers||0).constructor===Object?window.ytplayerPlayers:{};window.ytplayerPlayers[' . wp_json_encode((string) $id) . ']=' . wp_json_encode($data, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP) . ';';
        if (wp_script_is($handle, 'registered') && !wp_script_is($handle, 'done')) {
            wp_add_inline_script($handle, $script, 'before');
            return;
        }
        wp_print_inline_script_tag($script . 'document.dispatchEvent(new Event("ytplayer:mount"));');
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
        $handle = 'yt-player-inline' . ($count ? '-' . $count : '');
        if (wp_style_is($handle, 'done')) {
            $count++;
            $handle = 'yt-player-inline-' . $count;
        }
        if (!wp_style_is($handle, 'registered')) {
            wp_register_style($handle, false, [], YTPLAYER_PLUGIN_VERSION);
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
            return (bool) $result;
        }
        return $result;
    }

    /**
     * Pricing link: the dashboard's pricing tab for users who can open it (manage_options),
     * the public pricing page for everyone else (Editors would get a 403 on the dashboard).
     */
    public static function pricingUrl() {
        if (current_user_can('manage_options')) {
            return admin_url('edit.php?post_type=ytplayer&page=ytplayer-dashboard#/pricing');
        }
        return 'https://bplugins.com/products/yt-player/pricing';
    }

    /**
     * The "Available in YT Player Pro" box used on the settings and player screens.
     */
    public static function proFeatureHtml($features, $pricing_url = '') {
        if (empty($pricing_url)) {
            $pricing_url = self::pricingUrl();
        }
        $html = '
        <div class="ytplayer-pro-notice-box" style="margin-top: 20px; padding: 25px; background: #fff; border: 1px solid #e2e8f0; border-radius: 10px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);">
            <h4 class="ytplayer-pro-notice-title" style="margin: 0 0 20px 0; color: #00b2ff; font-size: 18px; display: flex; align-items: center; gap: 10px;">
                ' . esc_html__('Available in YT Player Pro', 'yt-player') . '
            </h4>
            <ul class="ytplayer-pro-notice-list" style="list-style: none; padding: 0; margin: 0 0 25px 0; display: grid; grid-template-columns: repeat(1, 1fr); gap: 15px;">';
        foreach ($features as $title => $desc) {
            $html .= '
                <li style="font-size: 14px; line-height: 1.5; color: #4a5568; display: flex; align-items: baseline; gap: 10px;">
                    <span style="color: #00b2ff; font-weight: bold; font-size: 12px;">✔</span>
                    <div>
                        <strong style="color: #2d3748;">' . esc_html($title) . ':</strong> 
                        <span style="color: #718096; font-size: 13px;">' . esc_html($desc) . '</span>
                    </div>
                </li>';
        }
        $html .= '
            </ul>
            <div style="display: flex; align-items: center; gap: 15px; border-top: 1px solid #edf2f7; padding-top: 20px;">
                <a href="' . esc_url($pricing_url) . '" style="background: #00b2ff; color: #fff; padding: 10px 20px; border-radius: 6px; text-decoration: none; font-weight: 600; font-size: 14px;">' . esc_html__('See Pro plans', 'yt-player') . '</a>
            </div>
        </div>';
        return $html;
    }
}
