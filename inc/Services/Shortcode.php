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

    // Used by players with "Hide YouTube UI" on. Added once per page.
    private static function addHideYoutubeUiStyle(){
        static $added = false;
        if ($added) {
            return;
        }
        $added = true;
        Utils::addInlineStyle('.ytplayer-hide-yt-ui .plyr__video-wrapper iframe{position:absolute !important;top:-50% !important;height:200% !important;}');
    }

    public function ytp($atts, $content){
        $atts = shortcode_atts( array(
            'url' => null,
            'autoplay' => false
        ), $atts );
        $autoplay = $atts['autoplay'];

        wp_enqueue_style('yt-player-plyr-style');
        wp_enqueue_script('yt-player-frontend');
        self::addHideYoutubeUiStyle();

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
        $hideYoutubeUI = Utils::getOptionDeep('ytp_option', 'hideYoutubeUI', false);

        $data_options = [
            'controls' => is_array($controls) ? array_values($controls) : [],
            'autoplay' => (bool) $autoplay
        ];
        
        ?>
        <div>
            <div id="<?php echo esc_attr($element_id); ?>" class="ytplayer-player<?php echo $hideYoutubeUI ? ' ytplayer-hide-yt-ui' : ''; ?>" style="width: <?php echo esc_attr(Utils::safeWidth($width)); ?>; max-width: 100%;" data-options="<?php echo esc_attr(wp_json_encode($data_options, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP)); ?>">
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
        self::addHideYoutubeUiStyle();
        ?>
        <div>
            <?php 
                $data_options = [
                    'controls' => isset($option['controls']) && is_array($option['controls']) ? array_values($option['controls']) : [],
                    'hideControls' => isset($option['hideControls']) ? (bool) $option['hideControls'] : true,
                    'seekTime' => isset($option['seekTime']) ? (int) $option['seekTime'] : 10,
                    'clickToPlay' => isset($option['clickToPlay']) ? (bool) $option['clickToPlay'] : true,
                    'disableContextMenu' => isset($option['disableContextMenu']) ? (bool) $option['disableContextMenu'] : true,
                    'autoplay' => isset($option['autoplay']) ? (bool) $option['autoplay'] : false,
                    'muted' => isset($option['muted']) ? (bool) $option['muted'] : false,
                    'loop' => ['active' => isset($option['loop']) ? (bool) $option['loop'] : false]
                ];
            ?>
            <div id="<?php echo esc_attr($element_id); ?>" class="ytplayer-player<?php echo !empty($option['hideYoutubeUI']) ? ' ytplayer-hide-yt-ui' : ''; ?>" style="width: <?php echo esc_attr($width); ?>;" data-options="<?php echo esc_attr(wp_json_encode($data_options, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP)) ?>">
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
        <?php $output=ob_get_clean(); return $output; 
    }
}