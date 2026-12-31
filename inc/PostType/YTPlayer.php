<?php
namespace YTPlayer\PostType; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class YTPlayer{
    protected static $_instance = null;
    protected $post_type = 'ytplayer';

    /**
     * construct function
     */
    public function register(){
        add_action('init', [$this, 'init']);
        add_action('init', [$this, 'register_field'], 0);
        if ( is_admin() ) {
            add_filter( 'post_row_actions', [$this, 'remove_row_actions'], 10, 2 );
            add_action('edit_form_after_title', [$this, 'edit_form_after_title']);
            add_filter('manage_ytplayer_posts_columns', [$this, 'columns_head_only'], 10);
            add_action('manage_ytplayer_posts_custom_column', [$this, 'column_content'], 10, 2);
            add_filter('post_updated_messages', [$this, 'updated_messages']);

            add_action('admin_enqueue_scripts', [$this, 'hide_publish_actions']);
            add_filter( 'gettext', [$this, 'change_publish_button'], 10, 3 );

            add_filter( 'admin_footer_text',[$this, 'admin_footer_text']);

            
            add_filter( 'filter_block_editor_meta_boxes', [$this, 'remove_metabox'] );
            add_action('use_block_editor_for_post', [$this, 'forceGutenberg'], 10, 2);

            add_action('admin_enqueue_scripts', [$this, 'enqueue_admin_scripts']);

            add_action('load-post.php', [$this, 'normalize_autoplay']);
        }
    }

    // Players made with version 1.x stored autoplay as "on" or "off". The switch on the player screen reads any text
    // as "on", so the value is changed to "1" or "0" before the screen opens.
    public function normalize_autoplay() {
        $post_id = isset($_GET['post']) && is_scalar($_GET['post']) ? absint(wp_unslash($_GET['post'])) : 0; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
        if (!$post_id || $this->post_type !== get_post_type($post_id) || !current_user_can('edit_post', $post_id)) {
            return;
        }
        $option = get_post_meta($post_id, '_ytp', true);
        if (is_array($option) && isset($option['autoplay']) && in_array($option['autoplay'], array('on', 'off', 'true', 'false'), true)) {
            $option['autoplay'] = \YTPlayer\Helper\Utils::sanitizeSwitch($option['autoplay']);
            update_post_meta($post_id, '_ytp', wp_slash($option));
        }
    }

    public function enqueue_admin_scripts() {
        global $typenow;
        if ($typenow === 'ytplayer') { 
            $asset_file = plugin_dir_path( dirname( __DIR__ ) ) . 'build/post.asset.php';
            $asset      = file_exists( $asset_file ) ? include $asset_file : array( 'dependencies' => array( 'wp-i18n' ), 'version' => YTPLAYER_PLUGIN_VERSION );
            wp_enqueue_script(
                'yt-player-admin-copy',
                YTPLAYER_PLUGIN_DIR . 'build/post.js',
                $asset['dependencies'],
                $asset['version'],
                true
            );
            wp_set_script_translations( 'yt-player-admin-copy', 'yt-player', plugin_dir_path( dirname( __DIR__ ) ) . 'languages' );
        }
    }

    function register_field(){
        if (class_exists('\CSF')) {
            $prefix = '_ytp';
            \CSF::createMetabox($prefix, array(
                'title'     => __('YouTube Player Options', 'yt-player'),
                'post_type' => 'ytplayer',
                'data_type' => 'serialize',
                'context'   => 'normal',
                'priority'  => 'high',
                'nav'       => 'normal',
                'theme'     => 'light',
            ));
            
            $this->configure($prefix);
            // $this->controls();
            // $this->branding();
            // $this->endscreen();
        }
    }


