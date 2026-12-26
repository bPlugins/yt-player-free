<?php 

namespace YTPlayer\Page; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Settings {

    protected $prefix = 'ytp_option';
    
    public function register(){
        add_action('init', [ $this, 'action_init' ],0 );
    }



    // Only users who can manage options may save these settings, whichever copy of
    // the Codestar framework another plugin loads first.
    public function block_unauthorized_save() {
        if ( current_user_can( 'manage_options' ) ) {
            return;
        }
        unset( $_POST[ $this->prefix ], $_POST[ 'csf_options_nonce' . $this->prefix ], $_POST['csf_transient'] ); // phpcs:ignore WordPress.Security.NonceVerification.Missing
        add_action( 'wp_ajax_csf_' . $this->prefix . '_ajax_save', function () {
            wp_send_json_error( array( 'error' => esc_html__( 'You are not allowed to change these settings.', 'yt-player' ) ), 403 );
        }, 1 );
    }

    function action_init() {
        if ( isset( $_POST[ 'csf_options_nonce' . $this->prefix ] ) || ( wp_doing_ajax() && isset( $_POST['action'] ) && 'csf_' . $this->prefix . '_ajax_save' === sanitize_key( wp_unslash( $_POST['action'] ) ) ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Missing
            $this->block_unauthorized_save();
        }
        if (class_exists('\CSF')) {
            \CSF::createOptions($this->prefix, array(
                'menu_title' => __('Settings', 'yt-player'),
                'menu_slug' => 'ytplayer-settings',
                'menu_parent' => 'edit.php?post_type=ytplayer',
                'menu_type' => 'submenu',
                'theme' => 'light',
                // 'data_type' => 'unserialize',
                'show_all_options' => false,
                'save_defaults' => true,
                'framework_title' => 'Settings',
                'show_bar_menu' => false,
                // 'menu_capability' => 'edit_posts'
            ));
                $this->quickPlayer();
                $this->branding();
                $this->shortcode();
        }
    }

    /**
     * Fires after WordPress has finished loading but before any headers are sent.
     *
     */
   

    function quickPlayer(){
        \CSF::createSection($this->prefix, array(
            // 'parent' => 'ytp_playerio',
            'title' => __('Quick Player', 'yt-player'),
            'fields' => array(
                array(
                    'type' => 'content',
                    // Markup is fixed; only the plain texts are translated (and escaped).
                    'content' => '<div style="background-color: #e9eaec; padding: 15px 20px; margin-bottom: 20px; border-radius: 4px;">
                            <div style="display: flex; align-items: center; gap: 15px; margin-bottom: 10px;">
                                <code id="ytplayer-quick-shortcode" style="background: #ffffff; padding: 6px 12px; border: 1px solid #3567d6; color: #3567d6; font-size: 14px; border-radius: 2px;">[ytplayer_video]' . esc_html__('Your Video URL', 'yt-player') . '[/ytplayer_video]</code>
                                <button type="button" style="background: transparent; border: none; cursor: pointer; padding: 0; color: #1e1e1e; display: flex; align-items: center;" data-ytplayer-copy="' . esc_attr('[ytplayer_video]' . __('Your Video URL', 'yt-player') . '[/ytplayer_video]') . '" data-ytplayer-copy-label="ytplayer-quick-shortcode" title="' . esc_attr__('Copy to clipboard', 'yt-player') . '">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                                </button>
                            </div>
                            <span style="font-size: 14px; color: #3c434a; display: block;">' . esc_html__('Simply copy the shortcode above and place your YouTube video URL between the [ytplayer_video] and [/ytplayer_video] tags. You can paste it in any post or page. Older [ytp] shortcodes keep working.', 'yt-player') . '</span>
                        </div>',
                ),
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
                    'id' => 'width',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeDimension'),
                    'type' => 'dimensions',
                    'title' => __('Player Width', 'yt-player'),
                    'desc' => __('Set player container width in percentage (%) or pixels (px).', 'yt-player'),
                    'height' => false,
                    'default' => [
                        'unit' => '%',
                        'width' => 100,
                    ]
                ),
                array(
                    'type'    => 'content',
                    'content' => \YTPlayer\Helper\Utils::proFeatureHtml(array(
                        __('Restart, Rewind & Fast Forward Controls', 'yt-player') => __('Add restart, rewind, and fast-forward buttons to the control bar.', 'yt-player'),
                        __('Custom Seek Time', 'yt-player')    => __('Set custom seek duration in seconds when rewinding or fast forwarding.', 'yt-player'),
                        __('Auto-Hide Switch', 'yt-player')    => __('Turn off the automatic hiding of the control bar.', 'yt-player'),
                    ))
                )
            ),
        ));
    }

    public function branding(){
        \CSF::createSection($this->prefix, array(
            // 'parent' => 'ytp_playerio',
            'title' => __('Branding', 'yt-player'),
            'fields' => array(
                array(
                    'id' => 'brandColor',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeColor'),
                    'type' => 'color',
                    'title' => __('Brand Color', 'yt-player'),
                    'default' => '#00AFFA'
                ),
            ),
        ));
    }
    
    public function shortcode(){
        \CSF::createSection($this->prefix, array(
            // 'parent' => 'ytp_playerio',
            'title' => __('Shortcode', 'yt-player'),
            'fields' => array(
                array(
                    'id' => 'gutenbergEnabled',
                    'sanitize' => array('YTPlayer\Helper\Utils', 'sanitizeSwitch'),
                    'type' => 'switcher',
                    'title' => __('Gutenberg Enabled for Shortcode Generator', 'yt-player'),
                    'default' => false
                ),
            ),
        ));
    }
}