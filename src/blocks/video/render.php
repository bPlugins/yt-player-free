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
$ytplayer_preset_data = $ytplayer_preset->get($ytplayer_preset_id);
if (empty($ytplayer_preset_data) && !empty($attributes['presetData'])) {
    $ytplayer_preset_data = $attributes['presetData'];
}

$ytplayer_brand_color = Utils::getOptionDeep('ytp_option', 'brandColor', '#00AFFA');
if (!empty($ytplayer_brand_color)) {
    $attributes['brandColor'] = $ytplayer_brand_color;
}

// phpcs:enable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
?>

<div <?php echo get_block_wrapper_attributes(); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?> id="<?php echo esc_attr($ytplayer_id); ?>" data-attributes='<?php echo esc_attr(wp_json_encode($attributes)); ?>' data-preset="<?php echo esc_attr(wp_json_encode($ytplayer_preset_data ?: [])) ?>">
</div>