    function admin_footer_text( $text ) {
        if ( 'ytplayer' == get_post_type() ) {
            $url = 'https://wordpress.org/support/plugin/yt-player/reviews/#new-post';
            /* translators: 1: Review URL */
            $text = sprintf( wp_kses_post( __( 'If you like <strong>YT Player</strong> please leave us a <a href="%1$s" target="_blank">&#9733;&#9733;&#9733;&#9733;&#9733;</a> rating. Your Review is very important to us as it helps us to grow more. ', 'yt-player' ) ), esc_url( $url ) );
        }
        return $text;
    }


    /**
     * init
     */
    public function init(){
        register_post_type( 'ytplayer',
            array(
                'label' => __('YT Player', 'yt-player'),
                'labels' => array(
                    'name' => __( 'YT Players', 'yt-player'),
                    'singular_name' => __( 'YT Player', 'yt-player' ),
                    'menu_name' => __('YT Player', 'yt-player'),
                    'all_items' => __('ShortCode Generator', 'yt-player'),
                    'add_new' => __('Add New ShortCode', 'yt-player'),
                    'add_new_item' => __( 'Add new shortCode', 'yt-player' ),
                    'edit_item' => __( 'Edit', 'yt-player' ),
                    'new_item' => __( 'New', 'yt-player' ),
                    'view_item' => __( 'View', 'yt-player' ),
                    'search_items'       => __( 'Search', 'yt-player'),
                    'not_found' => __( 'Sorry, we couldn\'t find any item you are looking for.', 'yt-player' )
                ),
                'public' => false,
                'show_ui' => true, 									
                // Players are shown only through the block or the [ytplayer] shortcode, never as pages of their own.
                'publicly_queryable' => false,
                'exclude_from_search' => true,
                'menu_position' => 81,
                'menu_icon' => 'dashicons-video-alt3',
                'has_archive' => false,
                'hierarchical' => false,
                'capability_type' => 'page',
                'rewrite' => false,
                // The block editor needs the REST route; it is limited to users who can edit players.
                'show_in_rest' => true,
                'rest_controller_class' => '\\YTPlayer\\PostType\\RestController',
                'supports' => array( 'title', 'editor' ),
                'template' => [
                    ['yt-player/parent']
                ],
            )
        );
    }

    /**
     * Remove Row
     */
    function remove_row_actions( $idtions ) {
        global $post;
        if( $post->post_type == $this->post_type ) {
            unset( $idtions['view'] );
            unset( $idtions['inline hide-if-no-js'] );
        }
        return $idtions;
    }

    function edit_form_after_title() {
        global $post;
        if ($post->post_type == $this->post_type) {
            $id = $post->ID;
            $shortcode = "[ytplayer id='" . esc_attr($id) . "']";
        ?>
        <div class="ytplayer-shortcode-box">
            <label><?php esc_html_e('Copy and paste this shortcode into your posts, pages and widget', 'yt-player'); ?></label>
            <div class="ytplayer-shortcode-area">
                <button class="button button-large ytplayer-shortcode-copy"
                        data-shortcode="<?php echo esc_attr($shortcode) ?>"><span class="ytplayer-copy-text"><?php echo esc_html($shortcode); ?></span></button>
                <svg class='ytplayer-shortcode-copy' data-type="icon"
                     data-shortcode='<?php echo esc_attr($shortcode) ?>'
                     width='22px' height='22px' viewBox='0 0 24 24' fill='none' xmlns='http://www.w3.org/2000/svg'>
                    <path
                            d='M8 4V16C8 17.1046 8.89543 18 10 18L18 18C19.1046 18 20 17.1046 20 16V7.24162C20 6.7034 19.7831 6.18789 19.3982 5.81161L16.0829 2.56999C15.7092 2.2046 15.2074 2 14.6847 2H10C8.89543 2 8 2.89543 8 4Z'
                            stroke='#000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>
                    <path d='M16 18V20C16 21.1046 15.1046 22 14 22H6C4.89543 22 4 21.1046 4 20V9C4 7.89543 4.89543 7 6 7H8'
                          stroke='#000000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/>
                </svg>
            </div>
        </div>
        <?php
        }
    }
    
