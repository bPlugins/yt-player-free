<?php
namespace YTPlayer\Page; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}
class Dashboard{

  public function register(){
    add_action( 'admin_enqueue_scripts', [$this, 'dashboardEnqueueScripts'] );
      add_action('admin_menu', [$this, 'admin_menu']);
  }

  function dashboardEnqueueScripts( $hook ) {
  
    if( false !== strpos( (string) $hook, 'ytplayer-dashboard' ) ){
      // Dependencies and version come from the build's asset file.
      $asset_file = plugin_dir_path( dirname( __DIR__ ) ) . 'build/dashboard.asset.php';
      $asset      = file_exists( $asset_file ) ? include $asset_file : array( 'dependencies' => array(), 'version' => YTPLAYER_PLUGIN_VERSION );

      wp_enqueue_style( 'yt-player-dashboard-style', YTPLAYER_PLUGIN_DIR . 'build/dashboard.css', [], $asset['version'] );

      wp_enqueue_script( 'yt-player-dashboard-script', YTPLAYER_PLUGIN_DIR . 'build/dashboard.js', $asset['dependencies'], $asset['version'], true );
      wp_set_script_translations( 'yt-player-dashboard-script', 'yt-player', plugin_dir_path( dirname( __DIR__ ) ) . 'languages' );
    }
  }

  public function admin_menu(){
      $this->redirect_old_pages();
      add_submenu_page( 'edit.php?post_type=ytplayer', __( 'Demo & Help', 'yt-player' ), __( 'Demo & Help', 'yt-player' ), 'manage_options', 'ytplayer-dashboard', [$this, 'dashboard_page_callback'], 15 );
  }

  // Old links (bookmarks, the Freemius "first path" of earlier versions) used page=dashboard and
  // page=ytp_options. They now open the renamed pages. Freemius' hidden pricing page opens the
  // dashboard's own pricing tab, which makes no request to another server.
  private function redirect_old_pages() {
      if ( ! isset( $_GET['page'] ) ) { // phpcs:ignore WordPress.Security.NonceVerification.Recommended
          return;
      }
      $page      = sanitize_key( wp_unslash( $_GET['page'] ) ); // phpcs:ignore WordPress.Security.NonceVerification.Recommended
      $post_type = isset( $_GET['post_type'] ) ? sanitize_key( wp_unslash( $_GET['post_type'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification.Recommended
      $target    = '';
      if ( 'ytplayer' === $post_type && 'dashboard' === $page ) {
          $target = admin_url( 'edit.php?post_type=ytplayer&page=ytplayer-dashboard' );
      } elseif ( 'ytplayer' === $post_type && 'ytp_options' === $page ) {
          $target = admin_url( 'edit.php?post_type=ytplayer&page=ytplayer-settings' );
      } elseif ( 'yt-player-contact' === $page ) {
          // Freemius would send the administrator, with the site address, to its contact form.
          $target = admin_url( 'edit.php?post_type=ytplayer&page=ytplayer-dashboard' );
      } elseif ( 'yt-player-pricing' === $page ) {
          $target = admin_url( 'edit.php?post_type=ytplayer&page=ytplayer-dashboard#/pricing' );
      }
      if ( $target && current_user_can( 'manage_options' ) ) {
          wp_safe_redirect( $target );
          exit;
      }
  }


  function dashboard_page_callback() {
      ?>
          <div id="ytPlayerDashboard"
                data-info="<?php echo esc_attr(wp_json_encode([
                'version'=>YTPLAYER_PLUGIN_VERSION,
                'adminUrl'             => admin_url(),
              ], JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP))?>"></div>
      <?php }
}