<?php
namespace YTPlayer\Services; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

use YTPlayer\Helper\Utils;


class Shortcode {

    public function register(){
        // Kept: [ytp] is used in posts since 1.4.2; renaming it would break them.
        add_shortcode('ytp', [$this, 'ytp']);
        // The same player under a prefixed name, shown on the Settings page.
        add_shortcode('ytplayer_video', [$this, 'ytp']);
        add_shortcode('ytplayer', [$this, 'ytplayer']);
    }

    public function ytp($atts, $content){
        $atts = shortcode_atts( array(
            'url' => null,
            'autoplay' => false
        ), $atts );
        $autoplay = $atts['autoplay'];

        wp_enqueue_style('yt-player-plyr-style');
        wp_enqueue_script('yt-player-frontend');

        ob_start(); 
    
        // Only a YouTube video id (11 characters) goes into the embed URL.
        $video_id = Utils::youtubeId($content);
        if ('' === $video_id) {
            ob_end_clean();
            return '';
        }

        $element_id = wp_unique_id('ytplayer-video-');
        
        $width = Utils::getOptionDeep('ytp_option','width',['width' => 100, 'unit' => '%']);
        $controls = Utils::getOptionDeep('ytp_option', 'controls', []);

        // The script starts the player only with these settings (see Utils::playerData()).
        $data_options = [
            'controls' => Utils::freeControls($controls),
            // autoplay="false", "0", "no" or "off" turns it off; any other value keeps it on, as before.
            'autoplay' => is_scalar($autoplay) && !in_array(strtolower(trim((string) $autoplay)), array('', '0', 'false', 'no', 'off'), true),
        ];
        
        ?>
        <div>
            <div id="<?php echo esc_attr($element_id); ?>" class="ytplayer-player" style="width: <?php echo esc_attr(Utils::safeWidth($width)); ?>; max-width: 100%;">
                <div class="plyr__video-embed ytplayer-embed">
                    <iframe
                        src="<?php echo esc_url(add_query_arg('playsinline', '1', 'https://www.youtube-nocookie.com/embed/' . $video_id)); ?>"
                        allowfullscreen
                        allowtransparency
                        allow="autoplay"
                    ></iframe>
                </div>
            </div>
        </div>
        <?php 
        echo Utils::playerData($element_id, $data_options, 'yt-player-frontend'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script tag built by wp_get_inline_script_tag() from JSON-encoded data.
        $output=ob_get_clean(); return $output; 
    }

    public function ytplayer($atts){
        $atts = shortcode_atts( array(
            'id' => null,
        ), $atts );
        $id = $atts['id'];

        if (empty($id)) {
            return false;
        }

        $id   = absint($id);
        $post = $id ? get_post($id) : null;

        // Only published (or editable) YT Player posts can be rendered; never an arbitrary post, page or password-protected content.
        if (!$post || 'ytplayer' !== $post->post_type) {
            return false;
        }
        if ('publish' !== $post->post_status && !current_user_can('edit_post', $post->ID)) {
            return false;
        }
        if (post_password_required($post)) {
            return false;
        }

        if (has_blocks($post->post_content)) {
            $output = '';
            foreach (parse_blocks($post->post_content) as $block) {
                if (!empty($block['blockName']) && 0 === strpos($block['blockName'], 'yt-player/')) {
                    $output .= render_block($block);
                }
            }
            return $output;
        }

        $option = get_post_meta($id, '_ytp', true);
        if (!is_array($option) || empty($option['source'])) {
            return false;
        }
        $video_id = Utils::youtubeId($option['source']);
        if ('' === $video_id) {
            return false;
        }
        
        // Every copy of a player on the page gets its own id.
        $element_id = wp_unique_id('ytplayer-' . $id . '-');

        ob_start(); 
        $width = Utils::safeWidth(isset($option['width']) ? $option['width'] : []);
       
        wp_enqueue_style('yt-player-plyr-style');
        wp_enqueue_script('yt-player-frontend');
        ?>
        <div>
            <?php 
                // Players saved on the player screen: only the control bar buttons are a free setting there.
                // Loop is a Pro-only switch (read-only in every free version), so it is not printed.
                $data_options = [
                    'controls' => Utils::freeControls(isset($option['controls']) ? $option['controls'] : []),
                ];
            ?>
            <div id="<?php echo esc_attr($element_id); ?>" class="ytplayer-player" style="width: <?php echo esc_attr($width); ?>;">
                <div class="plyr__video-embed ytplayer-embed">
                    <iframe
                        src="<?php echo esc_url(add_query_arg('playsinline', '1', 'https://www.youtube-nocookie.com/embed/' . $video_id)); ?>"
                        allowfullscreen
                        allowtransparency
                        allow="autoplay"
                    ></iframe>
                </div>
               
            </div>
        </div>
        <?php
        echo Utils::playerData($element_id, $data_options, 'yt-player-frontend'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script tag built by wp_get_inline_script_tag() from JSON-encoded data.
        $output=ob_get_clean(); return $output; 
    }
}