    // CREATE TWO FUNCTIONS TO HANDLE THE COLUMN
    function columns_head_only($defaults) {
        unset($defaults['date']);
        $defaults['shortcode'] = __('ShortCode', 'yt-player');
        $defaults['date'] = __('Date', 'yt-player');
        return $defaults;
    }

    function column_content($column_name, $post_ID)
{
    if ($column_name == 'shortcode') {
        echo '
        <div class="ytplayer-front-shortcode" data-player-id="' . esc_attr($post_ID) . '" style="position: relative; display: inline-block;">
            <input 
                readonly 
                style="text-align: center; border: none; outline: none; background-color: #1e8cbe; color: #fff; padding: 4px 10px; border-radius: 3px; cursor: pointer;" 
                value="[ytplayer id=' . esc_attr($post_ID) . ']"
            />
            <span class="ytplayer-tooltip" style="position: absolute; top: -30px; left: 50%; transform: translateX(-50%); background: #000; color: #fff; padding: 3px 6px; border-radius: 3px; font-size: 12px; visibility: hidden; opacity: 0; transition: opacity 0.3s;">
                ' . esc_html__('Copy to Clipboard', 'yt-player') . '
            </span>
        </div>';
    }
}
    
    
    function updated_messages( $messages ) {
        $messages[$this->post_type][1] = __('updated ', 'yt-player');
        return $messages;
    }

    // Edit screen of a player: hide the publish box extras and tidy the button sets (through the enqueue API).
    public function hide_publish_actions($hook){
        if ('post.php' !== $hook && 'post-new.php' !== $hook) {
            return;
        }
        $screen = function_exists('get_current_screen') ? get_current_screen() : null;
        if (!$screen || $this->post_type !== $screen->post_type) {
            return;
        }
        wp_register_style('yt-player-edit-screen', false, [], YTPLAYER_PLUGIN_VERSION);
        wp_enqueue_style('yt-player-edit-screen');
        wp_add_inline_style('yt-player-edit-screen', '#misc-publishing-actions,#minor-publishing-actions{display:none;}.csf-field-button_set .csf-fieldset > div,.csf-field-button_set ul{display:flex !important;flex-wrap:wrap !important;gap:8px !important;}.csf-field-button_set label{margin:0 !important;border-radius:4px !important;}');
    }

    // In the block editor a player is edited with the block, so only this plugin's own
    // "YouTube Player Options" box (_ytp) is taken out; other plugins' boxes stay.
    function remove_metabox($metaboxs) {
        $screen = function_exists('get_current_screen') ? get_current_screen() : null;
        if (!$screen || $screen->post_type !== $this->post_type || !is_array($metaboxs)) {
            return $metaboxs;
        }
        foreach ($metaboxs as $screen_id => $contexts) {
            if (!is_array($contexts)) {
                continue;
            }
            foreach ($contexts as $context => $priorities) {
                if (!is_array($priorities)) {
                    continue;
                }
                foreach ($priorities as $priority => $boxes) {
                    if (is_array($boxes) && isset($boxes['_ytp'])) {
                        unset($metaboxs[$screen_id][$context][$priority]['_ytp']);
                    }
                }
            }
        }
        return $metaboxs;
    }

    public function forceGutenberg($use, $post) {
        if ($this->post_type === $post->post_type) {
            $gutenberg = (bool) \YTPlayer\Helper\Utils::getOptionDeep('ytp_option', 'gutenbergEnabled', false);
            if (!$gutenberg) {
                remove_post_type_support($this->post_type, 'editor');
                return false;
            } 
            return true;
        }
        return $use;
    }

    // On a player's edit screen the "Publish" button says "Save" (translatable).
    function change_publish_button( $translation, $text, $domain = 'default' ) {
        if ( 'Publish' !== $text || 'default' !== $domain || $this->post_type !== get_post_type() ) {
            return $translation;
        }
        return __( 'Save', 'yt-player' );
    }


