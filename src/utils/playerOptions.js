/**
 * Player settings for Plyr.
 *
 * Players start only with the settings the plugin printed for them (window.ytplayerPlayers, keyed by the element id),
 * never with settings or ids read from the page markup, so markup typed into a post cannot start a player or change
 * its options. Only known options of known types reach Plyr: no icon URLs, HTML controls, texts or listeners.
 */

// The control bar buttons Plyr knows.
const CONTROLS = ['play-large', 'restart', 'rewind', 'play', 'fast-forward', 'progress', 'current-time', 'duration', 'mute', 'volume', 'captions', 'settings', 'pip', 'airplay', 'fullscreen'];

const SAFE_ID = /^[A-Za-z][\w-]{0,99}$/;

export const isSafeId = (id) => typeof id === 'string' && SAFE_ID.test(id);

// A plain object only: an element typed into a post with the same id as a global is not one.
const isObject = (value) => Boolean(value) && value.constructor === Object;

export const toBool = (value) => value === true || value === 1 || value === '1' || value === 'true' || value === 'on';

const knownControls = (controls) => (Array.isArray(controls) ? controls.filter((c) => typeof c === 'string' && CONTROLS.includes(c)) : []);

/**
 * Block and preset settings. Autoplay is not passed to Plyr: the block starts the player itself once more than half
 * of it is visible (see utils/autoplay.js).
 */
export const blockPlyrOptions = (raw) => ({
	controls: knownControls(isObject(raw) ? raw.controls : []),
});

/** [ytplayer_video] / [ytp] and [ytplayer id] players. Autoplay works as in the block. */
export const shortcodePlyrOptions = (raw) => ({
	controls: knownControls(isObject(raw) ? raw.controls : []),
});

const mountedEls = new WeakSet();
const usedData = new WeakSet();

/** The settings the plugin printed for this element, or null. Each element and each settings object is used once. */
export const readPlayerData = (el) => {
	const id = el?.id;
	if (!el || mountedEls.has(el) || !isSafeId(id)) {
		return null;
	}
	const players = window.ytplayerPlayers;
	const data = isObject(players) && Object.prototype.hasOwnProperty.call(players, id) ? players[id] : null;
	if (!isObject(data) || usedData.has(data)) {
		return null;
	}
	// The plugin prints the same random key on the box and in its settings. A box without it was typed into a post.
	// (Pages cached with 2.1.10 have no key in the settings.)
	if (data.key && el.getAttribute('data-ytplayer-key') !== data.key) {
		return null;
	}
	mountedEls.add(el);
	usedData.add(data);
	return data;
};
