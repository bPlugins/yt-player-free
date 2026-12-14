<?php 
namespace YTPlayer\Model; // phpcs:ignore WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedNamespaceFound

if ( ! defined( 'ABSPATH' ) ) {
    exit; // Exit if accessed directly.
}


class Ajax{


    private $params = [];
    private $requestType; 
    private $requestMethod;
    private $requestModel;
    private $namespace = 'YTPlayer\Model\\';
    private $model;

    public function register(){

        add_action('wp_ajax_ytplayer_ajax', [$this, 'prepareAjax']);
        // Old action name, kept so an editor page opened before the update can still save presets.
        add_action('wp_ajax_ytp_ajax', [$this, 'prepareAjax']);
    }


    public function isset($array, $key, $default = false){
        if(isset($array[$key])){
            return $array[$key];
        }
        return $default;
    }

    public function prepareAjax(){
        // Presets are read with GET and saved or deleted with POST. Only the keys
        // the preset model uses are read, each one sanitized; the nonce is checked
        // in proceedRequest().
        // phpcs:disable WordPress.Security.NonceVerification.Recommended, WordPress.Security.NonceVerification.Missing
        $request = isset($_GET['nonce']) ? $_GET : $_POST;
        $this->params = array();

        foreach (array('nonce', 'model', 'method') as $key) {
            if (isset($request[$key]) && is_scalar($request[$key])) {
                $this->params[$key] = sanitize_text_field(wp_unslash($request[$key]));
            }
        }
        if (isset($request['id']) && is_scalar($request['id']) && absint($request['id']) > 0) {
            $this->params['id'] = absint($request['id']);
        }
        if (isset($request['name']) && is_scalar($request['name'])) {
            $this->params['name'] = sanitize_text_field(wp_unslash($request['name']));
        }
        if (isset($request['preset'])) {
            $preset = wp_unslash($request['preset']); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput.InputNotSanitized -- decoded and sanitized below.
            if (is_string($preset)) {
                $preset = json_decode($preset, true);
            }
            if (is_array($preset)) {
                $this->params['preset'] = self::sanitizePreset($preset);
            }
        }
        // phpcs:enable WordPress.Security.NonceVerification.Recommended, WordPress.Security.NonceVerification.Missing

        echo wp_kses_post(wp_json_encode($this->proceedRequest()));
        die();
    }

    /**
     * Preset values are plain settings (colours, sizes, true/false, control names).
     */
    private static function sanitizePreset($preset, $depth = 0){
        $clean = array();
        if ($depth > 5) {
            return $clean;
        }
        foreach ($preset as $key => $value) {
            $key = is_int($key) ? $key : sanitize_text_field((string) $key);
            if (is_array($value)) {
                $clean[$key] = self::sanitizePreset($value, $depth + 1);
            } elseif (is_bool($value) || is_int($value) || is_float($value)) {
                $clean[$key] = $value;
            } elseif (is_scalar($value)) {
                $clean[$key] = sanitize_text_field((string) $value);
            }
        }
        return $clean;
    }

    public function proceedRequest(){
        $data = $this->params;
        $nonce = $this->isset($data,'nonce');

        // The old nonce name still works for an editor page opened before the update.
        if(!wp_verify_nonce( $nonce, 'ytplayer_ajax_nonce' ) && !wp_verify_nonce( $nonce, 'ytp_ajax_nonce' )){
            return new \WP_Error('invalid', 'invalid nonce');
        }

        if(!current_user_can('edit_posts')){
            return new \WP_Error('forbidden', 'permission denied');
        }

        $this->requestModel = (string) $this->isset($data, 'model', '');
        $this->requestMethod = (string) $this->isset($data, 'method', '');

        // Only these model methods can be called through this endpoint.
        $allowedMethods = array(
            'Presets' => array('createOrUpdate', 'deletePreset', 'fetchPresets'),
        );
        if (!isset($allowedMethods[$this->requestModel]) || !in_array($this->requestMethod, $allowedMethods[$this->requestModel], true)) {
            return new \WP_Error('invalid', 'Invalid Request');
        }

        $this->model = $this->namespace.$this->requestModel;

        // Presets store/expose site-wide configuration. Gate every action on this
        // model here at the dispatcher, not inside individual methods, so a future
        // read/write method can't accidentally be added without the same check.
        $adminOnlyModels = array('Presets');
        if (in_array($this->requestModel, $adminOnlyModels, true) && !current_user_can('manage_options')) {
            return new \WP_Error('forbidden', 'permission denied');
        }

        unset($this->params['method']);
        unset($this->params['action']);
        unset($this->params['nonce']);
        unset($this->params['model']);
        
        if(!class_exists($this->model)){
            return new \WP_Error('invalid', 'Invalid Request');
        }

        $model = new $this->model();

        if(method_exists($model, $this->requestMethod)){
            return new \WP_REST_Response($model->{$this->requestMethod}($this->params), 200);
        }

        return new \WP_Error('invalid', 'Invalid Request');
    }
}