    public function configure($prefix){

        \CSF::createSection($prefix, array(
            'title'  => __('General', 'yt-player'),
            'icon'   => 'fas fa-cog',
            'fields' => array(
                array(
                    'id' => 'source',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeText'),
                    'title' => __('Video URL/ID', 'yt-player'),
                    'type'  => 'text',
                    'desc' => __('Enter a valid YouTube video URL or video ID (e.g., https://www.youtube.com/watch?v=... or dQw4w9WgXcQ).', 'yt-player')
                ),
                array(
                    'id' => 'width',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeDimension'),
                    'type' => 'dimensions',
                    'title' => __('Player Width', 'yt-player'),
                    'desc' => __('Set the width of the video player container in percentage (%) or pixels (px).', 'yt-player'),
                    'height' => false,
                    'default' => [
                        'unit' => '%',
                        'width' => 100,
                    ]
                ),
                array(
                    'id' => 'autoplay',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeSwitch'),
                    'type' => 'switcher',
                    'title' => __('Autoplay', 'yt-player'),
                    'desc' => __('Starts the video once more than half of the player is visible. Only one video per page starts by itself, and browsers may block one with sound until the visitor clicks on the page.', 'yt-player'),
                    'default' => '0',
                ),
                array(
                    'type'    => 'content',
                    'content' => \YTPlayer\Helper\Utils::proFeatureHtml(array(
                        __('Loop Switch', 'yt-player')                 => __('Start the video again when it ends.', 'yt-player'),
                        __('Default Muted & Seek Time', 'yt-player')   => __('Mute audio output by default and customize rewind/fast-forward seek duration.', 'yt-player'),
                        __('Auto-Hide & Click-to-Play Switches', 'yt-player') => __('Switches on this screen to turn off the automatic hiding of the control bar or click-to-play.', 'yt-player'),
                        __('Custom Brand Logo Overlay', 'yt-player')   => __('Display your brand logo on top of the video with flexible position, width and border radius.', 'yt-player'),
                        __('Custom Video Thumbnail', 'yt-player')      => __('Replace the YouTube poster image with your own thumbnail banner.', 'yt-player'),
                    ))
                )
            )
        ));

        \CSF::createSection($prefix, array(
            'title'  => __('Controls & UI', 'yt-player'),
            'icon'   => 'fas fa-sliders-h',
            'fields' => array(
                array(
                    'id' => 'controls',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeControls'),
                    'type' => 'button_set',
                    'title' => __('Controls', 'yt-player'),
                    'desc' => __('Select control bar elements to display in the player.', 'yt-player'),
                    'multiple' => true,
                    'options' => array(
                      'play-large' => __('Play Large', 'yt-player'),
                      'play' => __('Play', 'yt-player'),
                      'progress' => __('Progressbar', 'yt-player'),
                      'duration' => __('Duration', 'yt-player'),
                      'current-time' => __('Current Time', 'yt-player'),
                      'mute' => __('Mute Button', 'yt-player'),
                      'volume' => __('Volume Control', 'yt-player'),
                      'fullscreen' => __('Fullscreen', 'yt-player')
                    ),
                    'default' => ['play-large', 'play', 'progress', 'duration', 'current-time', 'mute', 'volume', 'fullscreen']
                ),
                array(
                    'type'    => 'content',
                    'content' => \YTPlayer\Helper\Utils::proFeatureHtml(array(
                        __('Pause State Switches', 'yt-player')                    => __('Switches to show a thumbnail image or hide the control bar when the video is paused.', 'yt-player'),
                        __('Large Play Button Styling', 'yt-player')               => __('Adjust the large play button colour, icon size, padding and border radius.', 'yt-player'),
                    ))
                )
            )
        ));
    }
    

}
