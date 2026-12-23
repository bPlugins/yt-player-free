<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound

use YTPlayer\Model\Presets;
use YTPlayer\Helper\Utils;

$ytplayer_preset = new Presets();
// The id goes into an HTML attribute and a CSS selector: keep only safe characters.
$ytplayer_id = !empty($attributes['uniqueId']) ? preg_replace('/[^A-Za-z0-9_-]/', '', (string) $attributes['uniqueId']) : '';
if ('' === $ytplayer_id) {
	$ytplayer_id = wp_unique_id('ytPlayer-');
}

$ytplayer_preset_id = !empty($attributes['presetID']) ? $attributes['presetID'] : 1;
// Only a preset stored by an administrator is used; a copy saved inside the block is never printed.
$ytplayer_preset_data = $ytplayer_preset->get($ytplayer_preset_id);

// Only the attributes the front-end player reads are printed. Others (for example a saved
// password or a copy of a preset) never reach the page source.
$ytplayer_view_keys = array('uniqueId', 'align', 'presetID', 'source', 'thumbnail', 'brandLogo', 'brandWidth', 'brandBorder', 'customBanner', 'ytWrapperStyle', 'options', 'startTime', 'thumbInPause', 'hideYoutubeUI', 'hideControlsWhenPause', 'plyrStyle');
$ytplayer_view_attributes = array_intersect_key($attributes, array_flip($ytplayer_view_keys));

$ytplayer_brand_color = Utils::getOptionDeep('ytp_option', 'brandColor', '#00AFFA');
if (!empty($ytplayer_brand_color)) {
    $ytplayer_view_attributes['brandColor'] = $ytplayer_brand_color;
}

$ytplayer_json_flags = JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_QUOT | JSON_HEX_AMP;

// phpcs:enable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id="<?php echo esc_attr($ytplayer_id); ?>" data-attributes="<?php echo esc_attr(wp_json_encode($ytplayer_view_attributes, $ytplayer_json_flags)); ?>" data-preset="<?php echo esc_attr(wp_json_encode($ytplayer_preset_data ?: [], $ytplayer_json_flags)) ?>">
</div>