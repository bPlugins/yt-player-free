<?php
namespace YTPlayer\PostType; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

/**
 * REST route of the "ytplayer" post type. The block editor uses it to load and save a player,
 * so only users who can edit players may read it; it is never a public list.
 */
class RestController extends \WP_REST_Posts_Controller {

    private function can_edit_players() {
        $post_type = get_post_type_object( $this->post_type );
        if ( $post_type && current_user_can( $post_type->cap->edit_posts ) ) {
            return true;
        }
        return new \WP_Error(
            'rest_forbidden',
            esc_html__( 'Sorry, you are not allowed to view players.', 'yt-player' ),
            array( 'status' => rest_authorization_required_code() )
        );
    }

    public function get_items_permissions_check( $request ) {
        $allowed = $this->can_edit_players();
        return true === $allowed ? parent::get_items_permissions_check( $request ) : $allowed;
    }

    public function get_item_permissions_check( $request ) {
        $allowed = $this->can_edit_players();
        return true === $allowed ? parent::get_item_permissions_check( $request ) : $allowed;
    }
}
