<?php
namespace YTPlayer\Services; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

use YTPlayer\Helper\Utils;


class Shortcode {

    public function register(){
        add_shortcode('ytp', [$this, 'ytp']);
        add_shortcode('ytplayer', [$this, 'ytplayer']);
    }

    // Used by players with "Hide YouTube UI" on. Added once per page.
    private static function addHideYoutubeUiStyle(){
        static $added = false;
        if ($added) {
            return;
        }
        $added = true;
        Utils::addInlineStyle('.ytp-hide-youtube-ui .plyr__video-wrapper iframe{position:absolute !important;top:-50% !important;height:200% !important;}');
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

        $selector = uniqid();
        
        $width = Utils::getOptionDeep('ytp_option','width',['width' => 100, 'unit' => '%']);
        $controls = Utils::getOptionDeep('ytp_option', 'controls', []);
        $hideYoutubeUI = Utils::getOptionDeep('ytp_option', 'hideYoutubeUI', false);

        $data_options = [
            'controls' => is_array($controls) ? array_values($controls) : [],
            'autoplay' => (bool) $autoplay
        ];
        
        ?>
        <div>
            <div id="player<?php echo esc_attr($selector); ?>" class="ytp-player<?php echo $hideYoutubeUI ? ' ytp-hide-youtube-ui' : ''; ?>" style="width: <?php echo esc_attr(Utils::safeWidth($width)); ?>; max-width: 100%;" data-options="<?php echo esc_attr(wp_json_encode($data_options)); ?>">
                <div class="plyr__video-embed embed-container">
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
        
        // The first copy of a player keeps id="player{ID}"; a second copy on the same page gets a suffix, so ids stay unique.
        static $rendered = array();
        $rendered[$id] = isset($rendered[$id]) ? $rendered[$id] + 1 : 1;
        $element_id = 'player' . $id . ($rendered[$id] > 1 ? '-' . $rendered[$id] : '');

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
            <div id="<?php echo esc_attr($element_id); ?>" class="ytp-player<?php echo !empty($option['hideYoutubeUI']) ? ' ytp-hide-youtube-ui' : ''; ?>" style="width: <?php echo esc_attr($width); ?>;" data-options="<?php echo esc_attr(wp_json_encode($data_options)) ?>">
                <div class="plyr__video-embed embed-container">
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