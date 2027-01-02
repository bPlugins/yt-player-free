<?php
namespace YTPlayer\Model; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}

class Presets {

    protected $table_name = \YTPlayer\Database\Presets::NAME;

    /** The table can be missing when the database user may not create tables; players then use their own settings. */
    private static function noTable(){
        return new \WP_Error('no_table', __('Presets cannot be saved: the database table of YT Player is missing.', 'yt-player'));
    }

    private static function notSaved(){
        return new \WP_Error('not_saved', __('The preset could not be saved.', 'yt-player'));
    }

    private static function nameTaken(){
        return new \WP_Error('name_taken', __('A preset with this name already exists. Please choose another name.', 'yt-player'));
    }

    /** Preset names are unique in the table. */
    private function nameIsUsed($name, $except_id = 0){
        global $wpdb;
        $used = $wpdb->get_var($wpdb->prepare('SELECT id FROM %i WHERE name = %s AND id != %d LIMIT 1', $wpdb->prefix.$this->table_name, $name, $except_id)); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        return (bool) $used;
    }

    public function createOrUpdate($args){
        if(!current_user_can('manage_options')){
            return new \WP_Error('forbidden', 'permission denied');
        }
        if(!\YTPlayer\Database\Presets::isReady()){
            return self::noTable();
        }

        global $wpdb;
        $table_name = $wpdb->prefix.$this->table_name;

        $args = array_intersect_key($args, array_flip(['id', 'name', 'preset']));

        // The AJAX dispatcher always hands this raw $_POST data, so a JSON-encoded
        // preset string arrives slashed (quotes escaped as \") and must be
        // unslashed and decoded into a real array before maybe_serialize() can
        // store it the same way the natively-seeded Default preset is stored -
        // otherwise it's saved as inert escaped text that never unserializes
        // back into structured data (every field inside it, e.g. hideYoutubeUI,
        // then silently fails to apply).
        $preset = $args['preset'] ?? null;
        if ( is_string( $preset ) ) {
            $decoded = json_decode( wp_unslash( $preset ), true );
            if ( json_last_error() === JSON_ERROR_NONE ) {
                $preset = $decoded;
            }
        }

        // A preset is always saved with its settings. A request without them may only rename an existing
        // preset; it never empties the stored settings.
        if ( is_array( $preset ) && ! empty( $preset ) ) {
            $args['preset'] = maybe_serialize( $preset );
        } else {
            unset( $args['preset'] );
        }

        if(!isset($args['id'])){
            if ( ! isset( $args['preset'] ) || empty( $args['name'] ) ) {
                return new \WP_Error('invalid', __('A preset needs a name and its settings.', 'yt-player'));
            }
            if ( $this->nameIsUsed( $args['name'] ) ) {
                return self::nameTaken();
            }
            $inserted = $wpdb->insert($table_name, $args); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
            return $inserted ? $wpdb->insert_id : self::notSaved();
        }

        $id = absint( $args['id'] );
        unset( $args['id'] );
        if ( isset( $args['name'] ) && '' === $args['name'] ) {
            unset( $args['name'] );
        }
        if ( ! $id || empty( $args ) ) {
            return new \WP_Error('invalid', __('Nothing to save.', 'yt-player'));
        }
        if ( isset( $args['name'] ) && $this->nameIsUsed( $args['name'], $id ) ) {
            return self::nameTaken();
        }
        $updated = $wpdb->update($table_name, $args, ['id' => $id]); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        return false === $updated ? self::notSaved() : $updated;
    }

    public function get($id){
        // The AJAX dispatcher calls every model method with the full params
        // array (e.g. ['id' => '6']), not a bare scalar, so without this an
        // array falls through to intval() below and resolves to 1 every time -
        // silently always returning the first/default preset regardless of
        // which id was actually requested.
        if ( is_array( $id ) ) {
            $id = $id['id'] ?? null;
        }
        if(!\YTPlayer\Database\Presets::isReady()){
            return [];
        }

        global $wpdb;
        $table_name = $wpdb->prefix.$this->table_name;
        $result = $wpdb->get_row($wpdb->prepare( "SELECT * FROM $table_name WHERE id = %d", intval($id))); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching

        if (!$result && !empty($id)) {
            $result = $wpdb->get_row($wpdb->prepare( "SELECT * FROM $table_name WHERE name = %s", $id)); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        }

        if (!$result) {
            $result = $wpdb->get_row("SELECT * FROM $table_name ORDER BY id ASC LIMIT 1"); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        }

        if(!$result){
            return [];
        }
        
        // Only the preset column holds serialized data.
        $tempItem = (array) $result;
        if ( isset( $tempItem['preset'] ) ) {
            $tempItem['preset'] = maybe_unserialize( $tempItem['preset'] );
        }

       // Presets saved before the createOrUpdate() decode fix were stored as a
       // raw (slashed) JSON string rather than a proper serialized array, so
       // maybe_unserialize() above leaves them as plain text. Fall back to
       // decoding that text here so already-saved presets keep working instead
       // of silently losing every option (hideYoutubeUI, controls, etc.).
       if ( isset( $tempItem['preset'] ) && is_string( $tempItem['preset'] ) ) {
           $decoded = json_decode( $tempItem['preset'], true );
           if ( json_last_error() === JSON_ERROR_NONE ) {
               $tempItem['preset'] = $decoded;
           }
       }

       return $tempItem;
    }


    function deletePreset($args){
        if(!current_user_can('manage_options')){
            return new \WP_Error('forbidden', 'permission denied');
        }
        if(!\YTPlayer\Database\Presets::isReady()){
            return self::noTable();
        }

        global $wpdb;
        $table_name = $wpdb->prefix.$this->table_name;
        return $wpdb->delete($table_name, ['id' => absint($args['id'] ?? 0)]); // phpcs:ignore WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
    }

    function fetchPresets(){
        if(!current_user_can('manage_options')){
            return new \WP_Error('forbidden', 'permission denied');
        }
        if(!\YTPlayer\Database\Presets::isReady()){
            return [];
        }

        global $wpdb;
        $table_name =  $wpdb->prefix.$this->table_name;
        $data = $wpdb->get_results("SELECT * FROM $table_name", 'ARRAY_A'); // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared, WordPress.DB.PreparedSQL.NotPrepared, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching
        foreach($data as $index => $item){
            // Only the preset column holds serialized data.
            if ( isset( $data[$index]['preset'] ) ) {
                $data[$index]['preset'] = maybe_unserialize( $data[$index]['preset'] );
            }

            // See get(): presets saved before the createOrUpdate() decode fix
            // were stored as raw JSON text, not a serialized array.
            if ( isset( $data[$index]['preset'] ) && is_string( $data[$index]['preset'] ) ) {
                $decoded = json_decode( $data[$index]['preset'], true );
                if ( json_last_error() === JSON_ERROR_NONE ) {
                    $data[$index]['preset'] = $decoded;
                }
            }
        }
        return $data;
    }
}