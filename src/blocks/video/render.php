<?php
if ( ! defined( 'ABSPATH' ) ) { exit; }

// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound

use YTPlayer\Model\Presets;
use YTPlayer\Helper\Utils;

// The id goes into an HTML attribute, a CSS selector and the player list: keep only safe characters.
$ytplayer_id = !empty($attributes['uniqueId']) ? preg_replace('/[^A-Za-z0-9_-]/', '', (string) $attributes['uniqueId']) : '';
if ('' === $ytplayer_id || !preg_match('/^[A-Za-z]/', $ytplayer_id)) {
	$ytplayer_id = wp_unique_id('ytPlayer-');
}
$ytplayer_id = substr($ytplayer_id, 0, 90);
// The same block can be on a page twice (for example through the [ytplayer] shortcode): each copy gets its own id.
$ytplayer_id = Utils::uniquePlayerId($ytplayer_id);

// A size such as 3px, 0.5em or 10%.
$ytplayer_size = static function ($value, $units = 'px|%|em|rem') {
	$value = is_scalar($value) ? trim((string) $value) : '';
	return preg_match('/^\d{1,4}(\.\d{1,3})?(' . $units . ')?$/', $value) ? $value : '';
};

// Only a preset stored by an administrator is used; a copy saved inside the block is never printed.
$ytplayer_preset_id = !empty($attributes['presetID']) ? $attributes['presetID'] : 1;
$ytplayer_preset    = (new Presets())->get($ytplayer_preset_id);
$ytplayer_preset    = is_array($ytplayer_preset) && isset($ytplayer_preset['preset']) && is_array($ytplayer_preset['preset']) ? $ytplayer_preset['preset'] : array();

// Only the settings the free player uses are printed, each with a known type.
$ytplayer_attributes = array(
	'uniqueId'       => $ytplayer_id,
	'presetID'       => !empty($attributes['presetID']) && is_scalar($attributes['presetID']) ? (string) absint($attributes['presetID']) : '',
	'align'          => isset($attributes['align']) && in_array($attributes['align'], array('left', 'center', 'right', 'wide', 'full'), true) ? $attributes['align'] : '',
	'source'         => isset($attributes['source']) && is_string($attributes['source']) ? Utils::youtubeId($attributes['source']) : '',
	'ytWrapperStyle' => array('width' => $ytplayer_size(isset($attributes['ytWrapperStyle']['width']) ? $attributes['ytWrapperStyle']['width'] : '', 'px|%|em|rem|vw')),
	'options'        => Utils::blockPlayerOptions(isset($attributes['options']) ? $attributes['options'] : array()),
	'startTime'      => isset($attributes['startTime']) && is_numeric($attributes['startTime']) ? absint($attributes['startTime']) : 0,
	'thumbInPause'   => isset($attributes['thumbInPause']) && Utils::toBool($attributes['thumbInPause']),
	'plyrStyle'      => array('borderRadius' => $ytplayer_size(isset($attributes['plyrStyle']['borderRadius']) ? $attributes['plyrStyle']['borderRadius'] : '')),
	'brandColor'     => Utils::safeColor(Utils::getOptionDeep('ytp_option', 'brandColor', '#00AFFA'), ''),
);
$ytplayer_preset_data = array(
	'preset' => array(
		'options'      => Utils::blockPlayerOptions(isset($ytplayer_preset['options']) ? $ytplayer_preset['options'] : array()),
		'thumbInPause' => isset($ytplayer_preset['thumbInPause']) && Utils::toBool($ytplayer_preset['thumbInPause']),
		'plyrStyle'    => array('borderRadius' => $ytplayer_size(isset($ytplayer_preset['plyrStyle']['borderRadius']) ? $ytplayer_preset['plyrStyle']['borderRadius'] : '')),
	),
);

$ytplayer_handles = isset($block->block_type->view_script_handles) ? (array) $block->block_type->view_script_handles : array();

// phpcs:enable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound
?>
<div <?php echo get_block_wrapper_attributes(array('id' => $ytplayer_id)); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>></div>
<?php
echo Utils::playerData($ytplayer_id, array('attributes' => $ytplayer_attributes, 'preset' => $ytplayer_preset_data), reset($ytplayer_handles) ?: 'yt-player-video-view-script'); // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- an inline script tag built by wp_get_inline_script_tag() from JSON-encoded data.
