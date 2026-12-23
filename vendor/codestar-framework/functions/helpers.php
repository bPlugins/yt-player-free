<?php if ( ! defined( 'ABSPATH' ) ) { die; } // Cannot access directly.
/**
 *
 * Array search key & value
 *
 * @since 1.0.0
 * @version 1.0.0
 *
 */
if ( ! function_exists( 'csf_array_search' ) ) {
  function csf_array_search( $array, $key, $value ) {

    $results = array();

    if ( is_array( $array ) ) {
      if ( isset( $array[$key] ) && $array[$key] == $value ) {
        $results[] = $array;
      }

      foreach ( $array as $sub_array ) {
        $results = array_merge( $results, csf_array_search( $sub_array, $key, $value ) );
      }

    }

    return $results;

  }
}

/**
 *
 * Between Microtime
 *
 * @since 1.0.0
 * @version 1.0.0
 *
 */
if ( ! function_exists( 'csf_allowed_html' ) ) {
  /**
   * bPlugins change: the tags and attributes the framework prints for its panels and form fields, for wp_kses().
   * It is the post list plus form controls and simple SVG icons; data-* attributes are allowed by wp_kses() itself.
   */
  function csf_allowed_html() {
    static $allowed = null;
    if ( null !== $allowed ) {
      return $allowed;
    }
    $attrs = array_fill_keys( array( 'class', 'id', 'style', 'title', 'name', 'value', 'type', 'checked', 'selected', 'disabled', 'readonly', 'placeholder', 'multiple', 'min', 'max', 'step', 'for', 'role', 'tabindex', 'autocomplete', 'href', 'target', 'rel', 'src', 'alt', 'width', 'height', 'rows', 'cols', 'aria-hidden', 'aria-label', 'data-*' ), true );
    $svg   = array_fill_keys( array( 'class', 'xmlns', 'width', 'height', 'viewbox', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'aria-hidden', 'role', 'focusable' ), true );
    $shape = array_fill_keys( array( 'd', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin', 'transform' ), true );
    $allowed = wp_kses_allowed_html( 'post' );
    foreach ( array( 'div', 'span', 'p', 'a', 'i', 'ul', 'li', 'label', 'small', 'strong', 'code', 'h4', 'img', 'input', 'select', 'option', 'optgroup', 'textarea', 'button' ) as $tag ) {
      $allowed[ $tag ] = array_merge( isset( $allowed[ $tag ] ) ? $allowed[ $tag ] : array(), $attrs );
    }
    $allowed['svg'] = $svg;
    foreach ( array( 'path', 'rect', 'circle', 'line', 'polyline', 'polygon', 'g' ) as $tag ) {
      $allowed[ $tag ] = $shape;
    }
    return $allowed;
  }
}

if ( ! function_exists( 'csf_timeout' ) ) {
  function csf_timeout( $timenow, $starttime, $timeout = 30 ) {
    return ( ( $timenow - $starttime ) < $timeout ) ? true : false;
  }
}

/**
 *
 * Check for wp editor api
 *
 * @since 1.0.0
 * @version 1.0.0
 *
 */
if ( ! function_exists( 'csf_wp_editor_api' ) ) {
  function csf_wp_editor_api() {
    global $wp_version;
    return version_compare( $wp_version, '4.8', '>=' );
  }
}
