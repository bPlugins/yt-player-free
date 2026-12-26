/**
 * Player settings for Plyr.
 *
 * Players start only with the settings the plugin printed for them (window.ytplayerPlayers, keyed by the element id),
 * never with settings or ids read from the page markup, so markup typed into a post cannot start a player or change
 * its options. Only known options of known types reach Plyr: no icon URLs, HTML controls, texts or listeners.
 */

// The control bar buttons of the free plugin (Settings, player screen and presets).
export const FREE_CONTROLS = ['play-large', 'play', 'progress', 'current-time', 'duration', 'mute', 'volume', 'fullscreen'];

const SAFE_ID = /^[A-Za-z][\w-]{0,99}$/;

export const isSafeId = (id) => typeof id === 'string' && SAFE_ID.test(id);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

export const toBool = (value) => value === true || value === 1 || value === '1' || value === 'true';

export const freeControls = (controls) => (Array.isArray(controls) ? controls.filter((c) => typeof c === 'string' && FREE_CONTROLS.includes(c)) : []);

/**
 * Block and preset settings. Only the control bar buttons come from the saved settings: options the free plugin has
 * no setting for (Pro-only click to play, right-click menu, reset on end, loop, autoplay, muted, seek time,
 * auto-hide) always use Plyr's defaults, even when YT Player Pro saved a value.
 */
export const blockPlyrOptions = (raw) => {
	const options = isObject(raw) ? raw : {};
	return {
		controls: freeControls(options.controls),
		clickToPlay: true,
		disableContextMenu: true,
		resetOnEnd: false,
		hideControls: true,
		seekTime: 10,
	};
};

/**
 * [ytplayer_video] / [ytp] and [ytplayer id] players (the plugin prints controls and, for the shortcode, autoplay).
 * Autoplay is not passed to Plyr: frontend.js starts the player once more than half of it is visible. Loop is a
 * Pro-only setting, so it is always off here.
 */
export const shortcodePlyrOptions = (raw) => {
	const options = isObject(raw) ? raw : {};
	return {
		controls: freeControls(options.controls),
		autoplay: false,
		loop: { active: false },
		hideControls: true,
		clickToPlay: true,
		disableContextMenu: true,
		seekTime: 10,
	};
};

const mountedEls = new WeakSet();
const usedData = new WeakSet();

/** The settings the plugin printed for this element, or null. Each element and each settings object is used once. */
export const readPlayerData = (el) => {
	const id = el?.id;
	if (!el || mountedEls.has(el) || !isSafeId(id)) {
		return null;
	}
	const players = window.ytplayerPlayers;
	const data = players && Object.prototype.hasOwnProperty.call(players, id) ? players[id] : null;
	if (!isObject(data) || usedData.has(data)) {
		return null;
	}
	mountedEls.add(el);
	usedData.add(data);
	return data;
};
